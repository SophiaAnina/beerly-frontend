import { TouchableOpacity } from "react-native";
import AntDesign from '@react-native-vector-icons/ant-design'
export default function CurrentLocation(){

    return(
        <TouchableOpacity>
            <AntDesign name="compass" color='white'/>
        </TouchableOpacity>
    );
}