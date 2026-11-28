import React from 'react';
import { Platform } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import CatalogScreen from '../screens/catalog/CatalogScreen';
import CameraDetailScreen from '../screens/catalog/CameraDetailScreen';
import CreateCameraScreen from '../screens/catalog/CreateCameraScreen';
import EditCameraScreen from '../screens/catalog/EditCameraScreen';
import { colors } from '../theme';

const Stack = createNativeStackNavigator();

export const stackScreenOptions = {
  headerStyle: {
    backgroundColor: Platform.OS === 'web' ? 'rgba(248, 246, 241, 0.94)' : colors.background,
    borderBottomWidth: Platform.OS === 'web' ? 1 : 0,
    borderBottomColor: colors.line,
  },
  headerShadowVisible: false,
  headerTintColor: colors.ink,
  headerTitleAlign: Platform.OS === 'web' ? 'left' : 'center',
  headerTitleStyle: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.2,
    color: colors.ink,
  },
  headerBackButtonDisplayMode: 'minimal',
  contentStyle: { backgroundColor: colors.background },
};

export default function CatalogNavigator() {
  return (
    <Stack.Navigator screenOptions={stackScreenOptions}>
      <Stack.Screen
        name="CatalogList"
        component={CatalogScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="CameraDetail"
        component={CameraDetailScreen}
        options={{ title: 'Detail Kamera' }}
      />
      <Stack.Screen
        name="CreateCamera"
        component={CreateCameraScreen}
        options={{ title: 'Tambah Kamera', presentation: 'modal' }}
      />
      <Stack.Screen
        name="EditCamera"
        component={EditCameraScreen}
        options={{ title: 'Edit Kamera', presentation: 'modal' }}
      />
    </Stack.Navigator>
  );
}
