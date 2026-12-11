import React, { useCallback, useEffect, useState } from "react";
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

import { getCoupons, type Coupon } from "../../services/couponService";

type OfferScreenProps = {
  navigation?: {
    navigate?: (screen: string, params?: unknown) => void;
    goBack?: () => void;
  };
};

const BLUE = "#1565C0";

const OfferScreen = ({
  navigation,
}: OfferScreenProps) => {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadOffers = useCallback(async () => {
    try {
      setLoading(true);

      const response = await getCoupons();

      setCoupons(response.coupons ?? []);
    } catch (error) {
      Alert.alert(
        "Unable to load offers",
        error instanceof Error
          ? error.message
          : "Please try again later."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOffers();
  }, [loadOffers]);

  const handleRefresh = async () => {
    setRefreshing(true);

    await loadOffers();

    setRefreshing(false);
  };

  const formatDiscount = (coupon: Coupon) => {
    if (coupon.discountType === "percentage") {
      return `${coupon.discountValue ?? 0}% OFF`;
    }

    return `₹${coupon.discountValue ?? 0} OFF`;
  };

  const handleCouponPress = (coupon: Coupon) => {
    Alert.alert(
      coupon.code,
      coupon.description ||
        `Use ${coupon.code} to get ${formatDiscount(coupon)}.`,
      [
        {
          text: "Copy Code",
          onPress: () => {
            navigation?.navigate?.("Cart", {
              couponCode: coupon.code,
            });
          },
        },
        {
          text: "Close",
          style: "cancel",
        },
      ]
    );
  };

  const renderCoupon = ({
    item,
  }: {
    item: Coupon;
  }) => (
    <TouchableOpacity
      style={styles.offerCard}
      activeOpacity={0.85}
      onPress={() => handleCouponPress(item)}
    >
      <View style={styles.offerTop}>
        <View style={styles.offerIcon}>
          <Text style={styles.offerEmoji}>
            🏷️
          </Text>
        </View>

        <View style={styles.offerMain}>
          <Text style={styles.discountText}>
            {formatDiscount(item)}
          </Text>

          <Text style={styles.couponCode}>
            {item.code}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.useButton}
          onPress={() => handleCouponPress(item)}
        >
          <Text style={styles.useButtonText}>
            USE
          </Text>
        </TouchableOpacity>
      </View>

      {item.description && (
        <Text
          style={styles.description}
          numberOfLines={2}
        >
          {item.description}
        </Text>
      )}

      <View style={styles.divider} />

      <View style={styles.detailsRow}>
        <Text style={styles.minimumText}>
          Min order: ₹
          {(item.minimumOrderValue ?? 0).toFixed(0)}
        </Text>

        {item.maximumDiscount ? (
          <Text style={styles.maximumText}>
            Max discount: ₹
            {item.maximumDiscount.toFixed(0)}
          </Text>
        ) : null}
      </View>

      {item.expiresAt && (
        <Text style={styles.expiryText}>
          Valid until{" "}
          {new Date(
            item.expiresAt
          ).toLocaleDateString("en-IN")}
        </Text>
      )}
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
          Offers & Coupons
        </Text>

        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.banner}>
        <View style={styles.bannerContent}>
          <Text style={styles.bannerTitle}>
            Save more on every order 🎉
          </Text>

          <Text style={styles.bannerText}>
            Apply a valid coupon at checkout and
            enjoy extra savings.
          </Text>
        </View>

        <Text style={styles.bannerEmoji}>
          🤑
        </Text>
      </View>

      <View style={styles.freeDeliveryCard}>
        <Text style={styles.freeDeliveryIcon}>
          🚴
        </Text>

        <View style={styles.freeDeliveryContent}>
          <Text style={styles.freeDeliveryTitle}>
            FREE DELIVERY
          </Text>

          <Text style={styles.freeDeliveryText}>
            Automatically applied on orders
            above ₹99
          </Text>
        </View>
      </View>

      <View style={styles.platformFeeCard}>
        <Text style={styles.platformFeeIcon}>
          💙
        </Text>

        <View style={styles.platformFeeContent}>
          <Text style={styles.platformFeeTitle}>
            CraveCraft Platform Fee
          </Text>

          <Text style={styles.platformFeeText}>
            A simple ₹10 platform fee per order.
          </Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>
        Available Coupons
      </Text>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator
            size="large"
            color={BLUE}
          />

          <Text style={styles.loadingText}>
            Finding the best offers...
          </Text>
        </View>
      ) : coupons.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEmoji}>
            🎁
          </Text>

          <Text style={styles.emptyTitle}>
            No offers available
          </Text>

          <Text style={styles.emptyText}>
            New deals will appear here when
            available.
          </Text>

          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => void loadOffers()}
          >
            <Text style={styles.retryText}>
              Refresh Offers
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={coupons}
          renderItem={renderCoupon}
          keyExtractor={(item) => item._id}
          contentContainerStyle={
            styles.listContent
          }
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() =>
                void handleRefresh()
              }
              tintColor={BLUE}
            />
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
    height: 58,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E8EBEF",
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

  banner: {
    margin: 16,
    padding: 18,
    borderRadius: 16,
    backgroundColor: BLUE,
    flexDirection: "row",
    alignItems: "center",
  },

  bannerContent: {
    flex: 1,
  },

  bannerTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#FFFFFF",
  },

  bannerText: {
    marginTop: 6,
    fontSize: 12,
    lineHeight: 18,
    color: "#DDEBFF",
  },

  bannerEmoji: {
    marginLeft: 12,
    fontSize: 42,
  },

  freeDeliveryCard: {
    marginHorizontal: 16,
    marginBottom: 10,
    padding: 13,
    borderRadius: 13,
    backgroundColor: "#E9F8EE",
    flexDirection: "row",
    alignItems: "center",
  },

  freeDeliveryIcon: {
    fontSize: 25,
  },

  freeDeliveryContent: {
    flex: 1,
    marginLeft: 10,
  },

  freeDeliveryTitle: {
    fontSize: 12,
    fontWeight: "900",
    color: "#198754",
  },

  freeDeliveryText: {
    marginTop: 3,
    fontSize: 11,
    color: "#527060",
  },

  platformFeeCard: {
    marginHorizontal: 16,
    marginBottom: 18,
    padding: 13,
    borderRadius: 13,
    backgroundColor: "#EAF3FF",
    flexDirection: "row",
    alignItems: "center",
  },

  platformFeeIcon: {
    fontSize: 23,
  },

  platformFeeContent: {
    flex: 1,
    marginLeft: 10,
  },

  platformFeeTitle: {
    fontSize: 12,
    fontWeight: "900",
    color: BLUE,
  },

  platformFeeText: {
    marginTop: 3,
    fontSize: 11,
    color: "#526273",
  },

  sectionTitle: {
    marginHorizontal: 16,
    marginBottom: 10,
    fontSize: 17,
    fontWeight: "900",
    color: "#20252B",
  },

  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 30,
  },

  offerCard: {
    marginBottom: 12,
    padding: 15,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E6EB",
    elevation: 2,
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  offerTop: {
    flexDirection: "row",
    alignItems: "center",
  },

  offerIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "#F0F5FA",
    alignItems: "center",
    justifyContent: "center",
  },

  offerEmoji: {
    fontSize: 23,
  },

  offerMain: {
    flex: 1,
    marginHorizontal: 11,
  },

  discountText: {
    fontSize: 16,
    fontWeight: "900",
    color: "#198754",
  },

  couponCode: {
    marginTop: 3,
    fontSize: 11,
    fontWeight: "800",
    color: "#666",
    letterSpacing: 1,
  },

  useButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 7,
    backgroundColor: BLUE,
  },

  useButtonText: {
    fontSize: 10,
    fontWeight: "900",
    color: "#FFFFFF",
  },

  description: {
    marginTop: 12,
    fontSize: 12,
    lineHeight: 18,
    color: "#666",
  },

  divider: {
    height: 1,
    marginVertical: 11,
    backgroundColor: "#E8EBEF",
  },

  detailsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  minimumText: {
    fontSize: 10,
    color: "#777",
  },

  maximumText: {
    fontSize: 10,
    color: "#777",
  },

  expiryText: {
    marginTop: 7,
    fontSize: 10,
    color: "#999",
  },

  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },

  loadingText: {
    marginTop: 10,
    fontSize: 12,
    color: "#777",
  },

  emptyContainer: {
    flex: 1,
    paddingHorizontal: 30,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyEmoji: {
    fontSize: 52,
  },

  emptyTitle: {
    marginTop: 12,
    fontSize: 18,
    fontWeight: "900",
    color: "#20252B",
  },

  emptyText: {
    marginTop: 6,
    textAlign: "center",
    fontSize: 12,
    lineHeight: 18,
    color: "#777",
  },

  retryButton: {
    marginTop: 15,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: BLUE,
  },

  retryText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#FFFFFF",
  },
});

export default OfferScreen;