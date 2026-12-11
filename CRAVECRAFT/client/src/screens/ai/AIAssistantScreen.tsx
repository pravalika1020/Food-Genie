import React, { useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type Message = {
  id: string;
  text: string;
  sender: "user" | "assistant";
};

const AIAssistantScreen = () => {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      sender: "assistant",
      text: "Hi! I'm your CraveCraft AI assistant. Tell me what you're craving, your budget, or your food preferences.",
    },
  ]);

  const sendMessage = () => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage) {
      return;
    }

    const userMessage: Message = {
      id: `${Date.now()}-user`,
      sender: "user",
      text: trimmedMessage,
    };

    const assistantMessage: Message = {
      id: `${Date.now()}-assistant`,
      sender: "assistant",
      text: "I can help you discover food, restaurants, offers, and meals based on your preferences.",
    };

    setMessages((currentMessages) => [
      ...currentMessages,
      userMessage,
      assistantMessage,
    ]);

    setMessage("");
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.sender === "user";

    return (
      <View
        style={[
          styles.messageRow,
          isUser && styles.userMessageRow,
        ]}
      >
        <View
          style={[
            styles.messageBubble,
            isUser
              ? styles.userBubble
              : styles.assistantBubble,
          ]}
        >
          <Text
            style={[
              styles.messageText,
              isUser && styles.userMessageText,
            ]}
          >
            {item.text}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={
        Platform.OS === "ios"
          ? "padding"
          : undefined
      }
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          CraveCraft AI
        </Text>

        <Text style={styles.headerSubtitle}>
          Your personal food assistant
        </Text>
      </View>

      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.messagesContent}
        keyboardShouldPersistTaps="handled"
      />

      <View style={styles.inputContainer}>
        <TextInput
          value={message}
          onChangeText={setMessage}
          placeholder="What do you want to eat?"
          placeholderTextColor="#94A3B8"
          style={styles.input}
          multiline
          maxLength={500}
        />

        <Pressable
          onPress={sendMessage}
          style={({ pressed }) => [
            styles.sendButton,
            pressed && styles.sendButtonPressed,
          ]}
        >
          <Text style={styles.sendButtonText}>
            Send
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  header: {
    paddingTop: 56,
    paddingHorizontal: 20,
    paddingBottom: 18,
    backgroundColor: "#2563EB",
  },

  headerTitle: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "700",
  },

  headerSubtitle: {
    marginTop: 4,
    color: "#DBEAFE",
    fontSize: 14,
  },

  messagesContent: {
    padding: 16,
    paddingBottom: 24,
  },

  messageRow: {
    width: "100%",
    alignItems: "flex-start",
    marginBottom: 12,
  },

  userMessageRow: {
    alignItems: "flex-end",
  },

  messageBubble: {
    maxWidth: "82%",
    borderRadius: 18,
    paddingHorizontal: 15,
    paddingVertical: 11,
  },

  assistantBubble: {
    backgroundColor: "#E2E8F0",
    borderBottomLeftRadius: 5,
  },

  userBubble: {
    backgroundColor: "#2563EB",
    borderBottomRightRadius: 5,
  },

  messageText: {
    color: "#0F172A",
    fontSize: 15,
    lineHeight: 21,
  },

  userMessageText: {
    color: "#FFFFFF",
  },

  inputContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },

  input: {
    flex: 1,
    minHeight: 46,
    maxHeight: 110,
    paddingHorizontal: 14,
    paddingVertical: 11,
    backgroundColor: "#F1F5F9",
    borderRadius: 14,
    color: "#0F172A",
    fontSize: 15,
  },

  sendButton: {
    minHeight: 46,
    paddingHorizontal: 17,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#2563EB",
  },

  sendButtonPressed: {
    opacity: 0.75,
  },

  sendButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
});

export default AIAssistantScreen;