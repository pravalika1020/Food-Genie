import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";

import { useOrderStore } from "../../store/orderStore";

type LiveOrderTrackingScreenProps = {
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

const ORDER_STEPS = [
  {
    key: "placed",
    title: "Order Placed",
    description: "Your order has been received",
    icon: "📝",
  },
  {
    key: "confirmed",
    title: "Order Confirmed",
    description: "Restaurant has accepted your order",
    icon: "✅",
  },
  {
    key: "preparing",
    title: "Preparing Food",
    description: "Your food is being prepared",
    icon: "👨‍🍳",
  },
  {
    key: "ready",
    title: "Ready for Pickup",
    description: "Food is ready for the delivery partner",
    icon: "📦",
  },
  {
    key: "out_for_delivery",
    title: "Out for Delivery",
    description: "Your order is on the way",
    icon: "🛵",
  },
  {
    key: "delivered",
    title: "Delivered",
    description: "Enjoy your delicious meal",
    icon: "🎉",
  },
];

const getStepIndex = (status?: string): number => {
  const normalized = status
    ?.toLowerCase()
    .replace(/-/g, "_");

  const statusMap: Record<string, number> = {
    pending: 0,
    placed: 0,
    order_placed: 0,
    confirmed: 1,
    accepted: 1,
    preparing: 2,
    food_preparing: 2,
    ready: 3,
    ready_for_pickup: 3,
    picked_up: 4,
    out_for_delivery: 4,
    delivered: 5,
  };

  return statusMap[normalized || ""] ?? 0;
};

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

const LiveOrderTrackingScreen = ({
  route,
  navigation,
}: LiveOrderTrackingScreenProps) => {
  const orderId = route?.params?.orderId;

  const {
    selectedOrder,
    fetchOrderById,
    error,
  } = useOrderStore();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadOrder = useCallback(
    async (isRefresh = false) => {
      if (!orderId) {
        setLoading(false);
        return;
      }

      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        await fetchOrderById(orderId);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [orderId, fetchOrderById]
  );

  useFocusEffect(
    useCallback(() => {
      void loadOrder();
    }, [loadOrder])
  );

  useEffect(() => {
    if (!orderId) {
      return;
    }

    const interval = setInterval(() => {
      void fetchOrderById(orderId);
    }, 15000);

    return () => {
      clearInterval(interval);
    };
  }, [orderId, fetchOrderById]);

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
            Live Order Tracking
          </Text>

          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.centered}>
          <ActivityIndicator
            size="large"
            color={BLUE}
          />

          <Text style={styles.loadingText}>
            Getting your latest order status...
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
            Live Order Tracking
          </Text>

          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.centered}>
          <Text style={styles.errorEmoji}>📦</Text>

          <Text style={styles.errorTitle}>
            Order not found
          </Text>

          <Text style={styles.errorDescription}>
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

  const order = selectedOrder;

  const currentStatus = order.status || "placed";
  const currentStep = getStepIndex(currentStatus);

  const isCancelled =
    currentStatus === "cancelled" ||
    currentStatus === "canceled";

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

  const handleRefresh = () => {
    void loadOrder(true);
  };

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
          Live Order Tracking
        </Text>

        <View style={styles.liveIndicator}>
          <View style={styles.liveDot} />

          <Text style={styles.liveText}>
            LIVE
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={BLUE}
          />
        }
      >
        {error && (
          <View style={styles.warningBox}>
            <Text style={styles.warningText}>
              {error}
            </Text>
          </View>
        )}

        <View style={styles.statusCard}>
          <View style={styles.statusIcon}>
            <Text style={styles.statusEmoji}>
              {isCancelled
                ? "❌"
                : currentStatus === "delivered"
                ? "🎉"
                : "🛵"}
            </Text>
          </View>

          <View style={styles.statusContent}>
            <Text style={styles.statusLabel}>
              Current Status
            </Text>

            <Text style={styles.statusTitle}>
              {isCancelled
                ? "Order Cancelled"
                : formatStatus(currentStatus)}
            </Text>

            <Text style={styles.statusDescription}>
              {isCancelled
                ? "This order has been cancelled."
                : currentStatus === "delivered"
                ? "Your order has been delivered. Enjoy your meal!"
                : "We're keeping you updated as your order moves."}
            </Text>
          </View>
        </View>

        <View style={styles.mapCard}>
          <View style={styles.mapBackground}>
            <View style={styles.mapRoadHorizontal} />
            <View style={styles.mapRoadVertical} />
            <View style={styles.mapRoadDiagonal} />

            <View style={styles.restaurantPin}>
              <Text style={styles.pinEmoji}>🍽️</Text>
            </View>

            <View style={styles.deliveryPin}>
              <Text style={styles.pinEmoji}>🛵</Text>
            </View>

            <View style={styles.homePin}>
              <Text style={styles.pinEmoji}>🏠</Text>
            </View>

            <View style={styles.mapRoute} />
          </View>

          <View style={styles.mapInfo}>
            <Text style={styles.mapTitle}>
              Delivery in progress
            </Text>

            <Text style={styles.mapText}>
              Live delivery location will appear
              here when available.
            </Text>
          </View>
        </View>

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

            <Text style={styles.restaurantSubtitle}>
              Your food order
            </Text>
          </View>

          <Text style={styles.total}>
            ₹{(order.total || 0).toFixed(0)}
          </Text>
        </View>

        <View style={styles.timelineCard}>
          <Text style={styles.sectionTitle}>
            Order Progress
          </Text>

          {isCancelled ? (
            <View style={styles.cancelledBox}>
              <Text style={styles.cancelledIcon}>
                ❌
              </Text>

              <View style={styles.cancelledContent}>
                <Text style={styles.cancelledTitle}>
                  Order Cancelled
                </Text>

                <Text
                  style={styles.cancelledDescription}
                >
                  This order is no longer being
                  processed.
                </Text>
              </View>
            </View>
          ) : (
            ORDER_STEPS.map((step, index) => {
              const completed = index < currentStep;
              const active = index === currentStep;

              return (
                <View
                  key={step.key}
                  style={styles.timelineRow}
                >
                  <View style={styles.timelineColumn}>
                    <View
                      style={[
                        styles.timelineCircle,
                        completed &&
                          styles.completedCircle,
                        active &&
                          styles.activeCircle,
                      ]}
                    >
                      <Text
                        style={[
                          styles.timelineIcon,
                          (completed || active) &&
                            styles.activeTimelineIcon,
                        ]}
                      >
                        {completed
                          ? "✓"
                          : step.icon}
                      </Text>
                    </View>

                    {index <
                      ORDER_STEPS.length - 1 && (
                      <View
                        style={[
                          styles.timelineLine,
                          completed &&
                            styles.completedLine,
                        ]}
                      />
                    )}
                  </View>

                  <View
                    style={[
                      styles.timelineContent,
                      index <
                        ORDER_STEPS.length - 1 &&
                        styles.timelineContentSpacing,
                    ]}
                  >
                    <Text
                      style={[
                        styles.stepTitle,
                        active &&
                          styles.activeStepTitle,
                        completed &&
                          styles.completedStepTitle,
                      ]}
                    >
                      {step.title}
                    </Text>

                    <Text
                      style={styles.stepDescription}
                    >
                      {step.description}
                    </Text>
                  </View>
                </View>
              );
            })
          )}
        </View>

        <View style={styles.orderInfoCard}>
          <Text style={styles.sectionTitle}>
            Order Information
          </Text>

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
              Payment
            </Text>

            <Text style={styles.infoValue}>
              {formatStatus(
                order.paymentStatus || "pending"
              )}
            </Text>
          </View>

          <View style={styles.infoDivider} />

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>
              Total
            </Text>

            <Text style={styles.totalValue}>
              ₹{(order.total || 0).toFixed(0)}
            </Text>
          </View>
        </View>

        {currentStatus === "delivered" && (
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

        <Text style={styles.autoUpdateText}>
          Status updates automatically every 15
          seconds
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
    fontSize: 17,
    fontWeight: "900",
    color: "#20252B",
  },

  headerSpacer: {
    width: 52,
  },

  liveIndicator: {
    minWidth: 52,
    paddingHorizontal: 7,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: "#EAF8EF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  liveDot: {
    width: 6,
    height: 6,
    marginRight: 4,
    borderRadius: 3,
    backgroundColor: "#198754",
  },

  liveText: {
    fontSize: 8,
    fontWeight: "900",
    color: "#198754",
  },

  content: {
    padding: 15,
    paddingBottom: 30,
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
    backgroundColor: "#EAF3FF",
    flexDirection: "row",
    alignItems: "center",
  },

  statusIcon: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  statusEmoji: {
    fontSize: 29,
  },

  statusContent: {
    flex: 1,
    marginLeft: 12,
  },

  statusLabel: {
    fontSize: 9,
    fontWeight: "700",
    color: "#6A7887",
    textTransform: "uppercase",
  },

  statusTitle: {
    marginTop: 3,
    fontSize: 18,
    fontWeight: "900",
    color: "#17324D",
  },

  statusDescription: {
    marginTop: 4,
    fontSize: 10,
    lineHeight: 15,
    color: "#637789",
  },

  mapCard: {
    marginTop: 13,
    overflow: "hidden",
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E1E5E9",
  },

  mapBackground: {
    height: 190,
    position: "relative",
    overflow: "hidden",
    backgroundColor: "#EAF0E8",
  },

  mapRoadHorizontal: {
    position: "absolute",
    top: 83,
    left: -20,
    right: -20,
    height: 30,
    backgroundColor: "#FFFFFF",
    transform: [{ rotate: "-4deg" }],
  },

  mapRoadVertical: {
    position: "absolute",
    top: -30,
    left: 145,
    width: 28,
    height: 260,
    backgroundColor: "#FFFFFF",
    transform: [{ rotate: "12deg" }],
  },

  mapRoadDiagonal: {
    position: "absolute",
    top: 45,
    left: -40,
    width: 350,
    height: 18,
    backgroundColor: "#DCE5D9",
    transform: [{ rotate: "25deg" }],
  },

  mapRoute: {
    position: "absolute",
    top: 90,
    left: 85,
    width: 145,
    height: 4,
    borderRadius: 2,
    backgroundColor: BLUE,
    transform: [{ rotate: "-12deg" }],
  },

  restaurantPin: {
    position: "absolute",
    top: 37,
    left: 45,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: BLUE,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
  },

  deliveryPin: {
    position: "absolute",
    top: 92,
    left: 178,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: BLUE,
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
  },

  homePin: {
    position: "absolute",
    top: 118,
    right: 37,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: "#198754",
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
  },

  pinEmoji: {
    fontSize: 20,
  },

  mapInfo: {
    padding: 12,
  },

  mapTitle: {
    fontSize: 13,
    fontWeight: "900",
    color: "#20252B",
  },

  mapText: {
    marginTop: 3,
    fontSize: 10,
    color: "#777",
  },

  restaurantCard: {
    marginTop: 13,
    padding: 13,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E1E5E9",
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

  restaurantSubtitle: {
    marginTop: 3,
    fontSize: 10,
    color: "#777",
  },

  total: {
    fontSize: 15,
    fontWeight: "900",
    color: "#20252B",
  },

  timelineCard: {
    marginTop: 13,
    padding: 15,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E1E5E9",
  },

  sectionTitle: {
    marginBottom: 16,
    fontSize: 16,
    fontWeight: "900",
    color: "#20252B",
  },

  timelineRow: {
    minHeight: 67,
    flexDirection: "row",
  },

  timelineColumn: {
    width: 42,
    alignItems: "center",
  },

  timelineCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#EEF1F4",
    alignItems: "center",
    justifyContent: "center",
  },

  completedCircle: {
    backgroundColor: "#EAF8EF",
  },

  activeCircle: {
    backgroundColor: BLUE,
  },

  timelineIcon: {
    fontSize: 14,
    color: "#8A939D",
  },

  activeTimelineIcon: {
    color: "#FFFFFF",
  },

  timelineLine: {
    width: 2,
    flex: 1,
    marginVertical: 2,
    backgroundColor: "#E2E6EA",
  },

  completedLine: {
    backgroundColor: "#7BC69A",
  },

  timelineContent: {
    flex: 1,
    paddingLeft: 10,
  },

  timelineContentSpacing: {
    paddingBottom: 15,
  },

  stepTitle: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: "800",
    color: "#8A939D",
  },

  activeStepTitle: {
    color: BLUE,
    fontWeight: "900",
  },

  completedStepTitle: {
    color: "#198754",
  },

  stepDescription: {
    marginTop: 3,
    fontSize: 10,
    lineHeight: 15,
    color: "#999",
  },

  cancelledBox: {
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#FFF1F1",
    flexDirection: "row",
    alignItems: "center",
  },

  cancelledIcon: {
    fontSize: 25,
  },

  cancelledContent: {
    flex: 1,
    marginLeft: 10,
  },

  cancelledTitle: {
    fontSize: 13,
    fontWeight: "900",
    color: "#C62828",
  },

  cancelledDescription: {
    marginTop: 3,
    fontSize: 10,
    color: "#888",
  },

  orderInfoCard: {
    marginTop: 13,
    padding: 15,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E1E5E9",
  },

  infoRow: {
    minHeight: 32,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  infoLabel: {
    fontSize: 11,
    color: "#777",
  },

  infoValue: {
    maxWidth: "60%",
    fontSize: 11,
    fontWeight: "700",
    color: "#444",
    textAlign: "right",
  },

  totalValue: {
    fontSize: 14,
    fontWeight: "900",
    color: BLUE,
  },

  infoDivider: {
    height: 1,
    backgroundColor: "#EEF0F2",
  },

  rateButton: {
    minHeight: 47,
    marginTop: 13,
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

  autoUpdateText: {
    marginTop: 13,
    fontSize: 9,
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
    textAlign: "center",
  },

  errorEmoji: {
    fontSize: 55,
  },

  errorTitle: {
    marginTop: 12,
    fontSize: 20,
    fontWeight: "900",
    color: "#20252B",
  },

  errorDescription: {
    marginTop: 6,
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

export default LiveOrderTrackingScreen;