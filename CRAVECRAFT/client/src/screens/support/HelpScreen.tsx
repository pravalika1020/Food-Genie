import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";

type Navigation = any;

const HelpScreen = () => {
  const navigation = useNavigation<Navigation>();

  const helpOptions = [
    {
      icon: "📦",
      title: "Order Help",
      subtitle: "Track, cancel or report an order issue",
      route: "Orders",
    },
    {
      icon: "💳",
      title: "Payment Help",
      subtitle: "Payment failed, refund or transaction issue",
      route: "ContactSupport",
    },
    {
      icon: "👤",
      title: "Account Help",
      subtitle: "Login, profile and account problems",
      route: "ContactSupport",
    },
    {
      icon: "🛵",
      title: "Delivery Help",
      subtitle: "Delivery partner or delivery status issue",
      route: "ContactSupport",
    },
    {
      icon: "🎟️",
      title: "Offers & Coupons",
      subtitle: "Questions about discounts and coupons",
      route: "Offers",
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backIcon}>‹</Text>
          </TouchableOpacity>

          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Help Center</Text>
            <Text style={styles.headerSubtitle}>
              How can we help you?
            </Text>
          </View>
        </View>

        <View style={styles.hero}>
          <Text style={styles.heroEmoji}>🎧</Text>

          <Text style={styles.heroTitle}>
            We're here to help
          </Text>

          <Text style={styles.heroText}>
            Find quick answers to common questions or contact
            CraveCraft support.
          </Text>
        </View>

        <Text style={styles.sectionTitle}>
          What do you need help with?
        </Text>

        <View style={styles.optionsContainer}>
          {helpOptions.map((option) => (
            <TouchableOpacity
              key={option.title}
              style={styles.optionCard}
              activeOpacity={0.85}
              onPress={() =>
                navigation.navigate(option.route)
              }
            >
              <View style={styles.optionIcon}>
                <Text style={styles.optionEmoji}>
                  {option.icon}
                </Text>
              </View>

              <View style={styles.optionContent}>
                <Text style={styles.optionTitle}>
                  {option.title}
                </Text>

                <Text style={styles.optionSubtitle}>
                  {option.subtitle}
                </Text>
              </View>

              <Text style={styles.arrow}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>
          Quick actions
        </Text>

        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.quickCard}
            onPress={() => navigation.navigate("FAQ")}
          >
            <Text style={styles.quickEmoji}>❓</Text>

            <Text style={styles.quickTitle}>
              FAQs
            </Text>

            <Text style={styles.quickSubtitle}>
              Find answers
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickCard}
            onPress={() =>
              navigation.navigate("ContactSupport")
            }
          >
            <Text style={styles.quickEmoji}>💬</Text>

            <Text style={styles.quickTitle}>
              Contact Support
            </Text>

            <Text style={styles.quickSubtitle}>
              Talk to our team
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomBanner}>
          <Text style={styles.bottomEmoji}>✨</Text>

          <View style={styles.bottomContent}>
            <Text style={styles.bottomTitle}>
              Still need help?
            </Text>

            <Text style={styles.bottomText}>
              Our support team is ready to assist you.
            </Text>
          </View>

          <TouchableOpacity
            style={styles.contactButton}
            onPress={() =>
              navigation.navigate("ContactSupport")
            }
          >
            <Text style={styles.contactButtonText}>
              Contact
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F7F9FC",
  },

  container: {
    paddingBottom: 35,
  },

  header: {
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
  },

  headerContent: {
    marginLeft: 12,
  },

  headerTitle: {
    color: "#172033",
    fontSize: 19,
    fontWeight: "800",
  },

  headerSubtitle: {
    marginTop: 3,
    color: "#7A8494",
    fontSize: 11,
  },

  hero: {
    margin: 16,
    padding: 22,
    borderRadius: 18,
    backgroundColor: "#146EF5",
    alignItems: "center",
  },

  heroEmoji: {
    fontSize: 42,
    marginBottom: 8,
  },

  heroTitle: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "900",
  },

  heroText: {
    marginTop: 7,
    color: "#EAF2FF",
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
  },

  sectionTitle: {
    marginTop: 8,
    marginBottom: 11,
    paddingHorizontal: 16,
    color: "#172033",
    fontSize: 18,
    fontWeight: "800",
  },

  optionsContainer: {
    paddingHorizontal: 16,
  },

  optionCard: {
    marginBottom: 9,
    padding: 13,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
  },

  optionIcon: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: "#EAF2FF",
    alignItems: "center",
    justifyContent: "center",
  },

  optionEmoji: {
    fontSize: 22,
  },

  optionContent: {
    flex: 1,
    marginLeft: 11,
  },

  optionTitle: {
    color: "#172033",
    fontSize: 14,
    fontWeight: "800",
  },

  optionSubtitle: {
    marginTop: 4,
    color: "#7A8494",
    fontSize: 10,
    lineHeight: 15,
  },

  arrow: {
    color: "#146EF5",
    fontSize: 25,
  },

  quickActions: {
    paddingHorizontal: 16,
    flexDirection: "row",
    gap: 10,
  },

  quickCard: {
    flex: 1,
    padding: 16,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
  },

  quickEmoji: {
    fontSize: 27,
  },

  quickTitle: {
    marginTop: 8,
    color: "#172033",
    fontSize: 13,
    fontWeight: "800",
    textAlign: "center",
  },

  quickSubtitle: {
    marginTop: 4,
    color: "#7A8494",
    fontSize: 10,
  },

  bottomBanner: {
    margin: 16,
    marginTop: 22,
    padding: 15,
    borderRadius: 15,
    backgroundColor: "#EAF2FF",
    flexDirection: "row",
    alignItems: "center",
  },

  bottomEmoji: {
    fontSize: 25,
  },

  bottomContent: {
    flex: 1,
    marginLeft: 10,
  },

  bottomTitle: {
    color: "#1259C3",
    fontSize: 13,
    fontWeight: "800",
  },

  bottomText: {
    marginTop: 3,
    color: "#687386",
    fontSize: 10,
  },

  contactButton: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 8,
    backgroundColor: "#146EF5",
  },

  contactButtonText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
  },
});

export default HelpScreen;