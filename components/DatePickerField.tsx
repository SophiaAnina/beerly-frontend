import { useState } from 'react';
import { Platform, StyleProp, TextInput, TextStyle, TouchableOpacity, View } from 'react-native';
import DateTimePicker, { DatePickerOptions } from '@react-native-community/datetimepicker';

const DEFAULT_DATE = new Date(2000, 0, 1);

const formatDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const parseDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return DEFAULT_DATE;
  const date = new Date(`${value}T00:00:00`);
  return isNaN(date.getTime()) ? DEFAULT_DATE : date;
};

type Props = {
  /** Date formatted as YYYY-MM-DD, or an empty string when unset. */
  value: string;
  onChange: (value: string) => void;
  style?: StyleProp<TextStyle>;
  placeholder?: string;
  placeholderTextColor?: string;
  onFocus?: () => void;
};

export default function DatePickerField({
  value,
  onChange,
  style,
  placeholder = 'Select your date of birth',
  placeholderTextColor = '#596CFF80',
  onFocus,
}: Props) {
  const [showPicker, setShowPicker] = useState(false);

  // The native picker is unavailable on web, so fall back to typing the date.
  if (Platform.OS === 'web') {
    return (
      <TextInput
        style={style}
        placeholder='YYYY-MM-DD'
        placeholderTextColor={placeholderTextColor}
        onFocus={onFocus}
        value={value}
        onChangeText={onChange}
        maxLength={10}
      />
    );
  }

  const pickerOptions: DatePickerOptions = {
    value: parseDate(value),
    maximumDate: new Date(),
    display: Platform.OS === 'ios' ? 'spinner' : 'default',
    onValueChange: (_event, selectedDate) => {
      onChange(formatDate(selectedDate));
      // Android closes its dialog itself; iOS keeps the spinner until toggled off
      if (Platform.OS === 'android') setShowPicker(false);
    },
    onDismiss: () => setShowPicker(false),
  };

  return (
    <>
      {/* A read-only TextInput keeps the field looking exactly like the others. */}
      <TouchableOpacity onPress={() => setShowPicker((open) => !open)} accessibilityLabel={placeholder}>
        <View pointerEvents='none'>
          <TextInput
            style={style}
            placeholder={placeholder}
            placeholderTextColor={placeholderTextColor}
            value={value}
            editable={false}
          />
        </View>
      </TouchableOpacity>
      {showPicker && <DateTimePicker {...pickerOptions} mode='date' />}
    </>
  );
}
