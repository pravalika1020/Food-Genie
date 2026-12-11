import React, { useState } from "react";
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type SettingsScreenProps = {
  navigation?: {
    goBack?: () => void;
    navigate?: (
      screen: string,
      params?: unknown
    ) => void;
  };
};

const BLUE = "#1565C0";

const SettingsScreen = ({
  navigation,
}: SettingsScreenProps) => {
  const [pushNotifications, setPushNotifications] =
    useState(true);

  const [orderUpdates, setOrderUpdates] =
    useState(true);

  const [offers, setOffers] =
    useState(true);

  const [aiSuggestions, setAiSuggestions] =
    useState(true);

  const [locationServices, setLocationServices] =
    useState(true);

  const [darkMode, setDarkMode] =
    useState(false);

  const showComingSoon = (feature: string) => {
    Alert.alert(
      feature,
      `${feature} settings will be available in a future update.`
    );
  };

  const handleClearCache = () => {
    Alert.alert(
      "Clear Cache",
      "Temporary app data will be cleared. Your account and orders will not be affected.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Clear",
          onPress: () => {
            Alert.alert(
              "Cache Cleared",
              "Temporary data has been cleared successfully."
            );
          },
        },
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete Account",
      "Account deletion is permanent. Your profile, saved addresses and other account data may be removed.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Continue",
          style: "destructive",
          onPress: () => {
            Alert.alert(
              "Account Deletion",
              "Please contact CraveCraft support to complete account deletion."
            );
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          activeOpacity={0.8}
          onPress={() => navigation?.goBack?.()}
        >
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          Settings
        </Text>

        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <SectionTitle title="Notifications" />

        <View style={styles.card}>
          <SettingSwitch
            icon="🔔"
            title="Push Notifications"
            subtitle="Receive important CraveCraft notifications"
            value={pushNotifications}
            onValueChange={setPushNotifications}
          />

          <Divider />

          <SettingSwitch
            icon="📦"
            title="Order Updates"
            subtitle="Get updates about your orders and delivery"
            value={orderUpdates}
            onValueChange={setOrderUpdates}
          />

          <Divider />

          <SettingSwitch
            icon="🎁"
            title="Offers & Discounts"
            subtitle="Receive deals, coupons and special offers"
            value={offers}
            onValueChange={setOffers}
          />

          <Divider />

          <SettingSwitch
            icon="🤖"
            title="AI Recommendations"
            subtitle="Get personalized food suggestions"
            value={aiSuggestions}
            onValueChange={setAiSuggestions}
          />
        </View>

        <SectionTitle title="App Preferences" />

        <View style={styles.card}>
          <SettingSwitch
            icon="📍"
            title="Location Services"
            subtitle="Use your location for nearby restaurants"
            value={locationServices}
            onValueChange={setLocationServices}
          />

          <Divider />

          <SettingSwitch
            icon="🌙"
            title="Dark Mode"
            subtitle="Use a darker appearance throughout the app"
            value={darkMode}
            onValueChange={setDarkMode}
          />
        </View>

        <SectionTitle title="Account & Privacy" />

        <View style={styles.card}>
          <SettingRow
            icon="🔐"
            title="Privacy"
            subtitle="Manage your privacy preferences"
            onPress={() =>
              showComingSoon("Privacy Settings")
            }
          />

          <Divider />

          <SettingRow
            icon="🛡️"
            title="Security"
            subtitle="Manage account security"
            onPress={() =>
              showComingSoon("Security Settings")
            }
          />

          <Divider />

          <SettingRow
            icon="📄"
            title="Terms & Conditions"
            subtitle="Read CraveCraft terms"
            onPress={() =>
              showComingSoon("Terms & Conditions")
            }
          />

          <Divider />

          <SettingRow
            icon="🔒"
            title="Privacy Policy"
            subtitle="Read our privacy policy"
            onPress={() =>
              showComingSoon("Privacy Policy")
            }
          />
        </View>

        <SectionTitle title="App" />

        <View style={styles.card}>
          <SettingRow
            icon="🧹"
            title="Clear Cache"
            subtitle="Remove temporary app data"
            onPress={handleClearCache}
          />

          <Divider />

          <SettingRow
            icon="⭐"
            title="Rate CraveCraft"
            subtitle="Tell us what you think about the app"
            onPress={() =>
              showComingSoon("Rate CraveCraft")
            }
          />

          <Divider />

          <SettingRow
            icon="💬"
            title="Contact Support"
            subtitle="Get help from CraveCraft support"
            onPress={() =>
              navigation?.navigate?.("Support")
            }
          />
        </View>

        <SectionTitle title="Danger Zone" />

        <View style={styles.card}>
          <TouchableOpacity
            style={styles.dangerRow}
            activeOpacity={0.8}
            onPress={handleDeleteAccount}
          >
            <View style={styles.dangerIcon}>
              <Text style={styles.rowIcon}>
                🗑️
              </Text>
            </View>

            <View style={styles.rowContent}>
              <Text style={styles.dangerTitle}>
                Delete Account
              </Text>

              <Text style={styles.rowSubtitle}>
                Permanently delete your CraveCraft account
              </Text>
            </View>

            <Text style={styles.arrow}>
              ›
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoText}>
              C
            </Text>
          </View>

          <Text style={styles.brandName}>
            CraveCraft
          </Text>

          <Text style={styles.version}>
            Version 1.0.0
          </Text>

          <Text style={styles.footerText}>
            Food you love. Delivered with care.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

type SectionTitleProps = {
  title: string;
};

const SectionTitle = ({
  title,
}: SectionTitleProps) => {
  return (
    <Text style={styles.sectionTitle}>
      {title}
    </Text>
  );
};

type SettingSwitchProps = {
  icon: string;
  title: string;
  subtitle: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
};

const SettingSwitch = ({
  icon,
  title,
  subtitle,
  value,
  onValueChange,
}: SettingSwitchProps) => {
  return (
    <View style={styles.settingRow}>
      <View style={styles.settingIcon}>
        <Text style={styles.rowIcon}>
          {icon}
        </Text>
      </View>

      <View style={styles.rowContent}>
        <Text style={styles.rowTitle}>
          {title}
        </Text>

        <Text style={styles.rowSubtitle}>
          {subtitle}
        </Text>
      </View>

      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{
          false: "#D4D8DC",
          true: "#A8C9ED",
        }}
        thumbColor={
          value ? BLUE : "#F5F5F5"
        }
      />
    </View>
  );
};

type SettingRowProps = {
  icon: string;
  title: string;
  subtitle: string;
  onPress: () => void;
};

const SettingRow = ({
  icon,
  title,
  subtitle,
  onPress,
}: SettingRowProps) => {
  return (
    <TouchableOpacity
      style={styles.settingRow}
      activeOpacity={0.75}
      onPress={onPress}
    >
      <View style={styles.settingIcon}>
        <Text style={styles.rowIcon}>
          {icon}
        </Text>
      </View>

      <View style={styles.rowContent}>
        <Text style={styles.rowTitle}>
          {title}
        </Text>

        <Text style={styles.rowSubtitle}>
          {subtitle}
        </Text>
      </View>

      <Text style={styles.arrow}>
        ›
      </Text>
    </TouchableOpacity>
  );
};

const Divider = () => (
  <View style={styles.divider} />
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F9FC",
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

  sectionTitle: {
    marginTop: 10,
    marginBottom: 9,
    marginLeft: 3,
    fontSize: 13,
    fontWeight: "900",
    color: "#555",
  },

  card: {
    overflow: "hidden",
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E6EA",
  },

  settingRow: {
    minHeight: 72,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
  },

  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F0F5FA",
    alignItems: "center",
    justifyContent: "center",
  },

  rowIcon: {
    fontSize: 18,
  },

  rowContent: {
    flex: 1,
    marginLeft: 11,
    paddingRight: 8,
  },

  rowTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: "#252A2F",
  },

  rowSubtitle: {
    marginTop: 3,
    fontSize: 9,
    lineHeight: 13,
    color: "#888",
  },

  arrow: {
    fontSize: 25,
    color: "#A0A5AA",
  },

  divider: {
    height: 1,
    marginLeft: 63,
    backgroundColor: "#EEF0F2",
  },

  dangerRow: {
    minHeight: 72,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
  },

  dangerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FFF0F0",
    alignItems: "center",
    justifyContent: "center",
  },

  dangerTitle: {
    fontSize: 12,
    fontWeight: "900",
    color: "#D32F2F",
  },

  footer: {
    alignItems: "center",
    paddingTop: 30,
    paddingBottom: 15,
  },

  logoCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: BLUE,
    alignItems: "center",
    justifyContent: "center",
  },

  logoText: {
    fontSize: 20,
    fontWeight: "900",
    color: "#FFFFFF",
  },

  brandName: {
    marginTop: 7,
    fontSize: 13,
    fontWeight: "900",
    color: "#333",
  },

  version: {
    marginTop: 3,
    fontSize: 9,
    color: "#999",
  },

  footerText: {
    marginTop: 7,
    fontSize: 9,
    color: "#AAA",
  },
});

export default SettingsScreen;