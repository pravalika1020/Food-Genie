import React, { useState } from "react";
import {
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";

type Navigation = any;

const ContactSupportScreen = () => {
  const navigation = useNavigation<Navigation>();

  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [orderNumber, setOrderNumber] = useState("");

  const [selectedIssue, setSelectedIssue] =
    useState("Order Issue");

  const issueTypes = [
    "Order Issue",
    "Payment Issue",
    "Delivery Issue",
    "Refund Issue",
    "Account Issue",
    "Other",
  ];

  const handleSubmit = () => {
    if (!subject.trim()) {
      Alert.alert(
        "Subject required",
        "Please enter a subject for your support request."
      );
      return;
    }

    if (!message.trim()) {
      Alert.alert(
        "Message required",
        "Please describe your issue."
      );
      return;
    }

    Alert.alert(
      "Request submitted",
      "Your support request has been submitted successfully. Our team will review it and contact you.",
      [
        {
          text: "Done",
          onPress: () => {
            setSubject("");
            setMessage("");
            setOrderNumber("");
          },
        },
      ]
    );
  };

  const handleCall = () => {
    Linking.openURL("tel:18001234567").catch(() => {
      Alert.alert(
        "Unable to call",
        "Please try again later."
      );
    });
  };

  const handleEmail = () => {
    const emailSubject = encodeURIComponent(
      "CraveCraft Support Request"
    );

    Linking.openURL(
      `mailto:support@cravecraft.com?subject=${emailSubject}`
    ).catch(() => {
      Alert.alert(
        "Unable to open email",
        "Please try again later."
      );
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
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
              Contact Support
            </Text>

            <Text style={styles.headerSubtitle}>
              Tell us how we can help
            </Text>
          </View>
        </View>

        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <Text style={styles.heroEmoji}>💬</Text>
          </View>

          <View style={styles.heroContent}>
            <Text style={styles.heroTitle}>
              Need assistance?
            </Text>

            <Text style={styles.heroText}>
              Send us the details and our support team can
              help you resolve the issue.
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>
          Issue type
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.issueList}
        >
          {issueTypes.map((issue) => {
            const active =
              selectedIssue === issue;

            return (
              <TouchableOpacity
                key={issue}
                style={[
                  styles.issueButton,
                  active &&
                    styles.activeIssueButton,
                ]}
                onPress={() =>
                  setSelectedIssue(issue)
                }
              >
                <Text
                  style={[
                    styles.issueText,
                    active &&
                      styles.activeIssueText,
                  ]}
                >
                  {issue}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.formCard}>
          <Text style={styles.inputLabel}>
            Order number
            <Text style={styles.optional}>
              {" "}
              (optional)
            </Text>
          </Text>

          <TextInput
            value={orderNumber}
            onChangeText={setOrderNumber}
            placeholder="Example: CC123456"
            placeholderTextColor="#9AA3B1"
            style={styles.input}
            autoCapitalize="characters"
          />

          <Text style={styles.inputLabel}>
            Subject
          </Text>

          <TextInput
            value={subject}
            onChangeText={setSubject}
            placeholder="What is the issue?"
            placeholderTextColor="#9AA3B1"
            style={styles.input}
          />

          <Text style={styles.inputLabel}>
            Message
          </Text>

          <TextInput
            value={message}
            onChangeText={setMessage}
            placeholder="Please explain your issue in detail..."
            placeholderTextColor="#9AA3B1"
            multiline
            numberOfLines={7}
            textAlignVertical="top"
            style={[
              styles.input,
              styles.messageInput,
            ]}
          />

          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit}
            activeOpacity={0.85}
          >
            <Text style={styles.submitText}>
              Submit Support Request
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>
          Other ways to reach us
        </Text>

        <View style={styles.contactOptions}>
          <TouchableOpacity
            style={styles.contactOption}
            onPress={handleCall}
            activeOpacity={0.85}
          >
            <View style={styles.contactIcon}>
              <Text style={styles.contactEmoji}>
                📞
              </Text>
            </View>

            <View style={styles.contactContent}>
              <Text style={styles.contactTitle}>
                Call Support
              </Text>

              <Text style={styles.contactSubtitle}>
                Speak directly with our support team
              </Text>
            </View>

            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.contactOption}
            onPress={handleEmail}
            activeOpacity={0.85}
          >
            <View style={styles.contactIcon}>
              <Text style={styles.contactEmoji}>
                ✉️
              </Text>
            </View>

            <View style={styles.contactContent}>
              <Text style={styles.contactTitle}>
                Email Support
              </Text>

              <Text style={styles.contactSubtitle}>
                Send us an email with your issue
              </Text>
            </View>

            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.faqBanner}
          onPress={() => navigation.navigate("FAQ")}
          activeOpacity={0.85}
        >
          <Text style={styles.faqEmoji}>❓</Text>

          <View style={styles.faqContent}>
            <Text style={styles.faqTitle}>
              Check our FAQs first
            </Text>

            <Text style={styles.faqText}>
              You may find an instant answer to your question.
            </Text>
          </View>

          <Text style={styles.faqArrow}>›</Text>
        </TouchableOpacity>

        <Text style={styles.footer}>
          CraveCraft Support
        </Text>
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
    padding: 17,
    borderRadius: 16,
    backgroundColor: "#146EF5",
    flexDirection: "row",
    alignItems: "center",
  },

  heroIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  heroEmoji: {
    fontSize: 24,
  },

  heroContent: {
    flex: 1,
    marginLeft: 12,
  },

  heroTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "900",
  },

  heroText: {
    marginTop: 4,
    color: "#EAF2FF",
    fontSize: 11,
    lineHeight: 17,
  },

  sectionTitle: {
    marginTop: 6,
    marginBottom: 10,
    paddingHorizontal: 16,
    color: "#172033",
    fontSize: 17,
    fontWeight: "800",
  },

  issueList: {
    paddingHorizontal: 16,
    paddingBottom: 14,
  },

  issueButton: {
    marginRight: 8,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E1E6EE",
  },

  activeIssueButton: {
    backgroundColor: "#146EF5",
    borderColor: "#146EF5",
  },

  issueText: {
    color: "#596476",
    fontSize: 11,
    fontWeight: "700",
  },

  activeIssueText: {
    color: "#FFFFFF",
  },

  formCard: {
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
  },

  inputLabel: {
    marginBottom: 7,
    color: "#172033",
    fontSize: 12,
    fontWeight: "800",
  },

  optional: {
    color: "#9AA3B1",
    fontWeight: "500",
  },

  input: {
    height: 47,
    marginBottom: 15,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E1E6EE",
    backgroundColor: "#F7F9FC",
    color: "#172033",
    fontSize: 12,
  },

  messageInput: {
    height: 125,
    paddingTop: 12,
  },

  submitButton: {
    marginTop: 2,
    paddingVertical: 13,
    borderRadius: 10,
    backgroundColor: "#146EF5",
    alignItems: "center",
  },

  submitText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "900",
  },

  contactOptions: {
    paddingHorizontal: 16,
  },

  contactOption: {
    marginBottom: 9,
    padding: 13,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
  },

  contactIcon: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: "#EAF2FF",
    alignItems: "center",
    justifyContent: "center",
  },

  contactEmoji: {
    fontSize: 20,
  },

  contactContent: {
    flex: 1,
    marginLeft: 11,
  },

  contactTitle: {
    color: "#172033",
    fontSize: 13,
    fontWeight: "800",
  },

  contactSubtitle: {
    marginTop: 3,
    color: "#7A8494",
    fontSize: 10,
    lineHeight: 15,
  },

  arrow: {
    color: "#146EF5",
    fontSize: 25,
  },

  faqBanner: {
    margin: 16,
    marginTop: 12,
    padding: 14,
    borderRadius: 14,
    backgroundColor: "#EAF2FF",
    flexDirection: "row",
    alignItems: "center",
  },

  faqEmoji: {
    fontSize: 25,
  },

  faqContent: {
    flex: 1,
    marginLeft: 10,
  },

  faqTitle: {
    color: "#1259C3",
    fontSize: 13,
    fontWeight: "800",
  },

  faqText: {
    marginTop: 3,
    color: "#687386",
    fontSize: 10,
    lineHeight: 15,
  },

  faqArrow: {
    color: "#146EF5",
    fontSize: 25,
  },

  footer: {
    color: "#9AA3B1",
    fontSize: 10,
    textAlign: "center",
    marginTop: 5,
  },
});

export default ContactSupportScreen;