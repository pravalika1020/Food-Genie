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

type PaymentScreenProps = {
  route?: {
    params?: {
      orderId?: string;
      amount?: number;
    };
  };
  navigation?: {
    goBack?: () => void;
    navigate?: (screen: string, params?: unknown) => void;
  };
};

const PAYMENT_OPTIONS: {
  value: PaymentMethod;
  title: string;
  subtitle: string;
  icon: string;
}[] = [
  {
    value: "upi",
    title: "UPI",
    subtitle:
      "Pay using Google Pay, PhonePe or any UPI app",
    icon: "📱",
  },
  {
    value: "card",
    title: "Credit / Debit Card",
    subtitle:
      "Visa, Mastercard and other supported cards",
    icon: "💳",
  },
  {
    value: "netbanking",
    title: "Net Banking",
    subtitle: "Pay directly through your bank",
    icon: "🏦",
  },
  {
    value: "cod",
    title: "Cash on Delivery",
    subtitle: "Pay when your order arrives",
    icon: "💵",
  },
];

const PaymentScreen = ({
  route,
  navigation,
}: PaymentScreenProps) => {
  const orderId = route?.params?.orderId;
  const amount = route?.params?.amount ?? 0;

  const [selectedMethod, setSelectedMethod] =
    useState<PaymentMethod>("upi");

  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    if (!orderId) {
      Alert.alert(
        "Order Not Found",
        "A valid order is required to continue with payment."
      );
      return;
    }

    if (amount <= 0) {
      Alert.alert(
        "Invalid Amount",
        "The payment amount is invalid."
      );
      return;
    }

    setLoading(true);

    try {
      if (selectedMethod === "cod") {
        const payment = await createPayment({
          orderId,
          amount,
          paymentMethod: "cod",
        });

        if (!payment.success) {
          throw new Error(
            payment.message ||
              "Unable to confirm Cash on Delivery."
          );
        }

        Alert.alert(
          "Order Confirmed 🎉",
          "Your order has been placed with Cash on Delivery.",
          [
            {
              text: "View Orders",
              onPress: () => {
                navigation?.navigate?.("Orders");
              },
            },
          ]
        );

        return;
      }

      const payment = await createPayment({
        orderId,
        amount,
        paymentMethod: selectedMethod,
      });

      if (!payment.success) {
        throw new Error(
          payment.message ||
            "Unable to create payment."
        );
      }

      /*
       * Existing paymentService.ts expects
       * the order ID as a string.
       */
      const razorpayOrder =
        await createRazorpayOrder(orderId);

      if (!razorpayOrder.success) {
        throw new Error(
          razorpayOrder.message ||
            "Unable to initialize online payment."
        );
      }

      Alert.alert(
        "Payment Ready",
        `Online payment has been initialized for ₹${amount.toFixed(
          2
        )}.`,
        [
          {
            text: "OK",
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
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation?.goBack?.()}
          >
            <Text style={styles.backText}>‹</Text>
          </TouchableOpacity>

          <Text style={styles.title}>
            Payment
          </Text>

          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.amountCard}>
          <Text style={styles.amountLabel}>
            Amount to Pay
          </Text>

          <Text style={styles.amount}>
            ₹{amount.toFixed(2)}
          </Text>

          {orderId && (
            <Text style={styles.orderId}>
              Order #{orderId}
            </Text>
          )}
        </View>

        <Text style={styles.sectionTitle}>
          Select Payment Method
        </Text>

        {PAYMENT_OPTIONS.map((option) => {
          const selected =
            selectedMethod === option.value;

          return (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.paymentOption,
                selected &&
                  styles.paymentOptionSelected,
              ]}
              onPress={() =>
                setSelectedMethod(option.value)
              }
            >
              <View style={styles.iconContainer}>
                <Text style={styles.icon}>
                  {option.icon}
                </Text>
              </View>

              <View style={styles.optionContent}>
                <Text style={styles.optionTitle}>
                  {option.title}
                </Text>

                <Text style={styles.optionSubtitle}>
                  {option.subtitle}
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
                  <View style={styles.radioDot} />
                )}
              </View>
            </TouchableOpacity>
          );
        })}

        <View style={styles.securityCard}>
          <Text style={styles.securityIcon}>
            🔒
          </Text>

          <View style={styles.securityContent}>
            <Text style={styles.securityTitle}>
              Secure Payment
            </Text>

            <Text style={styles.securityText}>
              Your payment information is securely
              processed. CraveCraft does not store
              your complete card details.
            </Text>
          </View>
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>
            Payment Summary
          </Text>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>
              Payment method
            </Text>

            <Text style={styles.summaryValue}>
              {
                PAYMENT_OPTIONS.find(
                  (option) =>
                    option.value === selectedMethod
                )?.title
              }
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>
              Amount
            </Text>

            <Text style={styles.summaryValue}>
              ₹{amount.toFixed(2)}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>
              Total Payable
            </Text>

            <Text style={styles.totalValue}>
              ₹{amount.toFixed(2)}
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.bottomLabel}>
            Total
          </Text>

          <Text style={styles.bottomAmount}>
            ₹{amount.toFixed(2)}
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.payButton,
            loading &&
              styles.payButtonDisabled,
          ]}
          disabled={loading}
          onPress={() => void handlePayment()}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.payButtonText}>
              {selectedMethod === "cod"
                ? "Confirm Order"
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

  content: {
    padding: 16,
    paddingBottom: 110,
  },

  header: {
    height: 50,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  backText: {
    marginTop: -4,
    fontSize: 36,
    lineHeight: 38,
    color: "#20252B",
  },

  headerSpacer: {
    width: 40,
  },

  title: {
    fontSize: 22,
    fontWeight: "800",
    color: "#17202A",
  },

  amountCard: {
    marginBottom: 24,
    padding: 22,
    borderRadius: 16,
    backgroundColor: "#1565C0",
    alignItems: "center",
  },

  amountLabel: {
    fontSize: 13,
    color: "#DDEBFF",
  },

  amount: {
    marginTop: 5,
    fontSize: 32,
    fontWeight: "900",
    color: "#FFFFFF",
  },

  orderId: {
    marginTop: 7,
    fontSize: 11,
    color: "#DDEBFF",
  },

  sectionTitle: {
    marginBottom: 12,
    fontSize: 18,
    fontWeight: "800",
    color: "#20252B",
  },

  paymentOption: {
    minHeight: 78,
    marginBottom: 10,
    padding: 13,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#E0E4EA",
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
  },

  paymentOptionSelected: {
    borderColor: "#1565C0",
    backgroundColor: "#F1F7FF",
  },

  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#F3F6FA",
    alignItems: "center",
    justifyContent: "center",
  },

  icon: {
    fontSize: 22,
  },

  optionContent: {
    flex: 1,
    marginHorizontal: 12,
  },

  optionTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#20252B",
  },

  optionSubtitle: {
    marginTop: 4,
    fontSize: 11,
    lineHeight: 16,
    color: "#777",
  },

  radio: {
    width: 21,
    height: 21,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: "#AEB5BF",
    alignItems: "center",
    justifyContent: "center",
  },

  radioSelected: {
    borderColor: "#1565C0",
  },

  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#1565C0",
  },

  securityCard: {
    marginTop: 8,
    marginBottom: 16,
    padding: 14,
    borderRadius: 13,
    backgroundColor: "#EAF3FF",
    flexDirection: "row",
  },

  securityIcon: {
    marginRight: 10,
    fontSize: 21,
  },

  securityContent: {
    flex: 1,
  },

  securityTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#1565C0",
  },

  securityText: {
    marginTop: 4,
    fontSize: 11,
    lineHeight: 17,
    color: "#526273",
  },

  summaryCard: {
    padding: 16,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
  },

  summaryTitle: {
    marginBottom: 14,
    fontSize: 16,
    fontWeight: "800",
    color: "#20252B",
  },

  summaryRow: {
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  summaryLabel: {
    fontSize: 13,
    color: "#777",
  },

  summaryValue: {
    maxWidth: "55%",
    fontSize: 13,
    fontWeight: "700",
    color: "#333",
    textAlign: "right",
  },

  divider: {
    height: 1,
    marginVertical: 5,
    backgroundColor: "#E5E8EC",
  },

  totalRow: {
    marginTop: 6,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  totalLabel: {
    fontSize: 15,
    fontWeight: "800",
    color: "#20252B",
  },

  totalValue: {
    fontSize: 18,
    fontWeight: "900",
    color: "#1565C0",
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
    fontSize: 11,
    color: "#777",
  },

  bottomAmount: {
    marginTop: 2,
    fontSize: 19,
    fontWeight: "900",
    color: "#20252B",
  },

  payButton: {
    minWidth: 155,
    height: 50,
    paddingHorizontal: 20,
    borderRadius: 11,
    backgroundColor: "#1565C0",
    alignItems: "center",
    justifyContent: "center",
  },

  payButtonDisabled: {
    opacity: 0.65,
  },

  payButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
});

export default PaymentScreen;