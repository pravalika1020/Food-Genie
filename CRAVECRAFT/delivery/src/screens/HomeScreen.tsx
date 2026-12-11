import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface HomeScreenProps {
  navigation?: {
    navigate: (screen: string, params?: object) => void;
  };
}

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const isOnline = true;

  const handleNewDelivery = () => {
    navigation?.navigate("NewDelivery");
  };

  const handleHistory = () => {
    navigation?.navigate("History");
  };

  const handleEarnings = () => {
    navigation?.navigate("Earnings");
  };

  const handleProfile = () => {
    navigation?.navigate("Profile");
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, Delivery Partner 👋</Text>
          <Text style={styles.subtitle}>
            Ready for your next delivery?
          </Text>
        </View>

        <TouchableOpacity
          style={styles.profileButton}
          onPress={handleProfile}
          activeOpacity={0.8}
        >
          <Text style={styles.profileIcon}>👤</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.statusCard}>
          <View style={styles.statusInfo}>
            <View
              style={[
                styles.statusIndicator,
                isOnline
                  ? styles.onlineIndicator
                  : styles.offlineIndicator,
              ]}
            />

            <View>
              <Text style={styles.statusTitle}>
                {isOnline ? "You are Online" : "You are Offline"}
              </Text>

              <Text style={styles.statusSubtitle}>
                {isOnline
                  ? "You can receive new deliveries"
                  : "Go online to receive deliveries"}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[
              styles.toggleButton,
              isOnline
                ? styles.onlineButton
                : styles.offlineButton,
            ]}
            activeOpacity={0.8}
          >
            <Text style={styles.toggleText}>
              {isOnline ? "ONLINE" : "OFFLINE"}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.earningsCard}>
          <View>
            <Text style={styles.earningsLabel}>
              Today's Earnings
            </Text>

            <Text style={styles.earningsAmount}>₹650.00</Text>

            <Text style={styles.earningsSubtext}>
              4 deliveries completed
            </Text>
          </View>

          <TouchableOpacity
            style={styles.viewButton}
            onPress={handleEarnings}
            activeOpacity={0.8}
          >
            <Text style={styles.viewButtonText}>View</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Quick Actions</Text>

        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={handleNewDelivery}
            activeOpacity={0.8}
          >
            <View style={styles.actionIcon}>
              <Text style={styles.actionIconText}>📦</Text>
            </View>

            <Text style={styles.actionTitle}>New Delivery</Text>
            <Text style={styles.actionSubtitle}>
              View available orders
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={handleHistory}
            activeOpacity={0.8}
          >
            <View style={styles.actionIcon}>
              <Text style={styles.actionIconText}>📋</Text>
            </View>

            <Text style={styles.actionTitle}>History</Text>
            <Text style={styles.actionSubtitle}>
              View completed orders
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Today's Summary</Text>

        <View style={styles.summaryCard}>
          <View style={styles.summaryItem}>
            <View style={styles.summaryIcon}>
              <Text>📦</Text>
            </View>

            <Text style={styles.summaryValue}>4</Text>
            <Text style={styles.summaryLabel}>Deliveries</Text>
          </View>

          <View style={styles.summaryDivider} />

          <View style={styles.summaryItem}>
            <View style={styles.summaryIcon}>
              <Text>💰</Text>
            </View>

            <Text style={styles.summaryValue}>₹650</Text>
            <Text style={styles.summaryLabel}>Earnings</Text>
          </View>

          <View style={styles.summaryDivider} />

          <View style={styles.summaryItem}>
            <View style={styles.summaryIcon}>
              <Text>⭐</Text>
            </View>

            <Text style={styles.summaryValue}>4.8</Text>
            <Text style={styles.summaryLabel}>Rating</Text>
          </View>
        </View>

        <View style={styles.tipCard}>
          <Text style={styles.tipTitle}>💡 Delivery Tip</Text>

          <Text style={styles.tipText}>
            Keep your location and delivery status updated to receive
            orders efficiently and complete deliveries faster.
          </Text>
        </View>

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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  greeting: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
  },
  subtitle: {
    color: "#E3F2FD",
    fontSize: 13,
    marginTop: 5,
  },
  profileButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
  },
  profileIcon: {
    fontSize: 21,
  },
  content: {
    padding: 16,
  },
  statusCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  statusInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  onlineIndicator: {
    backgroundColor: "#16A34A",
  },
  offlineIndicator: {
    backgroundColor: "#9CA3AF",
  },
  statusTitle: {
    color: "#1F2937",
    fontSize: 15,
    fontWeight: "700",
  },
  statusSubtitle: {
    color: "#6B7280",
    fontSize: 11,
    marginTop: 3,
  },
  toggleButton: {
    borderRadius: 20,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  onlineButton: {
    backgroundColor: "#DCFCE7",
  },
  offlineButton: {
    backgroundColor: "#E5E7EB",
  },
  toggleText: {
    color: "#16A34A",
    fontSize: 11,
    fontWeight: "800",
  },
  earningsCard: {
    backgroundColor: "#1976D2",
    borderRadius: 18,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 22,
  },
  earningsLabel: {
    color: "#E3F2FD",
    fontSize: 13,
  },
  earningsAmount: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "800",
    marginTop: 5,
  },
  earningsSubtext: {
    color: "#E3F2FD",
    fontSize: 12,
    marginTop: 4,
  },
  viewButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: 9,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  viewButtonText: {
    color: "#1976D2",
    fontSize: 13,
    fontWeight: "700",
  },
  sectionTitle: {
    color: "#1F2937",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },
  actionsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 22,
  },
  actionCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#E3F2FD",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  actionIconText: {
    fontSize: 20,
  },
  actionTitle: {
    color: "#1F2937",
    fontSize: 14,
    fontWeight: "700",
  },
  actionSubtitle: {
    color: "#6B7280",
    fontSize: 11,
    lineHeight: 16,
    marginTop: 4,
  },
  summaryCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 16,
  },
  summaryItem: {
    flex: 1,
    alignItems: "center",
  },
  summaryIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#E3F2FD",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  summaryValue: {
    color: "#1976D2",
    fontSize: 17,
    fontWeight: "800",
  },
  summaryLabel: {
    color: "#6B7280",
    fontSize: 11,
    marginTop: 2,
  },
  summaryDivider: {
    width: 1,
    height: 58,
    backgroundColor: "#E5E7EB",
  },
  tipCard: {
    backgroundColor: "#E3F2FD",
    borderRadius: 15,
    padding: 16,
  },
  tipTitle: {
    color: "#1976D2",
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 6,
  },
  tipText: {
    color: "#4B5563",
    fontSize: 13,
    lineHeight: 20,
  },
  bottomSpace: {
    height: 30,
  },
});

export default HomeScreen;