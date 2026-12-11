import React from "react";
import {
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type CategoriesScreenProps = {
  navigation?: {
    navigate?: (screen: string, params?: unknown) => void;
    goBack?: () => void;
  };
};

type Category = {
  id: string;
  name: string;
  emoji: string;
  description: string;
};

const CATEGORIES: Category[] = [
  {
    id: "1",
    name: "Biryani",
    emoji: "🍛",
    description: "Aromatic rice & delicious biryanis",
  },
  {
    id: "2",
    name: "Pizza",
    emoji: "🍕",
    description: "Cheesy pizzas with tasty toppings",
  },
  {
    id: "3",
    name: "Burgers",
    emoji: "🍔",
    description: "Juicy burgers & loaded combos",
  },
  {
    id: "4",
    name: "Chinese",
    emoji: "🥡",
    description: "Noodles, fried rice & more",
  },
  {
    id: "5",
    name: "South Indian",
    emoji: "🥞",
    description: "Dosa, idli, vada & more",
  },
  {
    id: "6",
    name: "North Indian",
    emoji: "🫓",
    description: "Curries, roti & hearty meals",
  },
  {
    id: "7",
    name: "Desserts",
    emoji: "🍰",
    description: "Cakes, ice cream & sweet treats",
  },
  {
    id: "8",
    name: "Healthy",
    emoji: "🥗",
    description: "Fresh, nutritious food options",
  },
  {
    id: "9",
    name: "Drinks",
    emoji: "🥤",
    description: "Juices, shakes & refreshing drinks",
  },
  {
    id: "10",
    name: "Snacks",
    emoji: "🍟",
    description: "Quick bites for every craving",
  },
  {
    id: "11",
    name: "Chicken",
    emoji: "🍗",
    description: "Delicious chicken dishes",
  },
  {
    id: "12",
    name: "Veg Food",
    emoji: "🌱",
    description: "Tasty vegetarian favourites",
  },
  {
    id: "13",
    name: "Fast Food",
    emoji: "🌭",
    description: "Quick, crispy & delicious",
  },
  {
    id: "14",
    name: "Thalis",
    emoji: "🍱",
    description: "Complete meals at great prices",
  },
  {
    id: "15",
    name: "Street Food",
    emoji: "🌮",
    description: "Popular street food favourites",
  },
  {
    id: "16",
    name: "Breakfast",
    emoji: "🍳",
    description: "Start your day deliciously",
  },
];

const BLUE = "#1565C0";

const CategoriesScreen = ({
  navigation,
}: CategoriesScreenProps) => {
  const handleCategoryPress = (
    category: Category
  ) => {
    navigation?.navigate?.("FoodSearch", {
      category: category.name,
    });
  };

  const renderCategory = ({
    item,
  }: {
    item: Category;
  }) => (
    <TouchableOpacity
      activeOpacity={0.8}
      style={styles.categoryCard}
      onPress={() =>
        handleCategoryPress(item)
      }
    >
      <View style={styles.iconContainer}>
        <Text style={styles.categoryEmoji}>
          {item.emoji}
        </Text>
      </View>

      <Text
        style={styles.categoryName}
        numberOfLines={1}
      >
        {item.name}
      </Text>

      <Text
        style={styles.categoryDescription}
        numberOfLines={2}
      >
        {item.description}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation?.goBack?.()}
        >
          <Text style={styles.backText}>
            ‹
          </Text>
        </TouchableOpacity>

        <Text style={styles.title}>
          Food Categories
        </Text>

        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.intro}>
        <Text style={styles.introTitle}>
          What are you craving? 🍽️
        </Text>

        <Text style={styles.introText}>
          Explore delicious food from your
          favourite categories.
        </Text>
      </View>

      <View style={styles.deliveryBanner}>
        <Text style={styles.deliveryIcon}>
          🚴
        </Text>

        <View style={styles.deliveryContent}>
          <Text style={styles.deliveryTitle}>
            FREE DELIVERY
          </Text>

          <Text style={styles.deliveryText}>
            On orders above ₹99
          </Text>
        </View>

        <Text style={styles.platformFee}>
          ₹10 platform fee
        </Text>
      </View>

      <FlatList
        data={CATEGORIES}
        renderItem={renderCategory}
        keyExtractor={(item) => item.id}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          styles.listContent
        }
        columnWrapperStyle={
          styles.columnWrapper
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F9FC",
  },

  header: {
    height: 58,
    paddingHorizontal: 16,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E8EBEF",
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

  title: {
    fontSize: 19,
    fontWeight: "900",
    color: "#17202A",
  },

  headerSpacer: {
    width: 40,
  },

  intro: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 12,
  },

  introTitle: {
    fontSize: 21,
    fontWeight: "900",
    color: "#20252B",
  },

  introText: {
    marginTop: 5,
    fontSize: 12,
    color: "#777",
  },

  deliveryBanner: {
    marginHorizontal: 16,
    marginBottom: 18,
    padding: 12,
    borderRadius: 13,
    backgroundColor: "#E9F8EE",
    flexDirection: "row",
    alignItems: "center",
  },

  deliveryIcon: {
    fontSize: 24,
  },

  deliveryContent: {
    flex: 1,
    marginLeft: 9,
  },

  deliveryTitle: {
    fontSize: 11,
    fontWeight: "900",
    color: "#198754",
  },

  deliveryText: {
    marginTop: 3,
    fontSize: 11,
    color: "#527060",
  },

  platformFee: {
    paddingHorizontal: 7,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: "#FFFFFF",
    fontSize: 9,
    fontWeight: "800",
    color: "#666",
  },

  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 25,
  },

  columnWrapper: {
    justifyContent: "space-between",
    marginBottom: 13,
  },

  categoryCard: {
    width: "48%",
    minHeight: 174,
    padding: 14,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E4E8ED",
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  iconContainer: {
    width: 76,
    height: 76,
    marginBottom: 11,
    borderRadius: 38,
    backgroundColor: "#EAF3FF",
    alignItems: "center",
    justifyContent: "center",
  },

  categoryEmoji: {
    fontSize: 38,
  },

  categoryName: {
    fontSize: 15,
    fontWeight: "900",
    color: "#20252B",
    textAlign: "center",
  },

  categoryDescription: {
    marginTop: 5,
    fontSize: 10,
    lineHeight: 15,
    color: "#777",
    textAlign: "center",
  },
});

export default CategoriesScreen;