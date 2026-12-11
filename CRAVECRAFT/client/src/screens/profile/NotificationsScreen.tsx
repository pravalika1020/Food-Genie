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

import {
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  type Notification,
} from "../../services/notificationService";

type NotificationScreenProps = {
  navigation?: {
    goBack?: () => void;
    navigate?: (
      screen: string,
      params?: unknown
    ) => void;
  };
};

const BLUE = "#1565C0";

const NotificationScreen = ({
  navigation,
}: NotificationScreenProps) => {
  const [notifications, setNotifications] =
    useState<Notification[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [markingId, setMarkingId] =
    useState<string | null>(null);
  const [error, setError] = useState<string | null>(
    null
  );

  const loadNotifications = useCallback(
    async (showLoader = true) => {
      try {
        if (showLoader) {
          setLoading(true);
        }

        setError(null);

        const response =
          await getNotifications();

        setNotifications(
          response.notifications || []
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load notifications."
        );
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useFocusEffect(
    useCallback(() => {
      void loadNotifications();
    }, [loadNotifications])
  );

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      await loadNotifications(false);
    } finally {
      setRefreshing(false);
    }
  };

  const handleMarkRead = async (
    notification: Notification
  ) => {
    if (notification.isRead) {
      handleNotificationPress(notification);
      return;
    }

    try {
      setMarkingId(notification._id);

      await markNotificationAsRead(
        notification._id
      );

      setNotifications((current) =>
        current.map((item) =>
          item._id === notification._id
            ? { ...item, isRead: true }
            : item
        )
      );

      handleNotificationPress({
        ...notification,
        isRead: true,
      });
    } catch (err) {
      Alert.alert(
        "Unable to update",
        err instanceof Error
          ? err.message
          : "Could not mark the notification as read."
      );
    } finally {
      setMarkingId(null);
    }
  };

  const handleMarkAllRead = async () => {
    const unreadCount = notifications.filter(
      (item) => !item.isRead
    ).length;

    if (unreadCount === 0) {
      return;
    }

    try {
      setMarkingId("all");

      await markAllNotificationsAsRead();

      setNotifications((current) =>
        current.map((item) => ({
          ...item,
          isRead: true,
        }))
      );
    } catch (err) {
      Alert.alert(
        "Unable to update",
        err instanceof Error
          ? err.message
          : "Could not mark all notifications as read."
      );
    } finally {
      setMarkingId(null);
    }
  };

  const handleNotificationPress = (
    notification: Notification
  ) => {
    const data = notification.data || {};

    const orderId =
      typeof data.orderId === "string"
        ? data.orderId
        : undefined;

    if (orderId) {
      navigation?.navigate?.(
        "OrderDetails",
        { orderId }
      );
      return;
    }

    if (
      notification.type === "offer" ||
      notification.type === "coupon"
    ) {
      navigation?.navigate?.("Offers");
      return;
    }

    if (
      notification.type === "order" ||
      notification.type === "delivery"
    ) {
      navigation?.navigate?.("Orders");
    }
  };

  const getNotificationIcon = (
    notification: Notification
  ) => {
    const type =
      notification.type?.toLowerCase() || "";

    if (
      type.includes("order") ||
      type.includes("delivery")
    ) {
      return "📦";
    }

    if (
      type.includes("offer") ||
      type.includes("coupon") ||
      type.includes("discount")
    ) {
      return "🎁";
    }

    if (
      type.includes("payment") ||
      type.includes("refund")
    ) {
      return "💳";
    }

    if (
      type.includes("support") ||
      type.includes("help")
    ) {
      return "💬";
    }

    if (
      type.includes("favorite") ||
      type.includes("food")
    ) {
      return "❤️";
    }

    return "🔔";
  };

  const formatDate = (
    createdAt?: string
  ): string => {
    if (!createdAt) {
      return "";
    }

    const date = new Date(createdAt);

    if (Number.isNaN(date.getTime())) {
      return "";
    }

    const now = new Date();
    const difference =
      now.getTime() - date.getTime();

    const minutes = Math.floor(
      difference / 60000
    );

    if (minutes < 1) {
      return "Just now";
    }

    if (minutes < 60) {
      return `${minutes}m ago`;
    }

    const hours = Math.floor(
      minutes / 60
    );

    if (hours < 24) {
      return `${hours}h ago`;
    }

    const days = Math.floor(
      hours / 24
    );

    if (days < 7) {
      return `${days}d ago`;
    }

    return date.toLocaleDateString(
      "en-IN",
      {
        day: "numeric",
        month: "short",
      }
    );
  };

  const unreadCount = notifications.filter(
    (item) => !item.isRead
  ).length;

  const renderNotification = ({
    item,
  }: {
    item: Notification;
  }) => {
    const isMarking =
      markingId === item._id;

    return (
      <TouchableOpacity
        style={[
          styles.notificationCard,
          !item.isRead &&
            styles.unreadCard,
        ]}
        activeOpacity={0.8}
        disabled={isMarking}
        onPress={() =>
          void handleMarkRead(item)
        }
      >
        <View
          style={[
            styles.iconContainer,
            !item.isRead &&
              styles.unreadIconContainer,
          ]}
        >
          <Text style={styles.notificationIcon}>
            {getNotificationIcon(item)}
          </Text>
        </View>

        <View style={styles.notificationContent}>
          <View style={styles.titleRow}>
            <Text
              style={[
                styles.notificationTitle,
                !item.isRead &&
                  styles.unreadTitle,
              ]}
              numberOfLines={1}
            >
              {item.title}
            </Text>

            {!item.isRead && (
              <View style={styles.unreadDot} />
            )}
          </View>

          <Text
            style={styles.notificationMessage}
            numberOfLines={3}
          >
            {item.message}
          </Text>

          <Text style={styles.notificationTime}>
            {formatDate(item.createdAt)}
          </Text>
        </View>

        {isMarking && (
          <ActivityIndicator
            size="small"
            color={BLUE}
            style={styles.loader}
          />
        )}
      </TouchableOpacity>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIcon}>
        <Text style={styles.emptyEmoji}>
          🔔
        </Text>
      </View>

      <Text style={styles.emptyTitle}>
        No notifications
      </Text>

      <Text style={styles.emptyText}>
        You're all caught up. New order updates,
        offers and other important messages will
        appear here.
      </Text>
    </View>
  );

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
            Loading notifications...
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
              void loadNotifications()
            }
          >
            <Text style={styles.retryText}>
              Retry
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.topSection}>
        <View>
          <Text style={styles.pageTitle}>
            Notifications
          </Text>

          <Text style={styles.pageSubtitle}>
            Stay updated with CraveCraft
          </Text>
        </View>

        {unreadCount > 0 && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadBadgeText}>
              {unreadCount} new
            </Text>
          </View>
        )}
      </View>

      {unreadCount > 0 && (
        <TouchableOpacity
          style={styles.markAllButton}
          activeOpacity={0.75}
          disabled={markingId === "all"}
          onPress={() =>
            void handleMarkAllRead()
          }
        >
          {markingId === "all" ? (
            <ActivityIndicator
              size="small"
              color={BLUE}
            />
          ) : (
            <Text style={styles.markAllText}>
              ✓ Mark all as read
            </Text>
          )}
        </TouchableOpacity>
      )}

      <FlatList
        data={notifications}
        keyExtractor={(item, index) =>
          item._id || String(index)
        }
        renderItem={renderNotification}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={[
          styles.listContent,
          notifications.length === 0 &&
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
        Notifications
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

  topSection: {
    paddingHorizontal: 15,
    paddingTop: 16,
    paddingBottom: 9,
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

  unreadBadge: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: "#EAF3FF",
  },

  unreadBadgeText: {
    fontSize: 9,
    fontWeight: "900",
    color: BLUE,
  },

  markAllButton: {
    alignSelf: "flex-end",
    minHeight: 30,
    marginRight: 15,
    marginBottom: 7,
    paddingHorizontal: 10,
    borderRadius: 7,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D8E5F2",
    alignItems: "center",
    justifyContent: "center",
  },

  markAllText: {
    fontSize: 9,
    fontWeight: "900",
    color: BLUE,
  },

  listContent: {
    padding: 15,
    paddingTop: 5,
    paddingBottom: 30,
  },

  emptyListContent: {
    flexGrow: 1,
    justifyContent: "center",
  },

  notificationCard: {
    minHeight: 92,
    marginBottom: 9,
    padding: 12,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E6EA",
    flexDirection: "row",
  },

  unreadCard: {
    backgroundColor: "#F8FBFF",
    borderColor: "#D4E5F7",
  },

  iconContainer: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: "#F2F5F7",
    alignItems: "center",
    justifyContent: "center",
  },

  unreadIconContainer: {
    backgroundColor: "#EAF3FF",
  },

  notificationIcon: {
    fontSize: 20,
  },

  notificationContent: {
    flex: 1,
    marginLeft: 11,
    paddingRight: 4,
  },

  titleRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  notificationTitle: {
    flex: 1,
    fontSize: 12,
    fontWeight: "800",
    color: "#333",
  },

  unreadTitle: {
    fontWeight: "900",
    color: "#20252B",
  },

  unreadDot: {
    width: 7,
    height: 7,
    marginLeft: 6,
    borderRadius: 4,
    backgroundColor: BLUE,
  },

  notificationMessage: {
    marginTop: 5,
    fontSize: 10,
    lineHeight: 15,
    color: "#777",
  },

  notificationTime: {
    marginTop: 6,
    fontSize: 8,
    color: "#A0A5AA",
  },

  loader: {
    alignSelf: "center",
    marginLeft: 4,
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
    paddingHorizontal: 25,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyIcon: {
    width: 85,
    height: 85,
    borderRadius: 43,
    backgroundColor: "#EAF3FF",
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
    maxWidth: 310,
    marginTop: 8,
    fontSize: 11,
    lineHeight: 18,
    color: "#888",
    textAlign: "center",
  },
});

export default NotificationScreen;