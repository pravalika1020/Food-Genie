import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

interface EarningsScreenProps {
  navigation?: {
    goBack: () => void;
  };
}

interface EarningsData {
  today: number;
  thisWeek: number;
  thisMonth: number;
  completedDeliveries: number;
}

const EarningsScreen: React.FC<EarningsScreenProps> = ({
  navigation,
}) => {
  const earnings: EarningsData = {
    today: 650,
    thisWeek: 4250,
    thisMonth: 16800,
    completedDeliveries: 128,
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Earnings</Text>
          <Text style={styles.headerSubtitle}>
            Track your delivery earnings
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.mainCard}>
          <Text style={styles.mainLabel}>Today's Earnings</Text>

          <Text style={styles.mainAmount}>
            ₹{earnings.today.toFixed(2)}
          </Text>

          <View style={styles.mainDivider} />

          <View style={styles.mainFooter}>
            <View>
              <Text style={styles.footerLabel}>Deliveries</Text>
              <Text style={styles.footerValue}>
                {Math.max(1, Math.floor(earnings.today / 150))}
              </Text>
            </View>

            <View style={styles.footerRight}>
              <Text style={styles.footerLabel}>Average / Delivery</Text>
              <Text style={styles.footerValue}>
                ₹
                {(
                  earnings.today /
                  Math.max(1, Math.floor(earnings.today / 150))
                ).toFixed(2)}
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Earnings Overview</Text>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>This Week</Text>
            <Text style={styles.statAmount}>
              ₹{earnings.thisWeek.toFixed(0)}
            </Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statLabel}>This Month</Text>
            <Text style={styles.statAmount}>
              ₹{earnings.thisMonth.toFixed(0)}
            </Text>
          </View>
        </View>

        <View style={styles.deliveryCard}>
          <View style={styles.deliveryIcon}>
            <Text style={styles.deliveryIconText}>✓</Text>
          </View>

          <View style={styles.deliveryInfo}>
            <Text style={styles.deliveryTitle}>
              Completed Deliveries
            </Text>
            <Text style={styles.deliverySubtitle}>
              Total successful deliveries
            </Text>
          </View>

          <Text style={styles.deliveryCount}>
            {earnings.completedDeliveries}
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Earnings Summary</Text>

        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Today's Earnings</Text>
            <Text style={styles.summaryValue}>
              ₹{earnings.today.toFixed(2)}
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Weekly Earnings</Text>
            <Text style={styles.summaryValue}>
              ₹{earnings.thisWeek.toFixed(2)}
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Monthly Earnings</Text>
            <Text style={styles.summaryValue}>
              ₹{earnings.thisMonth.toFixed(2)}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>Total Deliveries</Text>
            <Text style={styles.totalValue}>
              {earnings.completedDeliveries}
            </Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>💡 Earnings Tip</Text>
          <Text style={styles.infoText}>
            Complete more deliveries during busy hours to maximize
            your daily earnings.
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
  mainCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 22,
    elevation: 2,
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 5,
  },
  mainLabel: {
    color: "#6B7280",
    fontSize: 14,
    fontWeight: "600",
  },
  mainAmount: {
    color: "#1976D2",
    fontSize: 34,
    fontWeight: "800",
    marginTop: 8,
  },
  mainDivider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 18,
  },
  mainFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  footerRight: {
    alignItems: "flex-end",
  },
  footerLabel: {
    color: "#9CA3AF",
    fontSize: 12,
  },
  footerValue: {
    color: "#1F2937",
    fontSize: 16,
    fontWeight: "700",
    marginTop: 3,
  },
  sectionTitle: {
    color: "#1F2937",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  statLabel: {
    color: "#6B7280",
    fontSize: 12,
  },
  statAmount: {
    color: "#1976D2",
    fontSize: 21,
    fontWeight: "800",
    marginTop: 8,
  },
  deliveryCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    flexDirection: "row",
    alignItems: "center",
  },
  deliveryIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
  },
  deliveryIconText: {
    color: "#16A34A",
    fontSize: 22,
    fontWeight: "800",
  },
  deliveryInfo: {
    flex: 1,
    marginLeft: 12,
  },
  deliveryTitle: {
    color: "#1F2937",
    fontSize: 14,
    fontWeight: "700",
  },
  deliverySubtitle: {
    color: "#6B7280",
    fontSize: 12,
    marginTop: 3,
  },
  deliveryCount: {
    color: "#1976D2",
    fontSize: 20,
    fontWeight: "800",
  },
  summaryCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  summaryLabel: {
    color: "#6B7280",
    fontSize: 14,
  },
  summaryValue: {
    color: "#1F2937",
    fontSize: 15,
    fontWeight: "700",
  },
  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 4,
  },
  totalLabel: {
    color: "#1F2937",
    fontSize: 15,
    fontWeight: "700",
  },
  totalValue: {
    color: "#1976D2",
    fontSize: 18,
    fontWeight: "800",
  },
  infoCard: {
    backgroundColor: "#E3F2FD",
    borderRadius: 14,
    padding: 16,
  },
  infoTitle: {
    color: "#1976D2",
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 6,
  },
  infoText: {
    color: "#4B5563",
    fontSize: 13,
    lineHeight: 20,
  },
  bottomSpace: {
    height: 30,
  },
});

export default EarningsScreen;