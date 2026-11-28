import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import FavoriteScreen from '../screens/favorite/FavoriteScreen';
import CameraDetailScreen from '../screens/catalog/CameraDetailScreen';
import EditCameraScreen from '../screens/catalog/EditCameraScreen';
import { stackScreenOptions } from './CatalogNavigator';

const Stack = createNativeStackNavigator();

export default function FavoriteNavigator() {
  return (
    <Stack.Navigator screenOptions={stackScreenOptions}>
      <Stack.Screen
        name="FavoriteList"
        component={FavoriteScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="CameraDetail"
        component={CameraDetailScreen}
        options={{ title: 'Detail Kamera' }}
      />
      <Stack.Screen
        name="EditCamera"
        component={EditCameraScreen}
        options={{ title: 'Edit Kamera', presentation: 'modal' }}
      />
    </Stack.Navigator>
  );
}
