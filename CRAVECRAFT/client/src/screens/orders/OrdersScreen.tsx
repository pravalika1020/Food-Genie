import React, { useCallback } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";

import { useOrderStore } from "../../store/orderStore";

type OrdersScreenProps = {
  navigation?: {
    navigate?: (
      screen: string,
      params?: unknown
    ) => void;
  };
};

const BLUE = "#1565C0";

const getStatusColor = (status?: string) => {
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
      return "#666";
  }
};

const formatStatus = (status?: string) => {
  if (!status) return "Order placed";

  return status
    .replace(/_/g, " ")
    .replace(/-/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
};

const formatDate = (date?: string) => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const OrdersScreen = ({
  navigation,
}: OrdersScreenProps) => {
  const {
    orders,
    error,
    fetchOrders,
    fetchOrderById,
    reorderItems,
  } = useOrderStore();

  const loadOrders = useCallback(() => {
    void fetchOrders();
  }, [fetchOrders]);

  useFocusEffect(
    useCallback(() => {
      loadOrders();
    }, [loadOrders])
  );

  const handleOrderPress = async (
    orderId: string
  ) => {
    await fetchOrderById(orderId);

    navigation?.navigate?.("OrderDetails", {
      orderId,
    });
  };

  const handleTrackOrder = (
    orderId: string
  ) => {
    navigation?.navigate?.("OrderTracking", {
      orderId,
    });
  };

  const handleReorder = async (
    orderId: string
  ) => {
    try {
      await reorderItems(orderId);

      navigation?.navigate?.("Cart");
    } catch {
      // Error is handled by orderStore.
    }
  };

  const renderOrder = ({
    item,
  }: {
    item: (typeof orders)[number];
  }) => {
    const statusColor = getStatusColor(
      item.status
    );

    const itemCount =
      item.items?.reduce(
        (total, orderItem) =>
          total + (orderItem.quantity || 0),
        0
      ) || 0;

    const restaurantName =
      typeof item.restaurant === "object" &&
      item.restaurant !== null &&
      "name" in item.restaurant
        ? String(
            (
              item.restaurant as {
                name?: string;
              }
            ).name || "Restaurant"
          )
        : "Restaurant";

    return (
      <View style={styles.orderCard}>
        <View style={styles.topRow}>
          <View style={styles.restaurantInfo}>
            <Text
              style={styles.restaurantName}
              numberOfLines={1}
            >
              {restaurantName}
            </Text>

            <Text style={styles.orderDate}>
              {formatDate(item.createdAt)}
            </Text>
          </View>

          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor: `${statusColor}15`,
              },
            ]}
          >
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor: statusColor,
                },
              ]}
            />

            <Text
              style={[
                styles.statusText,
                {
                  color: statusColor,
                },
              ]}
            >
              {formatStatus(item.status)}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.itemsRow}>
          <Text style={styles.itemsText}>
            {itemCount}{" "}
            {itemCount === 1 ? "item" : "items"}
          </Text>

          <Text style={styles.total}>
            ₹{(item.total || 0).toFixed(0)}
          </Text>
        </View>

        {item.orderNumber && (
          <Text style={styles.orderNumber}>
            Order #{item.orderNumber}
          </Text>
        )}

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.secondaryButton}
            activeOpacity={0.8}
            onPress={() =>
              handleOrderPress(item._id)
            }
          >
            <Text
              style={styles.secondaryButtonText}
            >
              View Details
            </Text>
          </TouchableOpacity>

          {item.status !== "cancelled" &&
            item.status !== "canceled" &&
            item.status !== "delivered" && (
              <TouchableOpacity
                style={styles.trackButton}
                activeOpacity={0.8}
                onPress={() =>
                  handleTrackOrder(item._id)
                }
              >
                <Text
                  style={styles.trackButtonText}
                >
                  Track Order
                </Text>
              </TouchableOpacity>
            )}

          {item.status === "delivered" && (
            <TouchableOpacity
              style={styles.reorderButton}
              activeOpacity={0.8}
              onPress={() =>
                void handleReorder(item._id)
              }
            >
              <Text
                style={styles.reorderButtonText}
              >
                Reorder
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>
            My Orders
          </Text>

          <Text style={styles.subtitle}>
            Your food journey, all in one place
          </Text>
        </View>

        <Text style={styles.orderIcon}>
          🧾
        </Text>
      </View>

      {error && (
        <TouchableOpacity
          style={styles.errorBox}
          onPress={loadOrders}
          activeOpacity={0.8}
        >
          <Text style={styles.errorText}>
            {error}
          </Text>

          <Text style={styles.retryText}>
            Tap to retry
          </Text>
        </TouchableOpacity>
      )}

      <FlatList
        data={orders}
        keyExtractor={(item) => item._id}
        renderItem={renderOrder}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          orders.length === 0
            ? styles.emptyList
            : styles.listContent
        }
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={loadOrders}
            tintColor={BLUE}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>
              🍽️
            </Text>

            <Text style={styles.emptyTitle}>
              No orders yet
            </Text>

            <Text style={styles.emptyText}>
              Your delicious orders will appear
              here once you place your first
              order.
            </Text>

            <TouchableOpacity
              style={styles.exploreButton}
              activeOpacity={0.85}
              onPress={() =>
                navigation?.navigate?.("Home")
              }
            >
              <Text
                style={styles.exploreButtonText}
              >
                Explore Food
              </Text>
            </TouchableOpacity>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F9FC",
  },

  header: {
    minHeight: 76,
    paddingHorizontal: 18,
    paddingVertical: 13,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E6E9ED",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  title: {
    fontSize: 22,
    fontWeight: "900",
    color: "#20252B",
  },

  subtitle: {
    marginTop: 3,
    fontSize: 11,
    color: "#777",
  },

  orderIcon: {
    fontSize: 28,
  },

  listContent: {
    padding: 15,
    paddingBottom: 30,
  },

  orderCard: {
    marginBottom: 13,
    padding: 15,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E6EA",
  },

  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },

  restaurantInfo: {
    flex: 1,
    paddingRight: 10,
  },

  restaurantName: {
    fontSize: 16,
    fontWeight: "900",
    color: "#20252B",
  },

  orderDate: {
    marginTop: 4,
    fontSize: 10,
    color: "#888",
  },

  statusBadge: {
    minHeight: 27,
    paddingHorizontal: 8,
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
  },

  statusDot: {
    width: 6,
    height: 6,
    marginRight: 5,
    borderRadius: 3,
  },

  statusText: {
    fontSize: 9,
    fontWeight: "900",
  },

  divider: {
    height: 1,
    marginVertical: 12,
    backgroundColor: "#EEF0F2",
  },

  itemsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  itemsText: {
    fontSize: 12,
    color: "#666",
  },

  total: {
    fontSize: 17,
    fontWeight: "900",
    color: "#20252B",
  },

  orderNumber: {
    marginTop: 7,
    fontSize: 10,
    color: "#999",
  },

  actions: {
    marginTop: 13,
    flexDirection: "row",
    gap: 8,
  },

  secondaryButton: {
    flex: 1,
    minHeight: 38,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#D7DDE3",
    alignItems: "center",
    justifyContent: "center",
  },

  secondaryButtonText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#444",
  },

  trackButton: {
    flex: 1,
    minHeight: 38,
    borderRadius: 8,
    backgroundColor: BLUE,
    alignItems: "center",
    justifyContent: "center",
  },

  trackButtonText: {
    fontSize: 11,
    fontWeight: "900",
    color: "#FFFFFF",
  },

  reorderButton: {
    flex: 1,
    minHeight: 38,
    borderRadius: 8,
    backgroundColor: "#EAF3FF",
    alignItems: "center",
    justifyContent: "center",
  },

  reorderButtonText: {
    fontSize: 11,
    fontWeight: "900",
    color: BLUE,
  },

  errorBox: {
    margin: 15,
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#FFF1F1",
    borderWidth: 1,
    borderColor: "#FFD5D5",
  },

  errorText: {
    fontSize: 12,
    color: "#C62828",
  },

  retryText: {
    marginTop: 4,
    fontSize: 10,
    fontWeight: "800",
    color: "#C62828",
  },

  emptyList: {
    flexGrow: 1,
  },

  emptyContainer: {
    flex: 1,
    paddingHorizontal: 30,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyEmoji: {
    fontSize: 58,
  },

  emptyTitle: {
    marginTop: 14,
    fontSize: 21,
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

  exploreButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 9,
    backgroundColor: BLUE,
  },

  exploreButtonText: {
    fontSize: 12,
    fontWeight: "900",
    color: "#FFFFFF",
  },
});

export default OrdersScreen;