import React from "react";
import {
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from "react-native";

const WelcomeScreen = () => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoIcon}>🍽️</Text>
          </View>

          <Text style={styles.logoText}>
            CraveCraft
          </Text>
        </View>

        <View style={styles.hero}>
          <Text style={styles.title}>
            Your cravings,{"\n"}
            crafted perfectly.
          </Text>

          <Text style={styles.subtitle}>
            Discover delicious food, exciting offers,
            and restaurants around you.
          </Text>
        </View>

        <View style={styles.actions}>
          <Pressable
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={styles.primaryButtonText}>
              Get Started
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={styles.secondaryButtonText}>
              I Already Have an Account
            </Text>
          </Pressable>
        </View>

        <Text style={styles.footer}>
          Delicious food. Fair prices. Every order.
        </Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 30,
    justifyContent: "space-between",
  },

  logoContainer: {
    alignItems: "center",
    paddingTop: 20,
  },

  logoCircle: {
    width: 82,
    height: 82,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 41,
    backgroundColor: "#DBEAFE",
  },

  logoIcon: {
    fontSize: 38,
  },

  logoText: {
    marginTop: 12,
    color: "#2563EB",
    fontSize: 30,
    fontWeight: "800",
  },

  hero: {
    alignItems: "center",
  },

  title: {
    color: "#0F172A",
    fontSize: 34,
    lineHeight: 42,
    fontWeight: "800",
    textAlign: "center",
  },

  subtitle: {
    maxWidth: 340,
    marginTop: 16,
    color: "#64748B",
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
  },

  actions: {
    width: "100%",
  },

  primaryButton: {
    height: 54,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    backgroundColor: "#2563EB",
  },

  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },

  secondaryButton: {
    height: 54,
    marginTop: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#2563EB",
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
  },

  secondaryButtonText: {
    color: "#2563EB",
    fontSize: 16,
    fontWeight: "700",
  },

  buttonPressed: {
    opacity: 0.75,
  },

  footer: {
    color: "#94A3B8",
    fontSize: 12,
    textAlign: "center",
  },
});

export default WelcomeScreen;