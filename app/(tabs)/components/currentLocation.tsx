import { ActivityIndicator, StyleSheet, TouchableOpacity } from "react-native";
import AntDesign from '@react-native-vector-icons/ant-design'

type Props = {
    onPress: () => void;
    loading?: boolean;
};

export default function CurrentLocation({ onPress, loading = false }: Props){

    return(
        <TouchableOpacity
            style={styles.button}
            onPress={onPress}
            disabled={loading}
            accessibilityLabel="Center map on my location"
        >
            {loading
                ? <ActivityIndicator color='white'/>
                : <AntDesign name="compass" color='white' size={32}/>}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    button:{
        position:'absolute',
        bottom:24,
        right:20,
        width:56,
        height:56,
        borderRadius:28,
        backgroundColor:'#596CFF',
        alignItems:'center',
        justifyContent:'center',
        elevation:4,
        shadowColor:'#000',
        shadowOpacity:0.25,
        shadowRadius:4,
        shadowOffset:{ width:0, height:2 },
    },
});