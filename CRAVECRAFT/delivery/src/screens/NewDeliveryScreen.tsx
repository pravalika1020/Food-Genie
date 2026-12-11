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

interface NewDeliveryScreenProps {
  navigation?: {
    goBack: () => void;
    navigate: (screen: string, params?: object) => void;
  };
}

interface DeliveryOrder {
  id: string;
  restaurant: string;
  restaurantAddress: string;
  customer: string;
  customerAddress: string;
  distance: string;
  estimatedTime: string;
  amount: number;
  items: number;
}

const availableDeliveries: DeliveryOrder[] = [
  {
    id: "CC-1051",
    restaurant: "Spice Kitchen",
    restaurantAddress: "Banjara Hills, Hyderabad",
    customer: "Customer",
    customerAddress: "Jubilee Hills, Hyderabad",
    distance: "3.2 km",
    estimatedTime: "18 min",
    amount: 420,
    items: 3,
  },
  {
    id: "CC-1052",
    restaurant: "Fresh Bowl",
    restaurantAddress: "Madhapur, Hyderabad",
    customer: "Customer",
    customerAddress: "Kondapur, Hyderabad",
    distance: "2.6 km",
    estimatedTime: "15 min",
    amount: 315,
    items: 2,
  },
  {
    id: "CC-1053",
    restaurant: "Pizza Corner",
    restaurantAddress: "Kukatpally, Hyderabad",
    customer: "Customer",
    customerAddress: "Miyapur, Hyderabad",
    distance: "4.1 km",
    estimatedTime: "22 min",
    amount: 540,
    items: 4,
  },
];

const NewDeliveryScreen: React.FC<NewDeliveryScreenProps> = ({
  navigation,
}) => {
  const [acceptingId, setAcceptingId] = useState<string | null>(null);

  const handleAccept = (delivery: DeliveryOrder) => {
    setAcceptingId(delivery.id);

    setTimeout(() => {
      setAcceptingId(null);

      Alert.alert(
        "Delivery Accepted",
        `Order #${delivery.id} has been assigned to you.`,
        [
          {
            text: "View Delivery",
            onPress: () => {
              navigation?.navigate("DeliveryDetails", {
                orderId: delivery.id,
              });
            },
          },
        ],
      );
    }, 600);
  };

  const handleViewDetails = (delivery: DeliveryOrder) => {
    navigation?.navigate("DeliveryDetails", {
      orderId: delivery.id,
    });
  };

  const renderDeliveryCard = (delivery: DeliveryOrder) => {
    const isAccepting = acceptingId === delivery.id;

    return (
      <View style={styles.deliveryCard} key={delivery.id}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.orderLabel}>NEW DELIVERY</Text>
            <Text style={styles.orderId}>#{delivery.id}</Text>
          </View>

          <View style={styles.amountBadge}>
            <Text style={styles.amountText}>
              ₹{delivery.amount.toFixed(0)}
            </Text>
          </View>
        </View>

        <View style={styles.routeSection}>
          <View style={styles.routePoint}>
            <View style={styles.pickupDot}>
              <Text style={styles.pointText}>R</Text>
            </View>

            <View style={styles.routeContent}>
              <Text style={styles.routeLabel}>PICKUP</Text>
              <Text style={styles.restaurantName}>
                {delivery.restaurant}
              </Text>
              <Text style={styles.address}>
                {delivery.restaurantAddress}
              </Text>
            </View>
          </View>

          <View style={styles.routeLine} />

          <View style={styles.routePoint}>
            <View style={styles.deliveryDot}>
              <Text style={styles.pointText}>C</Text>
            </View>

            <View style={styles.routeContent}>
              <Text style={styles.routeLabel}>DELIVER TO</Text>
              <Text style={styles.customerName}>
                {delivery.customer}
              </Text>
              <Text style={styles.address}>
                {delivery.customerAddress}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.detailsRow}>
          <View style={styles.detailItem}>
            <Text style={styles.detailIcon}>📍</Text>
            <View>
              <Text style={styles.detailLabel}>Distance</Text>
              <Text style={styles.detailValue}>
                {delivery.distance}
              </Text>
            </View>
          </View>

          <View style={styles.detailItem}>
            <Text style={styles.detailIcon}>⏱</Text>
            <View>
              <Text style={styles.detailLabel}>Est. Time</Text>
              <Text style={styles.detailValue}>
                {delivery.estimatedTime}
              </Text>
            </View>
          </View>

          <View style={styles.detailItem}>
            <Text style={styles.detailIcon}>🍴</Text>
            <View>
              <Text style={styles.detailLabel}>Items</Text>
              <Text style={styles.detailValue}>
                {delivery.items}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.detailsButton}
            onPress={() => handleViewDetails(delivery)}
            disabled={isAccepting}
            activeOpacity={0.8}
          >
            <Text style={styles.detailsButtonText}>
              Details
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.acceptButton}
            onPress={() => handleAccept(delivery)}
            disabled={isAccepting}
            activeOpacity={0.8}
          >
            {isAccepting ? (
              <ActivityIndicator
                size="small"
                color="#FFFFFF"
              />
            ) : (
              <Text style={styles.acceptButtonText}>
                Accept Delivery
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation?.goBack()}
          activeOpacity={0.8}
        >
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>

        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>New Deliveries</Text>
          <Text style={styles.headerSubtitle}>
            Orders available near you
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.availabilityCard}>
          <View style={styles.onlineDot} />

          <View style={styles.availabilityText}>
            <Text style={styles.availabilityTitle}>
              You are Online
            </Text>

            <Text style={styles.availabilitySubtitle}>
              New delivery requests will appear here
            </Text>
          </View>

          <Text style={styles.countBadge}>
            {availableDeliveries.length}
          </Text>
        </View>

        <View style={styles.headingRow}>
          <Text style={styles.sectionTitle}>
            Available Deliveries
          </Text>

          <Text style={styles.refreshText}>Updated now</Text>
        </View>

        {availableDeliveries.length > 0 ? (
          availableDeliveries.map(renderDeliveryCard)
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>📦</Text>

            <Text style={styles.emptyTitle}>
              No New Deliveries
            </Text>

            <Text style={styles.emptyText}>
              Stay online and new delivery requests will appear here.
            </Text>
          </View>
        )}

        <View style={styles.tipCard}>
          <Text style={styles.tipTitle}>💡 Delivery Tip</Text>

          <Text style={styles.tipText}>
            Check the pickup and delivery locations before accepting
            an order. This helps you plan your route efficiently.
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
    paddingBottom: 16,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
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
    fontWeight: "800",
  },
  headerSubtitle: {
    color: "#E3F2FD",
    fontSize: 12,
    marginTop: 3,
  },
  content: {
    padding: 16,
  },
  availabilityCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    flexDirection: "row",
    alignItems: "center",
  },
  onlineDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: "#16A34A",
  },
  availabilityText: {
    flex: 1,
    marginLeft: 10,
  },
  availabilityTitle: {
    color: "#1F2937",
    fontSize: 14,
    fontWeight: "700",
  },
  availabilitySubtitle: {
    color: "#6B7280",
    fontSize: 11,
    marginTop: 3,
  },
  countBadge: {
    minWidth: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#E3F2FD",
    color: "#1976D2",
    textAlign: "center",
    textAlignVertical: "center",
    fontSize: 13,
    fontWeight: "800",
    paddingTop: 6,
  },
  headingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    color: "#1F2937",
    fontSize: 18,
    fontWeight: "700",
  },
  refreshText: {
    color: "#16A34A",
    fontSize: 11,
    fontWeight: "600",
  },
  deliveryCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  orderLabel: {
    color: "#1976D2",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  orderId: {
    color: "#1F2937",
    fontSize: 16,
    fontWeight: "700",
    marginTop: 3,
  },
  amountBadge: {
    backgroundColor: "#DCFCE7",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  amountText: {
    color: "#16A34A",
    fontSize: 15,
    fontWeight: "800",
  },
  routeSection: {
    marginBottom: 16,
  },
  routePoint: {
    flexDirection: "row",
    alignItems: "center",
  },
  pickupDot: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#E3F2FD",
    alignItems: "center",
    justifyContent: "center",
  },
  deliveryDot: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
  },
  pointText: {
    color: "#1976D2",
    fontSize: 14,
    fontWeight: "800",
  },
  routeContent: {
    flex: 1,
    marginLeft: 11,
  },
  routeLabel: {
    color: "#9CA3AF",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.7,
  },
  restaurantName: {
    color: "#1F2937",
    fontSize: 14,
    fontWeight: "700",
    marginTop: 2,
  },
  customerName: {
    color: "#1F2937",
    fontSize: 14,
    fontWeight: "700",
    marginTop: 2,
  },
  address: {
    color: "#6B7280",
    fontSize: 11,
    marginTop: 2,
  },
  routeLine: {
    width: 2,
    height: 25,
    backgroundColor: "#D1D5DB",
    marginLeft: 18,
    marginVertical: 3,
  },
  detailsRow: {
    backgroundColor: "#F8FAFC",
    borderRadius: 10,
    padding: 11,
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  detailIcon: {
    fontSize: 15,
    marginRight: 5,
  },
  detailLabel: {
    color: "#9CA3AF",
    fontSize: 9,
  },
  detailValue: {
    color: "#1F2937",
    fontSize: 12,
    fontWeight: "700",
    marginTop: 2,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
  },
  detailsButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: "#1976D2",
    alignItems: "center",
    justifyContent: "center",
  },
  detailsButtonText: {
    color: "#1976D2",
    fontSize: 13,
    fontWeight: "700",
  },
  acceptButton: {
    flex: 1.5,
    minHeight: 46,
    borderRadius: 9,
    backgroundColor: "#1976D2",
    alignItems: "center",
    justifyContent: "center",
  },
  acceptButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 35,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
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
    lineHeight: 19,
    textAlign: "center",
    marginTop: 6,
  },
  tipCard: {
    backgroundColor: "#E3F2FD",
    borderRadius: 14,
    padding: 16,
    marginTop: 8,
  },
  tipTitle: {
    color: "#1976D2",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 6,
  },
  tipText: {
    color: "#4B5563",
    fontSize: 12,
    lineHeight: 18,
  },
  bottomSpace: {
    height: 30,
  },
});

export default NewDeliveryScreen;