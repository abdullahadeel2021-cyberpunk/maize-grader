import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../utils/theme';

const SOCIAL_CONFIG = {
  google: { icon: 'logo-google', color: '#DB4437', label: 'Google' },
  facebook: { icon: 'logo-facebook', color: '#4267B2', label: 'Facebook' },
  twitter: { icon: 'logo-twitter', color: '#1DA1F2', label: 'Twitter' },
};

export default function SocialButton({ provider = 'google', onPress, style }) {
  const config = SOCIAL_CONFIG[provider] || SOCIAL_CONFIG.google;

  return (
    <TouchableOpacity
      style={[styles.button, style]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={[styles.iconContainer, { borderColor: config.color + '33' }]}>
        <Ionicons name={config.icon} size={22} color={config.color} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    ...SHADOW.small,
  },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
  },
});
