import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import type { Component, ComponentClass } from 'react';
import { StyleSheet } from 'react-native';
import { WebView as RNWebView, WebViewMessageEvent, WebViewProps } from 'react-native-webview';
import type { MapRegion } from '@/lib/apiBar';

// The package types its class with P = undefined, which makes every prop `never`.
type WebViewHandle = { injectJavaScript: (script: string) => void };
const WebView = RNWebView as unknown as ComponentClass<WebViewProps>;

// A Leaflet map in a WebView drawing Geoapify tiles. It needs no Google Maps key or native map
// SDK, so it behaves the same in Expo Go and in standalone builds.
const TOKEN = process.env.EXPO_PUBLIC_GEOAPIFY_TOKEN ?? '';

export type MapMarker = { id: string; latitude: number; longitude: number; color: string; label?: string };
type Coordinate = { latitude: number; longitude: number };
type EdgePadding = { top: number; right: number; bottom: number; left: number };

export type GeoapifyMapHandle = {
  animateToRegion: (region: MapRegion) => void;
  fitToCoordinates: (
    coordinates: Coordinate[],
    options?: { edgePadding?: EdgePadding; animated?: boolean },
  ) => void;
};

type Props = {
  initialRegion: MapRegion;
  markers: MapMarker[];
  userLocation: Coordinate | null;
  onMarkerPress: (id: string) => void;
  // Fires once the map has loaded and after every pan or zoom.
  onRegionChangeComplete: (region: MapRegion) => void;
};

type Command =
  | { type: 'markers'; markers: MapMarker[] }
  | { type: 'user'; location: Coordinate | null }
  | { type: 'region'; region: MapRegion }
  | { type: 'fit'; coordinates: Coordinate[]; padding: EdgePadding };

function buildHtml(initialRegion: MapRegion) {
  const { latitude, longitude, latitudeDelta, longitudeDelta } = initialRegion;
  const bounds = [
    [latitude - latitudeDelta / 2, longitude - longitudeDelta / 2],
    [latitude + latitudeDelta / 2, longitude + longitudeDelta / 2],
  ];
  return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>
  html, body, #map { height: 100%; margin: 0; padding: 0; background: #e5e3df; }
  .pin-wrap { position: absolute; transform: translate(-50%, -100%); display: flex; flex-direction: column; align-items: center; padding-bottom: 6px; }
  .pin-label { background: white; border: 1px solid #596CFF; border-radius: 10px; padding: 2px 8px; margin-bottom: 4px; color: #596CFF; font: 700 11px sans-serif; white-space: nowrap; }
  .pin { width: 24px; height: 24px; border-radius: 12px 12px 0 12px; transform: rotate(45deg); display: flex; align-items: center; justify-content: center; }
  .pin-hole { width: 8px; height: 8px; border-radius: 4px; background: white; }
</style>
</head>
<body>
<div id="map"></div>
<script>
  function post(message) { window.ReactNativeWebView.postMessage(JSON.stringify(message)); }

  var map = L.map('map', { zoomControl: false });
  map.attributionControl.setPrefix(false);
  map.fitBounds(${JSON.stringify(bounds)}, { animate: false });
  L.tileLayer('https://maps.geoapify.com/v1/tile/osm-bright/{z}/{x}/{y}.png?apiKey=${encodeURIComponent(TOKEN)}', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.geoapify.com/">Geoapify</a> &copy; OpenMapTiles &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);

  var markerLayer = L.layerGroup().addTo(map);
  var userMarker = null;

  function pinIcon(marker) {
    var wrap = document.createElement('div');
    wrap.className = 'pin-wrap';
    if (marker.label) {
      var label = document.createElement('div');
      label.className = 'pin-label';
      label.textContent = marker.label;
      wrap.appendChild(label);
    }
    var pin = document.createElement('div');
    pin.className = 'pin';
    pin.style.background = marker.color;
    var hole = document.createElement('div');
    hole.className = 'pin-hole';
    pin.appendChild(hole);
    wrap.appendChild(pin);
    return L.divIcon({ html: wrap, className: '', iconSize: [0, 0] });
  }

  function reportRegion() {
    var b = map.getBounds();
    var c = b.getCenter();
    post({ type: 'region', region: {
      latitude: c.lat, longitude: c.lng,
      latitudeDelta: b.getNorth() - b.getSouth(),
      longitudeDelta: b.getEast() - b.getWest()
    } });
  }

  function fit(bounds, padding) {
    map.fitBounds(bounds, {
      paddingTopLeft: [padding.left, padding.top],
      paddingBottomRight: [padding.right, padding.bottom],
      maxZoom: 17,
      animate: true
    });
  }

  window.__cmd = function (command) {
    if (command.type === 'markers') {
      markerLayer.clearLayers();
      command.markers.forEach(function (marker) {
        L.marker([marker.latitude, marker.longitude], { icon: pinIcon(marker) })
          .on('click', function () { post({ type: 'marker', id: marker.id }); })
          .addTo(markerLayer);
      });
    } else if (command.type === 'user') {
      if (userMarker) { map.removeLayer(userMarker); userMarker = null; }
      if (command.location) {
        userMarker = L.circleMarker([command.location.latitude, command.location.longitude], {
          radius: 8, color: 'white', weight: 3, fillColor: '#4285F4', fillOpacity: 1
        }).addTo(map);
      }
    } else if (command.type === 'region') {
      var r = command.region;
      fit([[r.latitude - r.latitudeDelta / 2, r.longitude - r.longitudeDelta / 2],
           [r.latitude + r.latitudeDelta / 2, r.longitude + r.longitudeDelta / 2]],
          { top: 0, right: 0, bottom: 0, left: 0 });
    } else if (command.type === 'fit') {
      fit(command.coordinates.map(function (c) { return [c.latitude, c.longitude]; }), command.padding);
    }
  };

  map.on('moveend', reportRegion);
  post({ type: 'ready' });
  reportRegion();
</script>
</body>
</html>`;
}

const GeoapifyMap = forwardRef<GeoapifyMapHandle, Props>(function GeoapifyMap(
  { initialRegion, markers, userLocation, onMarkerPress, onRegionChangeComplete },
  ref,
) {
  const webView = useRef<Component<WebViewProps> & WebViewHandle>(null);
  const [ready, setReady] = useState(false);
  // Camera moves requested before the page has loaded run once it is ready.
  const pendingMove = useRef<Command | null>(null);
  // Only the first region builds the page; later changes go through the handle.
  const [html] = useState(() => buildHtml(initialRegion));
  const source = useMemo(() => ({ html }), [html]);

  const send = useCallback((command: Command) => {
    webView.current?.injectJavaScript(`window.__cmd(${JSON.stringify(command)});true;`);
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      animateToRegion: (region) => {
        const command: Command = { type: 'region', region };
        if (ready) send(command);
        else pendingMove.current = command;
      },
      fitToCoordinates: (coordinates, options) => {
        const command: Command = {
          type: 'fit',
          coordinates,
          padding: options?.edgePadding ?? { top: 0, right: 0, bottom: 0, left: 0 },
        };
        if (ready) send(command);
        else pendingMove.current = command;
      },
    }),
    [ready, send],
  );

  useEffect(() => {
    if (!ready) return;
    send({ type: 'markers', markers });
  }, [ready, markers, send]);

  useEffect(() => {
    if (!ready) return;
    send({ type: 'user', location: userLocation });
  }, [ready, userLocation, send]);

  const handleMessage = (event: WebViewMessageEvent) => {
    const message = JSON.parse(event.nativeEvent.data);
    if (message.type === 'ready') {
      setReady(true);
      if (pendingMove.current) {
        send(pendingMove.current);
        pendingMove.current = null;
      }
    } else if (message.type === 'region') onRegionChangeComplete(message.region);
    else if (message.type === 'marker') onMarkerPress(message.id);
  };

  return (
    <WebView
      ref={webView}
      style={styles.map}
      source={source}
      originWhitelist={['*']}
      onMessage={handleMessage}
      scrollEnabled={false}
      bounces={false}
      overScrollMode="never"
      setSupportMultipleWindows={false}
    />
  );
});

export default GeoapifyMap;

const styles = StyleSheet.create({
  map: { width: '100%', height: '100%', backgroundColor: '#e5e3df' },
});
