import React from "react";
import { StyleSheet, Text, View } from "react-native";

interface EarningsCardProps {
  title?: string;
  amount: number;
  deliveries?: number;
  period?: string;
}

export default function EarningsCard({
  title = "Total Earnings",
  amount,
  deliveries = 0,
  period = "Today",
}: EarningsCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.period}>{period}</Text>
        </View>

        <View style={styles.iconContainer}>
          <Text style={styles.icon}>₹</Text>
        </View>
      </View>

      <Text style={styles.amount}>₹{amount.toFixed(2)}</Text>

      <View style={styles.divider} />

      <View style={styles.footer}>
        <Text style={styles.deliveryLabel}>Completed Deliveries</Text>
        <Text style={styles.deliveryCount}>{deliveries}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1F2937",
  },
  period: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 3,
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#E3F2FD",
    alignItems: "center",
    justifyContent: "center",
  },
  icon: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1976D2",
  },
  amount: {
    fontSize: 30,
    fontWeight: "800",
    color: "#1976D2",
    marginTop: 18,
  },
  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 16,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  deliveryLabel: {
    fontSize: 13,
    color: "#6B7280",
  },
  deliveryCount: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1F2937",
  },
});