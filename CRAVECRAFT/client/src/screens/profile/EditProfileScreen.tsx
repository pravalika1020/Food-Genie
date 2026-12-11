import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { useAuthStore } from "../../store/authStore";

type EditProfileScreenProps = {
  navigation?: {
    goBack?: () => void;
  };
};

type EditableUser = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role?: string;
};

type AuthStoreWithSetUser = {
  setUser?: (user: EditableUser) => void;
};

const BLUE = "#1565C0";

const EditProfileScreen = ({
  navigation,
}: EditProfileScreenProps) => {
  const authStore = useAuthStore();

  const user = authStore.user;

  const setUser = (
    authStore as unknown as AuthStoreWithSetUser
  ).setUser;

  const [name, setName] = useState(
    user?.name || ""
  );

  const [email, setEmail] = useState(
    user?.email || ""
  );

  const [phone, setPhone] = useState(
    user?.phone || ""
  );

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) {
      return;
    }

    setName(user.name || "");
    setEmail(user.email || "");
    setPhone(user.phone || "");
  }, [user]);

  const validateForm = (): boolean => {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName) {
      Alert.alert(
        "Name Required",
        "Please enter your name."
      );
      return false;
    }

    if (trimmedName.length < 2) {
      Alert.alert(
        "Invalid Name",
        "Name should contain at least 2 characters."
      );
      return false;
    }

    if (!trimmedEmail) {
      Alert.alert(
        "Email Required",
        "Please enter your email address."
      );
      return false;
    }

    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(trimmedEmail)) {
      Alert.alert(
        "Invalid Email",
        "Please enter a valid email address."
      );
      return false;
    }

    if (trimmedPhone) {
      const phoneDigits =
        trimmedPhone.replace(/\D/g, "");

      if (phoneDigits.length !== 10) {
        Alert.alert(
          "Invalid Phone",
          "Please enter a valid 10-digit phone number."
        );
        return false;
      }
    }

    return true;
  };

  const handleSave = () => {
    if (!user) {
      Alert.alert(
        "Login Required",
        "Please login to update your profile."
      );
      return;
    }

    if (!validateForm()) {
      return;
    }

    const updatedUser: EditableUser = {
      _id: user._id,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      role: user.role,
    };

    try {
      setSaving(true);

      if (setUser) {
        setUser(updatedUser);

        Alert.alert(
          "Profile Updated",
          "Your profile details have been updated successfully.",
          [
            {
              text: "OK",
              onPress: () => {
                navigation?.goBack?.();
              },
            },
          ]
        );
      } else {
        Alert.alert(
          "Profile Service",
          "Your profile screen is ready, but the authStore does not currently expose a setUser method. Connect the profile update API to persist these changes."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const firstLetter =
    name.trim().charAt(0).toUpperCase() || "C";

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation?.goBack?.()}
          >
            <Text style={styles.backText}>‹</Text>
          </TouchableOpacity>

          <Text style={styles.headerTitle}>
            Edit Profile
          </Text>

          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEmoji}>
            👤
          </Text>

          <Text style={styles.emptyTitle}>
            Login Required
          </Text>

          <Text style={styles.emptyText}>
            Please login to edit your profile.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={
          Platform.OS === "ios"
            ? "padding"
            : undefined
        }
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation?.goBack?.()}
          >
            <Text style={styles.backText}>‹</Text>
          </TouchableOpacity>

          <Text style={styles.headerTitle}>
            Edit Profile
          </Text>

          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}
        >
          {/* PROFILE PREVIEW */}
          <View style={styles.previewCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarLetter}>
                {firstLetter}
              </Text>
            </View>

            <View style={styles.previewInfo}>
              <Text
                style={styles.previewName}
                numberOfLines={1}
              >
                {name.trim() || "Your Name"}
              </Text>

              <Text
                style={styles.previewEmail}
                numberOfLines={1}
              >
                {email.trim() ||
                  "your@email.com"}
              </Text>
            </View>
          </View>

          {/* PERSONAL INFORMATION */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Personal Information
            </Text>

            <View style={styles.formCard}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>
                  Full Name
                </Text>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputIcon}>
                    👤
                  </Text>

                  <TextInput
                    value={name}
                    onChangeText={setName}
                    placeholder="Enter your name"
                    placeholderTextColor="#A0A5AA"
                    style={styles.input}
                    autoCapitalize="words"
                    maxLength={60}
                    editable={!saving}
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>
                  Email Address
                </Text>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputIcon}>
                    ✉️
                  </Text>

                  <TextInput
                    value={email}
                    onChangeText={setEmail}
                    placeholder="Enter your email"
                    placeholderTextColor="#A0A5AA"
                    style={styles.input}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    maxLength={100}
                    editable={!saving}
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>
                  Phone Number
                </Text>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputIcon}>
                    📱
                  </Text>

                  <Text style={styles.countryCode}>
                    +91
                  </Text>

                  <TextInput
                    value={phone}
                    onChangeText={(value) =>
                      setPhone(
                        value.replace(
                          /\D/g,
                          ""
                        ).slice(0, 10)
                      )
                    }
                    placeholder="10-digit mobile number"
                    placeholderTextColor="#A0A5AA"
                    style={styles.input}
                    keyboardType="phone-pad"
                    maxLength={10}
                    editable={!saving}
                  />
                </View>
              </View>
            </View>
          </View>

          {/* ACCOUNT INFORMATION */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Account Information
            </Text>

            <View style={styles.infoCard}>
              <View style={styles.infoRow}>
                <View style={styles.infoIcon}>
                  <Text>🆔</Text>
                </View>

                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>
                    User ID
                  </Text>

                  <Text
                    style={styles.infoValue}
                    numberOfLines={1}
                  >
                    {user._id}
                  </Text>
                </View>
              </View>

              <View style={styles.infoDivider} />

              <View style={styles.infoRow}>
                <View style={styles.infoIcon}>
                  <Text>🔐</Text>
                </View>

                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>
                    Account Type
                  </Text>

                  <Text style={styles.infoValue}>
                    {user.role
                      ? user.role
                          .charAt(0)
                          .toUpperCase() +
                        user.role.slice(1)
                      : "Customer"}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* SECURITY */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Security
            </Text>

            <TouchableOpacity
              style={styles.securityCard}
              activeOpacity={0.75}
              disabled={saving}
              onPress={() =>
                Alert.alert(
                  "Change Password",
                  "Password management can be connected to the existing reset-password flow."
                )
              }
            >
              <View style={styles.securityIcon}>
                <Text style={styles.securityEmoji}>
                  🔑
                </Text>
              </View>

              <View style={styles.securityContent}>
                <Text style={styles.securityTitle}>
                  Change Password
                </Text>

                <Text
                  style={styles.securitySubtitle}
                >
                  Keep your CraveCraft account secure
                </Text>
              </View>

              <Text style={styles.chevron}>
                ›
              </Text>
            </TouchableOpacity>
          </View>

          {/* SAVE */}
          <TouchableOpacity
            style={[
              styles.saveButton,
              saving && styles.disabledButton,
            ]}
            activeOpacity={0.85}
            disabled={saving}
            onPress={handleSave}
          >
            {saving ? (
              <>
                <ActivityIndicator
                  size="small"
                  color="#FFFFFF"
                />

                <Text
                  style={[
                    styles.saveButtonText,
                    styles.savingText,
                  ]}
                >
                  Saving...
                </Text>
              </>
            ) : (
              <Text style={styles.saveButtonText}>
                Save Changes
              </Text>
            )}
          </TouchableOpacity>

          {/* CANCEL */}
          <TouchableOpacity
            style={styles.cancelButton}
            activeOpacity={0.75}
            disabled={saving}
            onPress={() =>
              navigation?.goBack?.()
            }
          >
            <Text style={styles.cancelButtonText}>
              Cancel
            </Text>
          </TouchableOpacity>

          <Text style={styles.footerText}>
            Your profile information is used to
            provide a better CraveCraft experience.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F9FC",
  },

  keyboardContainer: {
    flex: 1,
  },

  header: {
    height: 60,
    paddingHorizontal: 15,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E8EC",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F0F5FA",
    alignItems: "center",
    justifyContent: "center",
  },

  backText: {
    marginTop: -4,
    fontSize: 35,
    lineHeight: 38,
    color: "#20252B",
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#20252B",
  },

  headerSpacer: {
    width: 40,
  },

  content: {
    padding: 15,
    paddingBottom: 35,
  },

  previewCard: {
    padding: 15,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E6EA",
    flexDirection: "row",
    alignItems: "center",
  },

  avatar: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: BLUE,
    alignItems: "center",
    justifyContent: "center",
  },

  avatarLetter: {
    fontSize: 25,
    fontWeight: "900",
    color: "#FFFFFF",
  },

  previewInfo: {
    flex: 1,
    marginLeft: 12,
  },

  previewName: {
    fontSize: 16,
    fontWeight: "900",
    color: "#20252B",
  },

  previewEmail: {
    marginTop: 4,
    fontSize: 10,
    color: "#777",
  },

  section: {
    marginTop: 20,
  },

  sectionTitle: {
    marginBottom: 9,
    fontSize: 15,
    fontWeight: "900",
    color: "#20252B",
  },

  formCard: {
    padding: 14,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E6EA",
  },

  inputGroup: {
    marginBottom: 15,
  },

  inputGroupLast: {
    marginBottom: 0,
  },

  inputLabel: {
    marginBottom: 7,
    fontSize: 10,
    fontWeight: "800",
    color: "#555",
  },

  inputContainer: {
    minHeight: 48,
    paddingHorizontal: 12,
    borderRadius: 9,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E0E5EA",
    flexDirection: "row",
    alignItems: "center",
  },

  inputIcon: {
    width: 25,
    fontSize: 15,
  },

  countryCode: {
    marginRight: 7,
    fontSize: 12,
    fontWeight: "800",
    color: "#555",
  },

  input: {
    flex: 1,
    minHeight: 46,
    paddingVertical: 0,
    fontSize: 12,
    color: "#20252B",
  },

  infoCard: {
    paddingHorizontal: 14,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E6EA",
  },

  infoRow: {
    minHeight: 62,
    flexDirection: "row",
    alignItems: "center",
  },

  infoIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#F2F6FA",
    alignItems: "center",
    justifyContent: "center",
  },

  infoContent: {
    flex: 1,
    marginLeft: 11,
  },

  infoLabel: {
    fontSize: 9,
    color: "#888",
  },

  infoValue: {
    marginTop: 3,
    fontSize: 11,
    fontWeight: "800",
    color: "#333",
  },

  infoDivider: {
    height: 1,
    marginLeft: 49,
    backgroundColor: "#EEF0F2",
  },

  securityCard: {
    minHeight: 70,
    paddingHorizontal: 13,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E6EA",
    flexDirection: "row",
    alignItems: "center",
  },

  securityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#EAF3FF",
    alignItems: "center",
    justifyContent: "center",
  },

  securityEmoji: {
    fontSize: 18,
  },

  securityContent: {
    flex: 1,
    marginLeft: 11,
  },

  securityTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: "#20252B",
  },

  securitySubtitle: {
    marginTop: 3,
    fontSize: 9,
    color: "#888",
  },

  chevron: {
    marginLeft: 8,
    fontSize: 25,
    fontWeight: "300",
    color: "#A0A7AE",
  },

  saveButton: {
    minHeight: 48,
    marginTop: 24,
    borderRadius: 10,
    backgroundColor: BLUE,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  saveButtonText: {
    fontSize: 13,
    fontWeight: "900",
    color: "#FFFFFF",
  },

  savingText: {
    marginLeft: 8,
  },

  cancelButton: {
    minHeight: 46,
    marginTop: 10,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DDE2E7",
    alignItems: "center",
    justifyContent: "center",
  },

  cancelButtonText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#555",
  },

  disabledButton: {
    opacity: 0.55,
  },

  footerText: {
    marginTop: 18,
    paddingHorizontal: 15,
    fontSize: 9,
    lineHeight: 14,
    color: "#A0A5AA",
    textAlign: "center",
  },

  emptyContainer: {
    flex: 1,
    paddingHorizontal: 30,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyEmoji: {
    fontSize: 55,
  },

  emptyTitle: {
    marginTop: 15,
    fontSize: 20,
    fontWeight: "900",
    color: "#20252B",
  },

  emptyText: {
    marginTop: 7,
    fontSize: 12,
    color: "#777",
    textAlign: "center",
  },
});

export default EditProfileScreen;