import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface NavigationScreenProps {
  navigation?: {
    goBack: () => void;
  };
  route?: {
    params?: {
      orderId?: string;
    };
  };
}

const NavigationScreen: React.FC<NavigationScreenProps> = ({
  navigation,
  route,
}) => {
  const [loading, setLoading] = useState(false);

  const orderId = route?.params?.orderId || "CC-1001";

  const restaurant = {
    name: "CraveCraft Restaurant",
    address: "Main Road, Hyderabad",
    latitude: 17.385,
    longitude: 78.4867,
  };

  const customer = {
    name: "Customer",
    address: "Hyderabad, Telangana",
    latitude: 17.4065,
    longitude: 78.4772,
  };

  const openMaps = async (
    latitude: number,
    longitude: number,
    label: string,
  ) => {
    setLoading(true);

    try {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;

      const supported = await Linking.canOpenURL(url);

      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert(
          "Navigation Unavailable",
          `Unable to open maps for ${label}.`,
        );
      }
    } catch {
      Alert.alert(
        "Navigation Error",
        "Unable to open the navigation application.",
      );
    } finally {
      setLoading(false);
    }
  };

  const callCustomer = async () => {
    const phoneNumber = "tel:+919999999999";

    try {
      const supported = await Linking.canOpenURL(phoneNumber);

      if (supported) {
        await Linking.openURL(phoneNumber);
      } else {
        Alert.alert(
          "Call Unavailable",
          "Calling is not available on this device.",
        );
      }
    } catch {
      Alert.alert(
        "Call Error",
        "Unable to open the phone application.",
      );
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation?.goBack()}
          activeOpacity={0.8}
        >
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>

        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Navigation</Text>
          <Text style={styles.headerSubtitle}>
            Order #{orderId}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.mapPlaceholder}>
          <View style={styles.mapIcon}>
            <Text style={styles.mapEmoji}>📍</Text>
          </View>

          <Text style={styles.mapTitle}>Delivery Route</Text>

          <Text style={styles.mapText}>
            Open Google Maps to view the live route and navigation.
          </Text>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() =>
              openMaps(
                customer.latitude,
                customer.longitude,
                "customer",
              )
            }
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator
                size="small"
                color="#FFFFFF"
              />
            ) : (
              <Text style={styles.primaryButtonText}>
                Start Navigation
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Delivery Route</Text>

        <View style={styles.routeCard}>
          <View style={styles.routeItem}>
            <View style={styles.routeIconPickup}>
              <Text style={styles.routeIconText}>R</Text>
            </View>

            <View style={styles.routeDetails}>
              <Text style={styles.routeLabel}>PICKUP</Text>

              <Text style={styles.routeName}>
                {restaurant.name}
              </Text>

              <Text style={styles.routeAddress}>
                {restaurant.address}
              </Text>
            </View>
          </View>

          <View style={styles.routeLine} />

          <View style={styles.routeItem}>
            <View style={styles.routeIconCustomer}>
              <Text style={styles.routeIconText}>C</Text>
            </View>

            <View style={styles.routeDetails}>
              <Text style={styles.routeLabel}>DELIVERY</Text>

              <Text style={styles.routeName}>
                {customer.name}
              </Text>

              <Text style={styles.routeAddress}>
                {customer.address}
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Navigation Options</Text>

        <TouchableOpacity
          style={styles.optionCard}
          onPress={() =>
            openMaps(
              restaurant.latitude,
              restaurant.longitude,
              "restaurant",
            )
          }
          activeOpacity={0.8}
        >
          <View style={styles.optionIcon}>
            <Text style={styles.optionEmoji}>🏪</Text>
          </View>

          <View style={styles.optionContent}>
            <Text style={styles.optionTitle}>
              Navigate to Restaurant
            </Text>

            <Text style={styles.optionSubtitle}>
              Get directions to pickup location
            </Text>
          </View>

          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.optionCard}
          onPress={() =>
            openMaps(
              customer.latitude,
              customer.longitude,
              "customer",
            )
          }
          activeOpacity={0.8}
        >
          <View style={styles.optionIcon}>
            <Text style={styles.optionEmoji}>🏠</Text>
          </View>

          <View style={styles.optionContent}>
            <Text style={styles.optionTitle}>
              Navigate to Customer
            </Text>

            <Text style={styles.optionSubtitle}>
              Get directions to delivery location
            </Text>
          </View>

          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.optionCard}
          onPress={callCustomer}
          activeOpacity={0.8}
        >
          <View style={styles.optionIcon}>
            <Text style={styles.optionEmoji}>📞</Text>
          </View>

          <View style={styles.optionContent}>
            <Text style={styles.optionTitle}>
              Call Customer
            </Text>

            <Text style={styles.optionSubtitle}>
              Contact the customer about the delivery
            </Text>
          </View>

          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>📍 Navigation Tip</Text>

          <Text style={styles.infoText}>
            Make sure your GPS and location services are enabled
            before starting navigation.
          </Text>
        </View>

        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  header: {
    backgroundColor: "#1976D2",
    paddingTop: 48,
    paddingBottom: 16,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  backText: {
    color: "#FFFFFF",
    fontSize: 34,
    lineHeight: 36,
    fontWeight: "300",
  },
  headerContent: {
    marginLeft: 12,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
  },
  headerSubtitle: {
    color: "#E3F2FD",
    fontSize: 12,
    marginTop: 3,
  },
  content: {
    padding: 16,
  },
  mapPlaceholder: {
    backgroundColor: "#E3F2FD",
    borderRadius: 18,
    minHeight: 260,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: "#BFDBFE",
  },
  mapIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  mapEmoji: {
    fontSize: 30,
  },
  mapTitle: {
    color: "#1F2937",
    fontSize: 20,
    fontWeight: "800",
  },
  mapText: {
    color: "#6B7280",
    fontSize: 13,
    textAlign: "center",
    lineHeight: 19,
    marginTop: 7,
    marginBottom: 18,
    maxWidth: 300,
  },
  primaryButton: {
    minHeight: 48,
    minWidth: 190,
    paddingHorizontal: 20,
    borderRadius: 10,
    backgroundColor: "#1976D2",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  sectionTitle: {
    color: "#1F2937",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },
  routeCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  routeItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  routeIconPickup: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#E3F2FD",
    alignItems: "center",
    justifyContent: "center",
  },
  routeIconCustomer: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
  },
  routeIconText: {
    color: "#1976D2",
    fontSize: 16,
    fontWeight: "800",
  },
  routeDetails: {
    flex: 1,
    marginLeft: 12,
  },
  routeLabel: {
    color: "#9CA3AF",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  routeName: {
    color: "#1F2937",
    fontSize: 15,
    fontWeight: "700",
    marginTop: 3,
  },
  routeAddress: {
    color: "#6B7280",
    fontSize: 12,
    marginTop: 3,
    lineHeight: 18,
  },
  routeLine: {
    height: 28,
    width: 2,
    backgroundColor: "#D1D5DB",
    marginLeft: 20,
    marginVertical: 4,
  },
  optionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    flexDirection: "row",
    alignItems: "center",
  },
  optionIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#E3F2FD",
    alignItems: "center",
    justifyContent: "center",
  },
  optionEmoji: {
    fontSize: 21,
  },
  optionContent: {
    flex: 1,
    marginLeft: 12,
  },
  optionTitle: {
    color: "#1F2937",
    fontSize: 14,
    fontWeight: "700",
  },
  optionSubtitle: {
    color: "#6B7280",
    fontSize: 11,
    marginTop: 3,
    lineHeight: 16,
  },
  arrow: {
    color: "#1976D2",
    fontSize: 27,
    fontWeight: "300",
    marginLeft: 8,
  },
  infoCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  infoTitle: {
    color: "#1976D2",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 6,
  },
  infoText: {
    color: "#6B7280",
    fontSize: 12,
    lineHeight: 18,
  },
  bottomSpace: {
    height: 30,
  },
});

export default NavigationScreen;