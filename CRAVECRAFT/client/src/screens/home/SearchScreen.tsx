import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import {
  searchFoods,
  type Food,
} from "../../services/foodService";
import {
  searchRestaurants,
  type Restaurant,
} from "../../services/restaurantService";

type SearchScreenProps = {
  route?: {
    params?: {
      category?: string;
    };
  };
  navigation?: {
    goBack?: () => void;
    navigate?: (
      screen: string,
      params?: unknown
    ) => void;
  };
};

type SearchResult = {
  type: "food" | "restaurant";
  food?: Food;
  restaurant?: Restaurant;
};

const BLUE = "#1565C0";

const SearchScreen = ({
  route,
  navigation,
}: SearchScreenProps) => {
  const initialCategory =
    route?.params?.category ?? "";

  const [query, setQuery] =
    useState(initialCategory);

  const [results, setResults] =
    useState<SearchResult[]>([]);

  const [loading, setLoading] =
    useState(false);

  const [searched, setSearched] =
    useState(false);

  const performSearch = async (
    searchText: string
  ) => {
    const value = searchText.trim();

    if (!value) {
      setResults([]);
      setSearched(false);
      return;
    }

    setLoading(true);
    setSearched(true);

    try {
      const [foodResponse, restaurantResponse] =
        await Promise.all([
          searchFoods(value),
          searchRestaurants(value),
        ]);

      const foodResults: SearchResult[] = (
        foodResponse.foods ?? []
      ).map((food) => ({
        type: "food",
        food,
      }));

      const restaurantResults: SearchResult[] = (
        restaurantResponse.restaurants ?? []
      ).map((restaurant) => ({
        type: "restaurant",
        restaurant,
      }));

      setResults([
        ...foodResults,
        ...restaurantResults,
      ]);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialCategory) {
      void performSearch(initialCategory);
    }
  }, [initialCategory]);

  const handleSubmit = () => {
    void performSearch(query);
  };

  const handleFoodPress = (
    food: Food
  ) => {
    navigation?.navigate?.(
      "FoodDetails",
      {
        foodId: food._id,
      }
    );
  };

  const handleRestaurantPress = (
    restaurant: Restaurant
  ) => {
    navigation?.navigate?.(
      "RestaurantDetails",
      {
        restaurantId: restaurant._id,
      }
    );
  };

  const renderResult = ({
    item,
  }: {
    item: SearchResult;
  }) => {
    if (item.type === "food" && item.food) {
      const food = item.food;

      return (
        <TouchableOpacity
          style={styles.resultCard}
          activeOpacity={0.85}
          onPress={() =>
            handleFoodPress(food)
          }
        >
          <View style={styles.imageContainer}>
            {food.image ? (
              <Image
                source={{ uri: food.image }}
                style={styles.image}
              />
            ) : (
              <View style={styles.placeholder}>
                <Text style={styles.placeholderEmoji}>
                  🍴
                </Text>
              </View>
            )}
          </View>

          <View style={styles.resultContent}>
            <View style={styles.typeBadge}>
              <Text style={styles.typeBadgeText}>
                FOOD
              </Text>
            </View>

            <Text
              style={styles.resultName}
              numberOfLines={1}
            >
              {food.name}
            </Text>

            {food.description && (
              <Text
                style={styles.description}
                numberOfLines={2}
              >
                {food.description}
              </Text>
            )}

            <View style={styles.bottomRow}>
              <View style={styles.priceRow}>
                <Text style={styles.price}>
                  ₹
                  {(
                    food.discountPrice ??
                    food.price
                  ).toFixed(0)}
                </Text>

                {food.discountPrice &&
                  food.discountPrice <
                    food.price && (
                    <Text
                      style={styles.originalPrice}
                    >
                      ₹{food.price.toFixed(0)}
                    </Text>
                  )}
              </View>

              {food.rating !== undefined && (
                <Text style={styles.rating}>
                  ★ {food.rating.toFixed(1)}
                </Text>
              )}
            </View>
          </View>
        </TouchableOpacity>
      );
    }

    if (
      item.type === "restaurant" &&
      item.restaurant
    ) {
      const restaurant =
        item.restaurant;

      return (
        <TouchableOpacity
          style={styles.resultCard}
          activeOpacity={0.85}
          onPress={() =>
            handleRestaurantPress(
              restaurant
            )
          }
        >
          <View style={styles.imageContainer}>
            {restaurant.image ||
            restaurant.logo ? (
              <Image
                source={{
                  uri:
                    restaurant.image ||
                    restaurant.logo,
                }}
                style={styles.image}
              />
            ) : (
              <View style={styles.placeholder}>
                <Text style={styles.placeholderEmoji}>
                  🍽️
                </Text>
              </View>
            )}
          </View>

          <View style={styles.resultContent}>
            <View style={styles.typeBadge}>
              <Text style={styles.typeBadgeText}>
                RESTAURANT
              </Text>
            </View>

            <Text
              style={styles.resultName}
              numberOfLines={1}
            >
              {restaurant.name}
            </Text>

            <Text
              style={styles.description}
              numberOfLines={1}
            >
              {restaurant.cuisine?.join(
                " • "
              ) || "Multi-cuisine"}
            </Text>

            <View style={styles.bottomRow}>
              <Text style={styles.rating}>
                ★{" "}
                {restaurant.rating?.toFixed(
                  1
                ) || "4.0"}
              </Text>

              <Text style={styles.deliveryTime}>
                {restaurant.deliveryTime
                  ? `${restaurant.deliveryTime} min`
                  : "30-40 min"}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      );
    }

    return null;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() =>
            navigation?.goBack?.()
          }
        >
          <Text style={styles.backText}>
            ‹
          </Text>
        </TouchableOpacity>

        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>
            🔍
          </Text>

          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search food or restaurants"
            placeholderTextColor="#8A919A"
            style={styles.searchInput}
            returnKeyType="search"
            onSubmitEditing={
              handleSubmit
            }
            autoFocus
          />

          {query.length > 0 && (
            <TouchableOpacity
              onPress={() => {
                setQuery("");
                setResults([]);
                setSearched(false);
              }}
            >
              <Text style={styles.clearText}>
                ×
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {query.length === 0 && !searched ? (
        <View style={styles.initialContainer}>
          <Text style={styles.initialEmoji}>
            🔎
          </Text>

          <Text style={styles.initialTitle}>
            Find your next meal
          </Text>

          <Text style={styles.initialText}>
            Search for dishes, cuisines or
            restaurants.
          </Text>

          <View style={styles.suggestions}>
            <Text style={styles.suggestionTitle}>
              Popular searches
            </Text>

            <View style={styles.suggestionRow}>
              {[
                "Biryani",
                "Pizza",
                "Burger",
                "Dosa",
              ].map((item) => (
                <TouchableOpacity
                  key={item}
                  style={styles.suggestionChip}
                  onPress={() => {
                    setQuery(item);
                    void performSearch(item);
                  }}
                >
                  <Text
                    style={
                      styles.suggestionText
                    }
                  >
                    {item}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      ) : loading ? (
        <View style={styles.centered}>
          <ActivityIndicator
            size="large"
            color={BLUE}
          />

          <Text style={styles.loadingText}>
            Searching for delicious food...
          </Text>
        </View>
      ) : (
        <FlatList
          data={results}
          renderItem={renderResult}
          keyExtractor={(item, index) =>
            `${item.type}-${
              item.food?._id ||
              item.restaurant?._id ||
              index
            }`
          }
          showsVerticalScrollIndicator={false}
          contentContainerStyle={
            styles.listContent
          }
          ListHeaderComponent={
            results.length > 0 ? (
              <View style={styles.resultsHeader}>
                <Text style={styles.resultsTitle}>
                  Search results
                </Text>

                <Text style={styles.resultsCount}>
                  {results.length} found
                </Text>
              </View>
            ) : null
          }
          ListEmptyComponent={
            searched ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyEmoji}>
                  😕
                </Text>

                <Text style={styles.emptyTitle}>
                  No results found
                </Text>

                <Text style={styles.emptyText}>
                  Try another food, cuisine or
                  restaurant name.
                </Text>
              </View>
            ) : null
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F9FC",
  },

  header: {
    minHeight: 68,
    paddingHorizontal: 14,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E8EC",
    flexDirection: "row",
    alignItems: "center",
  },

  backButton: {
    width: 40,
    height: 40,
    marginRight: 9,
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

  searchBox: {
    flex: 1,
    height: 46,
    paddingHorizontal: 12,
    borderRadius: 11,
    backgroundColor: "#F5F7FA",
    borderWidth: 1,
    borderColor: "#E0E4E9",
    flexDirection: "row",
    alignItems: "center",
  },

  searchIcon: {
    marginRight: 7,
    fontSize: 17,
  },

  searchInput: {
    flex: 1,
    height: "100%",
    fontSize: 13,
    color: "#20252B",
  },

  clearText: {
    paddingHorizontal: 5,
    fontSize: 24,
    color: "#777",
  },

  initialContainer: {
    flex: 1,
    paddingHorizontal: 25,
    paddingTop: 70,
    alignItems: "center",
  },

  initialEmoji: {
    fontSize: 55,
  },

  initialTitle: {
    marginTop: 15,
    fontSize: 21,
    fontWeight: "900",
    color: "#20252B",
  },

  initialText: {
    marginTop: 6,
    fontSize: 13,
    color: "#777",
    textAlign: "center",
  },

  suggestions: {
    width: "100%",
    marginTop: 35,
  },

  suggestionTitle: {
    marginBottom: 12,
    fontSize: 14,
    fontWeight: "800",
    color: "#20252B",
  },

  suggestionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9,
  },

  suggestionChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DCE2E8",
  },

  suggestionText: {
    fontSize: 12,
    fontWeight: "700",
    color: BLUE,
  },

  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  loadingText: {
    marginTop: 10,
    fontSize: 12,
    color: "#777",
  },

  listContent: {
    padding: 16,
    paddingBottom: 30,
  },

  resultsHeader: {
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  resultsTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: "#20252B",
  },

  resultsCount: {
    fontSize: 11,
    color: "#777",
  },

  resultCard: {
    minHeight: 110,
    marginBottom: 11,
    padding: 10,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E3E7EC",
    flexDirection: "row",
  },

  imageContainer: {
    width: 95,
    height: 95,
    borderRadius: 10,
    overflow: "hidden",
  },

  image: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },

  placeholder: {
    flex: 1,
    backgroundColor: "#EAF3FF",
    alignItems: "center",
    justifyContent: "center",
  },

  placeholderEmoji: {
    fontSize: 35,
  },

  resultContent: {
    flex: 1,
    marginLeft: 11,
    paddingVertical: 2,
  },

  typeBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
    backgroundColor: "#EAF3FF",
  },

  typeBadgeText: {
    fontSize: 8,
    fontWeight: "900",
    color: BLUE,
  },

  resultName: {
    marginTop: 6,
    fontSize: 15,
    fontWeight: "900",
    color: "#20252B",
  },

  description: {
    marginTop: 4,
    fontSize: 11,
    lineHeight: 16,
    color: "#777",
  },

  bottomRow: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  priceRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  price: {
    fontSize: 14,
    fontWeight: "900",
    color: "#20252B",
  },

  originalPrice: {
    marginLeft: 6,
    fontSize: 10,
    color: "#999",
    textDecorationLine: "line-through",
  },

  rating: {
    fontSize: 10,
    fontWeight: "800",
    color: "#198754",
  },

  deliveryTime: {
    fontSize: 10,
    color: "#666",
  },

  emptyContainer: {
    paddingTop: 90,
    paddingHorizontal: 30,
    alignItems: "center",
  },

  emptyEmoji: {
    fontSize: 50,
  },

  emptyTitle: {
    marginTop: 12,
    fontSize: 18,
    fontWeight: "900",
    color: "#20252B",
  },

  emptyText: {
    marginTop: 6,
    fontSize: 12,
    lineHeight: 18,
    color: "#777",
    textAlign: "center",
  },
});

export default SearchScreen;