import React, { useEffect } from "react";
import {
  ActivityIndicator,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from "react-native";

type SplashScreenProps = {
  onFinish?: () => void;
};

const SplashScreen = ({ onFinish }: SplashScreenProps) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onFinish?.();
    }, 2000);

    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.logoCircle}>
          <Text style={styles.logoIcon}>🍽️</Text>
        </View>

        <Text style={styles.logo}>CraveCraft</Text>

        <Text style={styles.tagline}>
          Crafted for your cravings
        </Text>

        <View style={styles.loaderContainer}>
          <ActivityIndicator
            size="small"
            color="#2563EB"
          />

          <Text style={styles.loadingText}>
            Preparing your food journey...
          </Text>
        </View>
      </View>

      <Text style={styles.footer}>
        Delicious food. Fair prices. Every order.
      </Text>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#2563EB",
  },

  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },

  logoCircle: {
    width: 100,
    height: 100,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 50,
    backgroundColor: "#FFFFFF",
  },

  logoIcon: {
    fontSize: 46,
  },

  logo: {
    marginTop: 22,
    color: "#FFFFFF",
    fontSize: 38,
    fontWeight: "800",
    letterSpacing: -1,
  },

  tagline: {
    marginTop: 8,
    color: "#DBEAFE",
    fontSize: 16,
    fontWeight: "500",
  },

  loaderContainer: {
    minWidth: 230,
    marginTop: 48,
    paddingVertical: 14,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
  },

  loadingText: {
    color: "#334155",
    fontSize: 13,
    fontWeight: "600",
  },

  footer: {
    marginBottom: 24,
    color: "#DBEAFE",
    fontSize: 12,
    textAlign: "center",
  },
});

export default SplashScreen;