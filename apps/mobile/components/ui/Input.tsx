import React, { forwardRef, useCallback } from 'react';
import { View, Text, TextInput, StyleSheet, TextInputProps } from 'react-native';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ErrorMessage } from './ErrorMessage';

interface InputProps extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
  mask?: string;
  maskChar?: string | null;
  rightIcon?: React.ReactNode;
  required?: boolean;
}

const formatCep = (value: string): string => {
  const numbers = value.replace(/\D/g, '');
  if (numbers.length <= 5) {
    return numbers;
  }
  return `${numbers.slice(0, 5)}-${numbers.slice(5, 8)}`;
};

export const Input = forwardRef<TextInput, InputProps>(
  ({ label, error, mask, maskChar = null, required, rightIcon, value, onChangeText, ...props }, ref) => {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];

    const inputStyles = [
      styles.input,
      {
        borderColor: error ? colors.error[500] : colors.gray[300],
        color: colors.text,
        backgroundColor: props.editable === false ? colors.gray[100] : '#fff',
      },
      ...(error ? [{ borderColor: colors.error[500] }] : []),
      ...(rightIcon ? [styles.inputWithIcon] : []),
    ];

    const handleChangeText = useCallback((text: string) => {
      let formattedText = text;
      
      if (mask === '99999-999') {
        formattedText = formatCep(text);
      }
      
      onChangeText?.(formattedText);
    }, [mask, onChangeText]);

    const inputElement = (
      <TextInput
        ref={ref}
        style={inputStyles}
        placeholderTextColor={colors.gray[400]}
        value={value?.toString() || ''}
        onChangeText={handleChangeText}
        {...props}
      />
    );

    return (
      <View style={styles.container}>
        <Text style={[styles.label, { color: colors.text }]}>
          {label}
          {required && <Text style={{ color: colors.error[500] }}> *</Text>}
        </Text>
        <View style={styles.inputWrapper}>
          {inputElement}
          {rightIcon && <View style={styles.rightIcon}>{rightIcon}</View>}
        </View>
        <ErrorMessage message={error} />
      </View>
    );
  }
);

Input.displayName = 'Input';

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 6,
  },
  inputWrapper: {
    position: 'relative',
  },
  input: {
    width: '100%',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderRadius: 8,
    fontSize: 16,
    minHeight: 44,
  },
  inputWithIcon: {
    paddingRight: 40,
  },
  rightIcon: {
    position: 'absolute',
    right: 12,
    top: 12,
    zIndex: 1,
  },
});

