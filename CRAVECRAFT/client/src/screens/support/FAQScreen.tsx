import React, { useState } from "react";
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

type FAQ = {
  category: string;
  question: string;
  answer: string;
};

const FAQScreen = () => {
  const navigation = useNavigation<Navigation>();

  const [expandedIndex, setExpandedIndex] =
    useState<number | null>(null);

  const [selectedCategory, setSelectedCategory] =
    useState("All");

  const categories = [
    "All",
    "Orders",
    "Payments",
    "Delivery",
    "Account",
    "Offers",
  ];

  const faqs: FAQ[] = [
    {
      category: "Orders",
      question: "How can I track my order?",
      answer:
        "Open the Orders section from your profile and select the active order. You can view the current order status and available tracking information there.",
    },
    {
      category: "Orders",
      question: "Can I cancel my order?",
      answer:
        "Cancellation depends on the current order status. Open your order and check whether the Cancel Order option is available.",
    },
    {
      category: "Orders",
      question: "I received the wrong food. What should I do?",
      answer:
        "Contact CraveCraft support as soon as possible and provide your order number along with details of the incorrect item.",
    },
    {
      category: "Payments",
      question: "My payment failed. What should I do?",
      answer:
        "Check your payment method and try again. If your account was charged despite the order failing, contact support with the order and transaction details.",
    },
    {
      category: "Payments",
      question: "How can I get a refund?",
      answer:
        "Refund eligibility depends on the order and payment method. Contact support with your order number for assistance.",
    },
    {
      category: "Delivery",
      question: "How does free delivery work?",
      answer:
        "CraveCraft provides free delivery on eligible orders above ₹99, subject to serviceability and applicable conditions.",
    },
    {
      category: "Delivery",
      question: "Why is my delivery delayed?",
      answer:
        "Delivery times can change because of restaurant preparation, traffic, weather, delivery partner availability or other operational conditions.",
    },
    {
      category: "Account",
      question: "I cannot log in to my account.",
      answer:
        "Check your email or phone details and password. If you still cannot access your account, use the password recovery option or contact support.",
    },
    {
      category: "Account",
      question: "How can I change my profile information?",
      answer:
        "Open Profile, select Edit Profile, update your information and save the changes.",
    },
    {
      category: "Offers",
      question: "How do I use a coupon?",
      answer:
        "Apply an eligible coupon from the offers or checkout section. The discount will be shown in your order summary when successfully applied.",
    },
    {
      category: "Offers",
      question: "Why is my coupon not working?",
      answer:
        "Coupons may have minimum order values, expiry dates, usage limits or other eligibility conditions. Check the coupon details before applying it.",
    },
  ];

  const filteredFAQs =
    selectedCategory === "All"
      ? faqs
      : faqs.filter(
          (faq) => faq.category === selectedCategory
        );

  const toggleFAQ = (index: number) => {
    setExpandedIndex(
      expandedIndex === index ? null : index
    );
  };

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
            <Text style={styles.headerTitle}>
              Frequently Asked Questions
            </Text>

            <Text style={styles.headerSubtitle}>
              Find quick answers
            </Text>
          </View>
        </View>

        <View style={styles.hero}>
          <Text style={styles.heroEmoji}>❓</Text>

          <View style={styles.heroContent}>
            <Text style={styles.heroTitle}>
              How can we help?
            </Text>

            <Text style={styles.heroText}>
              Browse common questions about orders, payments,
              delivery and your account.
            </Text>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryList}
        >
          {categories.map((category) => {
            const active =
              selectedCategory === category;

            return (
              <TouchableOpacity
                key={category}
                style={[
                  styles.categoryButton,
                  active &&
                    styles.activeCategoryButton,
                ]}
                onPress={() => {
                  setSelectedCategory(category);
                  setExpandedIndex(null);
                }}
              >
                <Text
                  style={[
                    styles.categoryText,
                    active &&
                      styles.activeCategoryText,
                  ]}
                >
                  {category}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <Text style={styles.resultText}>
          {filteredFAQs.length} questions
        </Text>

        <View style={styles.faqContainer}>
          {filteredFAQs.map((faq, index) => {
            const expanded = expandedIndex === index;

            return (
              <TouchableOpacity
                key={`${faq.category}-${faq.question}`}
                style={styles.faqItem}
                onPress={() => toggleFAQ(index)}
                activeOpacity={0.85}
              >
                <View style={styles.questionRow}>
                  <View style={styles.questionNumber}>
                    <Text style={styles.numberText}>
                      {index + 1}
                    </Text>
                  </View>

                  <Text style={styles.question}>
                    {faq.question}
                  </Text>

                  <Text style={styles.expandIcon}>
                    {expanded ? "−" : "+"}
                  </Text>
                </View>

                {expanded && (
                  <View style={styles.answerContainer}>
                    <Text style={styles.answer}>
                      {faq.answer}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.contactCard}>
          <Text style={styles.contactEmoji}>💬</Text>

          <View style={styles.contactContent}>
            <Text style={styles.contactTitle}>
              Didn't find your answer?
            </Text>

            <Text style={styles.contactText}>
              Contact our support team for personalized help.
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
    flex: 1,
    marginLeft: 12,
  },

  headerTitle: {
    color: "#172033",
    fontSize: 18,
    fontWeight: "800",
  },

  headerSubtitle: {
    marginTop: 3,
    color: "#7A8494",
    fontSize: 11,
  },

  hero: {
    margin: 16,
    padding: 17,
    borderRadius: 16,
    backgroundColor: "#EAF2FF",
    flexDirection: "row",
    alignItems: "center",
  },

  heroEmoji: {
    fontSize: 35,
  },

  heroContent: {
    flex: 1,
    marginLeft: 12,
  },

  heroTitle: {
    color: "#1259C3",
    fontSize: 16,
    fontWeight: "800",
  },

  heroText: {
    marginTop: 4,
    color: "#687386",
    fontSize: 11,
    lineHeight: 17,
  },

  categoryList: {
    paddingHorizontal: 16,
    paddingBottom: 14,
  },

  categoryButton: {
    marginRight: 8,
    paddingHorizontal: 14,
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

  resultText: {
    marginHorizontal: 16,
    marginBottom: 9,
    color: "#7A8494",
    fontSize: 12,
    fontWeight: "600",
  },

  faqContainer: {
    marginHorizontal: 16,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
  },

  faqItem: {
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#EEF1F5",
  },

  questionRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  questionNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#EAF2FF",
    alignItems: "center",
    justifyContent: "center",
  },

  numberText: {
    color: "#146EF5",
    fontSize: 10,
    fontWeight: "800",
  },

  question: {
    flex: 1,
    marginLeft: 10,
    paddingRight: 8,
    color: "#172033",
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "700",
  },

  expandIcon: {
    color: "#146EF5",
    fontSize: 22,
    fontWeight: "500",
  },

  answerContainer: {
    marginLeft: 38,
    marginTop: 10,
    padding: 11,
    borderRadius: 10,
    backgroundColor: "#F7F9FC",
  },

  answer: {
    color: "#687386",
    fontSize: 12,
    lineHeight: 18,
  },

  contactCard: {
    margin: 16,
    marginTop: 20,
    padding: 15,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
  },

  contactEmoji: {
    fontSize: 27,
  },

  contactContent: {
    flex: 1,
    marginLeft: 10,
  },

  contactTitle: {
    color: "#172033",
    fontSize: 13,
    fontWeight: "800",
  },

  contactText: {
    marginTop: 4,
    color: "#7A8494",
    fontSize: 10,
    lineHeight: 15,
  },

  contactButton: {
    marginLeft: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 8,
    backgroundColor: "#146EF5",
  },

  contactButtonText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
  },
});

export default FAQScreen;