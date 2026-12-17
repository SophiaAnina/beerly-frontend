import { useEffect, useRef, useState } from 'react';
import { Alert, LayoutChangeEvent, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { useAuth } from '@/context/auth';
import { api, ApiError } from '@/lib/api';

export const formStyles = StyleSheet.create({
  card: { backgroundColor: 'white', borderRadius: 20, padding: 20 },
  label: { fontWeight: 'bold', color: 'black', marginTop: 15, marginBottom: 5 },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    backgroundColor: '#f9f9f9',
    fontSize: 14,
    paddingHorizontal: 15,
    paddingVertical: 10,
    color: 'black',
  },
  commentInput: { minHeight: 80, textAlignVertical: 'top' },
  counter: { alignSelf: 'flex-end', color: 'grey', fontSize: 12, marginTop: 4 },
  muted: { color: 'grey', marginTop: 10 },
  row: { borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 12, marginTop: 8 },
  rowSelected: { backgroundColor: '#596CFF', borderColor: '#596CFF' },
  rowTitle: { fontWeight: '700', color: 'black' },
  rowSubtitle: { color: 'grey', fontSize: 12 },
  selectedText: { color: 'white' },
  link: { color: '#596CFF', fontWeight: '700', textDecorationLine: 'underline', marginTop: 14 },
  button: { backgroundColor: '#596CFF', paddingVertical: 16, borderRadius: 20, marginTop: 30 },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { textAlign: 'center', color: 'white', fontSize: 14, fontWeight: '700' },
});

// Returns an onLayout handler for a revealed step; it reports the step's offset once per selected key.
export function useRevealOnLayout(key: string | null, onReveal?: (y: number) => void) {
  const revealedKey = useRef<string | null>(null);
  useEffect(() => {
    if (!key) revealedKey.current = null;
  }, [key]);

  return (event: LayoutChangeEvent) => {
    if (!key || revealedKey.current === key) return;
    revealedKey.current = key;
    onReveal?.(event.nativeEvent.layout.y);
  };
}

type StarRatingProps = { value: number; onChange: (value: number) => void };

export function StarRating({ value, onChange }: StarRatingProps) {
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <TouchableOpacity key={star} onPress={() => onChange(star)} accessibilityLabel={`${star} stars`}>
          <Text style={{ fontSize: 40, color: star <= value ? '#FFB400' : '#ddd' }}>★</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

type ChipSelectProps = {
  options: { id: string; name: string }[];
  selected: string[];
  onToggle: (id: string) => void;
};

export function ChipSelect({ options, selected, onToggle }: ChipSelectProps) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {options.map((option) => {
        const isSelected = selected.includes(option.id);
        return (
          <TouchableOpacity
            key={option.id}
            style={{
              borderWidth: 1,
              borderColor: '#596CFF',
              borderRadius: 20,
              paddingVertical: 6,
              paddingHorizontal: 14,
              backgroundColor: isSelected ? '#596CFF' : 'transparent',
            }}
            onPress={() => onToggle(option.id)}>
            <Text style={{ color: isSelected ? 'white' : '#596CFF', fontWeight: '600', fontSize: 13 }}>{option.name}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export const toggleId = (ids: string[], id: string) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);

// Looks up the signed-in user's id (the backend takes the author from the request body), runs the
// submission and handles expired sessions and errors the same way for every review form.
export function useReviewSubmit() {
  const { token, signOut } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const submit = async (run: (userId: string) => Promise<void>, onDone: () => void) => {
    if (!token) return;
    setSubmitting(true);
    try {
      await run(await api.getMyUserId(token));
      onDone();
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        await signOut();
        return;
      }
      Alert.alert('Error', error instanceof Error ? error.message : 'Could not submit review');
    } finally {
      setSubmitting(false);
    }
  };

  return { submitting, submit };
}
