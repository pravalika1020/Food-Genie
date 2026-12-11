import React, { useCallback } from "react";
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";

import { useAuthStore } from "../../store/authStore";

type ProfileScreenProps = {
  navigation?: {
    navigate?: (
      screen: string,
      params?: unknown
    ) => void;
  };
};

const BLUE = "#1565C0";

const ProfileScreen = ({
  navigation,
}: ProfileScreenProps) => {
  const {
    user,
    isAuthenticated,
    logout,
  } = useAuthStore();

  useFocusEffect(
    useCallback(() => {
      // Profile data is already maintained by authStore.
    }, [])
  );

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout from CraveCraft?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Logout",
          style: "destructive",
          onPress: () => {
            void logout();
          },
        },
      ]
    );
  };

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>
            My Profile
          </Text>
        </View>

        <View style={styles.loginContainer}>
          <View style={styles.largeAvatar}>
            <Text style={styles.avatarText}>
              👤
            </Text>
          </View>

          <Text style={styles.loginTitle}>
            Login to CraveCraft
          </Text>

          <Text style={styles.loginDescription}>
            Login to manage your orders, addresses,
            favorites and account settings.
          </Text>

          <TouchableOpacity
            style={styles.primaryButton}
            activeOpacity={0.85}
            onPress={() =>
              navigation?.navigate?.("Login")
            }
          >
            <Text style={styles.primaryButtonText}>
              Login / Register
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const userName = user?.name || "CraveCraft User";
  const userEmail = user?.email || "No email added";
  const userPhone = user?.phone || "No phone added";

  const firstLetter =
    userName.trim().charAt(0).toUpperCase() || "C";

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>
            My Profile
          </Text>

          <TouchableOpacity
            style={styles.settingsButton}
            activeOpacity={0.8}
            onPress={() =>
              navigation?.navigate?.("Settings")
            }
          >
            <Text style={styles.settingsIcon}>
              ⚙️
            </Text>
          </TouchableOpacity>
        </View>

        {/* PROFILE CARD */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarLetter}>
              {firstLetter}
            </Text>
          </View>

          <View style={styles.profileInfo}>
            <Text
              style={styles.profileName}
              numberOfLines={1}
            >
              {userName}
            </Text>

            <Text
              style={styles.profileEmail}
              numberOfLines={1}
            >
              {userEmail}
            </Text>

            <Text
              style={styles.profilePhone}
              numberOfLines={1}
            >
              {userPhone}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.editButton}
            activeOpacity={0.8}
            onPress={() =>
              navigation?.navigate?.(
                "EditProfile"
              )
            }
          >
            <Text style={styles.editButtonText}>
              Edit
            </Text>
          </TouchableOpacity>
        </View>

        {/* QUICK ACTIONS */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.quickAction}
            activeOpacity={0.8}
            onPress={() =>
              navigation?.navigate?.("Orders")
            }
          >
            <View
              style={[
                styles.quickIcon,
                styles.ordersIcon,
              ]}
            >
              <Text style={styles.quickEmoji}>
                📦
              </Text>
            </View>

            <Text style={styles.quickTitle}>
              Orders
            </Text>

            <Text style={styles.quickSubtitle}>
              Your orders
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickAction}
            activeOpacity={0.8}
            onPress={() =>
              navigation?.navigate?.("Favorites")
            }
          >
            <View
              style={[
                styles.quickIcon,
                styles.favoritesIcon,
              ]}
            >
              <Text style={styles.quickEmoji}>
                ❤️
              </Text>
            </View>

            <Text style={styles.quickTitle}>
              Favorites
            </Text>

            <Text style={styles.quickSubtitle}>
              Saved food
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickAction}
            activeOpacity={0.8}
            onPress={() =>
              navigation?.navigate?.("Addresses")
            }
          >
            <View
              style={[
                styles.quickIcon,
                styles.addressIcon,
              ]}
            >
              <Text style={styles.quickEmoji}>
                📍
              </Text>
            </View>

            <Text style={styles.quickTitle}>
              Addresses
            </Text>

            <Text style={styles.quickSubtitle}>
              Saved places
            </Text>
          </TouchableOpacity>
        </View>

        {/* ACCOUNT */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Account
          </Text>

          <View style={styles.menuCard}>
            <MenuItem
              icon="👤"
              title="Personal Information"
              subtitle="Name, phone and email"
              onPress={() =>
                navigation?.navigate?.(
                  "EditProfile"
                )
              }
            />

            <MenuDivider />

            <MenuItem
              icon="📍"
              title="My Addresses"
              subtitle="Manage delivery addresses"
              onPress={() =>
                navigation?.navigate?.(
                  "Addresses"
                )
              }
            />

            <MenuDivider />

            <MenuItem
              icon="❤️"
              title="Favorites"
              subtitle="Your saved restaurants and food"
              onPress={() =>
                navigation?.navigate?.(
                  "Favorites"
                )
              }
            />
          </View>
        </View>

        {/* ORDERS & PAYMENTS */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Orders & Payments
          </Text>

          <View style={styles.menuCard}>
            <MenuItem
              icon="📦"
              title="My Orders"
              subtitle="View your order history"
              onPress={() =>
                navigation?.navigate?.("Orders")
              }
            />

            <MenuDivider />

            <MenuItem
              icon="💳"
              title="Payment Methods"
              subtitle="Manage payment options"
              onPress={() =>
                navigation?.navigate?.(
                  "PaymentMethods"
                )
              }
            />

            <MenuDivider />

            <MenuItem
              icon="🎟️"
              title="Coupons & Offers"
              subtitle="View available discounts"
              onPress={() =>
                navigation?.navigate?.("Offers")
              }
            />
          </View>
        </View>

        {/* SUPPORT */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Help & Support
          </Text>

          <View style={styles.menuCard}>
            <MenuItem
              icon="🤖"
              title="AI Food Assistant"
              subtitle="Get personalized food help"
              onPress={() =>
                navigation?.navigate?.(
                  "AIAssistant"
                )
              }
            />

            <MenuDivider />

            <MenuItem
              icon="💬"
              title="Help & Support"
              subtitle="Get help with your orders"
              onPress={() =>
                navigation?.navigate?.("Support")
              }
            />

            <MenuDivider />

            <MenuItem
              icon="ℹ️"
              title="About CraveCraft"
              subtitle="Learn more about CraveCraft"
              onPress={() =>
                navigation?.navigate?.("About")
              }
            />
          </View>
        </View>

        {/* LOGOUT */}
        <TouchableOpacity
          style={styles.logoutButton}
          activeOpacity={0.8}
          onPress={handleLogout}
        >
          <Text style={styles.logoutIcon}>
            🚪
          </Text>

          <Text style={styles.logoutText}>
            Logout
          </Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>
          CraveCraft • Version 1.0.0
        </Text>

        <Text style={styles.footerText}>
          Good food. Better choices. 💙
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};

type MenuItemProps = {
  icon: string;
  title: string;
  subtitle: string;
  onPress: () => void;
};

const MenuItem = ({
  icon,
  title,
  subtitle,
  onPress,
}: MenuItemProps) => {
  return (
    <TouchableOpacity
      style={styles.menuItem}
      activeOpacity={0.7}
      onPress={onPress}
    >
      <View style={styles.menuIcon}>
        <Text style={styles.menuEmoji}>
          {icon}
        </Text>
      </View>

      <View style={styles.menuContent}>
        <Text style={styles.menuTitle}>
          {title}
        </Text>

        <Text style={styles.menuSubtitle}>
          {subtitle}
        </Text>
      </View>

      <Text style={styles.chevron}>
        ›
      </Text>
    </TouchableOpacity>
  );
};

const MenuDivider = () => {
  return <View style={styles.menuDivider} />;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F9FC",
  },

  content: {
    padding: 15,
    paddingBottom: 35,
  },

  header: {
    minHeight: 55,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  headerTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: "#20252B",
  },

  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E2E6EA",
  },

  settingsIcon: {
    fontSize: 18,
  },

  profileCard: {
    marginTop: 8,
    padding: 15,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E6EA",
    flexDirection: "row",
    alignItems: "center",
  },

  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: BLUE,
    alignItems: "center",
    justifyContent: "center",
  },

  avatarLetter: {
    fontSize: 26,
    fontWeight: "900",
    color: "#FFFFFF",
  },

  profileInfo: {
    flex: 1,
    marginLeft: 12,
    paddingRight: 8,
  },

  profileName: {
    fontSize: 16,
    fontWeight: "900",
    color: "#20252B",
  },

  profileEmail: {
    marginTop: 4,
    fontSize: 10,
    color: "#666",
  },

  profilePhone: {
    marginTop: 3,
    fontSize: 10,
    color: "#888",
  },

  editButton: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: "#EAF3FF",
  },

  editButtonText: {
    fontSize: 10,
    fontWeight: "900",
    color: BLUE,
  },

  quickActions: {
    marginTop: 13,
    flexDirection: "row",
    gap: 9,
  },

  quickAction: {
    flex: 1,
    minHeight: 105,
    padding: 10,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E6EA",
    alignItems: "center",
    justifyContent: "center",
  },

  quickIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },

  ordersIcon: {
    backgroundColor: "#EAF3FF",
  },

  favoritesIcon: {
    backgroundColor: "#FFF0F3",
  },

  addressIcon: {
    backgroundColor: "#EAF8EF",
  },

  quickEmoji: {
    fontSize: 19,
  },

  quickTitle: {
    marginTop: 6,
    fontSize: 11,
    fontWeight: "900",
    color: "#333",
  },

  quickSubtitle: {
    marginTop: 2,
    fontSize: 8,
    color: "#888",
    textAlign: "center",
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

  menuCard: {
    overflow: "hidden",
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E6EA",
  },

  menuItem: {
    minHeight: 68,
    paddingHorizontal: 13,
    flexDirection: "row",
    alignItems: "center",
  },

  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F2F6FA",
    alignItems: "center",
    justifyContent: "center",
  },

  menuEmoji: {
    fontSize: 18,
  },

  menuContent: {
    flex: 1,
    marginLeft: 11,
  },

  menuTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: "#20252B",
  },

  menuSubtitle: {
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

  menuDivider: {
    height: 1,
    marginLeft: 64,
    backgroundColor: "#EEF0F2",
  },

  logoutButton: {
    minHeight: 48,
    marginTop: 22,
    borderRadius: 10,
    backgroundColor: "#FFF1F1",
    borderWidth: 1,
    borderColor: "#FFD7D7",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  logoutIcon: {
    marginRight: 7,
    fontSize: 16,
  },

  logoutText: {
    fontSize: 13,
    fontWeight: "900",
    color: "#C62828",
  },

  versionText: {
    marginTop: 18,
    fontSize: 9,
    color: "#999",
    textAlign: "center",
  },

  footerText: {
    marginTop: 5,
    fontSize: 9,
    color: "#B0B4B8",
    textAlign: "center",
  },

  loginContainer: {
    flex: 1,
    paddingHorizontal: 30,
    alignItems: "center",
    justifyContent: "center",
  },

  largeAvatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "#EAF3FF",
    alignItems: "center",
    justifyContent: "center",
  },

  avatarText: {
    fontSize: 42,
  },

  loginTitle: {
    marginTop: 20,
    fontSize: 21,
    fontWeight: "900",
    color: "#20252B",
  },

  loginDescription: {
    maxWidth: 320,
    marginTop: 8,
    fontSize: 12,
    lineHeight: 19,
    color: "#777",
    textAlign: "center",
  },

  primaryButton: {
    minWidth: 210,
    marginTop: 22,
    paddingHorizontal: 25,
    paddingVertical: 13,
    borderRadius: 10,
    backgroundColor: BLUE,
    alignItems: "center",
    justifyContent: "center",
  },

  primaryButtonText: {
    fontSize: 13,
    fontWeight: "900",
    color: "#FFFFFF",
  },
});

export default ProfileScreen;