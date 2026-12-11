import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";

import api from "../../services/api";

type FavoriteItem = {
  _id: string;
  food?: {
    _id: string;
    name: string;
    description?: string;
    image?: string;
    price?: number;
    discountPrice?: number;
    rating?: number;
    isVeg?: boolean;
  };
  restaurant?: {
    _id: string;
    name: string;
    image?: string;
    rating?: number;
  };
  foodId?: string;
  restaurantId?: string;
};

type FavoritesResponse = {
  success?: boolean;
  favorites?: FavoriteItem[];
  data?: FavoriteItem[];
  message?: string;
};

type FavoritesScreenProps = {
  navigation?: {
    goBack?: () => void;
    navigate?: (
      screen: string,
      params?: unknown
    ) => void;
  };
};

const BLUE = "#1565C0";

const FavoritesScreen = ({
  navigation,
}: FavoritesScreenProps) => {
  const [favorites, setFavorites] = useState<
    FavoriteItem[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [removingId, setRemovingId] = useState<
    string | null
  >(null);
  const [error, setError] = useState<string | null>(
    null
  );

  const loadFavorites = useCallback(
    async (showLoader = true) => {
      try {
        if (showLoader) {
          setLoading(true);
        }

        setError(null);

        const response =
          await api.get<FavoritesResponse>(
            "/favorites"
          );

        const result = response.data;

        setFavorites(
          result.favorites ||
            result.data ||
            []
        );
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to load your favorites.";

        setError(message);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useFocusEffect(
    useCallback(() => {
      void loadFavorites();
    }, [loadFavorites])
  );

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      await loadFavorites(false);
    } finally {
      setRefreshing(false);
    }
  };

  const getFavoriteId = (
    item: FavoriteItem
  ): string => {
    return (
      item._id ||
      item.food?._id ||
      item.foodId ||
      ""
    );
  };

  const removeFavorite = async (
    item: FavoriteItem
  ) => {
    const favoriteId = getFavoriteId(item);

    if (!favoriteId) {
      return;
    }

    try {
      setRemovingId(favoriteId);

      await api.delete(
        `/favorites/${favoriteId}`
      );

      setFavorites((current) =>
        current.filter(
          (favorite) =>
            getFavoriteId(favorite) !==
            favoriteId
        )
      );
    } catch (err) {
      Alert.alert(
        "Unable to remove",
        err instanceof Error
          ? err.message
          : "Could not remove this item from favorites."
      );
    } finally {
      setRemovingId(null);
    }
  };

  const confirmRemove = (
    item: FavoriteItem
  ) => {
    const foodName =
      item.food?.name || "this item";

    Alert.alert(
      "Remove Favorite",
      `Remove ${foodName} from your favorites?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => {
            void removeFavorite(item);
          },
        },
      ]
    );
  };

  const openFood = (item: FavoriteItem) => {
    const foodId =
      item.food?._id || item.foodId;

    if (!foodId) {
      return;
    }

    navigation?.navigate?.("FoodDetails", {
      foodId,
    });
  };

  const renderFavorite = ({
    item,
  }: {
    item: FavoriteItem;
  }) => {
    const food = item.food;

    if (!food) {
      return null;
    }

    const favoriteId = getFavoriteId(item);
    const isRemoving =
      removingId === favoriteId;

    const currentPrice =
      food.discountPrice ?? food.price ?? 0;

    const originalPrice =
      food.discountPrice &&
      food.price &&
      food.discountPrice < food.price
        ? food.price
        : null;

    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.9}
        onPress={() => openFood(item)}
        disabled={isRemoving}
      >
        {/* FOOD IMAGE */}
        <View style={styles.foodImage}>
          {food.image ? (
            <View style={styles.imagePlaceholder}>
              <Text style={styles.foodEmoji}>
                🍽️
              </Text>
            </View>
          ) : (
            <Text style={styles.foodEmoji}>
              🍽️
            </Text>
          )}

          {food.isVeg && (
            <View style={styles.vegBadge}>
              <View style={styles.vegDot} />
            </View>
          )}
        </View>

        {/* DETAILS */}
        <View style={styles.details}>
          <View style={styles.nameRow}>
            <Text
              style={styles.foodName}
              numberOfLines={1}
            >
              {food.name}
            </Text>

            <TouchableOpacity
              style={styles.heartButton}
              activeOpacity={0.7}
              disabled={isRemoving}
              onPress={(event) => {
                event.stopPropagation();
                confirmRemove(item);
              }}
            >
              {isRemoving ? (
                <ActivityIndicator
                  size="small"
                  color="#C62828"
                />
              ) : (
                <Text style={styles.heart}>
                  ❤️
                </Text>
              )}
            </TouchableOpacity>
          </View>

          {item.restaurant?.name && (
            <Text
              style={styles.restaurantName}
              numberOfLines={1}
            >
              {item.restaurant.name}
            </Text>
          )}

          {food.description && (
            <Text
              style={styles.description}
              numberOfLines={2}
            >
              {food.description}
            </Text>
          )}

          <View style={styles.bottomRow}>
            <View style={styles.priceContainer}>
              <Text style={styles.price}>
                ₹{currentPrice}
              </Text>

              {originalPrice && (
                <Text
                  style={styles.originalPrice}
                >
                  ₹{originalPrice}
                </Text>
              )}
            </View>

            {food.rating !== undefined && (
              <View style={styles.rating}>
                <Text style={styles.ratingStar}>
                  ★
                </Text>

                <Text style={styles.ratingText}>
                  {food.rating.toFixed(1)}
                </Text>
              </View>
            )}
          </View>

          <TouchableOpacity
            style={styles.orderButton}
            activeOpacity={0.8}
            onPress={() => openFood(item)}
          >
            <Text style={styles.orderButtonText}>
              View Food
            </Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmpty = () => {
    if (loading) {
      return null;
    }

    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyIcon}>
          <Text style={styles.emptyEmoji}>
            ❤️
          </Text>
        </View>

        <Text style={styles.emptyTitle}>
          No favorites yet
        </Text>

        <Text style={styles.emptyText}>
          Save your favorite food and restaurants
          here for quick access later.
        </Text>

        <TouchableOpacity
          style={styles.exploreButton}
          activeOpacity={0.85}
          onPress={() =>
            navigation?.navigate?.("Home")
          }
        >
          <Text style={styles.exploreButtonText}>
            Explore Food
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <Header navigation={navigation} />

        <View style={styles.loadingContainer}>
          <ActivityIndicator
            size="large"
            color={BLUE}
          />

          <Text style={styles.loadingText}>
            Loading your favorites...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header navigation={navigation} />

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>
            {error}
          </Text>

          <TouchableOpacity
            onPress={() =>
              void loadFavorites()
            }
          >
            <Text style={styles.retryText}>
              Retry
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={favorites}
        keyExtractor={(item, index) =>
          getFavoriteId(item) || String(index)
        }
        renderItem={renderFavorite}
        ListHeaderComponent={
          favorites.length > 0 ? (
            <View style={styles.titleRow}>
              <View>
                <Text style={styles.pageTitle}>
                  Your Favorites
                </Text>

                <Text style={styles.pageSubtitle}>
                  Food you love, ready when you are
                </Text>
              </View>

              <View style={styles.countBadge}>
                <Text style={styles.countText}>
                  {favorites.length}
                </Text>
              </View>
            </View>
          ) : null
        }
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={[
          styles.listContent,
          favorites.length === 0 &&
            styles.emptyListContent,
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={BLUE}
          />
        }
      />
    </SafeAreaView>
  );
};

type HeaderProps = {
  navigation?: {
    goBack?: () => void;
  };
};

const Header = ({
  navigation,
}: HeaderProps) => {
  return (
    <View style={styles.header}>
      <TouchableOpacity
        style={styles.backButton}
        activeOpacity={0.8}
        onPress={() => navigation?.goBack?.()}
      >
        <Text style={styles.backText}>‹</Text>
      </TouchableOpacity>

      <Text style={styles.headerTitle}>
        Favorites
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

  listContent: {
    padding: 15,
    paddingBottom: 30,
  },

  emptyListContent: {
    flexGrow: 1,
    justifyContent: "center",
  },

  titleRow: {
    marginBottom: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  pageTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: "#20252B",
  },

  pageSubtitle: {
    marginTop: 4,
    fontSize: 10,
    color: "#888",
  },

  countBadge: {
    minWidth: 30,
    height: 30,
    paddingHorizontal: 8,
    borderRadius: 15,
    backgroundColor: "#EAF3FF",
    alignItems: "center",
    justifyContent: "center",
  },

  countText: {
    fontSize: 11,
    fontWeight: "900",
    color: BLUE,
  },

  card: {
    marginBottom: 12,
    padding: 10,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E6EA",
    flexDirection: "row",
  },

  foodImage: {
    width: 112,
    height: 132,
    borderRadius: 10,
    backgroundColor: "#F1F4F7",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    position: "relative",
  },

  imagePlaceholder: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F1F4F7",
  },

  foodEmoji: {
    fontSize: 38,
  },

  vegBadge: {
    position: "absolute",
    left: 7,
    top: 7,
    width: 17,
    height: 17,
    borderRadius: 3,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#198754",
    alignItems: "center",
    justifyContent: "center",
  },

  vegDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#198754",
  },

  details: {
    flex: 1,
    marginLeft: 11,
    paddingVertical: 2,
  },

  nameRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  foodName: {
    flex: 1,
    paddingRight: 5,
    fontSize: 14,
    fontWeight: "900",
    color: "#20252B",
  },

  heartButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#FFF1F3",
    alignItems: "center",
    justifyContent: "center",
  },

  heart: {
    fontSize: 16,
  },

  restaurantName: {
    marginTop: 3,
    fontSize: 9,
    fontWeight: "700",
    color: BLUE,
  },

  description: {
    marginTop: 5,
    fontSize: 9,
    lineHeight: 14,
    color: "#888",
  },

  bottomRow: {
    marginTop: 7,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  priceContainer: {
    flexDirection: "row",
    alignItems: "center",
  },

  price: {
    fontSize: 13,
    fontWeight: "900",
    color: "#20252B",
  },

  originalPrice: {
    marginLeft: 6,
    fontSize: 9,
    color: "#999",
    textDecorationLine: "line-through",
  },

  rating: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 5,
    backgroundColor: "#FFF7E6",
    flexDirection: "row",
    alignItems: "center",
  },

  ratingStar: {
    fontSize: 9,
    color: "#E89B00",
  },

  ratingText: {
    marginLeft: 3,
    fontSize: 9,
    fontWeight: "800",
    color: "#555",
  },

  orderButton: {
    alignSelf: "flex-start",
    marginTop: 7,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: "#EAF3FF",
  },

  orderButtonText: {
    fontSize: 9,
    fontWeight: "900",
    color: BLUE,
  },

  errorBox: {
    marginHorizontal: 15,
    marginTop: 12,
    padding: 11,
    borderRadius: 9,
    backgroundColor: "#FFF1F1",
    borderWidth: 1,
    borderColor: "#FFD4D4",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  errorText: {
    flex: 1,
    paddingRight: 10,
    fontSize: 10,
    lineHeight: 15,
    color: "#C62828",
  },

  retryText: {
    fontSize: 10,
    fontWeight: "900",
    color: BLUE,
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
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 25,
  },

  emptyIcon: {
    width: 85,
    height: 85,
    borderRadius: 43,
    backgroundColor: "#FFF0F3",
    alignItems: "center",
    justifyContent: "center",
  },

  emptyEmoji: {
    fontSize: 40,
  },

  emptyTitle: {
    marginTop: 18,
    fontSize: 19,
    fontWeight: "900",
    color: "#20252B",
  },

  emptyText: {
    maxWidth: 300,
    marginTop: 8,
    fontSize: 11,
    lineHeight: 18,
    color: "#888",
    textAlign: "center",
  },

  exploreButton: {
    marginTop: 20,
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 9,
    backgroundColor: BLUE,
  },

  exploreButtonText: {
    fontSize: 11,
    fontWeight: "900",
    color: "#FFFFFF",
  },
});

export default FavoritesScreen;