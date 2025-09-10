import React, { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { StyleSheet, TextInput, View, TouchableOpacity, Platform, ViewStyle } from 'react-native';
import { Search, X } from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';

type SearchBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  onClear?: () => void;
  placeholder?: string;
  onSubmit?: () => void;
  style?: ViewStyle;
  autoFocus?: boolean;
  editable?: boolean;
};

export interface SearchBarRef {
  focus: () => void;
  blur: () => void;
}

const SearchBar = forwardRef<SearchBarRef, SearchBarProps>(({
  value,
  onChangeText,
  onClear,
  placeholder = 'Search',
  onSubmit,
  style,
  autoFocus = false,
  editable = true,
}, ref) => {
  const inputRef = useRef<TextInput>(null);
  const [isFocused, setIsFocused] = useState(false);

  useImperativeHandle(ref, () => ({
    focus: () => inputRef.current?.focus(),
    blur: () => inputRef.current?.blur(),
  }));

  const handleClear = () => {
    onChangeText('');
    if (onClear) onClear();
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
  };

  return (
    <View style={[
      styles.container,
      isFocused && styles.focusedContainer,
      !editable && styles.disabledContainer,
      style
    ]}>
      <View style={styles.searchIcon}>
        <Search
          size={20}
          color={isFocused ? colors.primary : colors.text.secondary}
        />
      </View>
      <TextInput
        ref={inputRef}
        style={[
          styles.input,
          !editable && styles.disabledInput
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.text.light}
        returnKeyType="search"
        onSubmitEditing={onSubmit}
        onFocus={handleFocus}
        onBlur={handleBlur}
        clearButtonMode={Platform.OS === 'ios' ? 'while-editing' : 'never'}
        autoFocus={autoFocus}
        editable={editable}
        selectTextOnFocus={true}
      />
      {Platform.OS !== 'ios' && value.length > 0 && editable && (
        <TouchableOpacity style={styles.clearButton} onPress={handleClear}>
          <X size={18} color={colors.text.light} />
        </TouchableOpacity>
      )}
    </View>
  );
});

SearchBar.displayName = 'SearchBar';

export default SearchBar;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 52,
    borderWidth: 2,
    borderColor: colors.border,
    shadowColor: colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  focusedContainer: {
    borderColor: colors.primary,
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
    backgroundColor: colors.card,
    transform: [{ scale: 1.01 }],
  },
  disabledContainer: {
    backgroundColor: colors.surface,
    opacity: 0.6,
    borderColor: colors.border,
  },
  searchIcon: {
    marginRight: 12,
    padding: 2,
  },
  input: {
    ...typography.body,
    flex: 1,
    height: '100%',
    color: colors.text.primary,
    paddingVertical: 0,
    fontSize: 16,
    fontWeight: '400',
  },
  disabledInput: {
    color: colors.text.light,
  },
  clearButton: {
    padding: 8,
    borderRadius: 12,
    marginLeft: 8,
    backgroundColor: colors.surface,
  },
});