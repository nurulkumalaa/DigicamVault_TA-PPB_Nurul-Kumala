import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import PresetListScreen from '../screens/presets/PresetListScreen';
import PresetDetailScreen from '../screens/presets/PresetDetailScreen';
import CreatePresetScreen from '../screens/presets/CreatePresetScreen';
import { stackScreenOptions } from './CatalogNavigator';

const Stack = createNativeStackNavigator();

export default function PresetNavigator() {
  return (
    <Stack.Navigator screenOptions={stackScreenOptions}>
      <Stack.Screen
        name="PresetList"
        component={PresetListScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="PresetDetail"
        component={PresetDetailScreen}
        options={{ title: 'Panduan Setting' }}
      />
      <Stack.Screen
        name="CreatePreset"
        component={CreatePresetScreen}
        options={{ title: 'Tambah Preset', presentation: 'modal' }}
      />
    </Stack.Navigator>
  );
}
