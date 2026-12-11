import React, { useCallback, useEffect } from "react";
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

import {
  useRestaurantStore,
} from "../../store/restaurantStore";

import type { Restaurant } from "../../services/restaurantService";

type RouteParams = {
  category?: string;
  search?: string;
};

type Navigation = any;

const RestaurantListScreen = () => {
  const navigation = useNavigation<Navigation>();
  const route = useRoute();

  const { category, search } =
    (route.params as RouteParams | undefined) || {};

  const {
    restaurants,
    error,
    fetchRestaurants,
    search: searchRestaurants,
  } = useRestaurantStore();

  const [refreshing, setRefreshing] = React.useState(false);

  useEffect(() => {
    loadRestaurants();
  }, [category, search]);

  useFocusEffect(
    useCallback(() => {
      loadRestaurants();
    }, [category, search])
  );

  const loadRestaurants = async () => {
    if (search?.trim()) {
      await searchRestaurants(search.trim());
      return;
    }

    await fetchRestaurants();
  };

  const handleRefresh = async () => {
    setRefreshing(true);

    try {
      await loadRestaurants();
    } finally {
      setRefreshing(false);
    }
  };

  const handleRestaurantPress = (
    restaurant: Restaurant
  ) => {
    navigation.navigate("RestaurantDetails", {
      restaurantId: restaurant._id,
    });
  };

  const renderRestaurant = ({
    item,
  }: {
    item: Restaurant;
  }) => {
    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.88}
        onPress={() => handleRestaurantPress(item)}
      >
        <View style={styles.imageContainer}>
          {item.image ? (
            <Image
              source={{ uri: item.image }}
              style={styles.image}
            />
          ) : item.logo ? (
            <Image
              source={{ uri: item.logo }}
              style={styles.image}
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Text style={styles.placeholderEmoji}>
                🍽️
              </Text>
            </View>
          )}

          {item.isOpen === false && (
            <View style={styles.closedBadge}>
              <Text style={styles.closedText}>
                Closed
              </Text>
            </View>
          )}

          {item.deliveryFee === 0 && (
            <View style={styles.freeDeliveryBadge}>
              <Text style={styles.freeDeliveryText}>
                FREE DELIVERY
              </Text>
            </View>
          )}
        </View>

        <View style={styles.content}>
          <Text
            style={styles.name}
            numberOfLines={1}
          >
            {item.name}
          </Text>

          <Text
            style={styles.cuisine}
            numberOfLines={1}
          >
            {item.cuisine?.length
              ? item.cuisine.join(" • ")
              : "Multi-cuisine"}
          </Text>

          <View style={styles.metaRow}>
            <View style={styles.ratingContainer}>
              <Text style={styles.star}>★</Text>
              <Text style={styles.rating}>
                {item.rating
                  ? item.rating.toFixed(1)
                  : "New"}
              </Text>
            </View>

            {item.deliveryTime ? (
              <Text style={styles.metaText}>
                • {item.deliveryTime} min
              </Text>
            ) : null}

            {item.deliveryFee !== undefined &&
            item.deliveryFee > 0 ? (
              <Text style={styles.metaText}>
                • ₹{item.deliveryFee} delivery
              </Text>
            ) : (
              <Text style={styles.freeText}>
                • Free delivery
              </Text>
            )}
          </View>

          <View style={styles.bottomRow}>
            <Text style={styles.offerText}>
              🔥 Discounts on every item
            </Text>

            <Text style={styles.arrow}>
              ›
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderHeader = () => {
    const title = search?.trim()
      ? `Restaurants for "${search}"`
      : category
      ? category
      : "Restaurants near you";

    return (
      <View>
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backIcon}>‹</Text>
          </TouchableOpacity>

          <View style={styles.titleContainer}>
            <Text
              style={styles.title}
              numberOfLines={1}
            >
              {title}
            </Text>

            <Text style={styles.subtitle}>
              Delicious food delivered to you
            </Text>
          </View>

          <TouchableOpacity
            style={styles.searchButton}
            onPress={() =>
              navigation.navigate("Search")
            }
          >
            <Text style={styles.searchIcon}>
              🔍
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.deliveryBanner}>
          <View style={styles.bannerIcon}>
            <Text style={styles.bannerEmoji}>
              🛵
            </Text>
          </View>

          <View style={styles.bannerContent}>
            <Text style={styles.bannerTitle}>
              Free delivery above ₹99
            </Text>

            <Text style={styles.bannerSubtitle}>
              Plus discounts on every item
            </Text>
          </View>
        </View>

        <View style={styles.resultHeader}>
          <Text style={styles.resultText}>
            {restaurants.length}{" "}
            {restaurants.length === 1
              ? "restaurant"
              : "restaurants"}
          </Text>

          <TouchableOpacity
            style={styles.sortButton}
            activeOpacity={0.8}
            onPress={() => {
              // Sorting can be connected later.
            }}
          >
            <Text style={styles.sortIcon}>
              ⇅
            </Text>
            <Text style={styles.sortText}>
              Sort
            </Text>
          </TouchableOpacity>
        </View>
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
            Unable to load restaurants
          </Text>

          <Text style={styles.emptyText}>
            {error}
          </Text>

          <TouchableOpacity
            style={styles.retryButton}
            onPress={loadRestaurants}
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
          No restaurants found
        </Text>

        <Text style={styles.emptyText}>
          Try another category or search for
          something delicious.
        </Text>

        <TouchableOpacity
          style={styles.retryButton}
          onPress={() =>
            navigation.navigate("Search")
          }
        >
          <Text style={styles.retryText}>
            Search restaurants
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {restaurants.length === 0 && !error ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator
            size="large"
            color="#146EF5"
          />

          <Text style={styles.loadingText}>
            Finding restaurants near you...
          </Text>
        </View>
      ) : (
        <FlatList
          data={restaurants}
          keyExtractor={(item) => item._id}
          renderItem={renderRestaurant}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmpty}
          contentContainerStyle={
            restaurants.length === 0
              ? styles.emptyList
              : styles.listContent
          }
          showsVerticalScrollIndicator={false}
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
    paddingHorizontal: 30,
  },

  loadingText: {
    marginTop: 14,
    color: "#687386",
    fontSize: 14,
  },

  topBar: {
    minHeight: 72,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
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

  titleContainer: {
    flex: 1,
    marginHorizontal: 12,
  },

  title: {
    color: "#172033",
    fontSize: 17,
    fontWeight: "800",
  },

  subtitle: {
    marginTop: 3,
    color: "#7A8494",
    fontSize: 11,
  },

  searchButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#EAF2FF",
    alignItems: "center",
    justifyContent: "center",
  },

  searchIcon: {
    fontSize: 17,
  },

  deliveryBanner: {
    marginHorizontal: 16,
    marginTop: 14,
    padding: 14,
    borderRadius: 15,
    backgroundColor: "#146EF5",
    flexDirection: "row",
    alignItems: "center",
  },

  bannerIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  bannerEmoji: {
    fontSize: 22,
  },

  bannerContent: {
    marginLeft: 11,
  },

  bannerTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },

  bannerSubtitle: {
    marginTop: 3,
    color: "#EAF2FF",
    fontSize: 11,
  },

  resultHeader: {
    marginTop: 20,
    marginBottom: 10,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  resultText: {
    color: "#172033",
    fontSize: 16,
    fontWeight: "800",
  },

  sortButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 9,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
  },

  sortIcon: {
    color: "#146EF5",
    fontSize: 15,
  },

  sortText: {
    marginLeft: 5,
    color: "#3E4758",
    fontSize: 12,
    fontWeight: "700",
  },

  listContent: {
    paddingBottom: 30,
  },

  card: {
    marginHorizontal: 16,
    marginBottom: 16,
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

  imageContainer: {
    height: 175,
    position: "relative",
  },

  image: {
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
    top: 12,
    left: 12,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 7,
    backgroundColor: "#172033",
  },

  closedText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
  },

  freeDeliveryBadge: {
    position: "absolute",
    bottom: 12,
    left: 12,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 7,
    backgroundColor: "#138A4B",
  },

  freeDeliveryText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "900",
  },

  content: {
    padding: 13,
  },

  name: {
    color: "#172033",
    fontSize: 17,
    fontWeight: "800",
  },

  cuisine: {
    marginTop: 4,
    color: "#7A8494",
    fontSize: 12,
  },

  metaRow: {
    marginTop: 9,
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
  },

  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
  },

  star: {
    color: "#F59E0B",
    fontSize: 13,
  },

  rating: {
    marginLeft: 3,
    color: "#384152",
    fontSize: 12,
    fontWeight: "700",
  },

  metaText: {
    marginLeft: 7,
    color: "#687386",
    fontSize: 12,
  },

  freeText: {
    marginLeft: 7,
    color: "#138A4B",
    fontSize: 12,
    fontWeight: "700",
  },

  bottomRow: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#EEF1F5",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  offerText: {
    color: "#146EF5",
    fontSize: 11,
    fontWeight: "700",
  },

  arrow: {
    color: "#146EF5",
    fontSize: 24,
    fontWeight: "300",
  },

  emptyList: {
    flexGrow: 1,
  },

  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 35,
    paddingVertical: 70,
  },

  emptyEmoji: {
    fontSize: 50,
    marginBottom: 15,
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
    marginTop: 18,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#146EF5",
  },

  retryText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },
});

export default RestaurantListScreen;