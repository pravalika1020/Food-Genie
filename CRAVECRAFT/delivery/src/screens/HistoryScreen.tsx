import React from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";

interface HistoryScreenProps {
  navigation?: {
    goBack: () => void;
  };
}

interface DeliveryHistory {
  id: string;
  restaurant: string;
  customer: string;
  amount: number;
  status: string;
  date: string;
  time: string;
}

const deliveries: DeliveryHistory[] = [
  {
    id: "CC-1048",
    restaurant: "CraveCraft Restaurant",
    customer: "Customer",
    amount: 349,
    status: "Delivered",
    date: "04 Oct 2026",
    time: "10:05 AM",
  },
  {
    id: "CC-1047",
    restaurant: "Spice Kitchen",
    customer: "Customer",
    amount: 425,
    status: "Delivered",
    date: "03 Oct 2026",
    time: "08:40 PM",
  },
  {
    id: "CC-1046",
    restaurant: "Fresh Bowl",
    customer: "Customer",
    amount: 280,
    status: "Delivered",
    date: "03 Oct 2026",
    time: "06:15 PM",
  },
  {
    id: "CC-1045",
    restaurant: "Pizza Corner",
    customer: "Customer",
    amount: 520,
    status: "Delivered",
    date: "02 Oct 2026",
    time: "09:20 PM",
  },
  {
    id: "CC-1044",
    restaurant: "Biryani House",
    customer: "Customer",
    amount: 390,
    status: "Delivered",
    date: "02 Oct 2026",
    time: "01:30 PM",
  },
];

const HistoryScreen: React.FC<HistoryScreenProps> = () => {
  const totalEarnings = deliveries.reduce(
    (total, delivery) => total + delivery.amount,
    0,
  );

  const renderDelivery = ({ item }: { item: DeliveryHistory }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.restaurantContainer}>
          <View style={styles.restaurantIcon}>
            <Text style={styles.restaurantIconText}>🍴</Text>
          </View>

          <View style={styles.restaurantInfo}>
            <Text style={styles.restaurantName}>
              {item.restaurant}
            </Text>
            <Text style={styles.orderId}>
              Order #{item.id}
            </Text>
          </View>
        </View>

        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.detailsRow}>
        <View>
          <Text style={styles.label}>Customer</Text>
          <Text style={styles.value}>{item.customer}</Text>
        </View>

        <View style={styles.amountContainer}>
          <Text style={styles.label}>Amount</Text>
          <Text style={styles.amount}>
            ₹{item.amount.toFixed(2)}
          </Text>
        </View>
      </View>

      <View style={styles.dateRow}>
        <Text style={styles.dateText}>{item.date}</Text>
        <Text style={styles.dateText}>{item.time}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Delivery History</Text>
        <Text style={styles.headerSubtitle}>
          Your completed deliveries
        </Text>
      </View>

      <View style={styles.summaryCard}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Deliveries</Text>
          <Text style={styles.summaryValue}>
            {deliveries.length}
          </Text>
        </View>

        <View style={styles.summaryDivider} />

        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Total Earnings</Text>
          <Text style={styles.summaryAmount}>
            ₹{totalEarnings.toFixed(2)}
          </Text>
        </View>
      </View>

      <FlatList
        data={deliveries}
        keyExtractor={(item) => item.id}
        renderItem={renderDelivery}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <Text style={styles.sectionTitle}>Recent Deliveries</Text>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📦</Text>
            <Text style={styles.emptyTitle}>
              No Delivery History
            </Text>
            <Text style={styles.emptyText}>
              Your completed deliveries will appear here.
            </Text>
          </View>
        }
      />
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
  summaryCard: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 6,
    borderRadius: 16,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    elevation: 2,
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.07,
    shadowRadius: 4,
  },
  summaryItem: {
    flex: 1,
    alignItems: "center",
  },
  summaryDivider: {
    width: 1,
    height: 40,
    backgroundColor: "#E5E7EB",
  },
  summaryLabel: {
    color: "#6B7280",
    fontSize: 12,
  },
  summaryValue: {
    color: "#1976D2",
    fontSize: 22,
    fontWeight: "800",
    marginTop: 5,
  },
  summaryAmount: {
    color: "#16A34A",
    fontSize: 20,
    fontWeight: "800",
    marginTop: 5,
  },
  listContent: {
    padding: 16,
    paddingTop: 10,
    paddingBottom: 30,
  },
  sectionTitle: {
    color: "#1F2937",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  restaurantContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  restaurantIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#E3F2FD",
    alignItems: "center",
    justifyContent: "center",
  },
  restaurantIconText: {
    fontSize: 19,
  },
  restaurantInfo: {
    marginLeft: 11,
    flex: 1,
  },
  restaurantName: {
    color: "#1F2937",
    fontSize: 15,
    fontWeight: "700",
  },
  orderId: {
    color: "#9CA3AF",
    fontSize: 12,
    marginTop: 3,
  },
  statusBadge: {
    backgroundColor: "#DCFCE7",
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  statusText: {
    color: "#16A34A",
    fontSize: 11,
    fontWeight: "700",
  },
  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 13,
  },
  detailsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  label: {
    color: "#9CA3AF",
    fontSize: 11,
  },
  value: {
    color: "#1F2937",
    fontSize: 14,
    fontWeight: "600",
    marginTop: 3,
  },
  amountContainer: {
    alignItems: "flex-end",
  },
  amount: {
    color: "#1976D2",
    fontSize: 16,
    fontWeight: "800",
    marginTop: 3,
  },
  dateRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  dateText: {
    color: "#6B7280",
    fontSize: 11,
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  emptyIcon: {
    fontSize: 42,
    marginBottom: 12,
  },
  emptyTitle: {
    color: "#1F2937",
    fontSize: 18,
    fontWeight: "700",
  },
  emptyText: {
    color: "#6B7280",
    fontSize: 13,
    textAlign: "center",
    marginTop: 6,
    lineHeight: 19,
  },
});

export default HistoryScreen;