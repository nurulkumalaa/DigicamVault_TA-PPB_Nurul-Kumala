import React, { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import CatalogNavigator from './CatalogNavigator';
import ExploreNavigator from './ExploreNavigator';
import PresetNavigator from './PresetNavigator';
import FavoriteNavigator from './FavoriteNavigator';
import ProfileScreen from '../screens/profile/ProfileScreen';
import MobileTabBar from './MobileTabBar';
import SidebarTabBar from './SidebarTabBar';
import PwaStatusBar from '../components/PwaStatusBar';
import { useResponsive } from '../hooks/useResponsive';
import { layout } from '../theme';

const Tab = createBottomTabNavigator();

export default function RootNavigator() {
  const { showSidebar } = useResponsive();

  const renderTabBar = useCallback(
    (props) =>
      showSidebar ? <SidebarTabBar {...props} /> : <MobileTabBar {...props} />,
    [showSidebar],
  );

  return (
    <View style={styles.root}>
      <PwaStatusBar />
      <Tab.Navigator
        tabBar={renderTabBar}
        screenOptions={{
          headerShown: false,
          tabBarHideOnKeyboard: true,
          sceneStyle: showSidebar
            ? { paddingLeft: layout.sidebarWidth }
            : undefined,
        }}
      >
        <Tab.Screen
          name="CatalogTab"
          component={CatalogNavigator}
          options={{ title: 'Katalog' }}
        />
        <Tab.Screen
          name="ExploreTab"
          component={ExploreNavigator}
          options={{ title: 'Explore' }}
        />
        <Tab.Screen
          name="PresetTab"
          component={PresetNavigator}
          options={{ title: 'Preset' }}
        />
        <Tab.Screen
          name="FavoriteTab"
          component={FavoriteNavigator}
          options={{ title: 'Favorit' }}
        />
        <Tab.Screen
          name="ProfileTab"
          component={ProfileScreen}
          options={{ title: 'Profil' }}
        />
      </Tab.Navigator>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
