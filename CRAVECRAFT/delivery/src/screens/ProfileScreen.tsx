import React, { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface ProfileScreenProps {
  navigation?: {
    goBack: () => void;
    navigate: (screen: string, params?: object) => void;
  };
}

const ProfileScreen: React.FC<ProfileScreenProps> = ({
  navigation,
}) => {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [online, setOnline] = useState(true);

  const handleEditProfile = () => {
    Alert.alert(
      "Edit Profile",
      "Profile editing will be connected to the backend later.",
    );
  };

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Logout",
          style: "destructive",
          onPress: () => {
            navigation?.navigate("Login");
          },
        },
      ],
    );
  };

  const handleHelp = () => {
    Alert.alert(
      "Help & Support",
      "For delivery support, contact the CraveCraft support team.",
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
        <Text style={styles.headerSubtitle}>
          Manage your delivery partner account
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>DP</Text>
          </View>

          <View style={styles.profileInfo}>
            <Text style={styles.name}>Delivery Partner</Text>
            <Text style={styles.phone}>+91 99999 99999</Text>
            <Text style={styles.email}>
              delivery@cravecraft.com
            </Text>
          </View>

          <TouchableOpacity
            style={styles.editButton}
            onPress={handleEditProfile}
            activeOpacity={0.8}
          >
            <Text style={styles.editButtonText}>Edit</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statusCard}>
          <View style={styles.statusLeft}>
            <View
              style={[
                styles.statusDot,
                online
                  ? styles.onlineDot
                  : styles.offlineDot,
              ]}
            />

            <View>
              <Text style={styles.statusTitle}>
                {online ? "Online" : "Offline"}
              </Text>

              <Text style={styles.statusSubtitle}>
                {online
                  ? "You can receive delivery requests"
                  : "You are not receiving requests"}
              </Text>
            </View>
          </View>

          <Switch
            value={online}
            onValueChange={setOnline}
            trackColor={{
              false: "#D1D5DB",
              true: "#93C5FD",
            }}
            thumbColor={online ? "#1976D2" : "#F3F4F6"}
          />
        </View>

        <Text style={styles.sectionTitle}>Performance</Text>

        <View style={styles.performanceCard}>
          <View style={styles.performanceItem}>
            <Text style={styles.performanceValue}>128</Text>
            <Text style={styles.performanceLabel}>
              Deliveries
            </Text>
          </View>

          <View style={styles.performanceDivider} />

          <View style={styles.performanceItem}>
            <Text style={styles.performanceValue}>4.8</Text>
            <Text style={styles.performanceLabel}>Rating</Text>
          </View>

          <View style={styles.performanceDivider} />

          <View style={styles.performanceItem}>
            <Text style={styles.performanceValue}>98%</Text>
            <Text style={styles.performanceLabel}>
              Success
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Account</Text>

        <View style={styles.menuCard}>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={handleEditProfile}
            activeOpacity={0.7}
          >
            <View style={styles.menuIcon}>
              <Text>👤</Text>
            </View>

            <View style={styles.menuContent}>
              <Text style={styles.menuTitle}>Personal Information</Text>
              <Text style={styles.menuSubtitle}>
                Name, phone and email
              </Text>
            </View>

            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>

          <View style={styles.menuDivider} />

          <View style={styles.menuItem}>
            <View style={styles.menuIcon}>
              <Text>🔔</Text>
            </View>

            <View style={styles.menuContent}>
              <Text style={styles.menuTitle}>Notifications</Text>
              <Text style={styles.menuSubtitle}>
                Delivery and account alerts
              </Text>
            </View>

            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{
                false: "#D1D5DB",
                true: "#93C5FD",
              }}
              thumbColor={
                notificationsEnabled
                  ? "#1976D2"
                  : "#F3F4F6"
              }
            />
          </View>

          <View style={styles.menuDivider} />

          <TouchableOpacity
            style={styles.menuItem}
            onPress={handleHelp}
            activeOpacity={0.7}
          >
            <View style={styles.menuIcon}>
              <Text>❓</Text>
            </View>

            <View style={styles.menuContent}>
              <Text style={styles.menuTitle}>
                Help & Support
              </Text>
              <Text style={styles.menuSubtitle}>
                Get help with deliveries
              </Text>
            </View>

            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>App</Text>

        <View style={styles.menuCard}>
          <View style={styles.menuItem}>
            <View style={styles.menuIcon}>
              <Text>ℹ️</Text>
            </View>

            <View style={styles.menuContent}>
              <Text style={styles.menuTitle}>App Version</Text>
              <Text style={styles.menuSubtitle}>
                CraveCraft Delivery v1.0.0
              </Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        <Text style={styles.footer}>
          CraveCraft Delivery Partner App
        </Text>

        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  header: {
    backgroundColor: "#1976D2",
    paddingTop: 48,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "800",
  },
  headerSubtitle: {
    color: "#E3F2FD",
    fontSize: 13,
    marginTop: 4,
  },
  content: {
    padding: 16,
  },
  profileCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#E3F2FD",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#1976D2",
    fontSize: 20,
    fontWeight: "800",
  },
  profileInfo: {
    flex: 1,
    marginLeft: 12,
  },
  name: {
    color: "#1F2937",
    fontSize: 17,
    fontWeight: "800",
  },
  phone: {
    color: "#6B7280",
    fontSize: 12,
    marginTop: 4,
  },
  email: {
    color: "#6B7280",
    fontSize: 11,
    marginTop: 3,
  },
  editButton: {
    borderWidth: 1,
    borderColor: "#1976D2",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  editButtonText: {
    color: "#1976D2",
    fontSize: 12,
    fontWeight: "700",
  },
  statusCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 22,
  },
  statusLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  onlineDot: {
    backgroundColor: "#16A34A",
  },
  offlineDot: {
    backgroundColor: "#9CA3AF",
  },
  statusTitle: {
    color: "#1F2937",
    fontSize: 14,
    fontWeight: "700",
  },
  statusSubtitle: {
    color: "#6B7280",
    fontSize: 11,
    marginTop: 3,
  },
  sectionTitle: {
    color: "#1F2937",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },
  performanceCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 22,
  },
  performanceItem: {
    flex: 1,
    alignItems: "center",
  },
  performanceValue: {
    color: "#1976D2",
    fontSize: 19,
    fontWeight: "800",
  },
  performanceLabel: {
    color: "#6B7280",
    fontSize: 11,
    marginTop: 4,
  },
  performanceDivider: {
    width: 1,
    height: 42,
    backgroundColor: "#E5E7EB",
  },
  menuCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 22,
    overflow: "hidden",
  },
  menuItem: {
    minHeight: 68,
    paddingHorizontal: 15,
    paddingVertical: 11,
    flexDirection: "row",
    alignItems: "center",
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 11,
    backgroundColor: "#E3F2FD",
    alignItems: "center",
    justifyContent: "center",
  },
  menuContent: {
    flex: 1,
    marginLeft: 11,
  },
  menuTitle: {
    color: "#1F2937",
    fontSize: 14,
    fontWeight: "600",
  },
  menuSubtitle: {
    color: "#6B7280",
    fontSize: 11,
    marginTop: 3,
  },
  arrow: {
    color: "#1976D2",
    fontSize: 26,
    fontWeight: "300",
    marginLeft: 8,
  },
  menuDivider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginLeft: 66,
  },
  logoutButton: {
    minHeight: 50,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#DC2626",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  logoutText: {
    color: "#DC2626",
    fontSize: 15,
    fontWeight: "700",
  },
  footer: {
    color: "#9CA3AF",
    fontSize: 11,
    textAlign: "center",
    marginTop: 18,
  },
  bottomSpace: {
    height: 25,
  },
});

export default ProfileScreen;