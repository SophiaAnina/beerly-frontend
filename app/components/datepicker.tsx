import { StyleSheet,  TouchableOpacity,} from 'react-native';
import { Text, View } from '@/components/Themed';
import { useState, useEffect } from 'react';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import Ionicons from '@react-native-vector-icons/ionicons';

export default function DatePicker(){   
    const[dateOfBirth,setDateOfBirth]=useState("")
    const openDatePicker = () => {
    DateTimePickerAndroid.open({
      value: dateOfBirth ? new Date(`${dateOfBirth}T00:00:00`) : new Date(2000, 0, 1),
      mode: 'date',
      maximumDate: new Date(),
      onChange: (event, selectedDate) => {
        if (event.type !== 'set' || !selectedDate) return;
        const year = selectedDate.getFullYear();
        const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
        const day = String(selectedDate.getDate()).padStart(2, '0');
        setDateOfBirth(`${year}-${month}-${day}`);
      },
    });
  };
 
    return (

      <TouchableOpacity onPress={openDatePicker} style={styles.button}>
        <Ionicons name="calendar-clear-outline" size={24} color="black" />
      </TouchableOpacity>
   
  );
}

const styles = StyleSheet.create({

 button:{
  marginVertical:'auto'
 }


 

});
