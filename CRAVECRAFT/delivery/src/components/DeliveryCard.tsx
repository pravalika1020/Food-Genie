import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface DeliveryCardProps {
  orderId: string;
  restaurantName: string;
  customerName: string;
  address: string;
  amount: number;
  status: string;
  onPress?: () => void;
}

export default function DeliveryCard({
  orderId,
  restaurantName,
  customerName,
  address,
  amount,
  status,
  onPress,
}: DeliveryCardProps) {
  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.8}
      onPress={onPress}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.restaurantName}>{restaurantName}</Text>
          <Text style={styles.orderId}>Order #{orderId}</Text>
        </View>

        <View style={styles.statusContainer}>
          <Text style={styles.status}>{status}</Text>
        </View>
      </View>

      <View style={styles.divider} />

      <Text style={styles.label}>Customer</Text>
      <Text style={styles.value}>{customerName}</Text>

      <Text style={styles.label}>Delivery Address</Text>
      <Text style={styles.address}>{address}</Text>

      <View style={styles.footer}>
        <View>
          <Text style={styles.amountLabel}>Order Amount</Text>
          <Text style={styles.amount}>₹{amount.toFixed(2)}</Text>
        </View>

        <View style={styles.button}>
          <Text style={styles.buttonText}>View Details</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    elevation: 2,
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  restaurantName: {
    fontSize: 17,
    fontWeight: "700",
    color: "#1F2937",
  },
  orderId: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 4,
  },
  statusContainer: {
    backgroundColor: "#E3F2FD",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  status: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1976D2",
    textTransform: "capitalize",
  },
  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 14,
  },
  label: {
    fontSize: 12,
    color: "#9CA3AF",
    marginTop: 6,
  },
  value: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1F2937",
    marginTop: 2,
  },
  address: {
    fontSize: 14,
    lineHeight: 20,
    color: "#6B7280",
    marginTop: 2,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
  },
  amountLabel: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  amount: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1976D2",
    marginTop: 2,
  },
  button: {
    backgroundColor: "#1976D2",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
});