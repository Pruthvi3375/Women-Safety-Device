import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet, ViewStyle, TextStyle, StyleProp } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

type Variant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  fullWidth?: boolean;
}

export function Button({
  title, onPress, variant = 'primary', size = 'md',
  loading = false, disabled = false, style, textStyle, fullWidth = true,
}: ButtonProps) {
  const { colors } = useTheme();

  const sizeStyles: Record<Size, { paddingVertical: number; paddingHorizontal: number; borderRadius: number }> = {
    sm: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8 },
    md: { paddingVertical: 14, paddingHorizontal: 20, borderRadius: 12 },
    lg: { paddingVertical: 18, paddingHorizontal: 24, borderRadius: 14 },
  };

  const textSizes: Record<Size, number> = { sm: 13, md: 15, lg: 17 };

  const variantStyles: Record<Variant, { bg: string; text: string; border?: string }> = {
    primary: { bg: colors.primary, text: '#FFFFFF' },
    secondary: { bg: colors.surfaceSecondary, text: colors.textPrimary },
    outline: { bg: 'transparent', text: colors.primary, border: colors.primary },
    danger: { bg: colors.error, text: '#FFFFFF' },
    ghost: { bg: 'transparent', text: colors.textSecondary },
  };

  const { bg, text, border } = variantStyles[variant];
  const { paddingVertical, paddingHorizontal, borderRadius } = sizeStyles[size];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={[
        {
          backgroundColor: disabled ? colors.border : bg,
          paddingVertical, paddingHorizontal, borderRadius,
          borderWidth: border ? 1.5 : 0,
          borderColor: border,
          flexDirection: 'row',
          justifyContent: 'center',
          alignItems: 'center',
          opacity: disabled ? 0.6 : 1,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={text} size="small" />
      ) : (
        <Text style={[{ color: text, fontSize: textSizes[size], fontWeight: '700', letterSpacing: 0.3 }, textStyle]}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}
