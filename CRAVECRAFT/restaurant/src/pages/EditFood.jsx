import React, { useState } from "react";

const initialFood = {
  name: "Chicken Biryani",
  category: "Biryani",
  description:
    "Aromatic basmati rice cooked with tender chicken, herbs and traditional spices.",
  price: "250",
  discount: "10",
  image: "",
  isVeg: false,
  isAvailable: true,
};

const categories = [
  "Main Course",
  "Starters",
  "Biryani",
  "Pizza",
  "Burgers",
  "Desserts",
  "Beverages",
];

export default function EditFood() {
  const [food, setFood] =
    useState(initialFood);

  const [saved, setSaved] =
    useState(false);

  const handleChange = (event) => {
    const { name, value } =
      event.target;

    setFood((previous) => ({
      ...previous,
      [name]: value,
    }));

    setSaved(false);
  };

  const handleToggle = (name) => {
    setFood((previous) => ({
      ...previous,
      [name]: !previous[name],
    }));

    setSaved(false);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    setSaved(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleCancel = () => {
    window.history.back();
  };

  const price =
    Number(food.price) || 0;

  const discount =
    Number(food.discount) || 0;

  const finalPrice = Math.max(
    0,
    price -
      (price * discount) / 100,
  );

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>
            Edit Food
          </h2>

          <p style={styles.subtitle}>
            Update the details of your
            menu item.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCancel}
          style={styles.backButton}
        >
          ← Back to Menu
        </button>
      </div>

      {saved && (
        <div style={styles.successMessage}>
          <span>✓</span>

          <div>
            <strong>
              Food item updated successfully
            </strong>

            <p>
              Your changes have been saved.
            </p>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        style={styles.form}
      >
        <div style={styles.mainGrid}>
          <div>
            <section style={styles.card}>
              <div style={styles.cardHeader}>
                <div>
                  <h3
                    style={styles.cardTitle}
                  >
                    Basic Information
                  </h3>

                  <p
                    style={
                      styles.cardSubtitle
                    }
                  >
                    Enter the basic details of
                    your food item.
                  </p>
                </div>
              </div>

              <div style={styles.field}>
                <label style={styles.label}>
                  Food Name
                  <span style={styles.required}>
                    *
                  </span>
                </label>

                <input
                  type="text"
                  name="name"
                  value={food.name}
                  onChange={handleChange}
                  placeholder="Enter food name"
                  required
                  style={styles.input}
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>
                  Category
                  <span style={styles.required}>
                    *
                  </span>
                </label>

                <select
                  name="category"
                  value={food.category}
                  onChange={handleChange}
                  required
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
                  value={
                    food.description
                  }
                  onChange={handleChange}
                  placeholder="Describe your food item..."
                  rows={5}
                  style={{
                    ...styles.input,
                    resize: "vertical",
                  }}
                />

                <span style={styles.helper}>
                  Give customers a clear
                  description of the dish.
                </span>
              </div>
            </section>

            <section style={styles.card}>
              <div style={styles.cardHeader}>
                <div>
                  <h3
                    style={styles.cardTitle}
                  >
                    Pricing
                  </h3>

                  <p
                    style={
                      styles.cardSubtitle
                    }
                  >
                    Set the price and discount
                    for this item.
                  </p>
                </div>
              </div>

              <div style={styles.priceGrid}>
                <div style={styles.field}>
                  <label style={styles.label}>
                    Original Price
                    <span
                      style={
                        styles.required
                      }
                    >
                      *
                    </span>
                  </label>

                  <div
                    style={
                      styles.inputWithPrefix
                    }
                  >
                    <span
                      style={
                        styles.prefix
                      }
                    >
                      ₹
                    </span>

                    <input
                      type="number"
                      name="price"
                      min="0"
                      step="0.01"
                      value={food.price}
                      onChange={
                        handleChange
                      }
                      required
                      style={
                        styles.prefixInput
                      }
                    />
                  </div>
                </div>

                <div style={styles.field}>
                  <label style={styles.label}>
                    Discount
                  </label>

                  <div
                    style={
                      styles.inputWithSuffix
                    }
                  >
                    <input
                      type="number"
                      name="discount"
                      min="0"
                      max="100"
                      step="1"
                      value={
                        food.discount
                      }
                      onChange={
                        handleChange
                      }
                      style={
                        styles.suffixInput
                      }
                    />

                    <span
                      style={
                        styles.suffix
                      }
                    >
                      %
                    </span>
                  </div>
                </div>
              </div>

              <div
                style={
                  styles.finalPriceBox
                }
              >
                <div>
                  <span
                    style={
                      styles.finalLabel
                    }
                  >
                    Customer Price
                  </span>

                  <span
                    style={
                      styles.finalHelper
                    }
                  >
                    After discount
                  </span>
                </div>

                <strong
                  style={
                    styles.finalPrice
                  }
                >
                  ₹
                  {finalPrice.toFixed(
                    2,
                  )}
                </strong>
              </div>
            </section>

            <section style={styles.card}>
              <div style={styles.cardHeader}>
                <div>
                  <h3
                    style={styles.cardTitle}
                  >
                    Food Type
                  </h3>

                  <p
                    style={
                      styles.cardSubtitle
                    }
                  >
                    Specify whether this food
                    is vegetarian.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  handleToggle("isVeg")
                }
                style={
                  styles.typeOption
                }
              >
                <div
                  style={{
                    ...styles.vegIcon,
                    backgroundColor:
                      food.isVeg
                        ? "#DCFCE7"
                        : "#F3F4F6",
                  }}
                >
                  <span
                    style={{
                      color: food.isVeg
                        ? "#16A34A"
                        : "#9CA3AF",
                    }}
                  >
                    ●
                  </span>
                </div>

                <div
                  style={
                    styles.typeInfo
                  }
                >
                  <strong>
                    Vegetarian
                  </strong>

                  <span>
                    This item contains no
                    meat or seafood.
                  </span>
                </div>

                <div
                  style={{
                    ...styles.checkbox,
                    ...(food.isVeg
                      ? styles.checked
                      : {}),
                  }}
                >
                  {food.isVeg && "✓"}
                </div>
              </button>
            </section>
          </div>

          <div>
            <section style={styles.card}>
              <div style={styles.cardHeader}>
                <div>
                  <h3
                    style={styles.cardTitle}
                  >
                    Food Image
                  </h3>

                  <p
                    style={
                      styles.cardSubtitle
                    }
                  >
                    Add an attractive image of
                    your food.
                  </p>
                </div>
              </div>

              <div
                style={
                  styles.imageUpload
                }
              >
                {food.image ? (
                  <img
                    src={food.image}
                    alt={food.name}
                    style={
                      styles.previewImage
                    }
                  />
                ) : (
                  <>
                    <div
                      style={
                        styles.uploadIcon
                      }
                    >
                      🍽️
                    </div>

                    <strong
                      style={
                        styles.uploadTitle
                      }
                    >
                      Food Image
                    </strong>

                    <span
                      style={
                        styles.uploadText
                      }
                    >
                      Upload an image URL below
                    </span>
                  </>
                )}
              </div>

              <div style={styles.field}>
                <label style={styles.label}>
                  Image URL
                </label>

                <input
                  type="url"
                  name="image"
                  value={food.image}
                  onChange={handleChange}
                  placeholder="https://example.com/food.jpg"
                  style={styles.input}
                />

                <span style={styles.helper}>
                  Use a clear, high-quality
                  image of the food.
                </span>
              </div>
            </section>

            <section style={styles.card}>
              <div style={styles.cardHeader}>
                <div>
                  <h3
                    style={styles.cardTitle}
                  >
                    Availability
                  </h3>

                  <p
                    style={
                      styles.cardSubtitle
                    }
                  >
                    Control whether customers
                    can order this item.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  handleToggle(
                    "isAvailable",
                  )
                }
                style={
                  styles.availabilityRow
                }
              >
                <div
                  style={
                    styles.availabilityIcon
                  }
                >
                  {food.isAvailable
                    ? "✓"
                    : "×"}
                </div>

                <div
                  style={
                    styles.availabilityInfo
                  }
                >
                  <strong>
                    {food.isAvailable
                      ? "Available"
                      : "Unavailable"}
                  </strong>

                  <span>
                    {food.isAvailable
                      ? "Customers can order this item."
                      : "Customers cannot order this item."}
                  </span>
                </div>

                <div
                  style={{
                    ...styles.toggle,
                    ...(food.isAvailable
                      ? styles.toggleOn
                      : styles.toggleOff),
                  }}
                >
                  <span
                    style={{
                      ...styles.toggleThumb,
                      ...(food.isAvailable
                        ? styles.thumbOn
                        : {}),
                    }}
                  />
                </div>
              </button>
            </section>

            <section style={styles.previewCard}>
              <div style={styles.previewHeader}>
                <span>
                  CUSTOMER PREVIEW
                </span>
              </div>

              <div style={styles.previewContent}>
                <div
                  style={
                    styles.previewImageBox
                  }
                >
                  {food.image ? (
                    <img
                      src={food.image}
                      alt={food.name}
                      style={
                        styles.previewFoodImage
                      }
                    />
                  ) : (
                    <span
                      style={
                        styles.previewEmoji
                      }
                    >
                      🍛
                    </span>
                  )}
                </div>

                <div
                  style={
                    styles.previewInfo
                  }
                >
                  <strong
                    style={
                      styles.previewName
                    }
                  >
                    {food.name ||
                      "Food Name"}
                  </strong>

                  <span
                    style={
                      styles.previewCategory
                    }
                  >
                    {food.category}
                  </span>

                  <p
                    style={
                      styles.previewDescription
                    }
                  >
                    {food.description ||
                      "Food description will appear here."}
                  </p>

                  <div
                    style={
                      styles.previewBottom
                    }
                  >
                    <strong
                      style={
                        styles.previewPrice
                      }
                    >
                      ₹
                      {finalPrice.toFixed(
                        0,
                      )}
                    </strong>

                    {discount > 0 && (
                      <span
                        style={
                          styles.previewDiscount
                        }
                      >
                        {discount}% OFF
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>

        <div style={styles.footerActions}>
          <button
            type="button"
            onClick={handleCancel}
            style={
              styles.cancelButton
            }
          >
            Cancel
          </button>

          <button
            type="submit"
            style={styles.saveButton}
          >
            Save Changes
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
    paddingBottom: "30px",
  },

  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "20px",
  },

  title: {
    margin: 0,
    color: "#1F2937",
    fontSize: "24px",
    fontWeight: "800",
  },

  subtitle: {
    margin: "5px 0 0",
    color: "#6B7280",
    fontSize: "13px",
  },

  backButton: {
    border: "1px solid #D1D5DB",
    backgroundColor: "#FFFFFF",
    color: "#374151",
    borderRadius: "8px",
    padding: "9px 13px",
    cursor: "pointer",
    fontSize: "11px",
    fontWeight: "600",
  },

  successMessage: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    backgroundColor: "#F0FDF4",
    border: "1px solid #BBF7D0",
    color: "#15803D",
    borderRadius: "10px",
    padding: "12px 15px",
    marginBottom: "18px",
  },

  form: {
    width: "100%",
  },

  mainGrid: {
    display: "grid",
    gridTemplateColumns:
      "minmax(0, 1.5fr) minmax(320px, 1fr)",
    gap: "20px",
  },

  card: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #E5E7EB",
    borderRadius: "14px",
    padding: "20px",
    marginBottom: "20px",
  },

  cardHeader: {
    marginBottom: "20px",
  },

  cardTitle: {
    margin: 0,
    color: "#1F2937",
    fontSize: "16px",
    fontWeight: "750",
  },

  cardSubtitle: {
    margin: "5px 0 0",
    color: "#9CA3AF",
    fontSize: "11px",
  },

  field: {
    marginBottom: "17px",
  },

  label: {
    display: "block",
    color: "#374151",
    fontSize: "12px",
    fontWeight: "700",
    marginBottom: "7px",
  },

  required: {
    color: "#DC2626",
    marginLeft: "3px",
  },

  input: {
    width: "100%",
    boxSizing: "border-box",
    border: "1px solid #D1D5DB",
    borderRadius: "8px",
    padding: "10px 11px",
    color: "#1F2937",
    backgroundColor: "#FFFFFF",
    fontSize: "12px",
    outline: "none",
    fontFamily:
      "Inter, Arial, sans-serif",
  },

  helper: {
    display: "block",
    color: "#9CA3AF",
    fontSize: "10px",
    marginTop: "5px",
  },

  priceGrid: {
    display: "grid",
    gridTemplateColumns:
      "1fr 1fr",
    gap: "14px",
  },

  inputWithPrefix: {
    display: "flex",
    alignItems: "center",
    border: "1px solid #D1D5DB",
    borderRadius: "8px",
    overflow: "hidden",
  },

  prefix: {
    paddingLeft: "11px",
    color: "#6B7280",
    fontSize: "12px",
    fontWeight: "700",
  },

  prefixInput: {
    width: "100%",
    border: 0,
    outline: "none",
    padding: "10px 8px",
    fontSize: "12px",
  },

  inputWithSuffix: {
    display: "flex",
    alignItems: "center",
    border: "1px solid #D1D5DB",
    borderRadius: "8px",
    overflow: "hidden",
  },

  suffixInput: {
    width: "100%",
    border: 0,
    outline: "none",
    padding: "10px 11px",
    fontSize: "12px",
  },

  suffix: {
    paddingRight: "11px",
    color: "#6B7280",
    fontSize: "12px",
    fontWeight: "700",
  },

  finalPriceBox: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F0F9FF",
    border: "1px solid #BAE6FD",
    borderRadius: "9px",
    padding: "13px",
  },

  finalLabel: {
    display: "block",
    color: "#0369A1",
    fontSize: "12px",
    fontWeight: "700",
  },

  finalHelper: {
    display: "block",
    color: "#7DD3FC",
    fontSize: "10px",
    marginTop: "2px",
  },

  finalPrice: {
    color: "#1976D2",
    fontSize: "20px",
  },

  typeOption: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    textAlign: "left",
    gap: "11px",
    padding: "12px",
    border: "1px solid #E5E7EB",
    backgroundColor: "#FFFFFF",
    borderRadius: "9px",
    cursor: "pointer",
  },

  vegIcon: {
    width: "36px",
    height: "36px",
    borderRadius: "8px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "13px",
  },

  typeInfo: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: "3px",
    color: "#1F2937",
    fontSize: "12px",
  },

  checkbox: {
    width: "21px",
    height: "21px",
    border: "1px solid #D1D5DB",
    borderRadius: "5px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#FFFFFF",
    fontSize: "12px",
    fontWeight: "800",
  },

  checked: {
    backgroundColor: "#16A34A",
    borderColor: "#16A34A",
  },

  imageUpload: {
    height: "210px",
    border: "2px dashed #CBD5E1",
    borderRadius: "11px",
    backgroundColor: "#F8FAFC",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "17px",
    overflow: "hidden",
  },

  uploadIcon: {
    fontSize: "42px",
    marginBottom: "8px",
  },

  uploadTitle: {
    color: "#374151",
    fontSize: "13px",
  },

  uploadText: {
    color: "#9CA3AF",
    fontSize: "10px",
    marginTop: "4px",
  },

  previewImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },

  availabilityRow: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: "11px",
    border: 0,
    backgroundColor: "#FFFFFF",
    padding: 0,
    textAlign: "left",
    cursor: "pointer",
  },

  availabilityIcon: {
    width: "38px",
    height: "38px",
    borderRadius: "9px",
    backgroundColor: "#E3F2FD",
    color: "#1976D2",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "800",
  },

  availabilityInfo: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: "3px",
    color: "#1F2937",
    fontSize: "12px",
  },

  toggle: {
    width: "42px",
    height: "23px",
    borderRadius: "20px",
    padding: "2px",
    display: "flex",
    alignItems: "center",
  },

  toggleOn: {
    backgroundColor: "#1976D2",
    justifyContent: "flex-end",
  },

  toggleOff: {
    backgroundColor: "#D1D5DB",
    justifyContent: "flex-start",
  },

  toggleThumb: {
    width: "19px",
    height: "19px",
    borderRadius: "50%",
    backgroundColor: "#FFFFFF",
  },

  thumbOn: {},

  previewCard: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #E5E7EB",
    borderRadius: "14px",
    overflow: "hidden",
    marginBottom: "20px",
  },

  previewHeader: {
    backgroundColor: "#F8FAFC",
    padding: "10px 15px",
    color: "#9CA3AF",
    fontSize: "9px",
    fontWeight: "800",
    letterSpacing: "0.5px",
  },

  previewContent: {
    display: "flex",
    padding: "14px",
    gap: "11px",
  },

  previewImageBox: {
    width: "85px",
    height: "85px",
    borderRadius: "9px",
    backgroundColor: "#E3F2FD",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    flexShrink: 0,
  },

  previewFoodImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },

  previewEmoji: {
    fontSize: "34px",
  },

  previewInfo: {
    flex: 1,
    minWidth: 0,
  },

  previewName: {
    display: "block",
    color: "#1F2937",
    fontSize: "13px",
  },

  previewCategory: {
    display: "block",
    color: "#1976D2",
    fontSize: "9px",
    marginTop: "3px",
    fontWeight: "700",
  },

  previewDescription: {
    color: "#6B7280",
    fontSize: "9px",
    lineHeight: 1.4,
    margin: "6px 0",
  },

  previewBottom: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
  },

  previewPrice: {
    color: "#1F2937",
    fontSize: "14px",
  },

  previewDiscount: {
    color: "#15803D",
    backgroundColor: "#DCFCE7",
    borderRadius: "4px",
    padding: "3px 5px",
    fontSize: "8px",
    fontWeight: "800",
  },

  footerActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    paddingTop: "4px",
  },

  cancelButton: {
    border: "1px solid #D1D5DB",
    backgroundColor: "#FFFFFF",
    color: "#374151",
    borderRadius: "8px",
    padding: "10px 18px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "600",
  },

  saveButton: {
    border: 0,
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    borderRadius: "8px",
    padding: "10px 20px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "700",
  },
};