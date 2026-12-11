import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface DeliveryDetailsScreenProps {
  navigation: {
    goBack: () => void;
    navigate: (screen: string, params?: object) => void;
  };
  route?: {
    params?: {
      orderId?: string;
    };
  };
}

interface DeliveryItem {
  name: string;
  quantity: number;
  price: number;
}

const DeliveryDetailsScreen: React.FC<DeliveryDetailsScreenProps> = ({
  navigation,
  route,
}) => {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("Ready for Pickup");

  const orderId = route?.params?.orderId || "CC-1001";

  const delivery = {
    restaurantName: "CraveCraft Restaurant",
    restaurantAddress: "Main Road, Hyderabad",
    customerName: "Customer",
    customerPhone: "Contact Customer",
    customerAddress: "Hyderabad, Telangana",
    distance: "2.4 km",
    estimatedTime: "15 min",
    paymentMethod: "Online Payment",
    amount: 349,
  };

  const items: DeliveryItem[] = [
    {
      name: "Food Order",
      quantity: 1,
      price: delivery.amount,
    },
  ];

  const handleStatusUpdate = () => {
    setLoading(true);

    setTimeout(() => {
      const nextStatus =
        status === "Ready for Pickup"
          ? "Picked Up"
          : status === "Picked Up"
            ? "Out for Delivery"
            : "Delivered";

      setStatus(nextStatus);
      setLoading(false);

      if (nextStatus === "Delivered") {
        Alert.alert(
          "Delivery Completed",
          "The order has been successfully delivered.",
        );
      }
    }, 600);
  };

  const handleNavigation = () => {
    navigation.navigate("Navigation", {
      orderId,
    });
  };

  const getButtonText = () => {
    if (loading) {
      return "Updating...";
    }

    if (status === "Ready for Pickup") {
      return "Confirm Pickup";
    }

    if (status === "Picked Up") {
      return "Start Delivery";
    }

    if (status === "Out for Delivery") {
      return "Mark as Delivered";
    }

    return "Delivery Completed";
  };

  const isCompleted = status === "Delivered";

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={navigation.goBack}
          activeOpacity={0.7}
        >
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>

        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Delivery Details</Text>
          <Text style={styles.headerOrder}>Order #{orderId}</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.statusCard}>
          <Text style={styles.statusLabel}>CURRENT STATUS</Text>
          <Text style={styles.statusText}>{status}</Text>

          <View style={styles.statusLine}>
            <View
              style={[
                styles.statusDot,
                isCompleted && styles.completedDot,
              ]}
            />
            <View style={styles.statusTrack} />
            <View
              style={[
                styles.statusDot,
                status === "Picked Up" ||
                status === "Out for Delivery" ||
                status === "Delivered"
                  ? styles.completedDot
                  : styles.pendingDot,
              ]}
            />
            <View style={styles.statusTrack} />
            <View
              style={[
                styles.statusDot,
                status === "Delivered"
                  ? styles.completedDot
                  : styles.pendingDot,
              ]}
            />
          </View>

          <View style={styles.statusLabels}>
            <Text style={styles.statusStep}>Pickup</Text>
            <Text style={styles.statusStep}>Delivery</Text>
            <Text style={styles.statusStep}>Complete</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Restaurant</Text>

          <Text style={styles.restaurantName}>
            {delivery.restaurantName}
          </Text>

          <Text style={styles.address}>
            {delivery.restaurantAddress}
          </Text>

          <TouchableOpacity
            style={styles.navigationButton}
            onPress={handleNavigation}
            activeOpacity={0.8}
          >
            <Text style={styles.navigationButtonText}>
              Navigate to Restaurant
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Customer</Text>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Name</Text>
            <Text style={styles.infoValue}>{delivery.customerName}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Phone</Text>
            <Text style={styles.infoValue}>{delivery.customerPhone}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Address</Text>
            <Text style={[styles.infoValue, styles.addressValue]}>
              {delivery.customerAddress}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.navigationButton}
            onPress={handleNavigation}
            activeOpacity={0.8}
          >
            <Text style={styles.navigationButtonText}>
              Navigate to Customer
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Order Summary</Text>

          {items.map((item, index) => (
            <View style={styles.itemRow} key={`${item.name}-${index}`}>
              <View style={styles.itemDetails}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemQuantity}>
                  Quantity: {item.quantity}
                </Text>
              </View>

              <Text style={styles.itemPrice}>
                ₹{item.price.toFixed(2)}
              </Text>
            </View>
          ))}

          <View style={styles.divider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Order Amount</Text>
            <Text style={styles.totalAmount}>
              ₹{delivery.amount.toFixed(2)}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Payment</Text>
            <Text style={styles.infoValue}>
              {delivery.paymentMethod}
            </Text>
          </View>
        </View>

        <View style={styles.tripCard}>
          <View style={styles.tripItem}>
            <Text style={styles.tripValue}>{delivery.distance}</Text>
            <Text style={styles.tripLabel}>Distance</Text>
          </View>

          <View style={styles.tripDivider} />

          <View style={styles.tripItem}>
            <Text style={styles.tripValue}>{delivery.estimatedTime}</Text>
            <Text style={styles.tripLabel}>Estimated Time</Text>
          </View>
        </View>

        <TouchableOpacity
          style={[
            styles.actionButton,
            isCompleted && styles.completedButton,
          ]}
          onPress={handleStatusUpdate}
          disabled={loading || isCompleted}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.actionButtonText}>
              {getButtonText()}
            </Text>
          )}
        </TouchableOpacity>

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
    paddingBottom: 16,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.15)",
  },
  backText: {
    color: "#FFFFFF",
    fontSize: 34,
    lineHeight: 36,
    fontWeight: "300",
  },
  headerContent: {
    marginLeft: 12,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
  },
  headerOrder: {
    color: "#E3F2FD",
    fontSize: 13,
    marginTop: 3,
  },
  scrollContent: {
    padding: 16,
  },
  statusCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  statusLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#9CA3AF",
    letterSpacing: 0.8,
  },
  statusText: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1976D2",
    marginTop: 5,
  },
  statusLine: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
    paddingHorizontal: 8,
  },
  statusDot: {
    width: 13,
    height: 13,
    borderRadius: 7,
    backgroundColor: "#D1D5DB",
  },
  completedDot: {
    backgroundColor: "#16A34A",
  },
  pendingDot: {
    backgroundColor: "#D1D5DB",
  },
  statusTrack: {
    flex: 1,
    height: 3,
    backgroundColor: "#E5E7EB",
  },
  statusLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  statusStep: {
    fontSize: 11,
    color: "#6B7280",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 12,
  },
  restaurantName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
  },
  address: {
    fontSize: 14,
    lineHeight: 20,
    color: "#6B7280",
    marginTop: 5,
  },
  navigationButton: {
    marginTop: 14,
    borderWidth: 1,
    borderColor: "#1976D2",
    borderRadius: 9,
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  navigationButtonText: {
    color: "#1976D2",
    fontSize: 14,
    fontWeight: "600",
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginTop: 10,
  },
  infoLabel: {
    fontSize: 13,
    color: "#6B7280",
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1F2937",
    textAlign: "right",
    flex: 1.5,
  },
  addressValue: {
    lineHeight: 20,
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1F2937",
  },
  itemQuantity: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 3,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1F2937",
  },
  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 12,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1F2937",
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: "800",
    color: "#1976D2",
  },
  tripCard: {
    backgroundColor: "#E3F2FD",
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  tripItem: {
    flex: 1,
    alignItems: "center",
  },
  tripValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1976D2",
  },
  tripLabel: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 4,
  },
  tripDivider: {
    width: 1,
    height: 40,
    backgroundColor: "#BFDBFE",
  },
  actionButton: {
    minHeight: 52,
    borderRadius: 11,
    backgroundColor: "#1976D2",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  completedButton: {
    backgroundColor: "#16A34A",
  },
  actionButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  bottomSpace: {
    height: 20,
  },
});

export default DeliveryDetailsScreen;