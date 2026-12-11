import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

const OTPVerificationScreen = () => {
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const handleVerify = () => {
    const trimmedOtp = otp.trim();

    if (!trimmedOtp) {
      Alert.alert(
        "OTP required",
        "Please enter the verification code."
      );
      return;
    }

    if (!/^\d{6}$/.test(trimmedOtp)) {
      Alert.alert(
        "Invalid OTP",
        "Please enter the 6-digit verification code."
      );
      return;
    }

    setLoading(true);

    setTimeout(() => {
      setLoading(false);

      Alert.alert(
        "Verification successful",
        "Your account has been verified."
      );
    }, 700);
  };

  const handleResend = () => {
    if (loading) {
      return;
    }

    Alert.alert(
      "OTP sent",
      "A new verification code has been requested."
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={
        Platform.OS === "ios"
          ? "padding"
          : undefined
      }
    >
      <View style={styles.content}>
        <Text style={styles.logo}>CraveCraft</Text>

        <Text style={styles.title}>
          Verify Your Account
        </Text>

        <Text style={styles.subtitle}>
          Enter the 6-digit verification code sent to
          your registered contact.
        </Text>

        <TextInput
          value={otp}
          onChangeText={(value) =>
            setOtp(
              value
                .replace(/[^0-9]/g, "")
                .slice(0, 6)
            )
          }
          placeholder="000000"
          placeholderTextColor="#94A3B8"
          keyboardType="number-pad"
          maxLength={6}
          editable={!loading}
          style={styles.otpInput}
        />

        <Pressable
          onPress={handleVerify}
          disabled={loading}
          style={({ pressed }) => [
            styles.verifyButton,
            pressed && styles.buttonPressed,
            loading && styles.buttonDisabled,
          ]}
        >
          <Text style={styles.verifyButtonText}>
            {loading ? "Verifying..." : "Verify OTP"}
          </Text>
        </Pressable>

        <View style={styles.resendContainer}>
          <Text style={styles.resendLabel}>
            Didn't receive the code?
          </Text>

          <Pressable
            onPress={handleResend}
            disabled={loading}
          >
            <Text style={styles.resendText}>
              Resend OTP
            </Text>
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  content: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
  },

  logo: {
    marginBottom: 28,
    color: "#2563EB",
    fontSize: 32,
    fontWeight: "800",
    textAlign: "center",
  },

  title: {
    color: "#0F172A",
    fontSize: 27,
    fontWeight: "800",
    textAlign: "center",
  },

  subtitle: {
    marginTop: 10,
    marginBottom: 30,
    color: "#64748B",
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
  },

  otpInput: {
    height: 58,
    marginHorizontal: 20,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    color: "#0F172A",
    fontSize: 24,
    fontWeight: "700",
    letterSpacing: 8,
    textAlign: "center",
  },

  verifyButton: {
    height: 52,
    marginTop: 20,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: "#2563EB",
  },

  buttonPressed: {
    opacity: 0.8,
  },

  buttonDisabled: {
    opacity: 0.55,
  },

  verifyButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },

  resendContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
    marginTop: 24,
  },

  resendLabel: {
    color: "#64748B",
    fontSize: 14,
  },

  resendText: {
    color: "#2563EB",
    fontSize: 14,
    fontWeight: "700",
  },
});

export default OTPVerificationScreen;