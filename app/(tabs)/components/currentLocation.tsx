import { SymbolView } from "expo-symbols";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { LocationStatus } from "@/lib/useUserLocation";

type Props = {
    status: LocationStatus;
    onPress: () => void;
};



export default function CurrentLocation({ status, onPress }: Props){
   

    return(
        <View style={styles.container} pointerEvents='box-none'>
           
            <TouchableOpacity style={styles.button} onPress={onPress} accessibilityLabel='Center map on my position'>
                <SymbolView
                    name={{
                        ios: 'location.fill',
                        android: 'my_location',
                        web: 'my_location',
                    }}
                    tintColor='white'
                    size={28}
                />
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        zIndex: 50,
        right: 16,
        bottom: 24,
        alignItems: 'flex-end',
        gap: 10,
    },
    status: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: 'white',
        borderRadius: 20,
        paddingVertical: 6,
        paddingHorizontal: 12,
        boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.2)',
    },
    dot: {
        width: 10,
        height: 10,
        borderRadius: 5,
    },
    statusText: {
        color: 'black',
        fontSize: 12,
        fontWeight: '600',
    },
    button: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#596CFF',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.3)',
    },
});
