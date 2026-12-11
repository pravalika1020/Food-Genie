import React, { useCallback, useEffect, useMemo } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from "@react-navigation/native";

import { useRestaurantStore } from "../../store/restaurantStore";
import { useCartStore } from "../../store/cartStore";

import type { Food } from "../../services/foodService";

type RouteParams = {
  restaurantId: string;
  restaurantName?: string;
};

type Navigation = any;

const MenuScreen = () => {
  const navigation = useNavigation<Navigation>();
  const route = useRoute();

  const { restaurantId, restaurantName } =
    (route.params as RouteParams | undefined) || {};

  const {
    menu,
    error,
    fetchMenu,
    selectedRestaurant,
    fetchRestaurantById,
  } = useRestaurantStore();

  const {
    cart,
    addItem,
  } = useCartStore();

  const [refreshing, setRefreshing] = React.useState(false);
  const [selectedCategory, setSelectedCategory] =
    React.useState("All");

  useEffect(() => {
    if (restaurantId) {
      fetchMenu(restaurantId);
      fetchRestaurantById(restaurantId);
    }
  }, [
    restaurantId,
    fetchMenu,
    fetchRestaurantById,
  ]);

  useFocusEffect(
    useCallback(() => {
      if (restaurantId) {
        fetchMenu(restaurantId);
      }
    }, [restaurantId, fetchMenu])
  );

  const categories = useMemo(() => {
    const values = menu
      .map((food) => food.category)
      .filter(
        (category): category is string =>
          Boolean(category)
      );

    return ["All", ...Array.from(new Set(values))];
  }, [menu]);

  const filteredMenu = useMemo(() => {
    if (selectedCategory === "All") {
      return menu;
    }

    return menu.filter(
      (food) => food.category === selectedCategory
    );
  }, [menu, selectedCategory]);

  const handleRefresh = async () => {
    if (!restaurantId) {
      return;
    }

    setRefreshing(true);

    try {
      await fetchMenu(restaurantId);
    } finally {
      setRefreshing(false);
    }
  };

  const handleFoodPress = (food: Food) => {
    navigation.navigate("FoodDetails", {
      foodId: food._id,
      restaurantId,
    });
  };

  const handleAddFood = async (food: Food) => {
    try {
      await addItem({
        foodId: food._id,
        quantity: 1,
      });
    } catch {
      // Cart store handles the error state.
    }
  };

  const getPrice = (food: Food) => {
    return food.discountPrice ?? food.price;
  };

  const getDiscountPercentage = (food: Food) => {
    if (
      !food.discountPrice ||
      food.discountPrice >= food.price ||
      food.price <= 0
    ) {
      return 0;
    }

    return Math.round(
      ((food.price - food.discountPrice) /
        food.price) *
        100
    );
  };

  const renderFood = ({
    item,
  }: {
    item: Food;
  }) => {
    const discount = getDiscountPercentage(item);
    const price = getPrice(item);

    return (
      <TouchableOpacity
        style={styles.foodCard}
        activeOpacity={0.9}
        onPress={() => handleFoodPress(item)}
      >
        <View style={styles.foodContent}>
          <View style={styles.foodInfo}>
            <View style={styles.foodTitleRow}>
              <View
                style={[
                  styles.vegIndicator,
                  item.isVeg === false
                    ? styles.nonVegIndicator
                    : styles.vegIndicator,
                ]}
              >
                <View
                  style={[
                    styles.vegDot,
                    item.isVeg === false
                      ? styles.nonVegDot
                      : styles.vegDot,
                  ]}
                />
              </View>

              <Text
                style={styles.foodName}
                numberOfLines={2}
              >
                {item.name}
              </Text>
            </View>

            <View style={styles.priceRow}>
              <Text style={styles.currentPrice}>
                ₹{price}
              </Text>

              {item.discountPrice &&
                item.discountPrice < item.price && (
                  <Text style={styles.originalPrice}>
                    ₹{item.price}
                  </Text>
                )}

              {discount > 0 && (
                <View style={styles.discountBadge}>
                  <Text style={styles.discountText}>
                    {discount}% OFF
                  </Text>
                </View>
              )}
            </View>

            {item.rating !== undefined && (
              <View style={styles.ratingRow}>
                <Text style={styles.ratingStar}>
                  ★
                </Text>

                <Text style={styles.rating}>
                  {item.rating.toFixed(1)}
                </Text>
              </View>
            )}

            {item.description ? (
              <Text
                style={styles.description}
                numberOfLines={2}
              >
                {item.description}
              </Text>
            ) : null}

            {item.preparationTime ? (
              <Text style={styles.preparationTime}>
                ⏱ {item.preparationTime} min
              </Text>
            ) : null}

            {item.isAvailable === false && (
              <Text style={styles.unavailableText}>
                Currently unavailable
              </Text>
            )}
          </View>

          <View style={styles.imageSection}>
            {item.image ? (
              <Image
                source={{ uri: item.image }}
                style={styles.foodImage}
              />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Text style={styles.placeholderEmoji}>
                  🍽️
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={[
                styles.addButton,
                item.isAvailable === false &&
                  styles.disabledAddButton,
              ]}
              disabled={item.isAvailable === false}
              onPress={(event) => {
                event.stopPropagation();
                handleAddFood(item);
              }}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.addButtonText,
                  item.isAvailable === false &&
                    styles.disabledAddText,
                ]}
              >
                {item.isAvailable === false
                  ? "Unavailable"
                  : "ADD"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderHeader = () => {
    return (
      <View>
        <View style={styles.restaurantHeader}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backIcon}>‹</Text>
          </TouchableOpacity>

          <View style={styles.restaurantTitleContainer}>
            <Text
              style={styles.restaurantName}
              numberOfLines={1}
            >
              {restaurantName ||
                selectedRestaurant?.name ||
                "Restaurant Menu"}
            </Text>

            <Text style={styles.restaurantSubtitle}>
              {selectedRestaurant?.cuisine?.join(" • ") ||
                "Fresh and delicious food"}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.cartButton}
            onPress={() => navigation.navigate("Cart")}
          >
            <Text style={styles.cartIcon}>🛒</Text>

            {cart?.items?.length ? (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>
                  {cart.items.length}
                </Text>
              </View>
            ) : null}
          </TouchableOpacity>
        </View>

        {selectedRestaurant && (
          <View style={styles.restaurantInfoCard}>
            <View style={styles.infoItem}>
              <Text style={styles.infoIcon}>★</Text>
              <Text style={styles.infoText}>
                {selectedRestaurant.rating
                  ? selectedRestaurant.rating.toFixed(1)
                  : "New"}
              </Text>
            </View>

            <View style={styles.infoDivider} />

            <View style={styles.infoItem}>
              <Text style={styles.infoIcon}>⏱</Text>
              <Text style={styles.infoText}>
                {selectedRestaurant.deliveryTime
                  ? `${selectedRestaurant.deliveryTime} min`
                  : "Fast delivery"}
              </Text>
            </View>

            <View style={styles.infoDivider} />

            <View style={styles.infoItem}>
              <Text style={styles.infoIcon}>🛵</Text>
              <Text style={styles.infoText}>
                {selectedRestaurant.deliveryFee
                  ? `₹${selectedRestaurant.deliveryFee}`
                  : "FREE"}
              </Text>
            </View>
          </View>
        )}

        <View style={styles.freeDeliveryBanner}>
          <Text style={styles.freeDeliveryEmoji}>
            🎉
          </Text>

          <View style={styles.freeDeliveryContent}>
            <Text style={styles.freeDeliveryTitle}>
              FREE DELIVERY above ₹99
            </Text>

            <Text style={styles.freeDeliverySubtitle}>
              Plus discounts on every item
            </Text>
          </View>
        </View>

        <Text style={styles.menuTitle}>
          Menu
        </Text>

        <FlatList
          horizontal
          data={categories}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={
            styles.categoryContainer
          }
          renderItem={({ item }) => {
            const active =
              selectedCategory === item;

            return (
              <TouchableOpacity
                style={[
                  styles.categoryButton,
                  active &&
                    styles.activeCategoryButton,
                ]}
                onPress={() =>
                  setSelectedCategory(item)
                }
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.categoryText,
                    active &&
                      styles.activeCategoryText,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>
    );
  };

  const renderEmpty = () => {
    if (error) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEmoji}>
            ⚠️
          </Text>

          <Text style={styles.emptyTitle}>
            Unable to load menu
          </Text>

          <Text style={styles.emptyText}>
            {error}
          </Text>

          <TouchableOpacity
            style={styles.retryButton}
            onPress={handleRefresh}
          >
            <Text style={styles.retryText}>
              Try again
            </Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyEmoji}>
          🍽️
        </Text>

        <Text style={styles.emptyTitle}>
          No food items found
        </Text>

        <Text style={styles.emptyText}>
          This restaurant hasn't added items to
          this category yet.
        </Text>
      </View>
    );
  };

  if (!restaurantId) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEmoji}>
            ⚠️
          </Text>

          <Text style={styles.emptyTitle}>
            Restaurant not found
          </Text>

          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.retryText}>
              Go back
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      {menu.length === 0 && !error ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator
            size="large"
            color="#146EF5"
          />

          <Text style={styles.loadingText}>
            Loading menu...
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredMenu}
          keyExtractor={(item) => item._id}
          renderItem={renderFood}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmpty}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
            />
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F7F9FC",
  },

  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  loadingText: {
    marginTop: 12,
    color: "#687386",
    fontSize: 14,
  },

  listContent: {
    paddingBottom: 35,
  },

  restaurantHeader: {
    minHeight: 72,
    paddingHorizontal: 16,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#F1F5FA",
    alignItems: "center",
    justifyContent: "center",
  },

  backIcon: {
    color: "#172033",
    fontSize: 31,
    lineHeight: 34,
    fontWeight: "300",
  },

  restaurantTitleContainer: {
    flex: 1,
    marginHorizontal: 12,
  },

  restaurantName: {
    color: "#172033",
    fontSize: 17,
    fontWeight: "800",
  },

  restaurantSubtitle: {
    marginTop: 3,
    color: "#7A8494",
    fontSize: 11,
  },

  cartButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#EAF2FF",
    alignItems: "center",
    justifyContent: "center",
  },

  cartIcon: {
    fontSize: 19,
  },

  cartBadge: {
    position: "absolute",
    right: -2,
    top: -2,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: "#146EF5",
    alignItems: "center",
    justifyContent: "center",
  },

  cartBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
  },

  restaurantInfoCard: {
    marginHorizontal: 16,
    marginTop: 12,
    padding: 13,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },

  infoItem: {
    flexDirection: "row",
    alignItems: "center",
  },

  infoIcon: {
    color: "#146EF5",
    fontSize: 13,
  },

  infoText: {
    marginLeft: 5,
    color: "#3E4758",
    fontSize: 11,
    fontWeight: "700",
  },

  infoDivider: {
    width: 1,
    height: 20,
    backgroundColor: "#E5E9EF",
  },

  freeDeliveryBanner: {
    marginHorizontal: 16,
    marginTop: 12,
    padding: 13,
    borderRadius: 14,
    backgroundColor: "#146EF5",
    flexDirection: "row",
    alignItems: "center",
  },

  freeDeliveryEmoji: {
    fontSize: 22,
  },

  freeDeliveryContent: {
    marginLeft: 9,
  },

  freeDeliveryTitle: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },

  freeDeliverySubtitle: {
    marginTop: 3,
    color: "#EAF2FF",
    fontSize: 10,
  },

  menuTitle: {
    marginTop: 20,
    marginBottom: 10,
    paddingHorizontal: 16,
    color: "#172033",
    fontSize: 20,
    fontWeight: "900",
  },

  categoryContainer: {
    paddingHorizontal: 16,
    paddingBottom: 14,
  },

  categoryButton: {
    marginRight: 9,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E1E6EE",
  },

  activeCategoryButton: {
    backgroundColor: "#146EF5",
    borderColor: "#146EF5",
  },

  categoryText: {
    color: "#596476",
    fontSize: 12,
    fontWeight: "700",
  },

  activeCategoryText: {
    color: "#FFFFFF",
  },

  foodCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 12,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    elevation: 2,
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  foodContent: {
    minHeight: 150,
    flexDirection: "row",
  },

  foodInfo: {
    flex: 1,
    paddingRight: 10,
  },

  foodTitleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },

  vegIndicator: {
    width: 14,
    height: 14,
    marginTop: 2,
    borderWidth: 1.5,
    borderColor: "#138A4B",
    alignItems: "center",
    justifyContent: "center",
  },

  nonVegIndicator: {
    borderColor: "#C0392B",
  },

  vegDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#138A4B",
  },

  nonVegDot: {
    backgroundColor: "#C0392B",
  },

  foodName: {
    flex: 1,
    marginLeft: 7,
    color: "#172033",
    fontSize: 15,
    lineHeight: 20,
    fontWeight: "800",
  },

  priceRow: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
  },

  currentPrice: {
    color: "#172033",
    fontSize: 15,
    fontWeight: "900",
  },

  originalPrice: {
    marginLeft: 7,
    color: "#929BAA",
    fontSize: 11,
    textDecorationLine: "line-through",
  },

  discountBadge: {
    marginLeft: 7,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 5,
    backgroundColor: "#E8F7EF",
  },

  discountText: {
    color: "#138A4B",
    fontSize: 9,
    fontWeight: "900",
  },

  ratingRow: {
    marginTop: 6,
    flexDirection: "row",
    alignItems: "center",
  },

  ratingStar: {
    color: "#F59E0B",
    fontSize: 12,
  },

  rating: {
    marginLeft: 3,
    color: "#687386",
    fontSize: 11,
    fontWeight: "700",
  },

  description: {
    marginTop: 7,
    color: "#7A8494",
    fontSize: 11,
    lineHeight: 16,
  },

  preparationTime: {
    marginTop: 7,
    color: "#687386",
    fontSize: 10,
  },

  unavailableText: {
    marginTop: 7,
    color: "#C0392B",
    fontSize: 10,
    fontWeight: "700",
  },

  imageSection: {
    width: 125,
    alignItems: "center",
  },

  foodImage: {
    width: 125,
    height: 105,
    borderRadius: 12,
    resizeMode: "cover",
  },

  imagePlaceholder: {
    width: 125,
    height: 105,
    borderRadius: 12,
    backgroundColor: "#EAF2FF",
    alignItems: "center",
    justifyContent: "center",
  },

  placeholderEmoji: {
    fontSize: 38,
  },

  addButton: {
    minWidth: 82,
    marginTop: -1,
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#146EF5",
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
  },

  addButtonText: {
    color: "#146EF5",
    fontSize: 12,
    fontWeight: "900",
  },

  disabledAddButton: {
    borderColor: "#D4D9E1",
    backgroundColor: "#F1F3F6",
  },

  disabledAddText: {
    color: "#929BAA",
  },

  emptyContainer: {
    alignItems: "center",
    paddingHorizontal: 30,
    paddingVertical: 50,
  },

  emptyEmoji: {
    fontSize: 45,
    marginBottom: 14,
  },

  emptyTitle: {
    color: "#172033",
    fontSize: 18,
    fontWeight: "800",
    textAlign: "center",
  },

  emptyText: {
    marginTop: 8,
    color: "#7A8494",
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
  },

  retryButton: {
    marginTop: 17,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 9,
    backgroundColor: "#146EF5",
  },

  retryText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },
});

export default MenuScreen;