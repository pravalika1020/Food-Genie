import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import {
  createAddress,
  deleteAddress,
  getAddresses,
  setDefaultAddress,
  updateAddress,
  type Address,
  type CreateAddressPayload,
} from "../../services/addressService";

const BLUE = "#1565C0";

const EMPTY_FORM: CreateAddressPayload = {
  label: "Home",
  fullName: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  landmark: "",
  city: "",
  state: "",
  pincode: "",
  isDefault: false,
};

const AddressScreen = () => {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [editingAddress, setEditingAddress] =
    useState<Address | null>(null);

  const [form, setForm] =
    useState<CreateAddressPayload>(EMPTY_FORM);

  const loadAddresses = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await getAddresses();

      setAddresses(response.addresses ?? []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load addresses."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAddresses();
  }, [loadAddresses]);

  const updateField = (
    field: keyof CreateAddressPayload,
    value: string | boolean
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const openAddForm = () => {
    setEditingAddress(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const openEditForm = (address: Address) => {
    setEditingAddress(address);

    setForm({
      label: address.label ?? "Home",
      fullName: address.fullName ?? "",
      phone: address.phone ?? "",
      addressLine1: address.addressLine1,
      addressLine2: address.addressLine2 ?? "",
      landmark: address.landmark ?? "",
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      latitude: address.latitude,
      longitude: address.longitude,
      isDefault: address.isDefault ?? false,
    });

    setShowForm(true);
  };

  const validateForm = (): string | null => {
    if (!form.fullName.trim()) {
      return "Please enter your full name.";
    }

    if (!form.phone.trim()) {
      return "Please enter your phone number.";
    }

    if (!form.addressLine1.trim()) {
      return "Please enter your address.";
    }

    if (!form.city.trim()) {
      return "Please enter your city.";
    }

    if (!form.state.trim()) {
      return "Please enter your state.";
    }

    if (!/^\d{6}$/.test(form.pincode.trim())) {
      return "Please enter a valid 6-digit PIN code.";
    }

    return null;
  };

  const handleSave = async () => {
    const validationError = validateForm();

    if (validationError) {
      Alert.alert("Invalid Address", validationError);
      return;
    }

    setIsSaving(true);

    try {
      if (editingAddress) {
        await updateAddress(editingAddress._id, form);
      } else {
        await createAddress(form);
      }

      setShowForm(false);
      setEditingAddress(null);
      setForm(EMPTY_FORM);

      await loadAddresses();
    } catch (err) {
      Alert.alert(
        "Unable to save",
        err instanceof Error
          ? err.message
          : "Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = (address: Address) => {
    Alert.alert(
      "Delete address?",
      "This address will be removed from your saved addresses.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteAddress(address._id);
              await loadAddresses();
            } catch (err) {
              Alert.alert(
                "Unable to delete",
                err instanceof Error
                  ? err.message
                  : "Please try again."
              );
            }
          },
        },
      ]
    );
  };

  const handleSetDefault = async (addressId: string) => {
    try {
      await setDefaultAddress(addressId);
      await loadAddresses();
    } catch (err) {
      Alert.alert(
        "Unable to update",
        err instanceof Error
          ? err.message
          : "Please try again."
      );
    }
  };

  const renderAddress = ({
    item,
  }: {
    item: Address;
  }) => (
    <View style={styles.addressCard}>
      <View style={styles.addressHeader}>
        <View style={styles.labelContainer}>
          <Text style={styles.addressIcon}>
            {item.label === "Work" ? "💼" : "🏠"}
          </Text>

          <Text style={styles.addressLabel}>
            {item.label || "Address"}
          </Text>

          {item.isDefault && (
            <View style={styles.defaultBadge}>
              <Text style={styles.defaultBadgeText}>
                DEFAULT
              </Text>
            </View>
          )}
        </View>

        <TouchableOpacity
          onPress={() => openEditForm(item)}
        >
          <Text style={styles.editText}>Edit</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.name}>{item.fullName}</Text>

      <Text style={styles.addressText}>
        {item.addressLine1}
        {item.addressLine2
          ? `, ${item.addressLine2}`
          : ""}
        {item.landmark
          ? `, ${item.landmark}`
          : ""}
      </Text>

      <Text style={styles.addressText}>
        {item.city}, {item.state} - {item.pincode}
      </Text>

      <Text style={styles.phone}>
        📞 {item.phone}
      </Text>

      <View style={styles.actionRow}>
        {!item.isDefault && (
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() =>
              void handleSetDefault(item._id)
            }
          >
            <Text style={styles.secondaryButtonText}>
              Set as Default
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDelete(item)}
        >
          <Text style={styles.deleteText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderForm = () => (
    <Modal
      visible={showForm}
      animationType="slide"
      onRequestClose={() => setShowForm(false)}
    >
      <SafeAreaView style={styles.modalContainer}>
        <KeyboardAvoidingView
          style={styles.modalContainer}
          behavior={
            Platform.OS === "ios"
              ? "padding"
              : undefined
          }
        >
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {editingAddress
                ? "Edit Address"
                : "Add New Address"}
            </Text>

            <TouchableOpacity
              onPress={() => setShowForm(false)}
            >
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={styles.formContent}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={styles.inputLabel}>
              Address Type
            </Text>

            <View style={styles.typeRow}>
              {["Home", "Work", "Other"].map(
                (label) => (
                  <TouchableOpacity
                    key={label}
                    style={[
                      styles.typeButton,
                      form.label === label &&
                        styles.typeButtonActive,
                    ]}
                    onPress={() =>
                      updateField("label", label)
                    }
                  >
                    <Text
                      style={[
                        styles.typeButtonText,
                        form.label === label &&
                          styles.typeButtonTextActive,
                      ]}
                    >
                      {label}
                    </Text>
                  </TouchableOpacity>
                )
              )}
            </View>

            <Text style={styles.inputLabel}>
              Full Name *
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Enter full name"
              value={form.fullName}
              onChangeText={(value) =>
                updateField("fullName", value)
              }
            />

            <Text style={styles.inputLabel}>
              Phone Number *
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Enter phone number"
              value={form.phone}
              onChangeText={(value) =>
                updateField("phone", value)
              }
              keyboardType="phone-pad"
            />

            <Text style={styles.inputLabel}>
              Address Line 1 *
            </Text>

            <TextInput
              style={styles.input}
              placeholder="House / Flat / Building"
              value={form.addressLine1}
              onChangeText={(value) =>
                updateField("addressLine1", value)
              }
            />

            <Text style={styles.inputLabel}>
              Address Line 2
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Street / Area"
              value={form.addressLine2}
              onChangeText={(value) =>
                updateField("addressLine2", value)
              }
            />

            <Text style={styles.inputLabel}>
              Landmark
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Nearby landmark"
              value={form.landmark}
              onChangeText={(value) =>
                updateField("landmark", value)
              }
            />

            <View style={styles.twoColumnRow}>
              <View style={styles.columnInput}>
                <Text style={styles.inputLabel}>
                  City *
                </Text>

                <TextInput
                  style={styles.input}
                  placeholder="City"
                  value={form.city}
                  onChangeText={(value) =>
                    updateField("city", value)
                  }
                />
              </View>

              <View style={styles.columnInput}>
                <Text style={styles.inputLabel}>
                  State *
                </Text>

                <TextInput
                  style={styles.input}
                  placeholder="State"
                  value={form.state}
                  onChangeText={(value) =>
                    updateField("state", value)
                  }
                />
              </View>
            </View>

            <Text style={styles.inputLabel}>
              PIN Code *
            </Text>

            <TextInput
              style={styles.input}
              placeholder="6-digit PIN code"
              value={form.pincode}
              onChangeText={(value) =>
                updateField(
                  "pincode",
                  value.replace(/\D/g, "").slice(0, 6)
                )
              }
              keyboardType="number-pad"
              maxLength={6}
            />

            <TouchableOpacity
              style={[
                styles.defaultOption,
                form.isDefault &&
                  styles.defaultOptionActive,
              ]}
              onPress={() =>
                updateField(
                  "isDefault",
                  !form.isDefault
                )
              }
            >
              <View
                style={[
                  styles.checkbox,
                  form.isDefault &&
                    styles.checkboxActive,
                ]}
              >
                {form.isDefault && (
                  <Text style={styles.checkmark}>
                    ✓
                  </Text>
                )}
              </View>

              <Text style={styles.defaultOptionText}>
                Make this my default address
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.saveButton}
              onPress={() => void handleSave()}
              disabled={isSaving}
            >
              {isSaving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.saveButtonText}>
                  {editingAddress
                    ? "Update Address"
                    : "Save Address"}
                </Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator
          size="large"
          color={BLUE}
        />

        <Text style={styles.loadingText}>
          Loading addresses...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>
            Delivery Addresses
          </Text>

          <Text style={styles.headerSubtitle}>
            Choose where you want your food delivered
          </Text>
        </View>
      </View>

      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>
            {error}
          </Text>

          <TouchableOpacity
            onPress={() => void loadAddresses()}
          >
            <Text style={styles.retryText}>
              Retry
            </Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <FlatList
        data={addresses}
        keyExtractor={(item) => item._id}
        renderItem={renderAddress}
        contentContainerStyle={[
          styles.listContent,
          addresses.length === 0 &&
            styles.emptyListContent,
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📍</Text>

            <Text style={styles.emptyTitle}>
              No saved addresses
            </Text>

            <Text style={styles.emptyText}>
              Add your delivery address to order your
              favourite food faster.
            </Text>
          </View>
        }
      />

      <TouchableOpacity
        style={styles.addButton}
        onPress={openAddForm}
      >
        <Text style={styles.addButtonText}>
          + Add New Address
        </Text>
      </TouchableOpacity>

      {renderForm()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F9FC",
  },

  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F7F9FC",
  },

  loadingText: {
    marginTop: 12,
    color: "#666",
    fontSize: 14,
  },

  header: {
    paddingHorizontal: 20,
    paddingVertical: 18,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E9EF",
  },

  headerTitle: {
    fontSize: 23,
    fontWeight: "800",
    color: "#17202A",
  },

  headerSubtitle: {
    marginTop: 5,
    fontSize: 13,
    color: "#777",
  },

  errorBox: {
    margin: 16,
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#FFF0F0",
    borderWidth: 1,
    borderColor: "#FFD0D0",
  },

  errorText: {
    color: "#C62828",
    fontSize: 13,
  },

  retryText: {
    marginTop: 6,
    color: BLUE,
    fontWeight: "700",
  },

  listContent: {
    padding: 16,
    paddingBottom: 100,
  },

  emptyListContent: {
    flexGrow: 1,
  },

  addressCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowOpacity: 0.06,
    shadowRadius: 5,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  addressHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  labelContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  addressIcon: {
    fontSize: 20,
    marginRight: 8,
  },

  addressLabel: {
    fontSize: 16,
    fontWeight: "800",
    color: "#20252B",
  },

  defaultBadge: {
    marginLeft: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 5,
    backgroundColor: "#E8F5E9",
  },

  defaultBadgeText: {
    fontSize: 9,
    fontWeight: "800",
    color: "#2E7D32",
  },

  editText: {
    color: BLUE,
    fontSize: 14,
    fontWeight: "700",
  },

  name: {
    fontSize: 14,
    fontWeight: "700",
    color: "#333",
    marginBottom: 5,
  },

  addressText: {
    fontSize: 13,
    lineHeight: 20,
    color: "#666",
  },

  phone: {
    marginTop: 7,
    fontSize: 13,
    color: "#555",
  },

  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 14,
  },

  secondaryButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: "#EEF5FF",
  },

  secondaryButtonText: {
    color: BLUE,
    fontSize: 12,
    fontWeight: "700",
  },

  deleteButton: {
    marginLeft: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },

  deleteText: {
    color: "#D32F2F",
    fontSize: 12,
    fontWeight: "700",
  },

  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 35,
    flex: 1,
  },

  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },

  emptyTitle: {
    fontSize: 21,
    fontWeight: "800",
    color: "#20252B",
  },

  emptyText: {
    marginTop: 8,
    textAlign: "center",
    fontSize: 14,
    lineHeight: 21,
    color: "#777",
  },

  addButton: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 16,
    height: 52,
    borderRadius: 12,
    backgroundColor: BLUE,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
  },

  addButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },

  modalContainer: {
    flex: 1,
    backgroundColor: "#F7F9FC",
  },

  modalHeader: {
    minHeight: 62,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E9EF",
  },

  modalTitle: {
    fontSize: 21,
    fontWeight: "800",
    color: "#20252B",
  },

  closeText: {
    fontSize: 22,
    color: "#555",
  },

  formContent: {
    padding: 20,
    paddingBottom: 40,
  },

  inputLabel: {
    marginBottom: 7,
    marginTop: 12,
    fontSize: 13,
    fontWeight: "700",
    color: "#333",
  },

  input: {
    minHeight: 48,
    paddingHorizontal: 13,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#D9DEE6",
    backgroundColor: "#FFFFFF",
    fontSize: 14,
    color: "#222",
  },

  typeRow: {
    flexDirection: "row",
    gap: 8,
  },

  typeButton: {
    paddingVertical: 9,
    paddingHorizontal: 18,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: "#D9DEE6",
    backgroundColor: "#FFFFFF",
  },

  typeButtonActive: {
    backgroundColor: "#EAF3FF",
    borderColor: BLUE,
  },

  typeButtonText: {
    fontSize: 13,
    color: "#666",
    fontWeight: "600",
  },

  typeButtonTextActive: {
    color: BLUE,
    fontWeight: "800",
  },

  twoColumnRow: {
    flexDirection: "row",
    gap: 10,
  },

  columnInput: {
    flex: 1,
  },

  defaultOption: {
    marginTop: 18,
    padding: 12,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E0E4EA",
  },

  defaultOptionActive: {
    borderColor: BLUE,
    backgroundColor: "#F1F7FF",
  },

  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: "#AEB5BF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },

  checkboxActive: {
    backgroundColor: BLUE,
    borderColor: BLUE,
  },

  checkmark: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },

  defaultOptionText: {
    fontSize: 13,
    color: "#444",
    fontWeight: "600",
  },

  saveButton: {
    height: 52,
    marginTop: 20,
    borderRadius: 12,
    backgroundColor: BLUE,
    alignItems: "center",
    justifyContent: "center",
  },

  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
});

export default AddressScreen;