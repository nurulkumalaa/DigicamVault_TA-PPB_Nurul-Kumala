import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ExploreScreen from '../screens/explore/ExploreScreen';
import MoodDetailScreen from '../screens/explore/MoodDetailScreen';
import CameraDetailScreen from '../screens/catalog/CameraDetailScreen';
import EditCameraScreen from '../screens/catalog/EditCameraScreen';
import PresetDetailScreen from '../screens/presets/PresetDetailScreen';
import { stackScreenOptions } from './CatalogNavigator';

const Stack = createNativeStackNavigator();

export default function ExploreNavigator() {
  return (
    <Stack.Navigator screenOptions={stackScreenOptions}>
      <Stack.Screen
        name="ExploreHome"
        component={ExploreScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="MoodDetail"
        component={MoodDetailScreen}
        options={({ route }) => ({
          title: route.params?.mood?.title ?? 'Eksplor Mood',
        })}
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
      <Stack.Screen
        name="PresetDetail"
        component={PresetDetailScreen}
        options={{ title: 'Panduan Setting' }}
      />
    </Stack.Navigator>
  );
}
