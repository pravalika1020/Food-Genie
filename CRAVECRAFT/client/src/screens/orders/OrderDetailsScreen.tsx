import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";

import { useOrderStore } from "../../store/orderStore";

type OrderDetailsScreenProps = {
  route?: {
    params?: {
      orderId?: string;
    };
  };
  navigation?: {
    goBack?: () => void;
    navigate?: (
      screen: string,
      params?: unknown
    ) => void;
  };
};

const BLUE = "#1565C0";

const formatStatus = (status?: string): string => {
  if (!status) {
    return "Order Placed";
  }

  return status
    .replace(/_/g, " ")
    .replace(/-/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
};

const getStatusColor = (status?: string): string => {
  switch (status?.toLowerCase()) {
    case "delivered":
      return "#198754";

    case "cancelled":
    case "canceled":
      return "#DC3545";

    case "out_for_delivery":
    case "out-for-delivery":
      return "#FF8C00";

    case "preparing":
      return "#7B61FF";

    case "confirmed":
      return BLUE;

    default:
      return "#666666";
  }
};

const formatDate = (date?: string): string => {
  if (!date) {
    return "N/A";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "N/A";
  }

  return parsedDate.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const OrderDetailsScreen = ({
  route,
  navigation,
}: OrderDetailsScreenProps) => {
  const orderId = route?.params?.orderId;

  const {
    selectedOrder,
    fetchOrderById,
    cancel,
    reorderItems,
    error,
  } = useOrderStore();

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] =
    useState(false);

  const loadOrder = useCallback(async () => {
    if (!orderId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      await fetchOrderById(orderId);
    } finally {
      setLoading(false);
    }
  }, [orderId, fetchOrderById]);

  useFocusEffect(
    useCallback(() => {
      void loadOrder();
    }, [loadOrder])
  );

  const handleCancelOrder = () => {
    if (!orderId) {
      return;
    }

    Alert.alert(
      "Cancel Order",
      "Are you sure you want to cancel this order?",
      [
        {
          text: "Keep Order",
          style: "cancel",
        },
        {
          text: "Cancel Order",
          style: "destructive",
          onPress: () => {
            void confirmCancel();
          },
        },
      ]
    );
  };

  const confirmCancel = async () => {
    if (!orderId) {
      return;
    }

    try {
      setActionLoading(true);

      await cancel(orderId);
      await loadOrder();

      Alert.alert(
        "Order Cancelled",
        "Your order has been cancelled successfully."
      );
    } catch {
      Alert.alert(
        "Unable to cancel",
        "We could not cancel this order. Please try again."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleReorder = async () => {
    if (!orderId) {
      return;
    }

    try {
      setActionLoading(true);

      await reorderItems(orderId);

      navigation?.navigate?.("Cart");
    } catch {
      Alert.alert(
        "Unable to reorder",
        "Some items may no longer be available."
      );
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation?.goBack?.()}
          >
            <Text style={styles.backText}>‹</Text>
          </TouchableOpacity>

          <Text style={styles.headerTitle}>
            Order Details
          </Text>

          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.centered}>
          <ActivityIndicator
            size="large"
            color={BLUE}
          />

          <Text style={styles.loadingText}>
            Loading order details...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!orderId || !selectedOrder) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation?.goBack?.()}
          >
            <Text style={styles.backText}>‹</Text>
          </TouchableOpacity>

          <Text style={styles.headerTitle}>
            Order Details
          </Text>

          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.centered}>
          <Text style={styles.emptyEmoji}>
            📦
          </Text>

          <Text style={styles.emptyTitle}>
            Order not found
          </Text>

          <Text style={styles.emptyText}>
            {error ||
              "We couldn't load this order."}
          </Text>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => navigation?.goBack?.()}
          >
            <Text style={styles.primaryButtonText}>
              Go Back
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // TypeScript now knows selectedOrder is not null.
  const order = selectedOrder;

  const statusColor = getStatusColor(
    order.status
  );

  const normalizedStatus =
    order.status?.toLowerCase();

  const isActive =
    normalizedStatus !== "delivered" &&
    normalizedStatus !== "cancelled" &&
    normalizedStatus !== "canceled";

  const isDelivered =
    normalizedStatus === "delivered";

  const restaurantName =
    typeof order.restaurant === "object" &&
    order.restaurant !== null &&
    "name" in order.restaurant
      ? String(
          (
            order.restaurant as {
              name?: string;
            }
          ).name || "Restaurant"
        )
      : "Restaurant";

  const itemCount =
    order.items?.reduce(
      (total, item) =>
        total + (item.quantity || 0),
      0
    ) || 0;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation?.goBack?.()}
        >
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          Order Details
        </Text>

        <TouchableOpacity
          style={styles.helpButton}
          onPress={() =>
            navigation?.navigate?.("Support", {
              orderId,
            })
          }
        >
          <Text style={styles.helpText}>?</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {error && (
          <View style={styles.warningBox}>
            <Text style={styles.warningText}>
              {error}
            </Text>
          </View>
        )}

        {/* STATUS */}
        <View style={styles.statusCard}>
          <View
            style={[
              styles.statusIcon,
              {
                backgroundColor: `${statusColor}15`,
              },
            ]}
          >
            <Text style={styles.statusEmoji}>
              {isDelivered
                ? "🎉"
                : normalizedStatus ===
                      "cancelled" ||
                  normalizedStatus ===
                      "canceled"
                ? "❌"
                : "🍽️"}
            </Text>
          </View>

          <View style={styles.statusContent}>
            <Text style={styles.statusLabel}>
              ORDER STATUS
            </Text>

            <Text
              style={[
                styles.statusTitle,
                {
                  color: statusColor,
                },
              ]}
            >
              {formatStatus(order.status)}
            </Text>

            <Text style={styles.statusDescription}>
              {isDelivered
                ? "Your order has been delivered. Enjoy your meal!"
                : normalizedStatus ===
                      "cancelled" ||
                  normalizedStatus ===
                      "canceled"
                ? "This order has been cancelled."
                : "Your order is being processed."}
            </Text>
          </View>
        </View>

        {/* LIVE TRACKING */}
        {isActive && (
          <TouchableOpacity
            style={styles.trackButton}
            activeOpacity={0.85}
            onPress={() =>
              navigation?.navigate?.(
                "LiveOrderTracking",
                {
                  orderId,
                }
              )
            }
          >
            <Text style={styles.trackButtonText}>
              🛵 Track Live Order
            </Text>
          </TouchableOpacity>
        )}

        {/* RESTAURANT */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Restaurant
          </Text>

          <View style={styles.restaurantCard}>
            <View style={styles.restaurantIcon}>
              <Text style={styles.restaurantEmoji}>
                🍴
              </Text>
            </View>

            <View style={styles.restaurantContent}>
              <Text
                style={styles.restaurantName}
                numberOfLines={1}
              >
                {restaurantName}
              </Text>

              <Text style={styles.restaurantSubtext}>
                Your food order
              </Text>
            </View>
          </View>
        </View>

        {/* ITEMS */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Items
            </Text>

            <Text style={styles.itemCount}>
              {itemCount}{" "}
              {itemCount === 1
                ? "item"
                : "items"}
            </Text>
          </View>

          <View style={styles.itemsCard}>
            {order.items?.map(
              (item, index) => (
                <View
                  key={`${item.foodId}-${index}`}
                  style={[
                    styles.itemRow,
                    index <
                      order.items.length - 1 &&
                      styles.itemBorder,
                  ]}
                >
                  <View style={styles.quantityBox}>
                    <Text
                      style={styles.quantityText}
                    >
                      {item.quantity}
                    </Text>
                  </View>

                  <View style={styles.itemContent}>
                    <Text
                      style={styles.itemName}
                      numberOfLines={2}
                    >
                      {item.foodId}
                    </Text>

                    {item.customizations &&
                      Object.keys(
                        item.customizations
                      ).length > 0 && (
                        <Text
                          style={
                            styles.customizationText
                          }
                        >
                          Customizations added
                        </Text>
                      )}
                  </View>

                  <Text style={styles.itemPrice}>
                    ₹
                    {(
                      (item.price || 0) *
                      item.quantity
                    ).toFixed(0)}
                  </Text>
                </View>
              )
            )}
          </View>
        </View>

        {/* BILL */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Bill Summary
          </Text>

          <View style={styles.billCard}>
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>
                Item total
              </Text>

              <Text style={styles.billValue}>
                ₹{(order.subtotal || 0).toFixed(0)}
              </Text>
            </View>

            <View style={styles.billRow}>
              <Text style={styles.billLabel}>
                Discount
              </Text>

              <Text
                style={[
                  styles.billValue,
                  styles.discountValue,
                ]}
              >
                -₹{(order.discount || 0).toFixed(0)}
              </Text>
            </View>

            <View style={styles.billRow}>
              <Text style={styles.billLabel}>
                Delivery fee
              </Text>

              <Text style={styles.billValue}>
                {(order.deliveryFee || 0) === 0
                  ? "FREE"
                  : `₹${(
                      order.deliveryFee || 0
                    ).toFixed(0)}`}
              </Text>
            </View>

            <View style={styles.billRow}>
              <Text style={styles.billLabel}>
                CraveCraft platform fee
              </Text>

              <Text style={styles.billValue}>
                ₹{(order.platformFee ?? 10).toFixed(0)}
              </Text>
            </View>

            <View style={styles.billDivider} />

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>
                Total
              </Text>

              <Text style={styles.totalValue}>
                ₹{(order.total || 0).toFixed(0)}
              </Text>
            </View>
          </View>
        </View>

        {/* PAYMENT + ORDER INFO */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Payment & Order Info
          </Text>

          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>
                Order ID
              </Text>

              <Text
                style={styles.infoValue}
                numberOfLines={1}
              >
                #{order.orderNumber || orderId}
              </Text>
            </View>

            <View style={styles.infoDivider} />

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>
                Payment status
              </Text>

              <Text style={styles.infoValue}>
                {formatStatus(
                  order.paymentStatus ||
                    "pending"
                )}
              </Text>
            </View>

            <View style={styles.infoDivider} />

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>
                Ordered on
              </Text>

              <Text style={styles.infoValue}>
                {formatDate(order.createdAt)}
              </Text>
            </View>
          </View>
        </View>

        {/* RATE */}
        {isDelivered && (
          <TouchableOpacity
            style={styles.rateButton}
            activeOpacity={0.85}
            onPress={() =>
              navigation?.navigate?.(
                "RateOrder",
                {
                  orderId,
                  restaurantName,
                }
              )
            }
          >
            <Text style={styles.rateButtonText}>
              ⭐ Rate Your Order
            </Text>
          </TouchableOpacity>
        )}

        {/* REORDER */}
        {isDelivered && (
          <TouchableOpacity
            style={[
              styles.reorderButton,
              actionLoading &&
                styles.disabledButton,
            ]}
            disabled={actionLoading}
            activeOpacity={0.85}
            onPress={() => {
              void handleReorder();
            }}
          >
            <Text style={styles.reorderButtonText}>
              {actionLoading
                ? "Adding to Cart..."
                : "🔄 Reorder"}
            </Text>
          </TouchableOpacity>
        )}

        {/* CANCEL */}
        {isActive && (
          <TouchableOpacity
            style={[
              styles.cancelButton,
              actionLoading &&
                styles.disabledButton,
            ]}
            disabled={actionLoading}
            activeOpacity={0.85}
            onPress={handleCancelOrder}
          >
            <Text style={styles.cancelButtonText}>
              Cancel Order
            </Text>
          </TouchableOpacity>
        )}

        <Text style={styles.footerText}>
          Thank you for ordering with
          CraveCraft 💙
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};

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

  helpButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#EAF3FF",
    alignItems: "center",
    justifyContent: "center",
  },

  helpText: {
    fontSize: 16,
    fontWeight: "900",
    color: BLUE,
  },

  content: {
    padding: 15,
    paddingBottom: 35,
  },

  warningBox: {
    marginBottom: 12,
    padding: 10,
    borderRadius: 9,
    backgroundColor: "#FFF8E6",
    borderWidth: 1,
    borderColor: "#FFE3A3",
  },

  warningText: {
    fontSize: 10,
    color: "#8A6500",
  },

  statusCard: {
    padding: 15,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E6EA",
    flexDirection: "row",
    alignItems: "center",
  },

  statusIcon: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: "center",
    justifyContent: "center",
  },

  statusEmoji: {
    fontSize: 28,
  },

  statusContent: {
    flex: 1,
    marginLeft: 12,
  },

  statusLabel: {
    fontSize: 8,
    fontWeight: "900",
    color: "#999",
  },

  statusTitle: {
    marginTop: 3,
    fontSize: 18,
    fontWeight: "900",
  },

  statusDescription: {
    marginTop: 4,
    fontSize: 10,
    lineHeight: 15,
    color: "#777",
  },

  trackButton: {
    minHeight: 46,
    marginTop: 12,
    borderRadius: 10,
    backgroundColor: BLUE,
    alignItems: "center",
    justifyContent: "center",
  },

  trackButtonText: {
    fontSize: 13,
    fontWeight: "900",
    color: "#FFFFFF",
  },

  section: {
    marginTop: 17,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  sectionTitle: {
    marginBottom: 9,
    fontSize: 15,
    fontWeight: "900",
    color: "#20252B",
  },

  itemCount: {
    marginBottom: 9,
    fontSize: 10,
    color: "#888",
  },

  restaurantCard: {
    padding: 13,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E6EA",
    flexDirection: "row",
    alignItems: "center",
  },

  restaurantIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "#FFF4E5",
    alignItems: "center",
    justifyContent: "center",
  },

  restaurantEmoji: {
    fontSize: 23,
  },

  restaurantContent: {
    flex: 1,
    marginLeft: 10,
  },

  restaurantName: {
    fontSize: 14,
    fontWeight: "900",
    color: "#20252B",
  },

  restaurantSubtext: {
    marginTop: 3,
    fontSize: 10,
    color: "#777",
  },

  itemsCard: {
    paddingHorizontal: 13,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E6EA",
  },

  itemRow: {
    minHeight: 62,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
  },

  itemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#EEF0F2",
  },

  quantityBox: {
    width: 27,
    height: 27,
    borderRadius: 6,
    backgroundColor: "#EAF3FF",
    alignItems: "center",
    justifyContent: "center",
  },

  quantityText: {
    fontSize: 11,
    fontWeight: "900",
    color: BLUE,
  },

  itemContent: {
    flex: 1,
    marginLeft: 10,
    paddingRight: 8,
  },

  itemName: {
    fontSize: 12,
    fontWeight: "800",
    color: "#333",
  },

  customizationText: {
    marginTop: 3,
    fontSize: 9,
    color: "#888",
  },

  itemPrice: {
    fontSize: 12,
    fontWeight: "800",
    color: "#20252B",
  },

  billCard: {
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E6EA",
  },

  billRow: {
    minHeight: 31,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  billLabel: {
    fontSize: 11,
    color: "#666",
  },

  billValue: {
    fontSize: 11,
    fontWeight: "700",
    color: "#333",
  },

  discountValue: {
    color: "#198754",
  },

  billDivider: {
    height: 1,
    marginVertical: 7,
    backgroundColor: "#EEF0F2",
  },

  totalRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  totalLabel: {
    fontSize: 14,
    fontWeight: "900",
    color: "#20252B",
  },

  totalValue: {
    fontSize: 18,
    fontWeight: "900",
    color: BLUE,
  },

  infoCard: {
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E6EA",
  },

  infoRow: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  infoLabel: {
    fontSize: 10,
    color: "#777",
  },

  infoValue: {
    maxWidth: "62%",
    fontSize: 10,
    fontWeight: "700",
    color: "#333",
    textAlign: "right",
  },

  infoDivider: {
    height: 1,
    backgroundColor: "#EEF0F2",
  },

  rateButton: {
    minHeight: 46,
    marginTop: 15,
    borderRadius: 10,
    backgroundColor: BLUE,
    alignItems: "center",
    justifyContent: "center",
  },

  rateButtonText: {
    fontSize: 13,
    fontWeight: "900",
    color: "#FFFFFF",
  },

  reorderButton: {
    minHeight: 46,
    marginTop: 10,
    borderRadius: 10,
    backgroundColor: "#EAF3FF",
    borderWidth: 1,
    borderColor: "#C9DFF7",
    alignItems: "center",
    justifyContent: "center",
  },

  reorderButtonText: {
    fontSize: 13,
    fontWeight: "900",
    color: BLUE,
  },

  cancelButton: {
    minHeight: 44,
    marginTop: 10,
    borderRadius: 10,
    backgroundColor: "#FFF1F1",
    borderWidth: 1,
    borderColor: "#FFD4D4",
    alignItems: "center",
    justifyContent: "center",
  },

  cancelButtonText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#C62828",
  },

  disabledButton: {
    opacity: 0.5,
  },

  footerText: {
    marginTop: 20,
    fontSize: 10,
    color: "#999",
    textAlign: "center",
  },

  centered: {
    flex: 1,
    paddingHorizontal: 30,
    alignItems: "center",
    justifyContent: "center",
  },

  loadingText: {
    marginTop: 10,
    fontSize: 12,
    color: "#777",
  },

  emptyEmoji: {
    fontSize: 55,
  },

  emptyTitle: {
    marginTop: 12,
    fontSize: 20,
    fontWeight: "900",
    color: "#20252B",
  },

  emptyText: {
    marginTop: 7,
    fontSize: 12,
    lineHeight: 18,
    color: "#777",
    textAlign: "center",
  },

  primaryButton: {
    marginTop: 20,
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 9,
    backgroundColor: BLUE,
  },

  primaryButtonText: {
    fontSize: 12,
    fontWeight: "900",
    color: "#FFFFFF",
  },
});

export default OrderDetailsScreen;