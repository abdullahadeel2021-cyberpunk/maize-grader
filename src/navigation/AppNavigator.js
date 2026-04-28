import React, { useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import LoginScreen from '../screens/LoginScreen';
import SignUpScreen from '../screens/SignUpScreen';
import ScanScreen from '../screens/ScanScreen';
import HistoryScreen from '../screens/HistoryScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { COLORS, FONTS, SHADOW } from '../utils/theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function CustomTabBar({ state, descriptors, navigation }) {
  return (
    <View style={styles.tabBar}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const isFocused = state.index === index;

        const icons = {
          Scan: isFocused ? 'scan' : 'scan-outline',
          History: isFocused ? 'time' : 'time-outline',
          Profile: isFocused ? 'person' : 'person-outline',
        };

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        const isScan = route.name === 'Scan';

        return (
          <TouchableOpacity
            key={route.key}
            onPress={onPress}
            style={[styles.tabItem, isScan && styles.scanTabItem]}
            activeOpacity={0.8}
          >
            {isScan ? (
              <View style={styles.scanButton}>
                <Ionicons name="scan" size={26} color={COLORS.white} />
              </View>
            ) : (
              <>
                <Ionicons
                  name={icons[route.name]}
                  size={22}
                  color={isFocused ? COLORS.primary : COLORS.textLight}
                />
                <Text
                  style={[
                    styles.tabLabel,
                    { color: isFocused ? COLORS.primary : COLORS.textLight },
                  ]}
                >
                  {route.name}
                </Text>
              </>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function MainTabs({ route }) {
  const { user } = route.params || {};
  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
      initialRouteName="Scan"
    >
      <Tab.Screen name="History" component={HistoryScreen} initialParams={{ user }} />
      <Tab.Screen name="Scan" component={ScanScreen} initialParams={{ user }} />
      <Tab.Screen name="Profile" component={ProfileScreen} initialParams={{ user }} />
    </Tab.Navigator>
  );
}

export default function AppNavigator({ initialSession }) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!initialSession ? (
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="SignUp" component={SignUpScreen} />
        </>
      ) : null}
      <Stack.Screen name="Main" component={MainTabs} />
      {initialSession ? null : null}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    paddingBottom: 20,
    paddingTop: 10,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    ...SHADOW.small,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  scanTabItem: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanButton: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -28,
    ...SHADOW.medium,
  },
  tabLabel: {
    fontSize: FONTS.sizes.xs,
    fontWeight: FONTS.weights.medium,
  },
});
