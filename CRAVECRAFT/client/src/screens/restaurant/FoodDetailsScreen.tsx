import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";

import {
  getFoodById,
  type Food,
} from "../../services/foodService";
import { useCartStore } from "../../store/cartStore";

type FoodDetailsScreenProps = {
  navigation?: {
    goBack?: () => void;
    navigate?: (
      screen: string,
      params?: unknown
    ) => void;
  };
  route?: {
    params?: {
      foodId?: string;
      restaurantId?: string;
    };
  };
};

const BLUE = "#1565C0";

const FoodDetailsScreen = ({
  navigation,
  route,
}: FoodDetailsScreenProps) => {
  const foodId = route?.params?.foodId;
  const restaurantId =
    route?.params?.restaurantId;

  const { addItem } = useCartStore();

  const [food, setFood] = useState<Food | null>(
    null
  );
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");

  const loadFood = useCallback(async () => {
    if (!foodId) {
      setError("Food item was not found.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await getFoodById(foodId);

      setFood(response.food || null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load food details."
      );
    } finally {
      setLoading(false);
    }
  }, [foodId]);

  useFocusEffect(
    useCallback(() => {
      void loadFood();
    }, [loadFood])
  );

  const increaseQuantity = () => {
    setQuantity((current) => current + 1);
  };

  const decreaseQuantity = () => {
    setQuantity((current) =>
      Math.max(1, current - 1)
    );
  };

  const handleAddToCart = async () => {
    if (!food) {
      return;
    }

    try {
      setAdding(true);

      await addItem({
        foodId: food._id,
        quantity,
      });

      navigation?.navigate?.("Cart");
    } catch {
      // cartStore handles its own error state
    } finally {
      setAdding(false);
    }
  };

  const handleBackToRestaurant = () => {
    if (restaurantId) {
      navigation?.navigate?.(
        "RestaurantDetails",
        { restaurantId }
      );
      return;
    }

    if (food?.restaurant) {
      navigation?.navigate?.(
        "RestaurantDetails",
        {
          restaurantId: food.restaurant,
        }
      );
      return;
    }

    navigation?.goBack?.();
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <Header
          navigation={navigation}
          onBack={handleBackToRestaurant}
        />

        <View style={styles.loadingContainer}>
          <ActivityIndicator
            size="large"
            color={BLUE}
          />

          <Text style={styles.loadingText}>
            Loading food details...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!food) {
    return (
      <SafeAreaView style={styles.container}>
        <Header
          navigation={navigation}
          onBack={handleBackToRestaurant}
        />

        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEmoji}>
            🍽️
          </Text>

          <Text style={styles.emptyTitle}>
            Food item not found
          </Text>

          <Text style={styles.emptyText}>
            {error ||
              "This food item may no longer be available."}
          </Text>

          <TouchableOpacity
            style={styles.backRestaurantButton}
            activeOpacity={0.85}
            onPress={handleBackToRestaurant}
          >
            <Text
              style={styles.backRestaurantText}
            >
              Back to Restaurant
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const hasDiscount =
    food.discountPrice !== undefined &&
    food.discountPrice < food.price;

  const unitPrice =
    hasDiscount &&
    food.discountPrice !== undefined
      ? food.discountPrice
      : food.price;

  const totalPrice =
    unitPrice * quantity;

  return (
    <SafeAreaView style={styles.container}>
      <Header
        navigation={navigation}
        onBack={handleBackToRestaurant}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          styles.scrollContent
        }
      >
        <View style={styles.imageContainer}>
          {food.image ? (
            <Image
              source={{ uri: food.image }}
              style={styles.foodImage}
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Text
                style={styles.placeholderEmoji}
              >
                🍛
              </Text>
            </View>
          )}

          {hasDiscount && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>
                OFFER
              </Text>
            </View>
          )}
        </View>

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <View style={styles.titleContent}>
              {food.isVeg !== undefined && (
                <View
                  style={[
                    styles.vegBadge,
                    food.isVeg
                      ? styles.vegBadgeGreen
                      : styles.vegBadgeRed,
                  ]}
                >
                  <View
                    style={[
                      styles.vegDot,
                      food.isVeg
                        ? styles.vegDotGreen
                        : styles.vegDotRed,
                    ]}
                  />
                </View>
              )}

              <Text style={styles.foodName}>
                {food.name}
              </Text>
            </View>

            {food.rating !== undefined && (
              <View style={styles.ratingBox}>
                <Text style={styles.ratingStar}>
                  ★
                </Text>

                <Text style={styles.ratingText}>
                  {food.rating.toFixed(1)}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.priceRow}>
            <Text style={styles.currentPrice}>
              ₹{unitPrice}
            </Text>

            {hasDiscount && (
              <Text style={styles.originalPrice}>
                ₹{food.price}
              </Text>
            )}
          </View>

          {food.description && (
            <View style={styles.descriptionSection}>
              <Text style={styles.sectionTitle}>
                About this dish
              </Text>

              <Text style={styles.description}>
                {food.description}
              </Text>
            </View>
          )}

          {food.preparationTime !==
            undefined && (
            <View style={styles.infoRow}>
              <View style={styles.infoItem}>
                <Text style={styles.infoIcon}>
                  ⏱️
                </Text>

                <View>
                  <Text style={styles.infoLabel}>
                    Preparation
                  </Text>

                  <Text style={styles.infoValue}>
                    {food.preparationTime} min
                  </Text>
                </View>
              </View>

              {food.isAvailable !==
                undefined && (
                <View style={styles.infoItem}>
                  <Text style={styles.infoIcon}>
                    ✓
                  </Text>

                  <View>
                    <Text style={styles.infoLabel}>
                      Availability
                    </Text>

                    <Text
                      style={[
                        styles.infoValue,
                        !food.isAvailable &&
                          styles.unavailableText,
                      ]}
                    >
                      {food.isAvailable
                        ? "Available"
                        : "Unavailable"}
                    </Text>
                  </View>
                </View>
              )}
            </View>
          )}

          <View style={styles.quantitySection}>
            <Text style={styles.sectionTitle}>
              Quantity
            </Text>

            <View style={styles.quantityControls}>
              <TouchableOpacity
                style={[
                  styles.quantityButton,
                  quantity === 1 &&
                    styles.quantityButtonDisabled,
                ]}
                disabled={quantity === 1}
                activeOpacity={0.75}
                onPress={decreaseQuantity}
              >
                <Text
                  style={[
                    styles.quantityButtonText,
                    quantity === 1 &&
                      styles.quantityButtonTextDisabled,
                  ]}
                >
                  −
                </Text>
              </TouchableOpacity>

              <Text style={styles.quantity}>
                {quantity}
              </Text>

              <TouchableOpacity
                style={styles.quantityButton}
                activeOpacity={0.75}
                onPress={increaseQuantity}
              >
                <Text
                  style={styles.quantityButtonText}
                >
                  +
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.deliveryBanner}>
            <Text style={styles.deliveryEmoji}>
              🚴
            </Text>

            <View style={styles.deliveryContent}>
              <Text style={styles.deliveryTitle}>
                Free delivery above ₹99
              </Text>

              <Text style={styles.deliveryText}>
                Add more items to unlock free delivery
                on qualifying orders.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <View style={styles.totalContainer}>
          <Text style={styles.totalLabel}>
            Total
          </Text>

          <Text style={styles.totalPrice}>
            ₹{totalPrice.toFixed(2)}
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.addButton,
            (!food.isAvailable || adding) &&
              styles.addButtonDisabled,
          ]}
          disabled={!food.isAvailable || adding}
          activeOpacity={0.85}
          onPress={() =>
            void handleAddToCart()
          }
        >
          {adding ? (
            <ActivityIndicator
              size="small"
              color="#FFFFFF"
            />
          ) : (
            <Text style={styles.addButtonText}>
              Add {quantity} to Cart
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

type HeaderProps = {
  navigation?: {
    goBack?: () => void;
  };
  onBack: () => void;
};

const Header = ({
  onBack,
}: HeaderProps) => {
  return (
    <View style={styles.header}>
      <TouchableOpacity
        style={styles.backButton}
        activeOpacity={0.8}
        onPress={onBack}
      >
        <Text style={styles.backText}>
          ‹
        </Text>
      </TouchableOpacity>

      <Text style={styles.headerTitle}>
        Food Details
      </Text>

      <View style={styles.headerSpacer} />
    </View>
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
    paddingBottom: 110,
  },

  imageContainer: {
    height: 280,
    position: "relative",
    backgroundColor: "#E9EEF2",
  },

  foodImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },

  imagePlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  placeholderEmoji: {
    fontSize: 85,
  },

  discountBadge: {
    position: "absolute",
    top: 15,
    left: 15,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 7,
    backgroundColor: "#E53935",
  },

  discountText: {
    fontSize: 9,
    fontWeight: "900",
    color: "#FFFFFF",
  },

  content: {
    padding: 16,
    backgroundColor: "#FFFFFF",
  },

  titleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },

  titleContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },

  foodName: {
    flex: 1,
    marginLeft: 8,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: "900",
    color: "#20252B",
  },

  vegBadge: {
    width: 17,
    height: 17,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  vegBadgeGreen: {
    borderColor: "#2E7D32",
  },

  vegBadgeRed: {
    borderColor: "#C62828",
  },

  vegDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },

  vegDotGreen: {
    backgroundColor: "#2E7D32",
  },

  vegDotRed: {
    backgroundColor: "#C62828",
  },

  ratingBox: {
    marginLeft: 10,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 7,
    backgroundColor: "#E8F5E9",
    flexDirection: "row",
    alignItems: "center",
  },

  ratingStar: {
    fontSize: 11,
    color: "#2E7D32",
  },

  ratingText: {
    marginLeft: 3,
    fontSize: 10,
    fontWeight: "900",
    color: "#2E7D32",
  },

  priceRow: {
    marginTop: 10,
    flexDirection: "row",
    alignItems: "center",
  },

  currentPrice: {
    fontSize: 20,
    fontWeight: "900",
    color: BLUE,
  },

  originalPrice: {
    marginLeft: 9,
    fontSize: 12,
    color: "#999",
    textDecorationLine: "line-through",
  },

  descriptionSection: {
    marginTop: 22,
  },

  sectionTitle: {
    fontSize: 14,
    fontWeight: "900",
    color: "#20252B",
  },

  description: {
    marginTop: 7,
    fontSize: 11,
    lineHeight: 18,
    color: "#777",
  },

  infoRow: {
    marginTop: 20,
    padding: 12,
    borderRadius: 11,
    backgroundColor: "#F7F9FC",
    flexDirection: "row",
  },

  infoItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },

  infoIcon: {
    marginRight: 8,
    fontSize: 17,
  },

  infoLabel: {
    fontSize: 8,
    color: "#999",
  },

  infoValue: {
    marginTop: 2,
    fontSize: 10,
    fontWeight: "800",
    color: "#444",
  },

  unavailableText: {
    color: "#C62828",
  },

  quantitySection: {
    marginTop: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  quantityControls: {
    height: 42,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: "#F3F6F9",
    flexDirection: "row",
    alignItems: "center",
  },

  quantityButton: {
    width: 36,
    height: 34,
    borderRadius: 7,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  quantityButtonDisabled: {
    opacity: 0.45,
  },

  quantityButtonText: {
    fontSize: 22,
    lineHeight: 25,
    fontWeight: "700",
    color: BLUE,
  },

  quantityButtonTextDisabled: {
    color: "#888",
  },

  quantity: {
    minWidth: 35,
    textAlign: "center",
    fontSize: 14,
    fontWeight: "900",
    color: "#20252B",
  },

  deliveryBanner: {
    marginTop: 22,
    padding: 12,
    borderRadius: 11,
    backgroundColor: "#EAF3FF",
    flexDirection: "row",
    alignItems: "center",
  },

  deliveryEmoji: {
    fontSize: 25,
  },

  deliveryContent: {
    flex: 1,
    marginLeft: 9,
  },

  deliveryTitle: {
    fontSize: 10,
    fontWeight: "900",
    color: BLUE,
  },

  deliveryText: {
    marginTop: 3,
    fontSize: 9,
    lineHeight: 14,
    color: "#607D95",
  },

  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    minHeight: 78,
    paddingHorizontal: 16,
    paddingVertical: 11,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E2E6EA",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  totalContainer: {
    paddingRight: 10,
  },

  totalLabel: {
    fontSize: 9,
    color: "#888",
  },

  totalPrice: {
    marginTop: 2,
    fontSize: 18,
    fontWeight: "900",
    color: "#20252B",
  },

  addButton: {
    minWidth: 165,
    height: 46,
    paddingHorizontal: 18,
    borderRadius: 10,
    backgroundColor: BLUE,
    alignItems: "center",
    justifyContent: "center",
  },

  addButtonDisabled: {
    backgroundColor: "#AAB7C4",
  },

  addButtonText: {
    fontSize: 12,
    fontWeight: "900",
    color: "#FFFFFF",
  },

  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  loadingText: {
    marginTop: 10,
    fontSize: 11,
    color: "#777",
  },

  emptyContainer: {
    flex: 1,
    paddingHorizontal: 30,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyEmoji: {
    fontSize: 60,
  },

  emptyTitle: {
    marginTop: 15,
    fontSize: 19,
    fontWeight: "900",
    color: "#20252B",
  },

  emptyText: {
    marginTop: 7,
    fontSize: 11,
    lineHeight: 17,
    color: "#888",
    textAlign: "center",
  },

  backRestaurantButton: {
    marginTop: 18,
    paddingHorizontal: 24,
    paddingVertical: 11,
    borderRadius: 9,
    backgroundColor: BLUE,
  },

  backRestaurantText: {
    fontSize: 11,
    fontWeight: "900",
    color: "#FFFFFF",
  },
});

export default FoodDetailsScreen;