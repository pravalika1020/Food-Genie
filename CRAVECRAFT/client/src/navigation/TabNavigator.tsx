import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { View, Text } from "react-native";

const Tab = createBottomTabNavigator();

const PlaceholderScreen = ({ title }: { title: string }) => {
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text style={{ fontSize: 22, fontWeight: "700" }}>
        {title}
      </Text>
    </View>
  );
};

const HomeScreen = () => (
  <PlaceholderScreen title="CraveCraft Home" />
);

const SearchScreen = () => (
  <PlaceholderScreen title="Search Food" />
);

const OrdersScreen = () => (
  <PlaceholderScreen title="My Orders" />
);

const ProfileScreen = () => (
  <PlaceholderScreen title="Profile" />
);

const TabNavigator = () => {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#2563EB",
        tabBarInactiveTintColor: "#64748B",
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
      />

      <Tab.Screen
        name="Search"
        component={SearchScreen}
      />

      <Tab.Screen
        name="Orders"
        component={OrdersScreen}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
      />
    </Tab.Navigator>
  );
};

export default TabNavigator;