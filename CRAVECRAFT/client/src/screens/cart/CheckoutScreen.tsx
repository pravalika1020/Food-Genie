import React, { useEffect, useMemo, useState } from "react";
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

import { useCartStore } from "../../store/cartStore";
import { useOrderStore } from "../../store/orderStore";
import {
  getAddresses,
  type Address,
} from "../../services/addressService";
import type { CreateOrderPayload } from "../../services/orderService";

const BLUE = "#1565C0";
const FREE_DELIVERY_THRESHOLD = 99;
const PLATFORM_FEE = 10;

type PaymentMethod =
  | "cod"
  | "razorpay";

const CheckoutScreen = () => {
  const {
    cart,
    isLoading: cartLoading,
    fetchCart,
  } = useCartStore();

  const {
    placeOrder,
    isLoading: orderLoading,
    error: orderError,
    clearError,
  } = useOrderStore();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] =
    useState<string | null>(null);

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("cod");

  const [isLoadingAddresses, setIsLoadingAddresses] =
    useState(true);

  const isLoading =
    cartLoading ||
    orderLoading ||
    isLoadingAddresses;

  useEffect(() => {
    void fetchCart();
  }, [fetchCart]);

  useEffect(() => {
    const loadAddresses = async () => {
      setIsLoadingAddresses(true);

      try {
        const response = await getAddresses();
        const savedAddresses = response.addresses ?? [];

        setAddresses(savedAddresses);

        const defaultAddress =
          savedAddresses.find(
            (address) => address.isDefault
          ) ?? savedAddresses[0];

        if (defaultAddress) {
          setSelectedAddressId(defaultAddress._id);
        }
      } catch (error) {
        Alert.alert(
          "Unable to load addresses",
          error instanceof Error
            ? error.message
            : "Please try again."
        );
      } finally {
        setIsLoadingAddresses(false);
      }
    };

    void loadAddresses();
  }, []);

  useEffect(() => {
    if (orderError) {
      Alert.alert("Order Failed", orderError, [
        {
          text: "OK",
          onPress: clearError,
        },
      ]);
    }
  }, [orderError, clearError]);

  const selectedAddress = useMemo(
    () =>
      addresses.find(
        (address) =>
          address._id === selectedAddressId
      ) ?? null,
    [addresses, selectedAddressId]
  );

  const subtotal = cart?.subtotal ?? 0;
  const discount = cart?.discount ?? 0;

  const deliveryFee =
    subtotal >= FREE_DELIVERY_THRESHOLD
      ? 0
      : cart?.deliveryFee ?? 0;

  const platformFee =
    cart?.platformFee ?? PLATFORM_FEE;

  const total =
    cart?.total ??
    subtotal -
      discount +
      deliveryFee +
      platformFee;

  const handlePlaceOrder = async () => {
    if (!cart || cart.items.length === 0) {
      Alert.alert(
        "Empty Cart",
        "Please add items to your cart before checkout."
      );
      return;
    }

    if (!selectedAddress) {
      Alert.alert(
        "Select Address",
        "Please select a delivery address."
      );
      return;
    }

    if (!cart.restaurant) {
      Alert.alert(
        "Restaurant Missing",
        "Unable to identify the restaurant for this order."
      );
      return;
    }

    const restaurant =
      typeof cart.restaurant === "string"
        ? cart.restaurant
        : (
            cart.restaurant as {
              _id?: string;
            }
          )._id;

    if (!restaurant) {
      Alert.alert(
        "Restaurant Missing",
        "Unable to identify the restaurant for this order."
      );
      return;
    }

    const payload: CreateOrderPayload = {
      restaurantId: restaurant,
      items: cart.items,
      addressId: selectedAddress._id,
      paymentMethod,
    };

    const success = await placeOrder(payload);

    if (success) {
      Alert.alert(
        "Order Placed 🎉",
        "Your order has been placed successfully."
      );
    }
  };

  if (isLoading && !cart) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator
          size="large"
          color={BLUE}
        />

        <Text style={styles.loadingText}>
          Preparing checkout...
        </Text>
      </SafeAreaView>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text style={styles.emptyIcon}>🛒</Text>

        <Text style={styles.emptyTitle}>
          Your cart is empty
        </Text>

        <Text style={styles.emptyText}>
          Add some food before proceeding to checkout.
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <Text style={styles.title}>
          Checkout
        </Text>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Delivery Address
            </Text>
          </View>

          {isLoadingAddresses ? (
            <ActivityIndicator color={BLUE} />
          ) : addresses.length === 0 ? (
            <View style={styles.emptyAddress}>
              <Text style={styles.emptyAddressText}>
                No saved delivery address.
              </Text>
            </View>
          ) : (
            addresses.map((address) => {
              const selected =
                address._id === selectedAddressId;

              return (
                <TouchableOpacity
                  key={address._id}
                  style={[
                    styles.addressCard,
                    selected &&
                      styles.addressCardSelected,
                  ]}
                  onPress={() =>
                    setSelectedAddressId(
                      address._id
                    )
                  }
                >
                  <View
                    style={[
                      styles.radio,
                      selected &&
                        styles.radioSelected,
                    ]}
                  >
                    {selected && (
                      <View
                        style={styles.radioDot}
                      />
                    )}
                  </View>

                  <View style={styles.addressContent}>
                    <View
                      style={styles.addressTitleRow}
                    >
                      <Text
                        style={styles.addressLabel}
                      >
                        {address.label ||
                          "Address"}
                      </Text>

                      {address.isDefault && (
                        <Text
                          style={styles.defaultText}
                        >
                          DEFAULT
                        </Text>
                      )}
                    </View>

                    <Text style={styles.addressName}>
                      {address.fullName}
                    </Text>

                    <Text
                      style={styles.addressText}
                    >
                      {address.addressLine1}
                      {address.addressLine2
                        ? `, ${address.addressLine2}`
                        : ""}
                      {address.landmark
                        ? `, ${address.landmark}`
                        : ""}
                    </Text>

                    <Text
                      style={styles.addressText}
                    >
                      {address.city},{" "}
                      {address.state} -{" "}
                      {address.pincode}
                    </Text>

                    <Text style={styles.phoneText}>
                      📞 {address.phone}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Payment Method
          </Text>

          <TouchableOpacity
            style={[
              styles.paymentCard,
              paymentMethod === "cod" &&
                styles.paymentCardSelected,
            ]}
            onPress={() =>
              setPaymentMethod("cod")
            }
          >
            <View
              style={[
                styles.radio,
                paymentMethod === "cod" &&
                  styles.radioSelected,
              ]}
            >
              {paymentMethod === "cod" && (
                <View style={styles.radioDot} />
              )}
            </View>

            <View style={styles.paymentContent}>
              <Text style={styles.paymentTitle}>
                Cash on Delivery
              </Text>

              <Text style={styles.paymentSubtitle}>
                Pay when your order arrives
              </Text>
            </View>

            <Text style={styles.paymentIcon}>
              💵
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.paymentCard,
              paymentMethod === "razorpay" &&
                styles.paymentCardSelected,
            ]}
            onPress={() =>
              setPaymentMethod("razorpay")
            }
          >
            <View
              style={[
                styles.radio,
                paymentMethod ===
                  "razorpay" &&
                  styles.radioSelected,
              ]}
            >
              {paymentMethod ===
                "razorpay" && (
                <View style={styles.radioDot} />
              )}
            </View>

            <View style={styles.paymentContent}>
              <Text style={styles.paymentTitle}>
                Online Payment
              </Text>

              <Text style={styles.paymentSubtitle}>
                UPI, cards and net banking
              </Text>
            </View>

            <Text style={styles.paymentIcon}>
              💳
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Order Summary
          </Text>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>
              Items
            </Text>

            <Text style={styles.summaryValue}>
              {cart.items.length}
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>
              Subtotal
            </Text>

            <Text style={styles.summaryValue}>
              ₹{subtotal.toFixed(2)}
            </Text>
          </View>

          {discount > 0 && (
            <View style={styles.summaryRow}>
              <Text style={styles.discountLabel}>
                Discount
              </Text>

              <Text style={styles.discountValue}>
                -₹{discount.toFixed(2)}
              </Text>
            </View>
          )}

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>
              Delivery Fee
            </Text>

            <Text style={styles.summaryValue}>
              {deliveryFee === 0
                ? "FREE"
                : `₹${deliveryFee.toFixed(2)}`}
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>
              CraveCraft Platform Fee
            </Text>

            <Text style={styles.summaryValue}>
              ₹{platformFee.toFixed(2)}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>
              Total Payable
            </Text>

            <Text style={styles.totalValue}>
              ₹{total.toFixed(2)}
            </Text>
          </View>
        </View>

        <View style={styles.policyCard}>
          <Text style={styles.policyTitle}>
            🚴 Delivery
          </Text>

          <Text style={styles.policyText}>
            Free delivery is automatically applied
            on orders of ₹99 or more.
          </Text>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.bottomLabel}>
            Total
          </Text>

          <Text style={styles.bottomTotal}>
            ₹{total.toFixed(2)}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.placeOrderButton}
          onPress={() =>
            void handlePlaceOrder()
          }
          disabled={isLoading}
        >
          {orderLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.placeOrderText}>
              Place Order
            </Text>
          )}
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
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F7F9FC",
    paddingHorizontal: 30,
  },

  loadingText: {
    marginTop: 12,
    color: "#666",
    fontSize: 14,
  },

  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },

  emptyTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#20252B",
  },

  emptyText: {
    marginTop: 8,
    textAlign: "center",
    color: "#777",
    fontSize: 14,
    lineHeight: 21,
  },

  content: {
    padding: 16,
    paddingBottom: 110,
  },

  title: {
    marginBottom: 16,
    fontSize: 26,
    fontWeight: "800",
    color: "#17202A",
  },

  section: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    elevation: 2,
    shadowOpacity: 0.05,
    shadowRadius: 5,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  sectionHeader: {
    marginBottom: 12,
  },

  sectionTitle: {
    marginBottom: 12,
    fontSize: 17,
    fontWeight: "800",
    color: "#20252B",
  },

  addressCard: {
    marginBottom: 10,
    padding: 13,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: "#E0E4EA",
    flexDirection: "row",
  },

  addressCardSelected: {
    borderColor: BLUE,
    backgroundColor: "#F2F7FF",
  },

  radio: {
    width: 21,
    height: 21,
    marginTop: 2,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: "#AEB5BF",
    alignItems: "center",
    justifyContent: "center",
  },

  radioSelected: {
    borderColor: BLUE,
  },

  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: BLUE,
  },

  addressContent: {
    flex: 1,
    marginLeft: 11,
  },

  addressTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 5,
  },

  addressLabel: {
    fontSize: 14,
    fontWeight: "800",
    color: "#20252B",
  },

  defaultText: {
    marginLeft: 8,
    color: "#2E7D32",
    fontSize: 9,
    fontWeight: "800",
  },

  addressName: {
    marginBottom: 3,
    fontSize: 13,
    fontWeight: "700",
    color: "#444",
  },

  addressText: {
    fontSize: 12,
    lineHeight: 18,
    color: "#666",
  },

  phoneText: {
    marginTop: 5,
    fontSize: 12,
    color: "#555",
  },

  emptyAddress: {
    paddingVertical: 15,
  },

  emptyAddressText: {
    color: "#777",
    fontSize: 13,
  },

  paymentCard: {
    minHeight: 68,
    marginBottom: 10,
    padding: 13,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: "#E0E4EA",
    flexDirection: "row",
    alignItems: "center",
  },

  paymentCardSelected: {
    borderColor: BLUE,
    backgroundColor: "#F2F7FF",
  },

  paymentContent: {
    flex: 1,
    marginLeft: 11,
  },

  paymentTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#20252B",
  },

  paymentSubtitle: {
    marginTop: 3,
    fontSize: 12,
    color: "#777",
  },

  paymentIcon: {
    fontSize: 24,
  },

  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 9,
  },

  summaryLabel: {
    fontSize: 13,
    color: "#666",
  },

  summaryValue: {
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
    marginVertical: 5,
    backgroundColor: "#E5E8EC",
  },

  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  totalLabel: {
    fontSize: 16,
    fontWeight: "800",
    color: "#20252B",
  },

  totalValue: {
    fontSize: 18,
    fontWeight: "800",
    color: BLUE,
  },

  policyCard: {
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#EAF3FF",
  },

  policyTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: BLUE,
  },

  policyText: {
    marginTop: 4,
    fontSize: 12,
    lineHeight: 18,
    color: "#456",
  },

  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    minHeight: 78,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E3E7EC",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  bottomLabel: {
    fontSize: 12,
    color: "#777",
  },

  bottomTotal: {
    marginTop: 2,
    fontSize: 20,
    fontWeight: "800",
    color: "#20252B",
  },

  placeOrderButton: {
    minWidth: 160,
    height: 50,
    paddingHorizontal: 20,
    borderRadius: 11,
    backgroundColor: BLUE,
    alignItems: "center",
    justifyContent: "center",
  },

  placeOrderText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
});

export default CheckoutScreen;