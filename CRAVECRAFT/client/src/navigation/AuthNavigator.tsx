import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

const Stack = createNativeStackNavigator();

const AuthNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="Login"
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen
        name="Login"
        component={PlaceholderScreen}
      />

      <Stack.Screen
        name="Register"
        component={PlaceholderScreen}
      />

      <Stack.Screen
        name="ForgotPassword"
        component={PlaceholderScreen}
      />
    </Stack.Navigator>
  );
};

const PlaceholderScreen = () => {
  return null;
};

export default AuthNavigator;