import React, { useEffect } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useCartStore } from "../../store/cartStore";
import type { CartItem } from "../../services/cartService";

const BLUE = "#1565C0";
const LIGHT_BLUE = "#EAF3FF";

const getItemName = (item: CartItem): string => {
  const food = item as CartItem & {
    name?: string;
    food?: {
      name?: string;
      image?: string;
    };
    image?: string;
  };

  return (
    food.name ||
    food.food?.name ||
    `Food item ${item.foodId}`
  );
};

const getItemImage = (item: CartItem): string | undefined => {
  const food = item as CartItem & {
    image?: string;
    food?: {
      image?: string;
    };
  };

  return food.image || food.food?.image;
};

const getItemPrice = (item: CartItem): number => {
  const food = item as CartItem & {
    price?: number;
  };

  return typeof food.price === "number" ? food.price : 0;
};

const CartScreen = () => {
  const {
    cart,
    isLoading,
    error,
    fetchCart,
    updateItem,
    removeItem,
    clear,
    applyCoupon,
    removeCoupon,
    clearError,
  } = useCartStore();

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  useEffect(() => {
    if (error) {
      Alert.alert("Cart", error, [
        {
          text: "OK",
          onPress: clearError,
        },
      ]);
    }
  }, [error, clearError]);

  const handleQuantityChange = async (
    item: CartItem,
    change: number
  ) => {
    const newQuantity = item.quantity + change;

    if (newQuantity <= 0) {
      await removeItem(item.foodId);
      return;
    }

    await updateItem(
      item.foodId,
      newQuantity,
      item.customizations
    );
  };

  const handleClearCart = () => {
    Alert.alert(
      "Clear cart?",
      "All items will be removed from your cart.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Clear",
          style: "destructive",
          onPress: () => {
            void clear();
          },
        },
      ]
    );
  };

  const handleApplyCoupon = () => {
    Alert.prompt(
      "Apply Coupon",
      "Enter your coupon code",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Apply",
          onPress: (code?: string) => {
            if (code?.trim()) {
              void applyCoupon(code.trim());
            }
          },
        },
      ],
      "plain-text"
    );
  };

  const renderItem = ({
    item,
  }: {
    item: CartItem;
  }) => {
    const image = getItemImage(item);
    const price = getItemPrice(item);

    return (
      <View style={styles.itemCard}>
        <View style={styles.imageContainer}>
          {image ? (
            <Image
              source={{ uri: image }}
              style={styles.foodImage}
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Text style={styles.placeholderText}>🍽️</Text>
            </View>
          )}
        </View>

        <View style={styles.itemContent}>
          <Text
            style={styles.itemName}
            numberOfLines={2}
          >
            {getItemName(item)}
          </Text>

          {price > 0 && (
            <Text style={styles.itemPrice}>
              ₹{price.toFixed(2)}
            </Text>
          )}

          <View style={styles.quantityRow}>
            <TouchableOpacity
              style={styles.quantityButton}
              onPress={() =>
                void handleQuantityChange(item, -1)
              }
              disabled={isLoading}
            >
              <Text style={styles.quantityButtonText}>
                −
              </Text>
            </TouchableOpacity>

            <Text style={styles.quantity}>
              {item.quantity}
            </Text>

            <TouchableOpacity
              style={styles.quantityButton}
              onPress={() =>
                void handleQuantityChange(item, 1)
              }
              disabled={isLoading}
            >
              <Text style={styles.quantityButtonText}>
                +
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => void removeItem(item.foodId)}
          disabled={isLoading}
        >
          <Text style={styles.removeText}>×</Text>
        </TouchableOpacity>
      </View>
    );
  };

  if (isLoading && !cart) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator
          size="large"
          color={BLUE}
        />
        <Text style={styles.loadingText}>
          Loading your cart...
        </Text>
      </SafeAreaView>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Your Cart</Text>
        </View>

        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🛒</Text>

          <Text style={styles.emptyTitle}>
            Your cart is empty
          </Text>

          <Text style={styles.emptyText}>
            Add some delicious food and it will appear
            here.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const subtotal = cart.subtotal ?? 0;
  const discount = cart.discount ?? 0;
  const deliveryFee = cart.deliveryFee ?? 0;
  const platformFee = cart.platformFee ?? 10;
  const total =
    cart.total ??
    subtotal -
      discount +
      deliveryFee +
      platformFee;

  const freeDeliveryRemaining =
    Math.max(0, 99 - subtotal);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>
            Your Cart
          </Text>

          <Text style={styles.itemCount}>
            {cart.items.length} item
            {cart.items.length !== 1 ? "s" : ""}
          </Text>
        </View>

        <TouchableOpacity
          onPress={handleClearCart}
          disabled={isLoading}
        >
          <Text style={styles.clearText}>
            Clear All
          </Text>
        </TouchableOpacity>
      </View>

      {freeDeliveryRemaining > 0 ? (
        <View style={styles.deliveryBanner}>
          <Text style={styles.deliveryBannerText}>
            Add ₹{freeDeliveryRemaining.toFixed(0)} more
            for FREE delivery 🎉
          </Text>
        </View>
      ) : (
        <View style={styles.deliveryBanner}>
          <Text style={styles.deliveryBannerText}>
            🎉 You unlocked FREE delivery!
          </Text>
        </View>
      )}

      <FlatList
        data={cart.items}
        keyExtractor={(item, index) =>
          `${item.foodId}-${index}`
        }
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      <View style={styles.bottomSection}>
        <View style={styles.couponRow}>
          <Text style={styles.couponText}>
            Have a coupon?
          </Text>

          <TouchableOpacity
            onPress={handleApplyCoupon}
            disabled={isLoading}
          >
            <Text style={styles.applyText}>
              Apply
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.billCard}>
          <Text style={styles.billTitle}>
            Bill Details
          </Text>

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>
              Subtotal
            </Text>
            <Text style={styles.billValue}>
              ₹{subtotal.toFixed(2)}
            </Text>
          </View>

          {discount > 0 && (
            <View style={styles.billRow}>
              <Text style={styles.discountLabel}>
                Discount
              </Text>
              <Text style={styles.discountValue}>
                -₹{discount.toFixed(2)}
              </Text>
            </View>
          )}

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>
              Delivery Fee
            </Text>
            <Text style={styles.billValue}>
              {deliveryFee === 0
                ? "FREE"
                : `₹${deliveryFee.toFixed(2)}`}
            </Text>
          </View>

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>
              CraveCraft Fee
            </Text>
            <Text style={styles.billValue}>
              ₹{platformFee.toFixed(2)}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>
              Total
            </Text>
            <Text style={styles.totalValue}>
              ₹{total.toFixed(2)}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.checkoutButton}
          onPress={() =>
            Alert.alert(
              "Checkout",
              "Connect this button to your checkout screen."
            )
          }
          disabled={isLoading}
        >
          <Text style={styles.checkoutText}>
            Proceed to Checkout
          </Text>

          <Text style={styles.checkoutAmount}>
            ₹{total.toFixed(2)}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F9FC",
  },

  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F7F9FC",
  },

  loadingText: {
    marginTop: 12,
    fontSize: 15,
    color: "#666",
  },

  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#E8ECF2",
  },

  headerTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#17202A",
  },

  itemCount: {
    marginTop: 3,
    fontSize: 13,
    color: "#777",
  },

  clearText: {
    color: "#D32F2F",
    fontSize: 14,
    fontWeight: "700",
  },

  deliveryBanner: {
    marginHorizontal: 16,
    marginTop: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: LIGHT_BLUE,
  },

  deliveryBannerText: {
    color: BLUE,
    fontSize: 13,
    fontWeight: "700",
    textAlign: "center",
  },

  listContent: {
    padding: 16,
    paddingBottom: 8,
  },

  itemCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    elevation: 2,
    shadowOpacity: 0.06,
    shadowRadius: 5,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  imageContainer: {
    width: 76,
    height: 76,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#EEF2F6",
  },

  foodImage: {
    width: "100%",
    height: "100%",
  },

  imagePlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  placeholderText: {
    fontSize: 30,
  },

  itemContent: {
    flex: 1,
    marginLeft: 12,
  },

  itemName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#20252B",
  },

  itemPrice: {
    marginTop: 5,
    fontSize: 14,
    fontWeight: "600",
    color: "#555",
  },

  quantityRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 9,
  },

  quantityButton: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: LIGHT_BLUE,
    alignItems: "center",
    justifyContent: "center",
  },

  quantityButtonText: {
    fontSize: 20,
    lineHeight: 22,
    fontWeight: "700",
    color: BLUE,
  },

  quantity: {
    minWidth: 34,
    textAlign: "center",
    fontSize: 15,
    fontWeight: "700",
    color: "#222",
  },

  removeButton: {
    alignSelf: "flex-start",
    padding: 4,
  },

  removeText: {
    fontSize: 24,
    color: "#999",
  },

  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 35,
  },

  emptyIcon: {
    fontSize: 70,
    marginBottom: 20,
  },

  emptyTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#20252B",
  },

  emptyText: {
    marginTop: 8,
    textAlign: "center",
    fontSize: 14,
    lineHeight: 21,
    color: "#777",
  },

  bottomSection: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: "#E8ECF2",
  },

  couponRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
  },

  couponText: {
    fontSize: 14,
    color: "#555",
  },

  applyText: {
    fontSize: 14,
    fontWeight: "800",
    color: BLUE,
  },

  billCard: {
    paddingTop: 5,
  },

  billTitle: {
    marginBottom: 9,
    fontSize: 16,
    fontWeight: "800",
    color: "#20252B",
  },

  billRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 7,
  },

  billLabel: {
    fontSize: 13,
    color: "#666",
  },

  billValue: {
    fontSize: 13,
    color: "#333",
    fontWeight: "600",
  },

  discountLabel: {
    fontSize: 13,
    color: "#198754",
  },

  discountValue: {
    fontSize: 13,
    color: "#198754",
    fontWeight: "700",
  },

  divider: {
    height: 1,
    backgroundColor: "#E5E8EC",
    marginVertical: 5,
  },

  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  totalLabel: {
    fontSize: 17,
    fontWeight: "800",
    color: "#20252B",
  },

  totalValue: {
    fontSize: 18,
    fontWeight: "800",
    color: BLUE,
  },

  checkoutButton: {
    marginTop: 12,
    minHeight: 52,
    borderRadius: 12,
    paddingHorizontal: 18,
    backgroundColor: BLUE,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  checkoutText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },

  checkoutAmount: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
});

export default CartScreen;