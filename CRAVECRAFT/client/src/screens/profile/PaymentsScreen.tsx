import React, { useState } from "react";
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
import {
  createPayment,
  createRazorpayOrder,
  type PaymentMethod,
} from "../../services/paymentService";
import { useCartStore } from "../../store/cartStore";

type PaymentScreenProps = {
  navigation?: {
    goBack?: () => void;
    navigate?: (
      screen: string,
      params?: unknown
    ) => void;
  };
  route?: {
    params?: {
      orderId?: string;
      amount?: number;
    };
  };
};

const BLUE = "#1565C0";

const PaymentScreen = ({
  navigation,
  route,
}: PaymentScreenProps) => {
  const cart = useCartStore((state) => state.cart);

  const orderId = route?.params?.orderId;

  const amount =
    route?.params?.amount ??
    cart?.total ??
    0;

  const [selectedMethod, setSelectedMethod] =
    useState<PaymentMethod>("upi");

  const [processing, setProcessing] =
    useState(false);

  const paymentMethods: {
    id: PaymentMethod;
    title: string;
    subtitle: string;
    icon: string;
  }[] = [
    {
      id: "upi",
      title: "UPI",
      subtitle: "Google Pay, PhonePe, Paytm and more",
      icon: "📱",
    },
    {
      id: "card",
      title: "Credit / Debit Card",
      subtitle: "Visa, Mastercard, RuPay and more",
      icon: "💳",
    },
    {
      id: "netbanking",
      title: "Net Banking",
      subtitle: "All major banks supported",
      icon: "🏦",
    },
    {
      id: "cod",
      title: "Cash on Delivery",
      subtitle: "Pay when your order arrives",
      icon: "💵",
    },
  ];

  const handlePayment = async () => {
    if (!orderId) {
      Alert.alert(
        "Order not found",
        "We could not find the order required for payment."
      );
      return;
    }

    if (amount <= 0) {
      Alert.alert(
        "Invalid amount",
        "The payment amount is not valid."
      );
      return;
    }

    try {
      setProcessing(true);

      if (selectedMethod === "cod") {
        await createPayment({
          orderId,
          amount,
          paymentMethod: "cod",
        });

        Alert.alert(
          "Order Confirmed",
          "Your order has been placed with Cash on Delivery.",
          [
            {
              text: "View Order",
              onPress: () => {
                navigation?.navigate?.(
                  "OrderDetails",
                  { orderId }
                );
              },
            },
          ]
        );

        return;
      }

      const razorpayOrder =
        await createRazorpayOrder(orderId);

      if (!razorpayOrder) {
        throw new Error(
          "Unable to create the online payment order."
        );
      }

      await createPayment({
        orderId,
        amount,
        paymentMethod: selectedMethod,
      });

      Alert.alert(
        "Payment Ready",
        "Your payment order has been created. Connect the Razorpay checkout here to complete online payment.",
        [
          {
            text: "Continue",
            onPress: () => {
              navigation?.navigate?.(
                "OrderDetails",
                { orderId }
              );
            },
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        "Payment Failed",
        error instanceof Error
          ? error.message
          : "Unable to process the payment. Please try again."
      );
    } finally {
      setProcessing(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() =>
            navigation?.goBack?.()
          }
          activeOpacity={0.8}
        >
          <Text style={styles.backText}>
            ‹
          </Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          Payment
        </Text>

        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          styles.scrollContent
        }
      >
        <View style={styles.amountCard}>
          <Text style={styles.amountLabel}>
            Amount to Pay
          </Text>

          <Text style={styles.amount}>
            ₹{Number(amount).toFixed(2)}
          </Text>

          <View style={styles.secureRow}>
            <Text style={styles.lockIcon}>
              🔒
            </Text>

            <Text style={styles.secureText}>
              Secure payment powered by CraveCraft
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>
          Select Payment Method
        </Text>

        <View style={styles.methodsCard}>
          {paymentMethods.map((method) => {
            const selected =
              selectedMethod === method.id;

            return (
              <TouchableOpacity
                key={method.id}
                style={[
                  styles.methodRow,
                  selected &&
                    styles.selectedMethod,
                ]}
                activeOpacity={0.8}
                onPress={() =>
                  setSelectedMethod(method.id)
                }
              >
                <View
                  style={[
                    styles.methodIcon,
                    selected &&
                      styles.selectedIcon,
                  ]}
                >
                  <Text style={styles.methodEmoji}>
                    {method.icon}
                  </Text>
                </View>

                <View
                  style={styles.methodContent}
                >
                  <Text
                    style={[
                      styles.methodTitle,
                      selected &&
                        styles.selectedTitle,
                    ]}
                  >
                    {method.title}
                  </Text>

                  <Text
                    style={styles.methodSubtitle}
                    numberOfLines={2}
                  >
                    {method.subtitle}
                  </Text>
                </View>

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
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoIcon}>
            ℹ️
          </Text>

          <Text style={styles.infoText}>
            Your payment information is securely
            processed. CraveCraft does not store
            your complete card details.
          </Text>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.bottomLabel}>
            Total
          </Text>

          <Text style={styles.bottomAmount}>
            ₹{Number(amount).toFixed(2)}
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.payButton,
            processing &&
              styles.disabledButton,
          ]}
          activeOpacity={0.85}
          disabled={processing}
          onPress={() => void handlePayment()}
        >
          {processing ? (
            <ActivityIndicator
              size="small"
              color="#FFFFFF"
            />
          ) : (
            <Text style={styles.payButtonText}>
              {selectedMethod === "cod"
                ? "Place Order"
                : "Pay Now"}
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

  scrollContent: {
    padding: 15,
    paddingBottom: 120,
  },

  amountCard: {
    padding: 20,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E6EA",
    alignItems: "center",
  },

  amountLabel: {
    fontSize: 11,
    color: "#777",
  },

  amount: {
    marginTop: 5,
    fontSize: 30,
    fontWeight: "900",
    color: BLUE,
  },

  secureRow: {
    marginTop: 10,
    flexDirection: "row",
    alignItems: "center",
  },

  lockIcon: {
    fontSize: 12,
  },

  secureText: {
    marginLeft: 5,
    fontSize: 9,
    color: "#777",
  },

  sectionTitle: {
    marginTop: 22,
    marginBottom: 10,
    fontSize: 15,
    fontWeight: "900",
    color: "#20252B",
  },

  methodsCard: {
    paddingHorizontal: 12,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E6EA",
  },

  methodRow: {
    minHeight: 76,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#EEF0F2",
    flexDirection: "row",
    alignItems: "center",
  },

  selectedMethod: {
    backgroundColor: "#F8FBFF",
  },

  methodIcon: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: "#F2F4F6",
    alignItems: "center",
    justifyContent: "center",
  },

  selectedIcon: {
    backgroundColor: "#EAF3FF",
  },

  methodEmoji: {
    fontSize: 20,
  },

  methodContent: {
    flex: 1,
    marginLeft: 12,
    paddingRight: 8,
  },

  methodTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: "#333",
  },

  selectedTitle: {
    color: BLUE,
    fontWeight: "900",
  },

  methodSubtitle: {
    marginTop: 3,
    fontSize: 9,
    lineHeight: 13,
    color: "#888",
  },

  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#B7BDC3",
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

  infoCard: {
    marginTop: 15,
    padding: 12,
    borderRadius: 11,
    backgroundColor: "#EAF3FF",
    flexDirection: "row",
  },

  infoIcon: {
    fontSize: 14,
  },

  infoText: {
    flex: 1,
    marginLeft: 8,
    fontSize: 9,
    lineHeight: 15,
    color: "#4D6275",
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
    borderTopColor: "#E2E6EA",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  bottomLabel: {
    fontSize: 9,
    color: "#888",
  },

  bottomAmount: {
    marginTop: 2,
    fontSize: 18,
    fontWeight: "900",
    color: "#20252B",
  },

  payButton: {
    minWidth: 145,
    height: 46,
    paddingHorizontal: 20,
    borderRadius: 11,
    backgroundColor: BLUE,
    alignItems: "center",
    justifyContent: "center",
  },

  disabledButton: {
    opacity: 0.65,
  },

  payButtonText: {
    fontSize: 12,
    fontWeight: "900",
    color: "#FFFFFF",
  },
});

export default PaymentScreen;