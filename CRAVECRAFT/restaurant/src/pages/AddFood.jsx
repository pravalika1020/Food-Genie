import React, { useState } from "react";

const initialForm = {
  name: "",
  category: "Main Course",
  description: "",
  price: "",
  discount: "",
  isVeg: true,
  isAvailable: true,
};

const categories = [
  "Main Course",
  "Starters",
  "Breakfast",
  "Biryani",
  "Pizza",
  "Burgers",
  "Desserts",
  "Beverages",
];

export default function AddFood() {
  const [form, setForm] =
    useState(initialForm);

  const [imagePreview, setImagePreview] =
    useState("");

  const [saving, setSaving] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const handleChange = (event) => {
    const { name, value, type, checked } =
      event.target;

    setForm((previous) => ({
      ...previous,
      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));

    setMessage("");
  };

  const handleImageChange = (event) => {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    const reader =
      new FileReader();

    reader.onload = () => {
      setImagePreview(
        reader.result || "",
      );
    };

    reader.readAsDataURL(file);
  };

  const calculateFinalPrice = () => {
    const price =
      Number(form.price) || 0;

    const discount =
      Number(form.discount) || 0;

    if (price <= 0) {
      return 0;
    }

    const discountAmount =
      (price * discount) / 100;

    return Math.max(
      0,
      price - discountAmount,
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setMessage("");

    if (!form.name.trim()) {
      setMessage(
        "Please enter the food name.",
      );
      return;
    }

    if (!form.description.trim()) {
      setMessage(
        "Please enter a food description.",
      );
      return;
    }

    if (
      !form.price ||
      Number(form.price) <= 0
    ) {
      setMessage(
        "Please enter a valid price.",
      );
      return;
    }

    if (
      Number(form.discount) < 0 ||
      Number(form.discount) > 100
    ) {
      setMessage(
        "Discount must be between 0% and 100%.",
      );
      return;
    }

    setSaving(true);

    try {
      /*
       * Backend/API integration can be connected
       * here through menuService.js later.
       */
      await new Promise((resolve) =>
        setTimeout(resolve, 500),
      );

      setMessage(
        "Food item added successfully.",
      );

      setForm(initialForm);
      setImagePreview("");
    } catch (error) {
      console.error(error);

      setMessage(
        "Unable to add the food item. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  const finalPrice =
    calculateFinalPrice();

  return (
    <div style={styles.page}>
      <div style={styles.pageHeader}>
        <div>
          <h2 style={styles.title}>
            Add Food
          </h2>

          <p style={styles.subtitle}>
            Add a new item to your restaurant
            menu.
          </p>
        </div>

        <button
          type="button"
          style={styles.backButton}
          onClick={() =>
            window.history.back()
          }
        >
          ← Back
        </button>
      </div>

      {message && (
        <div
          style={{
            ...styles.message,
            ...(message.includes(
              "successfully",
            )
              ? styles.successMessage
              : styles.errorMessage),
          }}
        >
          {message}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        style={styles.form}
      >
        <div style={styles.leftColumn}>
          <section style={styles.card}>
            <h3 style={styles.cardTitle}>
              Food Information
            </h3>

            <div style={styles.field}>
              <label style={styles.label}>
                Food Name
              </label>

              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Example: Chicken Biryani"
                style={styles.input}
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>
                Category
              </label>

              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                style={styles.input}
              >
                {categories.map(
                  (category) => (
                    <option
                      key={category}
                      value={category}
                    >
                      {category}
                    </option>
                  ),
                )}
              </select>
            </div>

            <div style={styles.field}>
              <label style={styles.label}>
                Description
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe the ingredients, taste and serving details..."
                rows={5}
                style={{
                  ...styles.input,
                  resize: "vertical",
                }}
              />
            </div>
          </section>

          <section style={styles.card}>
            <h3 style={styles.cardTitle}>
              Pricing
            </h3>

            <div style={styles.twoColumns}>
              <div style={styles.field}>
                <label style={styles.label}>
                  Original Price (₹)
                </label>

                <input
                  type="number"
                  name="price"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="199"
                  style={styles.input}
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>
                  Discount (%)
                </label>

                <input
                  type="number"
                  name="discount"
                  min="0"
                  max="100"
                  step="1"
                  value={form.discount}
                  onChange={handleChange}
                  placeholder="10"
                  style={styles.input}
                />
              </div>
            </div>

            <div style={styles.pricePreview}>
              <div>
                <span
                  style={
                    styles.previewLabel
                  }
                >
                  Customer Price
                </span>

                <strong
                  style={
                    styles.previewPrice
                  }
                >
                  ₹{finalPrice.toFixed(2)}
                </strong>
              </div>

              <span
                style={styles.discountBadge}
              >
                {Number(form.discount) ||
                  0}
                % OFF
              </span>
            </div>
          </section>

          <section style={styles.card}>
            <h3 style={styles.cardTitle}>
              Availability
            </h3>

            <label
              style={styles.checkboxRow}
            >
              <input
                type="checkbox"
                name="isAvailable"
                checked={
                  form.isAvailable
                }
                onChange={handleChange}
              />

              <span>
                Food item is currently
                available
              </span>
            </label>

            <label
              style={styles.checkboxRow}
            >
              <input
                type="checkbox"
                name="isVeg"
                checked={form.isVeg}
                onChange={handleChange}
              />

              <span>
                This is a vegetarian
                item
              </span>
            </label>
          </section>
        </div>

        <div style={styles.rightColumn}>
          <section style={styles.card}>
            <h3 style={styles.cardTitle}>
              Food Image
            </h3>

            <label
              htmlFor="food-image"
              style={styles.uploadArea}
            >
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Food preview"
                  style={
                    styles.imagePreview
                  }
                />
              ) : (
                <>
                  <div
                    style={
                      styles.uploadIcon
                    }
                  >
                    📷
                  </div>

                  <strong
                    style={
                      styles.uploadTitle
                    }
                  >
                    Upload Food Image
                  </strong>

                  <span
                    style={
                      styles.uploadText
                    }
                  >
                    PNG, JPG or WEBP
                  </span>
                </>
              )}

              <input
                id="food-image"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={
                  handleImageChange
                }
                style={
                  styles.hiddenInput
                }
              />
            </label>
          </section>

          <section style={styles.previewCard}>
            <div style={styles.previewHeader}>
              <h3
                style={
                  styles.previewCardTitle
                }
              >
                Menu Preview
              </h3>

              <span
                style={{
                  ...styles.vegIndicator,
                  backgroundColor:
                    form.isVeg
                      ? "#16A34A"
                      : "#DC2626",
                }}
              >
                {form.isVeg
                  ? "VEG"
                  : "NON-VEG"}
              </span>
            </div>

            <div style={styles.foodPreview}>
              <div
                style={
                  styles.previewImageBox
                }
              >
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Food"
                    style={
                      styles.previewImage
                    }
                  />
                ) : (
                  <span
                    style={
                      styles.placeholderEmoji
                    }
                  >
                    🍽️
                  </span>
                )}
              </div>

              <div
                style={
                  styles.previewContent
                }
              >
                <h4
                  style={
                    styles.previewFoodName
                  }
                >
                  {form.name ||
                    "Food Name"}
                </h4>

                <p
                  style={
                    styles.previewDescription
                  }
                >
                  {form.description ||
                    "Food description will appear here."}
                </p>

                <div
                  style={
                    styles.previewBottom
                  }
                >
                  <strong
                    style={
                      styles.foodPrice
                    }
                  >
                    ₹
                    {finalPrice.toFixed(
                      0,
                    )}
                  </strong>

                  {Number(
                    form.discount,
                  ) > 0 && (
                    <span
                      style={
                        styles.originalPrice
                      }
                    >
                      ₹
                      {Number(
                        form.price,
                      ).toFixed(0)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </section>

          <button
            type="submit"
            disabled={saving}
            style={{
              ...styles.submitButton,
              ...(saving
                ? styles.disabledButton
                : {}),
            }}
          >
            {saving
              ? "Adding Food..."
              : "Add Food Item"}
          </button>
        </div>
      </form>
    </div>
  );
}

const styles = {
  page: {
    maxWidth: "1200px",
    margin: "0 auto",
  },

  pageHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "20px",
  },

  title: {
    margin: 0,
    fontSize: "24px",
    fontWeight: "800",
    color: "#1F2937",
  },

  subtitle: {
    margin: "5px 0 0",
    fontSize: "13px",
    color: "#6B7280",
  },

  backButton: {
    border: "1px solid #D1D5DB",
    backgroundColor: "#FFFFFF",
    color: "#374151",
    borderRadius: "8px",
    padding: "9px 14px",
    cursor: "pointer",
    fontWeight: "600",
  },

  message: {
    borderRadius: "9px",
    padding: "12px 15px",
    marginBottom: "18px",
    fontSize: "13px",
    fontWeight: "600",
  },

  successMessage: {
    backgroundColor: "#F0FDF4",
    color: "#15803D",
    border: "1px solid #BBF7D0",
  },

  errorMessage: {
    backgroundColor: "#FEF2F2",
    color: "#B91C1C",
    border: "1px solid #FECACA",
  },

  form: {
    display: "grid",
    gridTemplateColumns:
      "minmax(0, 1.7fr) minmax(300px, 1fr)",
    gap: "20px",
    alignItems: "start",
  },

  leftColumn: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },

  rightColumn: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },

  card: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #E5E7EB",
    borderRadius: "14px",
    padding: "20px",
  },

  cardTitle: {
    margin: "0 0 18px",
    fontSize: "16px",
    fontWeight: "750",
    color: "#1F2937",
  },

  field: {
    marginBottom: "16px",
  },

  label: {
    display: "block",
    marginBottom: "7px",
    fontSize: "13px",
    fontWeight: "650",
    color: "#374151",
  },

  input: {
    width: "100%",
    boxSizing: "border-box",
    border: "1px solid #D1D5DB",
    borderRadius: "8px",
    padding: "11px 12px",
    fontSize: "13px",
    color: "#1F2937",
    backgroundColor: "#FFFFFF",
    outline: "none",
  },

  twoColumns: {
    display: "grid",
    gridTemplateColumns:
      "1fr 1fr",
    gap: "15px",
  },

  pricePreview: {
    backgroundColor: "#F8FAFC",
    border: "1px solid #E5E7EB",
    borderRadius: "10px",
    padding: "14px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },

  previewLabel: {
    display: "block",
    fontSize: "11px",
    color: "#6B7280",
    marginBottom: "3px",
  },

  previewPrice: {
    fontSize: "21px",
    color: "#1976D2",
  },

  discountBadge: {
    backgroundColor: "#DCFCE7",
    color: "#15803D",
    borderRadius: "20px",
    padding: "6px 10px",
    fontSize: "11px",
    fontWeight: "700",
  },

  checkboxRow: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
    marginBottom: "13px",
    color: "#374151",
    fontSize: "13px",
    cursor: "pointer",
  },

  uploadArea: {
    minHeight: "240px",
    border: "2px dashed #BFDBFE",
    borderRadius: "12px",
    backgroundColor: "#F8FBFF",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "15px",
    cursor: "pointer",
    overflow: "hidden",
    position: "relative",
  },

  uploadIcon: {
    fontSize: "38px",
    marginBottom: "10px",
  },

  uploadTitle: {
    color: "#1976D2",
    fontSize: "14px",
  },

  uploadText: {
    color: "#9CA3AF",
    fontSize: "11px",
    marginTop: "5px",
  },

  hiddenInput: {
    display: "none",
  },

  imagePreview: {
    width: "100%",
    height: "240px",
    objectFit: "cover",
    borderRadius: "8px",
  },

  previewCard: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #E5E7EB",
    borderRadius: "14px",
    padding: "18px",
  },

  previewHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "15px",
  },

  previewCardTitle: {
    margin: 0,
    fontSize: "15px",
    color: "#1F2937",
  },

  vegIndicator: {
    color: "#FFFFFF",
    borderRadius: "4px",
    padding: "3px 6px",
    fontSize: "9px",
    fontWeight: "800",
  },

  foodPreview: {
    border: "1px solid #E5E7EB",
    borderRadius: "10px",
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
  },

  previewImageBox: {
    height: "150px",
    backgroundColor: "#F1F5F9",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  previewImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },

  placeholderEmoji: {
    fontSize: "42px",
  },

  previewContent: {
    padding: "13px",
  },

  previewFoodName: {
    margin: 0,
    fontSize: "15px",
    fontWeight: "750",
    color: "#1F2937",
  },

  previewDescription: {
    margin: "6px 0",
    color: "#6B7280",
    fontSize: "11px",
    lineHeight: 1.5,
    minHeight: "34px",
  },

  previewBottom: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginTop: "9px",
  },

  foodPrice: {
    color: "#1976D2",
    fontSize: "16px",
  },

  originalPrice: {
    color: "#9CA3AF",
    textDecoration: "line-through",
    fontSize: "11px",
  },

  submitButton: {
    border: 0,
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    borderRadius: "9px",
    padding: "13px 18px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "750",
  },

  disabledButton: {
    opacity: 0.65,
    cursor: "not-allowed",
  },
};