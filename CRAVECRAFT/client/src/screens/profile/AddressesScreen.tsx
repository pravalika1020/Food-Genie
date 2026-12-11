import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";

import {
  deleteAddress,
  getAddresses,
  setDefaultAddress,
  type Address,
} from "../../services/addressService";

type AddressesScreenProps = {
  navigation?: {
    goBack?: () => void;
    navigate?: (
      screen: string,
      params?: unknown
    ) => void;
  };
};

const BLUE = "#1565C0";

const AddressesScreen = ({
  navigation,
}: AddressesScreenProps) => {
  const [addresses, setAddresses] = useState<Address[]>(
    []
  );

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionId, setActionId] = useState<string | null>(
    null
  );
  const [error, setError] = useState<string | null>(
    null
  );

  const loadAddresses = useCallback(
    async (showLoader = true) => {
      try {
        if (showLoader) {
          setLoading(true);
        }

        setError(null);

        const response = await getAddresses();

        setAddresses(response.addresses || []);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to load your addresses.";

        setError(message);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useFocusEffect(
    useCallback(() => {
      void loadAddresses();
    }, [loadAddresses])
  );

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      await loadAddresses(false);
    } finally {
      setRefreshing(false);
    }
  };

  const handleSetDefault = async (
    addressId: string
  ) => {
    try {
      setActionId(addressId);

      await setDefaultAddress(addressId);

      await loadAddresses(false);
    } catch (err) {
      Alert.alert(
        "Unable to update",
        err instanceof Error
          ? err.message
          : "Could not set this address as default."
      );
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = (address: Address) => {
    Alert.alert(
      "Delete Address",
      `Are you sure you want to delete your ${(
        address.label || "saved"
      ).toLowerCase()} address?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            void confirmDelete(address._id);
          },
        },
      ]
    );
  };

  const confirmDelete = async (
    addressId: string
  ) => {
    try {
      setActionId(addressId);

      await deleteAddress(addressId);

      setAddresses((current) =>
        current.filter(
          (address) =>
            address._id !== addressId
        )
      );

      Alert.alert(
        "Address Deleted",
        "The address has been removed successfully."
      );
    } catch (err) {
      Alert.alert(
        "Unable to delete",
        err instanceof Error
          ? err.message
          : "Could not delete this address."
      );
    } finally {
      setActionId(null);
    }
  };

  const handleAddAddress = () => {
    navigation?.navigate?.("AddAddress");
  };

  const handleEditAddress = (
    address: Address
  ) => {
    navigation?.navigate?.("AddAddress", {
      address,
      mode: "edit",
    });
  };

  const getAddressLabel = (
    address: Address
  ): string => {
    if (address.label?.trim()) {
      return address.label;
    }

    return "Address";
  };

  const getFullAddress = (
    address: Address
  ): string => {
    const parts = [
      address.addressLine1,
      address.addressLine2,
      address.landmark,
      address.city,
      address.state,
      address.pincode,
    ].filter(Boolean);

    return parts.join(", ");
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <Header navigation={navigation} />

        <View style={styles.centered}>
          <ActivityIndicator
            size="large"
            color={BLUE}
          />

          <Text style={styles.loadingText}>
            Loading your addresses...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header navigation={navigation} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={BLUE}
          />
        }
        contentContainerStyle={styles.content}
      >
        {/* TITLE */}
        <View style={styles.titleRow}>
          <View>
            <Text style={styles.pageTitle}>
              Saved Addresses
            </Text>

            <Text style={styles.pageSubtitle}>
              Manage your delivery locations
            </Text>
          </View>

          <View style={styles.countBadge}>
            <Text style={styles.countText}>
              {addresses.length}
            </Text>
          </View>
        </View>

        {/* ERROR */}
        {error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>
              {error}
            </Text>

            <TouchableOpacity
              onPress={() =>
                void loadAddresses()
              }
            >
              <Text style={styles.retryText}>
                Retry
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ADD ADDRESS */}
        <TouchableOpacity
          style={styles.addButton}
          activeOpacity={0.85}
          onPress={handleAddAddress}
        >
          <View style={styles.addIcon}>
            <Text style={styles.addIconText}>
              +
            </Text>
          </View>

          <View style={styles.addContent}>
            <Text style={styles.addTitle}>
              Add New Address
            </Text>

            <Text style={styles.addSubtitle}>
              Save a location for faster checkout
            </Text>
          </View>

          <Text style={styles.addChevron}>
            ›
          </Text>
        </TouchableOpacity>

        {/* EMPTY STATE */}
        {addresses.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Text style={styles.emptyEmoji}>
                📍
              </Text>
            </View>

            <Text style={styles.emptyTitle}>
              No saved addresses
            </Text>

            <Text style={styles.emptyText}>
              Add your home, work or other delivery
              location to make ordering faster.
            </Text>

            <TouchableOpacity
              style={styles.emptyButton}
              activeOpacity={0.85}
              onPress={handleAddAddress}
            >
              <Text style={styles.emptyButtonText}>
                Add Address
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.addressSection}>
            <Text style={styles.sectionTitle}>
              Your Addresses
            </Text>

            {addresses.map(
              (address, index) => {
                const isActionLoading =
                  actionId === address._id;

                return (
                  <View
                    key={address._id}
                    style={styles.addressCard}
                  >
                    {/* CARD HEADER */}
                    <View
                      style={styles.addressHeader}
                    >
                      <View
                        style={[
                          styles.locationIcon,
                          address.isDefault &&
                            styles.defaultLocationIcon,
                        ]}
                      >
                        <Text
                          style={styles.locationEmoji}
                        >
                          {address.label
                            ?.toLowerCase()
                            .includes("work")
                            ? "💼"
                            : address.label
                                ?.toLowerCase()
                                .includes(
                                  "home"
                                )
                            ? "🏠"
                            : "📍"}
                        </Text>
                      </View>

                      <View
                        style={
                          styles.addressHeaderContent
                        }
                      >
                        <View
                          style={styles.labelRow}
                        >
                          <Text
                            style={
                              styles.addressLabel
                            }
                          >
                            {getAddressLabel(
                              address
                            )}
                          </Text>

                          {address.isDefault && (
                            <View
                              style={
                                styles.defaultBadge
                              }
                            >
                              <Text
                                style={
                                  styles.defaultBadgeText
                                }
                              >
                                DEFAULT
                              </Text>
                            </View>
                          )}
                        </View>

                        {address.fullName && (
                          <Text
                            style={
                              styles.addressName
                            }
                          >
                            {address.fullName}
                          </Text>
                        )}
                      </View>
                    </View>

                    {/* ADDRESS */}
                    <Text
                      style={styles.addressText}
                    >
                      {getFullAddress(address)}
                    </Text>

                    {/* PHONE */}
                    {address.phone && (
                      <View
                        style={styles.phoneRow}
                      >
                        <Text
                          style={styles.phoneIcon}
                        >
                          📞
                        </Text>

                        <Text
                          style={styles.phoneText}
                        >
                          {address.phone}
                        </Text>
                      </View>
                    )}

                    {/* ACTIONS */}
                    <View
                      style={styles.actionRow}
                    >
                      {!address.isDefault && (
                        <TouchableOpacity
                          style={
                            styles.defaultButton
                          }
                          disabled={isActionLoading}
                          activeOpacity={0.75}
                          onPress={() =>
                            void handleSetDefault(
                              address._id
                            )
                          }
                        >
                          {isActionLoading ? (
                            <ActivityIndicator
                              size="small"
                              color={BLUE}
                            />
                          ) : (
                            <Text
                              style={
                                styles.defaultButtonText
                              }
                            >
                              Set as Default
                            </Text>
                          )}
                        </TouchableOpacity>
                      )}

                      <TouchableOpacity
                        style={styles.editButton}
                        disabled={isActionLoading}
                        activeOpacity={0.75}
                        onPress={() =>
                          handleEditAddress(
                            address
                          )
                        }
                      >
                        <Text
                          style={styles.editButtonText}
                        >
                          Edit
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={
                          styles.deleteButton
                        }
                        disabled={isActionLoading}
                        activeOpacity={0.75}
                        onPress={() =>
                          handleDelete(address)
                        }
                      >
                        <Text
                          style={
                            styles.deleteButtonText
                          }
                        >
                          Delete
                        </Text>
                      </TouchableOpacity>
                    </View>

                    {index <
                      addresses.length - 1 && (
                      <View
                        style={
                          styles.cardSpacing
                        }
                      />
                    )}
                  </View>
                );
              }
            )}
          </View>
        )}

        {/* DELIVERY INFO */}
        <View style={styles.infoCard}>
          <View style={styles.infoIcon}>
            <Text style={styles.infoEmoji}>
              🚴
            </Text>
          </View>

          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>
              Faster delivery
            </Text>

            <Text style={styles.infoText}>
              Keep your frequently used addresses
              saved for a quicker CraveCraft
              checkout.
            </Text>
          </View>
        </View>

        <Text style={styles.footerText}>
          Your saved addresses are securely stored
          with CraveCraft.
        </Text>
      </ScrollView>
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
        Addresses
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

  content: {
    padding: 15,
    paddingBottom: 35,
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

  errorBox: {
    marginBottom: 12,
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

  addButton: {
    minHeight: 72,
    paddingHorizontal: 13,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CFE0F4",
    flexDirection: "row",
    alignItems: "center",
  },

  addIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#EAF3FF",
    alignItems: "center",
    justifyContent: "center",
  },

  addIconText: {
    marginTop: -2,
    fontSize: 27,
    fontWeight: "300",
    color: BLUE,
  },

  addContent: {
    flex: 1,
    marginLeft: 11,
  },

  addTitle: {
    fontSize: 12,
    fontWeight: "900",
    color: BLUE,
  },

  addSubtitle: {
    marginTop: 3,
    fontSize: 9,
    color: "#888",
  },

  addChevron: {
    fontSize: 25,
    color: "#A0A7AE",
  },

  addressSection: {
    marginTop: 20,
  },

  sectionTitle: {
    marginBottom: 9,
    fontSize: 15,
    fontWeight: "900",
    color: "#20252B",
  },

  addressCard: {
    marginBottom: 10,
    padding: 14,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E6EA",
  },

  addressHeader: {
    flexDirection: "row",
    alignItems: "center",
  },

  locationIcon: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: "#F2F6FA",
    alignItems: "center",
    justifyContent: "center",
  },

  defaultLocationIcon: {
    backgroundColor: "#EAF3FF",
  },

  locationEmoji: {
    fontSize: 20,
  },

  addressHeaderContent: {
    flex: 1,
    marginLeft: 10,
  },

  labelRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  addressLabel: {
    fontSize: 13,
    fontWeight: "900",
    color: "#20252B",
  },

  defaultBadge: {
    marginLeft: 7,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 5,
    backgroundColor: "#EAF8EF",
  },

  defaultBadgeText: {
    fontSize: 7,
    fontWeight: "900",
    color: "#198754",
  },

  addressName: {
    marginTop: 3,
    fontSize: 10,
    color: "#777",
  },

  addressText: {
    marginTop: 12,
    fontSize: 11,
    lineHeight: 18,
    color: "#444",
  },

  phoneRow: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
  },

  phoneIcon: {
    fontSize: 11,
  },

  phoneText: {
    marginLeft: 5,
    fontSize: 10,
    color: "#777",
  },

  actionRow: {
    marginTop: 13,
    paddingTop: 11,
    borderTopWidth: 1,
    borderTopColor: "#EEF0F2",
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  defaultButton: {
    minHeight: 34,
    paddingHorizontal: 10,
    borderRadius: 7,
    backgroundColor: "#EAF3FF",
    alignItems: "center",
    justifyContent: "center",
  },

  defaultButtonText: {
    fontSize: 9,
    fontWeight: "900",
    color: BLUE,
  },

  editButton: {
    minHeight: 34,
    paddingHorizontal: 14,
    borderRadius: 7,
    backgroundColor: "#F3F5F7",
    alignItems: "center",
    justifyContent: "center",
  },

  editButtonText: {
    fontSize: 9,
    fontWeight: "800",
    color: "#555",
  },

  deleteButton: {
    minHeight: 34,
    paddingHorizontal: 12,
    borderRadius: 7,
    backgroundColor: "#FFF1F1",
    alignItems: "center",
    justifyContent: "center",
  },

  deleteButtonText: {
    fontSize: 9,
    fontWeight: "800",
    color: "#C62828",
  },

  cardSpacing: {
    height: 0,
  },

  emptyCard: {
    marginTop: 20,
    padding: 25,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E6EA",
    alignItems: "center",
  },

  emptyIcon: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#EAF3FF",
    alignItems: "center",
    justifyContent: "center",
  },

  emptyEmoji: {
    fontSize: 32,
  },

  emptyTitle: {
    marginTop: 15,
    fontSize: 17,
    fontWeight: "900",
    color: "#20252B",
  },

  emptyText: {
    maxWidth: 290,
    marginTop: 7,
    fontSize: 11,
    lineHeight: 17,
    color: "#888",
    textAlign: "center",
  },

  emptyButton: {
    marginTop: 18,
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 9,
    backgroundColor: BLUE,
  },

  emptyButtonText: {
    fontSize: 11,
    fontWeight: "900",
    color: "#FFFFFF",
  },

  infoCard: {
    marginTop: 20,
    padding: 13,
    borderRadius: 12,
    backgroundColor: "#EAF3FF",
    flexDirection: "row",
    alignItems: "center",
  },

  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  infoEmoji: {
    fontSize: 19,
  },

  infoContent: {
    flex: 1,
    marginLeft: 10,
  },

  infoTitle: {
    fontSize: 11,
    fontWeight: "900",
    color: BLUE,
  },

  infoText: {
    marginTop: 3,
    fontSize: 9,
    lineHeight: 14,
    color: "#5C7895",
  },

  footerText: {
    marginTop: 18,
    fontSize: 9,
    color: "#A0A5AA",
    textAlign: "center",
  },

  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  loadingText: {
    marginTop: 10,
    fontSize: 11,
    color: "#777",
  },
});

export default AddressesScreen;