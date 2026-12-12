import { useEffect, useRef, useState } from 'react';
import { Text, TextInput, TextInputProps, TouchableOpacity } from 'react-native';

import { AddressSuggestion, searchAddresses } from '@/lib/addressSearch';
import { formStyles as styles } from './shared';

type Props = TextInputProps & {
  value: string;
  onChangeText: (text: string) => void;
  onSelect?: (address: AddressSuggestion) => void;
  // A value set by the parent (e.g. from the device location) that should not trigger suggestions.
  filledValue?: string;
};

// Text input that suggests Danish addresses while typing.
export default function AddressAutofill({ value, onChangeText, onSelect, filledValue, ...inputProps }: Props) {
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const picked = useRef('');

  useEffect(() => {
    if (value === picked.current || value === filledValue) {
      setSuggestions([]);
      return;
    }
    let stale = false;
    const timer = setTimeout(() => {
      searchAddresses(value)
        .then((results) => !stale && setSuggestions(results))
        .catch(() => {});
    }, 300);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [value, filledValue]);

  return (
    <>
      <TextInput
        style={styles.input}
        placeholderTextColor="#596CFF80"
        autoCorrect={false}
        {...inputProps}
        value={value}
        onChangeText={onChangeText}
      />
      {suggestions.map((suggestion) => (
        <TouchableOpacity
          key={suggestion.text}
          style={styles.row}
          onPress={() => {
            picked.current = suggestion.text;
            setSuggestions([]);
            onChangeText(suggestion.text);
            onSelect?.(suggestion);
          }}>
          <Text style={styles.rowTitle}>{suggestion.text}</Text>
        </TouchableOpacity>
      ))}
    </>
  );
}
