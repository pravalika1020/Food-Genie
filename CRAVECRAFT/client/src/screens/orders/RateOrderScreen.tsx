import React, { useState } from "react";
import {
  Alert,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type RateOrderScreenProps = {
  route?: {
    params?: {
      orderId?: string;
      restaurantName?: string;
    };
  };
  navigation?: {
    goBack?: () => void;
  };
};

const BLUE = "#1565C0";

const RateOrderScreen = ({
  route,
  navigation,
}: RateOrderScreenProps) => {
  const orderId = route?.params?.orderId;

  const restaurantName =
    route?.params?.restaurantName ||
    "Your restaurant";

  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");
  const [submitting, setSubmitting] =
    useState(false);

  const ratingLabels = [
    "",
    "Poor",
    "Below Average",
    "Good",
    "Very Good",
    "Excellent",
  ];

  const submitRating = async () => {
    if (!orderId) {
      Alert.alert(
        "Order not found",
        "Unable to identify this order."
      );
      return;
    }

    if (rating === 0) {
      Alert.alert(
        "Select a rating",
        "Please select between 1 and 5 stars."
      );
      return;
    }

    try {
      setSubmitting(true);

      /*
       * Connect this action to reviewService
       * when the client review service is added.
       *
       * Example payload:
       * {
       *   orderId,
       *   rating,
       *   comment: review.trim()
       * }
       */

      await new Promise<void>((resolve) => {
        setTimeout(resolve, 500);
      });

      Alert.alert(
        "Thank you! ⭐",
        "Your feedback has been submitted.",
        [
          {
            text: "Done",
            onPress: () => {
              navigation?.goBack?.();
            },
          },
        ]
      );
    } catch {
      Alert.alert(
        "Unable to submit",
        "Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            navigation?.goBack?.();
          }}
        >
          <Text style={styles.backText}>
            ‹
          </Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          Rate Your Order
        </Text>

        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.content}>
        <View style={styles.restaurantIcon}>
          <Text style={styles.restaurantEmoji}>
            🍽️
          </Text>
        </View>

        <Text style={styles.title}>
          How was your order?
        </Text>

        <Text style={styles.subtitle}>
          {restaurantName}
        </Text>

        <Text style={styles.question}>
          Tap a star to rate your experience
        </Text>

        <View style={styles.starsContainer}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity
              key={star}
              style={styles.starButton}
              activeOpacity={0.7}
              onPress={() => {
                setRating(star);
              }}
            >
              <Text
                style={[
                  styles.star,
                  star <= rating &&
                    styles.selectedStar,
                ]}
              >
                ★
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {rating > 0 && (
          <Text style={styles.ratingLabel}>
            {ratingLabels[rating]}
          </Text>
        )}

        <View style={styles.reviewSection}>
          <Text style={styles.reviewTitle}>
            Tell us more
          </Text>

          <TextInput
            value={review}
            onChangeText={setReview}
            placeholder="What did you like about your order?"
            placeholderTextColor="#999"
            multiline
            maxLength={500}
            textAlignVertical="top"
            style={styles.reviewInput}
          />

          <Text style={styles.characterCount}>
            {review.length}/500
          </Text>
        </View>

        <View style={styles.quickTags}>
          <Text style={styles.quickTitle}>
            Quick feedback
          </Text>

          <View style={styles.tagRow}>
            {[
              "Great taste",
              "Fresh food",
              "Fast delivery",
              "Good quantity",
              "Well packed",
            ].map((tag) => (
              <TouchableOpacity
                key={tag}
                style={styles.tag}
                onPress={() => {
                  setReview((current) =>
                    current
                      ? `${current}, ${tag}`
                      : tag
                  );
                }}
              >
                <Text style={styles.tagText}>
                  {tag}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TouchableOpacity
          style={[
            styles.submitButton,
            (rating === 0 || submitting) &&
              styles.disabledButton,
          ]}
          disabled={
            rating === 0 || submitting
          }
          activeOpacity={0.85}
          onPress={() => {
            void submitRating();
          }}
        >
          <Text style={styles.submitText}>
            {submitting
              ? "Submitting..."
              : "Submit Rating"}
          </Text>
        </TouchableOpacity>

        <Text style={styles.orderReference}>
          Order ID: {orderId || "N/A"}
        </Text>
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

  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 30,
  },

  restaurantIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#EAF3FF",
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
  },

  restaurantEmoji: {
    fontSize: 36,
  },

  title: {
    marginTop: 18,
    fontSize: 23,
    fontWeight: "900",
    color: "#20252B",
    textAlign: "center",
  },

  subtitle: {
    marginTop: 5,
    fontSize: 13,
    color: "#777",
    textAlign: "center",
  },

  question: {
    marginTop: 22,
    fontSize: 12,
    color: "#666",
    textAlign: "center",
  },

  starsContainer: {
    marginTop: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  starButton: {
    paddingHorizontal: 5,
    paddingVertical: 3,
  },

  star: {
    fontSize: 42,
    color: "#D8DDE3",
  },

  selectedStar: {
    color: "#FFB400",
  },

  ratingLabel: {
    marginTop: 2,
    fontSize: 14,
    fontWeight: "900",
    color: BLUE,
    textAlign: "center",
  },

  reviewSection: {
    marginTop: 25,
  },

  reviewTitle: {
    marginBottom: 9,
    fontSize: 14,
    fontWeight: "900",
    color: "#20252B",
  },

  reviewInput: {
    minHeight: 105,
    padding: 12,
    borderRadius: 11,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DDE2E7",
    fontSize: 12,
    lineHeight: 18,
    color: "#20252B",
  },

  characterCount: {
    marginTop: 4,
    fontSize: 9,
    color: "#999",
    textAlign: "right",
  },

  quickTags: {
    marginTop: 15,
  },

  quickTitle: {
    marginBottom: 8,
    fontSize: 12,
    fontWeight: "800",
    color: "#444",
  },

  tagRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
  },

  tag: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DDE2E7",
  },

  tagText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#555",
  },

  submitButton: {
    minHeight: 48,
    marginTop: 25,
    borderRadius: 10,
    backgroundColor: BLUE,
    alignItems: "center",
    justifyContent: "center",
  },

  disabledButton: {
    opacity: 0.45,
  },

  submitText: {
    fontSize: 13,
    fontWeight: "900",
    color: "#FFFFFF",
  },

  orderReference: {
    marginTop: 12,
    fontSize: 9,
    color: "#999",
    textAlign: "center",
  },
});

export default RateOrderScreen;