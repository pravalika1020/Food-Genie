import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from "@react-navigation/native";

import { useRestaurantStore } from "../../store/restaurantStore";
import { useCartStore } from "../../store/cartStore";
import type { Restaurant } from "../../services/restaurantService";
import type { Food } from "../../services/foodService";

const BLUE = "#1769FF";
const LIGHT_BLUE = "#EAF2FF";
const TEXT = "#172033";
const MUTED = "#6B7280";
const BORDER = "#E5E7EB";
const WHITE = "#FFFFFF";
const GREEN = "#16A34A";
const RED = "#DC2626";

type RouteParams = {
  restaurantId?: string;
  id?: string;
};

type FoodCardProps = {
  food: Food;
  onPress: () => void;
  onAdd: () => void;
};

const FoodCard: React.FC<FoodCardProps> = ({
  food,
  onPress,
  onAdd,
}) => {
  const price =
    food.discountPrice !== undefined
      ? food.discountPrice
      : food.price;

  const hasDiscount =
    food.discountPrice !== undefined &&
    food.discountPrice < food.price;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.foodCard,
        pressed && styles.pressed,
      ]}
      onPress={onPress}
    >
      <View style={styles.foodImageContainer}>
        {food.image ? (
          <Image
            source={{ uri: food.image }}
            style={styles.foodImage}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.foodPlaceholder}>
            <Text style={styles.foodPlaceholderEmoji}>
              🍽️
            </Text>
          </View>
        )}

        {hasDiscount && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>
              {Math.round(
                ((food.price - (food.discountPrice ?? food.price)) /
                  food.price) *
                  100
              )}
              % OFF
            </Text>
          </View>
        )}
      </View>

      <View style={styles.foodContent}>
        <View style={styles.foodNameRow}>
          <Text
            style={styles.foodName}
            numberOfLines={2}
          >
            {food.name}
          </Text>

          <View
            style={[
              styles.vegBox,
              {
                borderColor: food.isVeg
                  ? GREEN
                  : RED,
              },
            ]}
          >
            <View
              style={[
                styles.vegDot,
                {
                  backgroundColor: food.isVeg
                    ? GREEN
                    : RED,
                },
              ]}
            />
          </View>
        </View>

        {food.description ? (
          <Text
            style={styles.foodDescription}
            numberOfLines={2}
          >
            {food.description}
          </Text>
        ) : null}

        <View style={styles.priceRow}>
          <View style={styles.priceContainer}>
            <Text style={styles.price}>
              ₹{price}
            </Text>

            {hasDiscount && (
              <Text style={styles.oldPrice}>
                ₹{food.price}
              </Text>
            )}
          </View>

          {food.rating !== undefined && (
            <View style={styles.ratingBadge}>
              <Text style={styles.ratingStar}>
                ★
              </Text>

              <Text style={styles.ratingValue}>
                {food.rating.toFixed(1)}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.bottomRow}>
          <Text style={styles.preparationText}>
            {food.preparationTime
              ? `⏱ ${food.preparationTime} min`
              : "Freshly prepared"}
          </Text>

          <Pressable
            style={[
              styles.addButton,
              food.isAvailable === false &&
                styles.disabledButton,
            ]}
            disabled={food.isAvailable === false}
            onPress={(event) => {
              event.stopPropagation();
              onAdd();
            }}
          >
            <Text
              style={[
                styles.addButtonText,
                food.isAvailable === false &&
                  styles.disabledButtonText,
              ]}
            >
              {food.isAvailable === false
                ? "N/A"
                : "ADD"}
            </Text>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
};

const RestaurantDetailsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const restaurantId =
    route.params?.restaurantId ||
    route.params?.id;

  const {
    selectedRestaurant,
    menu,
    fetchRestaurantById,
    fetchMenu,
    error,
  } = useRestaurantStore();

  const { addItem, cart } = useCartStore();

  const [refreshing, setRefreshing] =
    useState(false);

  const restaurant =
    selectedRestaurant as Restaurant | null;

  /*
   * IMPORTANT:
   * menu contains Food objects.
   * We never pass restaurant into FoodCard.
   */
  const foods: Food[] = Array.isArray(menu)
    ? menu
    : [];

  const loadData = useCallback(async () => {
    if (!restaurantId) {
      return;
    }

    try {
      await Promise.all([
        fetchRestaurantById(restaurantId),
        fetchMenu(restaurantId),
      ]);
    } catch {
      // Store handles the error.
    }
  }, [
    restaurantId,
    fetchRestaurantById,
    fetchMenu,
  ]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const handleRefresh = async () => {
    setRefreshing(true);

    try {
      await loadData();
    } finally {
      setRefreshing(false);
    }
  };

  /*
   * This function accepts FOOD only.
   */
  const handleFoodPress = (food: Food) => {
    navigation.navigate("FoodDetails", {
      foodId: food._id,
      restaurantId:
        restaurant?._id || restaurantId,
    });
  };

  /*
   * This function accepts FOOD only.
   */
  const handleAddFood = async (food: Food) => {
    if (food.isAvailable === false) {
      return;
    }

    try {
      await addItem({
        foodId: food._id,
        quantity: 1,
      });

      Alert.alert(
        "Added to cart",
        `${food.name} has been added to your cart.`,
        [
          {
            text: "Continue",
            style: "cancel",
          },
          {
            text: "View Cart",
            onPress: () => {
              navigation.navigate("Cart");
            },
          },
        ]
      );
    } catch (addError: any) {
      Alert.alert(
        "Unable to add item",
        addError?.message ||
          "Please try again."
      );
    }
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const handleCart = () => {
    navigation.navigate("Cart");
  };

  if (!restaurant && !error) {
    return (
      <View style={styles.center}>
        <ActivityIndicator
          size="large"
          color={BLUE}
        />

        <Text style={styles.loadingText}>
          Loading restaurant...
        </Text>
      </View>
    );
  }

  if (!restaurant) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorEmoji}>
          ⚠️
        </Text>

        <Text style={styles.errorTitle}>
          Restaurant unavailable
        </Text>

        <Text style={styles.errorText}>
          {error ||
            "Unable to load restaurant details."}
        </Text>

        <Pressable
          style={styles.retryButton}
          onPress={loadData}
        >
          <Text style={styles.retryText}>
            Try Again
          </Text>
        </Pressable>

        <Pressable
          style={styles.goBackButton}
          onPress={handleBack}
        >
          <Text style={styles.goBackText}>
            Go Back
          </Text>
        </Pressable>
      </View>
    );
  }

  const isOpen = restaurant.isOpen !== false;

  const restaurantImage =
    restaurant.image ||
    restaurant.logo;

  const cartItemCount =
    cart?.items?.reduce(
      (total, item) =>
        total + item.quantity,
      0
    ) || 0;

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={BLUE}
          />
        }
      >
        {/* Restaurant Image */}
        <View style={styles.hero}>
          {restaurantImage ? (
            <Image
              source={{
                uri: restaurantImage,
              }}
              style={styles.heroImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.heroPlaceholder}>
              <Text style={styles.heroEmoji}>
                🍴
              </Text>
            </View>
          )}

          <View style={styles.heroOverlay} />

          <Pressable
            style={styles.backCircle}
            onPress={handleBack}
          >
            <Text style={styles.backIcon}>
              ‹
            </Text>
          </Pressable>

          <Pressable
            style={styles.cartCircle}
            onPress={handleCart}
          >
            <Text style={styles.cartIcon}>
              🛒
            </Text>

            {cartItemCount > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>
                  {cartItemCount}
                </Text>
              </View>
            )}
          </Pressable>
        </View>

        {/* Restaurant Information */}
        <View style={styles.restaurantInfo}>
          <View style={styles.titleRow}>
            <View style={styles.titleContainer}>
              <Text style={styles.restaurantName}>
                {restaurant.name}
              </Text>

              <View style={styles.statusRow}>
                <View
                  style={[
                    styles.statusDot,
                    {
                      backgroundColor: isOpen
                        ? GREEN
                        : RED,
                    },
                  ]}
                />

                <Text
                  style={[
                    styles.statusText,
                    {
                      color: isOpen
                        ? GREEN
                        : RED,
                    },
                  ]}
                >
                  {isOpen
                    ? "Open now"
                    : "Closed"}
                </Text>
              </View>
            </View>

            {restaurant.rating !== undefined && (
              <View style={styles.restaurantRating}>
                <Text style={styles.whiteStar}>
                  ★
                </Text>

                <Text
                  style={
                    styles.restaurantRatingText
                  }
                >
                  {restaurant.rating.toFixed(1)}
                </Text>
              </View>
            )}
          </View>

          {restaurant.description ? (
            <Text style={styles.restaurantDescription}>
              {restaurant.description}
            </Text>
          ) : null}

          {/* Restaurant meta */}
          <View style={styles.metaRow}>
            {restaurant.deliveryTime !==
              undefined && (
              <View style={styles.metaItem}>
                <Text style={styles.metaIcon}>
                  🕐
                </Text>

                <Text style={styles.metaText}>
                  {restaurant.deliveryTime} min
                </Text>
              </View>
            )}

            {restaurant.deliveryTime !==
              undefined &&
              restaurant.deliveryFee !==
                undefined && (
                <View
                  style={styles.metaDivider}
                />
              )}

            {restaurant.deliveryFee !==
              undefined && (
              <View style={styles.metaItem}>
                <Text style={styles.metaIcon}>
                  🚴
                </Text>

                <Text style={styles.metaText}>
                  {restaurant.deliveryFee > 0
                    ? `₹${restaurant.deliveryFee} delivery`
                    : "Free delivery"}
                </Text>
              </View>
            )}
          </View>

          {/* Cuisine */}
          {restaurant.cuisine &&
            restaurant.cuisine.length > 0 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={
                  false
                }
                style={styles.cuisineScroll}
              >
                {restaurant.cuisine.map(
                  (cuisine, index) => (
                    <View
                      key={`${cuisine}-${index}`}
                      style={styles.cuisineChip}
                    >
                      <Text
                        style={
                          styles.cuisineText
                        }
                      >
                        {cuisine}
                      </Text>
                    </View>
                  )
                )}
              </ScrollView>
            )}

          {/* Address */}
          {restaurant.address ? (
            <View style={styles.addressRow}>
              <Text style={styles.addressIcon}>
                📍
              </Text>

              <Text
                style={styles.addressText}
                numberOfLines={2}
              >
                {restaurant.address}
              </Text>
            </View>
          ) : null}
        </View>

        {/* CraveCraft Free Delivery Banner */}
        <View style={styles.deliveryBanner}>
          <View style={styles.deliveryIcon}>
            <Text style={styles.deliveryEmoji}>
              🚴
            </Text>
          </View>

          <View
            style={styles.deliveryContent}
          >
            <Text style={styles.deliveryTitle}>
              Free delivery on ₹99+
            </Text>

            <Text
              style={styles.deliverySubtitle}
            >
              Save more with CraveCraft
            </Text>
          </View>

          <Text style={styles.deliveryArrow}>
            ›
          </Text>
        </View>

        {/* Menu Header */}
        <View style={styles.menuHeader}>
          <Text style={styles.menuTitle}>
            Menu
          </Text>

          <Text style={styles.menuCount}>
            {foods.length}{" "}
            {foods.length === 1
              ? "item"
              : "items"}
          </Text>
        </View>

        {/* Food List */}
        <View style={styles.foodList}>
          {foods.length === 0 ? (
            <View style={styles.emptyMenu}>
              <Text style={styles.emptyEmoji}>
                🍽️
              </Text>

              <Text style={styles.emptyTitle}>
                No food items available
              </Text>

              <Text style={styles.emptyText}>
                This restaurant has not added
                any available food items yet.
              </Text>
            </View>
          ) : (
            foods.map((food: Food) => (
              <FoodCard
                key={food._id}
                food={food}
                onPress={() =>
                  handleFoodPress(food)
                }
                onAdd={() =>
                  handleAddFood(food)
                }
              />
            ))
          )}
        </View>

        <View style={styles.bottomSpace} />
      </ScrollView>

      {/* Floating Cart */}
      {cartItemCount > 0 && (
        <Pressable
          style={styles.floatingCart}
          onPress={handleCart}
        >
          <View>
            <Text
              style={styles.floatingCartCount}
            >
              {cartItemCount}{" "}
              {cartItemCount === 1
                ? "item"
                : "items"}
            </Text>

            <Text
              style={styles.floatingCartTitle}
            >
              View cart
            </Text>
          </View>

          <Text
            style={styles.floatingCartArrow}
          >
            →
          </Text>
        </Pressable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: WHITE,
  },

  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: WHITE,
  },

  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: MUTED,
  },

  errorEmoji: {
    fontSize: 46,
    marginBottom: 12,
  },

  errorTitle: {
    fontSize: 21,
    fontWeight: "800",
    color: TEXT,
  },

  errorText: {
    marginTop: 8,
    maxWidth: 300,
    fontSize: 14,
    lineHeight: 21,
    color: MUTED,
    textAlign: "center",
  },

  retryButton: {
    marginTop: 24,
    paddingHorizontal: 30,
    paddingVertical: 13,
    borderRadius: 10,
    backgroundColor: BLUE,
  },

  retryText: {
    color: WHITE,
    fontSize: 14,
    fontWeight: "800",
  },

  goBackButton: {
    marginTop: 12,
    padding: 10,
  },

  goBackText: {
    color: BLUE,
    fontSize: 14,
    fontWeight: "700",
  },

  hero: {
    height: 240,
    position: "relative",
  },

  heroImage: {
    width: "100%",
    height: "100%",
  },

  heroPlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: LIGHT_BLUE,
  },

  heroEmoji: {
    fontSize: 65,
  },

  heroOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 90,
    backgroundColor:
      "rgba(0,0,0,0.18)",
  },

  backCircle: {
    position: "absolute",
    top: 18,
    left: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: WHITE,
  },

  backIcon: {
    marginTop: -4,
    fontSize: 34,
    color: TEXT,
  },

  cartCircle: {
    position: "absolute",
    top: 18,
    right: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: WHITE,
  },

  cartIcon: {
    fontSize: 19,
  },

  cartBadge: {
    position: "absolute",
    top: -3,
    right: -3,
    minWidth: 19,
    height: 19,
    borderRadius: 10,
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: BLUE,
  },

  cartBadgeText: {
    color: WHITE,
    fontSize: 10,
    fontWeight: "800",
  },

  restaurantInfo: {
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 14,
  },

  titleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },

  titleContainer: {
    flex: 1,
    paddingRight: 12,
  },

  restaurantName: {
    fontSize: 25,
    lineHeight: 31,
    fontWeight: "900",
    color: TEXT,
  },

  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 7,
  },

  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },

  statusText: {
    fontSize: 12,
    fontWeight: "700",
  },

  restaurantRating: {
    minWidth: 54,
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 9,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: GREEN,
  },

  whiteStar: {
    color: WHITE,
    fontSize: 12,
  },

  restaurantRatingText: {
    marginLeft: 3,
    color: WHITE,
    fontSize: 13,
    fontWeight: "800",
  },

  restaurantDescription: {
    marginTop: 11,
    fontSize: 14,
    lineHeight: 21,
    color: MUTED,
  },

  metaRow: {
    marginTop: 14,
    flexDirection: "row",
    alignItems: "center",
  },

  metaItem: {
    flexDirection: "row",
    alignItems: "center",
  },

  metaIcon: {
    marginRight: 6,
    fontSize: 14,
  },

  metaText: {
    fontSize: 13,
    fontWeight: "600",
    color: TEXT,
  },

  metaDivider: {
    width: 1,
    height: 16,
    marginHorizontal: 12,
    backgroundColor: BORDER,
  },

  cuisineScroll: {
    marginTop: 14,
  },

  cuisineChip: {
    marginRight: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: LIGHT_BLUE,
  },

  cuisineText: {
    fontSize: 12,
    fontWeight: "700",
    color: BLUE,
  },

  addressRow: {
    marginTop: 14,
    flexDirection: "row",
    alignItems: "flex-start",
  },

  addressIcon: {
    marginRight: 7,
    fontSize: 14,
  },

  addressText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: MUTED,
  },

  deliveryBanner: {
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 13,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: LIGHT_BLUE,
  },

  deliveryIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: WHITE,
  },

  deliveryEmoji: {
    fontSize: 18,
  },

  deliveryContent: {
    flex: 1,
    marginLeft: 11,
  },

  deliveryTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: TEXT,
  },

  deliverySubtitle: {
    marginTop: 2,
    fontSize: 11,
    color: MUTED,
  },

  deliveryArrow: {
    fontSize: 25,
    fontWeight: "600",
    color: BLUE,
  },

  menuHeader: {
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 11,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  menuTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: TEXT,
  },

  menuCount: {
    fontSize: 12,
    fontWeight: "600",
    color: MUTED,
  },

  foodList: {
    paddingHorizontal: 16,
  },

  foodCard: {
    minHeight: 170,
    marginBottom: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 14,
    flexDirection: "row",
    backgroundColor: WHITE,
  },

  pressed: {
    opacity: 0.75,
  },

  foodImageContainer: {
    width: 132,
    height: 150,
    overflow: "hidden",
    position: "relative",
    borderRadius: 11,
    backgroundColor: LIGHT_BLUE,
  },

  foodImage: {
    width: "100%",
    height: "100%",
  },

  foodPlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: LIGHT_BLUE,
  },

  foodPlaceholderEmoji: {
    fontSize: 42,
  },

  discountBadge: {
    position: "absolute",
    left: 7,
    bottom: 7,
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: BLUE,
  },

  discountText: {
    color: WHITE,
    fontSize: 9,
    fontWeight: "900",
  },

  foodContent: {
    flex: 1,
    paddingLeft: 12,
    justifyContent: "space-between",
  },

  foodNameRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },

  foodName: {
    flex: 1,
    fontSize: 16,
    lineHeight: 20,
    fontWeight: "800",
    color: TEXT,
  },

  vegBox: {
    width: 16,
    height: 16,
    marginLeft: 7,
    borderWidth: 1.5,
    borderRadius: 3,
    alignItems: "center",
    justifyContent: "center",
  },

  vegDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  foodDescription: {
    marginTop: 6,
    fontSize: 11,
    lineHeight: 16,
    color: MUTED,
  },

  priceRow: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  priceContainer: {
    flexDirection: "row",
    alignItems: "center",
  },

  price: {
    fontSize: 16,
    fontWeight: "900",
    color: TEXT,
  },

  oldPrice: {
    marginLeft: 7,
    fontSize: 11,
    color: MUTED,
    textDecorationLine: "line-through",
  },

  ratingBadge: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 5,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0FDF4",
  },

  ratingStar: {
    fontSize: 10,
    color: GREEN,
  },

  ratingValue: {
    marginLeft: 3,
    fontSize: 10,
    fontWeight: "700",
    color: GREEN,
  },

  bottomRow: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  preparationText: {
    fontSize: 10,
    color: MUTED,
  },

  addButton: {
    minWidth: 62,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: BLUE,
    borderRadius: 7,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: WHITE,
  },

  addButtonText: {
    fontSize: 11,
    fontWeight: "900",
    color: BLUE,
  },

  disabledButton: {
    borderColor: BORDER,
    backgroundColor: "#F9FAFB",
  },

  disabledButtonText: {
    color: MUTED,
  },

  emptyMenu: {
    paddingVertical: 55,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyEmoji: {
    fontSize: 45,
  },

  emptyTitle: {
    marginTop: 12,
    fontSize: 17,
    fontWeight: "800",
    color: TEXT,
  },

  emptyText: {
    maxWidth: 280,
    marginTop: 7,
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
    color: MUTED,
  },

  bottomSpace: {
    height: 100,
  },

  floatingCart: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 18,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: BLUE,
    elevation: 7,
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 4,
    },
  },

  floatingCartCount: {
    fontSize: 11,
    fontWeight: "600",
    color: WHITE,
  },

  floatingCartTitle: {
    marginTop: 2,
    fontSize: 15,
    fontWeight: "900",
    color: WHITE,
  },

  floatingCartArrow: {
    fontSize: 23,
    fontWeight: "700",
    color: WHITE,
  },
});

export default RestaurantDetailsScreen;