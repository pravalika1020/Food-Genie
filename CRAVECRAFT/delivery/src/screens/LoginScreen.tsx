import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface LoginScreenProps {
  navigation?: {
    navigate: (screen: string, params?: object) => void;
    replace?: (screen: string, params?: object) => void;
  };
}

const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = () => {
    const cleanPhone = phone.trim();

    if (!cleanPhone) {
      Alert.alert("Phone Required", "Please enter your phone number.");
      return;
    }

    if (!/^[0-9]{10}$/.test(cleanPhone)) {
      Alert.alert(
        "Invalid Phone Number",
        "Please enter a valid 10-digit phone number.",
      );
      return;
    }

    if (!password.trim()) {
      Alert.alert("Password Required", "Please enter your password.");
      return;
    }

    setLoading(true);

    setTimeout(() => {
      setLoading(false);

      navigation?.replace?.("Home");
    }, 700);
  };

  const handleForgotPassword = () => {
    navigation?.navigate("ForgotPassword");
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoEmoji}>🚴</Text>
          </View>

          <Text style={styles.brandName}>CraveCraft</Text>
          <Text style={styles.brandSubtitle}>Delivery Partner</Text>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.title}>Welcome Back</Text>

          <Text style={styles.subtitle}>
            Login to manage your deliveries
          </Text>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Phone Number</Text>

            <View style={styles.inputWrapper}>
              <Text style={styles.prefix}>+91</Text>

              <TextInput
                style={styles.phoneInput}
                placeholder="Enter 10-digit phone number"
                placeholderTextColor="#9CA3AF"
                value={phone}
                onChangeText={(value) =>
                  setPhone(value.replace(/[^0-9]/g, "").slice(0, 10))
                }
                keyboardType="phone-pad"
                maxLength={10}
                editable={!loading}
              />
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Password</Text>

            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Enter your password"
                placeholderTextColor="#9CA3AF"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                editable={!loading}
              />

              <TouchableOpacity
                style={styles.showButton}
                onPress={() => setShowPassword(!showPassword)}
                disabled={loading}
                activeOpacity={0.7}
              >
                <Text style={styles.showText}>
                  {showPassword ? "Hide" : "Show"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={styles.forgotButton}
            onPress={handleForgotPassword}
            disabled={loading}
            activeOpacity={0.7}
          >
            <Text style={styles.forgotText}>Forgot Password?</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.loginButton,
              loading && styles.loginButtonDisabled,
            ]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.loginButtonText}>Login</Text>
            )}
          </TouchableOpacity>

          <View style={styles.securityBox}>
            <Text style={styles.securityIcon}>🔒</Text>

            <Text style={styles.securityText}>
              Your account information is securely protected.
            </Text>
          </View>
        </View>

        <Text style={styles.footerText}>
          CraveCraft Delivery Partner App
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 30,
    justifyContent: "center",
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 28,
  },
  logoCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "#1976D2",
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.15,
    shadowRadius: 5,
  },
  logoEmoji: {
    fontSize: 38,
  },
  brandName: {
    color: "#1976D2",
    fontSize: 28,
    fontWeight: "800",
    marginTop: 12,
  },
  brandSubtitle: {
    color: "#6B7280",
    fontSize: 14,
    marginTop: 3,
  },
  formCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    elevation: 2,
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 5,
  },
  title: {
    color: "#1F2937",
    fontSize: 24,
    fontWeight: "800",
  },
  subtitle: {
    color: "#6B7280",
    fontSize: 13,
    marginTop: 5,
    marginBottom: 24,
  },
  inputContainer: {
    marginBottom: 18,
  },
  label: {
    color: "#374151",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 7,
  },
  inputWrapper: {
    minHeight: 50,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
  },
  prefix: {
    color: "#374151",
    fontSize: 15,
    fontWeight: "600",
    paddingLeft: 14,
    paddingRight: 7,
  },
  phoneInput: {
    flex: 1,
    height: 50,
    color: "#1F2937",
    fontSize: 14,
    paddingHorizontal: 8,
  },
  passwordInput: {
    flex: 1,
    height: 50,
    color: "#1F2937",
    fontSize: 14,
    paddingHorizontal: 14,
  },
  showButton: {
    paddingHorizontal: 14,
    height: 50,
    justifyContent: "center",
  },
  showText: {
    color: "#1976D2",
    fontSize: 12,
    fontWeight: "700",
  },
  forgotButton: {
    alignSelf: "flex-end",
    marginTop: -5,
    marginBottom: 20,
  },
  forgotText: {
    color: "#1976D2",
    fontSize: 13,
    fontWeight: "600",
  },
  loginButton: {
    minHeight: 52,
    borderRadius: 10,
    backgroundColor: "#1976D2",
    alignItems: "center",
    justifyContent: "center",
  },
  loginButtonDisabled: {
    opacity: 0.7,
  },
  loginButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  securityBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 10,
    padding: 12,
    marginTop: 18,
  },
  securityIcon: {
    fontSize: 17,
    marginRight: 8,
  },
  securityText: {
    flex: 1,
    color: "#6B7280",
    fontSize: 11,
    lineHeight: 16,
  },
  footerText: {
    textAlign: "center",
    color: "#9CA3AF",
    fontSize: 11,
    marginTop: 22,
  },
});

export default LoginScreen;