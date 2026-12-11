import React, { useCallback, useEffect } from "react";
import {
  ActivityIndicator,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useFocusEffect } from "@react-navigation/native";

import { useRestaurantStore } from "../../store/restaurantStore";
import { useCartStore } from "../../store/cartStore";

import type { Restaurant } from "../../services/restaurantService";

type Navigation = any;

const categories = [
  { name: "Biryani", emoji: "🍛" },
  { name: "Pizza", emoji: "🍕" },
  { name: "Burger", emoji: "🍔" },
  { name: "Chinese", emoji: "🥡" },
  { name: "South Indian", emoji: "🥞" },
  { name: "North Indian", emoji: "🍲" },
  { name: "Desserts", emoji: "🍰" },
  { name: "Drinks", emoji: "🥤" },
];

const HomeScreen = () => {
  const navigation = useNavigation<Navigation>();

  const {
    restaurants,
    error,
    fetchRestaurants,
  } = useRestaurantStore();

  const {
    cart,
    fetchCart,
  } = useCartStore();

  useEffect(() => {
    fetchRestaurants();
    fetchCart();
  }, [fetchRestaurants, fetchCart]);

  useFocusEffect(
    useCallback(() => {
      fetchCart();
    }, [fetchCart])
  );

  const handleSearch = () => {
    navigation.navigate("Search");
  };

  const handleCategoryPress = (category: string) => {
    navigation.navigate("Categories", {
      category,
    });
  };

  const handleRestaurantPress = (restaurant: Restaurant) => {
    navigation.navigate("RestaurantDetails", {
      restaurantId: restaurant._id,
    });
  };

  const handleCartPress = () => {
    navigation.navigate("Cart");
  };

  const handleAI = () => {
    navigation.navigate("AIAssistant");
  };

  const renderRestaurant = (restaurant: Restaurant) => {
    return (
      <TouchableOpacity
        key={restaurant._id}
        style={styles.restaurantCard}
        activeOpacity={0.85}
        onPress={() => handleRestaurantPress(restaurant)}
      >
        <View style={styles.restaurantImageContainer}>
          {restaurant.image ? (
            <Image
              source={{ uri: restaurant.image }}
              style={styles.restaurantImage}
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Text style={styles.placeholderEmoji}>🍽️</Text>
            </View>
          )}

          {restaurant.isOpen === false && (
            <View style={styles.closedBadge}>
              <Text style={styles.closedText}>Closed</Text>
            </View>
          )}
        </View>

        <View style={styles.restaurantInfo}>
          <Text
            style={styles.restaurantName}
            numberOfLines={1}
          >
            {restaurant.name}
          </Text>

          <Text
            style={styles.cuisine}
            numberOfLines={1}
          >
            {restaurant.cuisine?.join(" • ") || "Multi-cuisine"}
          </Text>

          <View style={styles.restaurantMeta}>
            <View style={styles.ratingContainer}>
              <Text style={styles.ratingStar}>★</Text>
              <Text style={styles.ratingText}>
                {restaurant.rating
                  ? restaurant.rating.toFixed(1)
                  : "New"}
              </Text>
            </View>

            {restaurant.deliveryTime ? (
              <Text style={styles.deliveryTime}>
                • {restaurant.deliveryTime} min
              </Text>
            ) : null}

            {restaurant.deliveryFee !== undefined ? (
              <Text style={styles.deliveryFee}>
                • ₹{restaurant.deliveryFee} delivery
              </Text>
            ) : (
              <Text style={styles.freeDelivery}>
                • Free delivery
              </Text>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={fetchRestaurants}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.smallGreeting}>
              Good food, good mood
            </Text>
            <Text style={styles.locationText}>
              📍 Delivering to you
            </Text>
          </View>

          <TouchableOpacity
            style={styles.cartButton}
            onPress={handleCartPress}
            activeOpacity={0.8}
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

        {/* Search */}
        <TouchableOpacity
          style={styles.searchBar}
          onPress={handleSearch}
          activeOpacity={0.8}
        >
          <Text style={styles.searchIcon}>🔍</Text>
          <Text style={styles.searchPlaceholder}>
            Search for food, restaurants and more
          </Text>
        </TouchableOpacity>

        {/* AI Assistant */}
        <TouchableOpacity
          style={styles.aiBanner}
          onPress={handleAI}
          activeOpacity={0.9}
        >
          <View style={styles.aiIconContainer}>
            <Text style={styles.aiIcon}>✨</Text>
          </View>

          <View style={styles.aiContent}>
            <Text style={styles.aiTitle}>
              Ask CraveCraft AI
            </Text>
            <Text style={styles.aiSubtitle}>
              Tell me what you're craving today
            </Text>
          </View>

          <Text style={styles.aiArrow}>›</Text>
        </TouchableOpacity>

        {/* Free Delivery Banner */}
        <View style={styles.freeDeliveryBanner}>
          <View>
            <Text style={styles.freeDeliveryTitle}>
              FREE DELIVERY
            </Text>
            <Text style={styles.freeDeliverySubtitle}>
              On orders above ₹99
            </Text>
          </View>

          <Text style={styles.deliveryEmoji}>🛵</Text>
        </View>

        {/* Categories */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            What are you craving?
          </Text>

          <TouchableOpacity
            onPress={() => navigation.navigate("Categories")}
          >
            <Text style={styles.seeAll}>See all</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryList}
        >
          {categories.map((category) => (
            <TouchableOpacity
              key={category.name}
              style={styles.categoryItem}
              onPress={() =>
                handleCategoryPress(category.name)
              }
              activeOpacity={0.8}
            >
              <View style={styles.categoryCircle}>
                <Text style={styles.categoryEmoji}>
                  {category.emoji}
                </Text>
              </View>

              <Text
                style={styles.categoryName}
                numberOfLines={1}
              >
                {category.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Restaurants */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Restaurants near you
          </Text>

          <TouchableOpacity
            onPress={() => navigation.navigate("Search")}
          >
            <Text style={styles.seeAll}>See all</Text>
          </TouchableOpacity>
        </View>

        {error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>
              {error}
            </Text>

            <TouchableOpacity
              style={styles.retryButton}
              onPress={fetchRestaurants}
            >
              <Text style={styles.retryText}>
                Try again
              </Text>
            </TouchableOpacity>
          </View>
        ) : restaurants.length === 0 ? (
          <View style={styles.emptyContainer}>
            <ActivityIndicator size="small" />
            <Text style={styles.emptyText}>
              Finding delicious places near you...
            </Text>
          </View>
        ) : (
          <View style={styles.restaurantList}>
            {restaurants.map(renderRestaurant)}
          </View>
        )}

        {/* Popular Section */}
        {restaurants.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                Popular near you
              </Text>
            </View>

            <View style={styles.popularContainer}>
              {restaurants
                .slice(0, 5)
                .map((restaurant) => (
                  <TouchableOpacity
                    key={`popular-${restaurant._id}`}
                    style={styles.popularCard}
                    onPress={() =>
                      handleRestaurantPress(restaurant)
                    }
                    activeOpacity={0.85}
                  >
                    {restaurant.logo ||
                    restaurant.image ? (
                      <Image
                        source={{
                          uri:
                            restaurant.logo ||
                            restaurant.image,
                        }}
                        style={styles.popularImage}
                      />
                    ) : (
                      <View style={styles.popularPlaceholder}>
                        <Text style={styles.popularEmoji}>
                          🍴
                        </Text>
                      </View>
                    )}

                    <View style={styles.popularInfo}>
                      <Text
                        style={styles.popularName}
                        numberOfLines={1}
                      >
                        {restaurant.name}
                      </Text>

                      <Text style={styles.popularRating}>
                        ★{" "}
                        {restaurant.rating
                          ? restaurant.rating.toFixed(1)
                          : "New"}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
            </View>
          </>
        )}

        {/* Platform Fee Information */}
        <View style={styles.platformBanner}>
          <Text style={styles.platformTitle}>
            Simple pricing with CraveCraft
          </Text>

          <Text style={styles.platformText}>
            ₹10 platform fee per order • Free delivery above
            ₹99 • Discounts on every item
          </Text>
        </View>

        <View style={styles.bottomSpace} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F7F9FC",
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 14,
  },

  smallGreeting: {
    fontSize: 13,
    color: "#7A8494",
    marginBottom: 3,
  },

  locationText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#172033",
  },

  cartButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
    shadowOpacity: 0.08,
    shadowRadius: 5,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  cartIcon: {
    fontSize: 21,
  },

  cartBadge: {
    position: "absolute",
    right: -2,
    top: -2,
    minWidth: 19,
    height: 19,
    paddingHorizontal: 4,
    borderRadius: 10,
    backgroundColor: "#146EF5",
    alignItems: "center",
    justifyContent: "center",
  },

  cartBadgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
  },

  searchBar: {
    height: 52,
    marginHorizontal: 18,
    marginBottom: 14,
    paddingHorizontal: 15,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    elevation: 2,
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  searchIcon: {
    fontSize: 18,
    marginRight: 10,
  },

  searchPlaceholder: {
    flex: 1,
    color: "#8A93A3",
    fontSize: 14,
  },

  aiBanner: {
    marginHorizontal: 18,
    marginBottom: 14,
    padding: 15,
    borderRadius: 17,
    backgroundColor: "#EAF2FF",
    flexDirection: "row",
    alignItems: "center",
  },

  aiIconContainer: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  aiIcon: {
    fontSize: 21,
  },

  aiContent: {
    flex: 1,
    marginLeft: 12,
  },

  aiTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#1259C3",
  },

  aiSubtitle: {
    marginTop: 3,
    color: "#63728A",
    fontSize: 12,
  },

  aiArrow: {
    fontSize: 28,
    color: "#146EF5",
    fontWeight: "300",
  },

  freeDeliveryBanner: {
    marginHorizontal: 18,
    marginBottom: 22,
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderRadius: 16,
    backgroundColor: "#146EF5",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  freeDeliveryTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "900",
  },

  freeDeliverySubtitle: {
    marginTop: 4,
    color: "#EAF2FF",
    fontSize: 13,
  },

  deliveryEmoji: {
    fontSize: 35,
  },

  sectionHeader: {
    paddingHorizontal: 18,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  sectionTitle: {
    color: "#172033",
    fontSize: 19,
    fontWeight: "800",
  },

  seeAll: {
    color: "#146EF5",
    fontSize: 13,
    fontWeight: "700",
  },

  categoryList: {
    paddingHorizontal: 18,
    paddingBottom: 22,
  },

  categoryItem: {
    width: 78,
    alignItems: "center",
    marginRight: 13,
  },

  categoryCircle: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  categoryEmoji: {
    fontSize: 29,
  },

  categoryName: {
    marginTop: 7,
    color: "#3E4758",
    fontSize: 11,
    fontWeight: "600",
    textAlign: "center",
  },

  restaurantList: {
    paddingHorizontal: 18,
  },

  restaurantCard: {
    marginBottom: 15,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
    elevation: 2,
    shadowOpacity: 0.06,
    shadowRadius: 5,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  restaurantImageContainer: {
    height: 165,
    position: "relative",
  },

  restaurantImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },

  imagePlaceholder: {
    flex: 1,
    backgroundColor: "#EAF2FF",
    alignItems: "center",
    justifyContent: "center",
  },

  placeholderEmoji: {
    fontSize: 48,
  },

  closedBadge: {
    position: "absolute",
    left: 12,
    top: 12,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 7,
    backgroundColor: "#172033",
  },

  closedText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },

  restaurantInfo: {
    padding: 13,
  },

  restaurantName: {
    color: "#172033",
    fontSize: 17,
    fontWeight: "800",
  },

  cuisine: {
    marginTop: 4,
    color: "#7A8494",
    fontSize: 12,
  },

  restaurantMeta: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 9,
    flexWrap: "wrap",
  },

  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
  },

  ratingStar: {
    color: "#F59E0B",
    fontSize: 13,
  },

  ratingText: {
    marginLeft: 3,
    color: "#384152",
    fontSize: 12,
    fontWeight: "700",
  },

  deliveryTime: {
    marginLeft: 7,
    color: "#687386",
    fontSize: 12,
  },

  deliveryFee: {
    marginLeft: 7,
    color: "#687386",
    fontSize: 12,
  },

  freeDelivery: {
    marginLeft: 7,
    color: "#138A4B",
    fontSize: 12,
    fontWeight: "700",
  },

  errorContainer: {
    marginHorizontal: 18,
    padding: 20,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
  },

  errorText: {
    color: "#C0392B",
    textAlign: "center",
    fontSize: 13,
    marginBottom: 12,
  },

  retryButton: {
    paddingHorizontal: 20,
    paddingVertical: 9,
    borderRadius: 9,
    backgroundColor: "#146EF5",
  },

  retryText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },

  emptyContainer: {
    paddingVertical: 28,
    alignItems: "center",
  },

  emptyText: {
    marginTop: 10,
    color: "#7A8494",
    fontSize: 13,
  },

  popularContainer: {
    paddingHorizontal: 18,
  },

  popularCard: {
    marginBottom: 10,
    padding: 10,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
  },

  popularImage: {
    width: 58,
    height: 58,
    borderRadius: 11,
  },

  popularPlaceholder: {
    width: 58,
    height: 58,
    borderRadius: 11,
    backgroundColor: "#EAF2FF",
    alignItems: "center",
    justifyContent: "center",
  },

  popularEmoji: {
    fontSize: 25,
  },

  popularInfo: {
    flex: 1,
    marginLeft: 12,
  },

  popularName: {
    color: "#172033",
    fontSize: 15,
    fontWeight: "700",
  },

  popularRating: {
    marginTop: 5,
    color: "#687386",
    fontSize: 12,
  },

  platformBanner: {
    marginHorizontal: 18,
    marginTop: 18,
    padding: 16,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
  },

  platformTitle: {
    color: "#172033",
    fontSize: 14,
    fontWeight: "800",
  },

  platformText: {
    marginTop: 6,
    color: "#7A8494",
    fontSize: 12,
    lineHeight: 18,
  },

  bottomSpace: {
    height: 35,
  },
});

export default HomeScreen;