import React, { useMemo, useState } from "react";

const initialFoods = [
  {
    id: 1,
    name: "Chicken Biryani",
    category: "Biryani",
    price: 250,
    discount: 10,
    rating: 4.8,
    orders: 186,
    isVeg: false,
    isAvailable: true,
  },
  {
    id: 2,
    name: "Paneer Butter Masala",
    category: "Main Course",
    price: 200,
    discount: 10,
    rating: 4.7,
    orders: 142,
    isVeg: true,
    isAvailable: true,
  },
  {
    id: 3,
    name: "Chicken 65",
    category: "Starters",
    price: 150,
    discount: 8,
    rating: 4.6,
    orders: 128,
    isVeg: false,
    isAvailable: true,
  },
  {
    id: 4,
    name: "Veg Fried Rice",
    category: "Main Course",
    price: 130,
    discount: 10,
    rating: 4.5,
    orders: 104,
    isVeg: true,
    isAvailable: true,
  },
  {
    id: 5,
    name: "Margherita Pizza",
    category: "Pizza",
    price: 220,
    discount: 15,
    rating: 4.4,
    orders: 86,
    isVeg: true,
    isAvailable: true,
  },
  {
    id: 6,
    name: "Classic Chicken Burger",
    category: "Burgers",
    price: 180,
    discount: 10,
    rating: 4.3,
    orders: 74,
    isVeg: false,
    isAvailable: false,
  },
  {
    id: 7,
    name: "Gulab Jamun",
    category: "Desserts",
    price: 90,
    discount: 5,
    rating: 4.7,
    orders: 68,
    isVeg: true,
    isAvailable: true,
  },
];

const categories = [
  "All",
  "Main Course",
  "Starters",
  "Biryani",
  "Pizza",
  "Burgers",
  "Desserts",
  "Beverages",
];

function finalPrice(price, discount) {
  return Math.round(
    price - (price * discount) / 100,
  );
}

export default function Menu() {
  const [foods, setFoods] =
    useState(initialFoods);

  const [search, setSearch] =
    useState("");

  const [category, setCategory] =
    useState("All");

  const [availability, setAvailability] =
    useState("All");

  const filteredFoods = useMemo(() => {
    return foods.filter((food) => {
      const matchesSearch =
        food.name
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesCategory =
        category === "All" ||
        food.category === category;

      const matchesAvailability =
        availability === "All" ||
        (availability === "Available" &&
          food.isAvailable) ||
        (availability === "Unavailable" &&
          !food.isAvailable);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesAvailability
      );
    });
  }, [
    foods,
    search,
    category,
    availability,
  ]);

  const toggleAvailability = (id) => {
    setFoods((current) =>
      current.map((food) =>
        food.id === id
          ? {
              ...food,
              isAvailable:
                !food.isAvailable,
            }
          : food,
      ),
    );
  };

  const deleteFood = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this food item?",
    );

    if (!confirmed) return;

    setFoods((current) =>
      current.filter(
        (food) => food.id !== id,
      ),
    );
  };

  const openEdit = (id) => {
    window.location.href = `/edit-food/${id}`;
  };

  const addFood = () => {
    window.location.href = "/add-food";
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>
            Menu
          </h2>

          <p style={styles.subtitle}>
            Manage your restaurant's food
            items, prices and availability.
          </p>
        </div>

        <button
          type="button"
          onClick={addFood}
          style={styles.addButton}
        >
          + Add Food
        </button>
      </div>

      <div style={styles.statsGrid}>
        <StatCard
          title="Total Items"
          value={foods.length}
          icon="🍽️"
        />

        <StatCard
          title="Available"
          value={
            foods.filter(
              (food) =>
                food.isAvailable,
            ).length
          }
          icon="✓"
        />

        <StatCard
          title="Unavailable"
          value={
            foods.filter(
              (food) =>
                !food.isAvailable,
            ).length
          }
          icon="×"
        />

        <StatCard
          title="Categories"
          value={categories.length - 1}
          icon="▦"
        />
      </div>

      <section style={styles.card}>
        <div style={styles.toolbar}>
          <div style={styles.searchBox}>
            <span style={styles.searchIcon}>
              🔍
            </span>

            <input
              type="text"
              value={search}
              onChange={(event) =>
                setSearch(
                  event.target.value,
                )
              }
              placeholder="Search food items..."
              style={styles.searchInput}
            />
          </div>

          <select
            value={category}
            onChange={(event) =>
              setCategory(
                event.target.value,
              )
            }
            style={styles.select}
          >
            {categories.map(
              (item) => (
                <option
                  key={item}
                  value={item}
                >
                  {item}
                </option>
              ),
            )}
          </select>

          <select
            value={availability}
            onChange={(event) =>
              setAvailability(
                event.target.value,
              )
            }
            style={styles.select}
          >
            <option value="All">
              All Status
            </option>
            <option value="Available">
              Available
            </option>
            <option value="Unavailable">
              Unavailable
            </option>
          </select>
        </div>

        <div style={styles.resultInfo}>
          <span>
            Showing{" "}
            <strong>
              {filteredFoods.length}
            </strong>{" "}
            of{" "}
            <strong>
              {foods.length}
            </strong>{" "}
            food items
          </span>
        </div>

        <div style={styles.table}>
          <div style={styles.tableHeader}>
            <span>Food Item</span>
            <span>Category</span>
            <span>Price</span>
            <span>Discount</span>
            <span>Rating</span>
            <span>Orders</span>
            <span>Status</span>
            <span>Actions</span>
          </div>

          {filteredFoods.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}>
                🔍
              </div>

              <strong>
                No food items found
              </strong>

              <span>
                Try changing your search or
                filters.
              </span>
            </div>
          ) : (
            filteredFoods.map(
              (food) => (
                <div
                  key={food.id}
                  style={styles.tableRow}
                >
                  <div style={styles.foodCell}>
                    <div
                      style={{
                        ...styles.foodImage,
                        backgroundColor:
                          food.isVeg
                            ? "#F0FDF4"
                            : "#FFF7ED",
                      }}
                    >
                      {food.isVeg
                        ? "🥗"
                        : "🍗"}
                    </div>

                    <div>
                      <strong
                        style={
                          styles.foodName
                        }
                      >
                        {food.name}
                      </strong>

                      <span
                        style={
                          styles.foodType
                        }
                      >
                        <span
                          style={{
                            ...styles.vegDot,
                            backgroundColor:
                              food.isVeg
                                ? "#16A34A"
                                : "#DC2626",
                          }}
                        />

                        {food.isVeg
                          ? "Vegetarian"
                          : "Non-Vegetarian"}
                      </span>
                    </div>
                  </div>

                  <span
                    style={
                      styles.categoryBadge
                    }
                  >
                    {food.category}
                  </span>

                  <div
                    style={
                      styles.priceCell
                    }
                  >
                    <strong>
                      ₹{food.price}
                    </strong>

                    <span>
                      ₹
                      {finalPrice(
                        food.price,
                        food.discount,
                      )}
                    </span>
                  </div>

                  <span
                    style={
                      styles.discountBadge
                    }
                  >
                    {food.discount}% OFF
                  </span>

                  <span
                    style={
                      styles.rating
                    }
                  >
                    ⭐ {food.rating}
                  </span>

                  <span
                    style={
                      styles.orders
                    }
                  >
                    {food.orders}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      toggleAvailability(
                        food.id,
                      )
                    }
                    style={{
                      ...styles.statusBadge,
                      ...(food.isAvailable
                        ? styles.available
                        : styles.unavailable),
                    }}
                  >
                    <span
                      style={
                        styles.statusDot
                      }
                    />

                    {food.isAvailable
                      ? "Available"
                      : "Unavailable"}
                  </button>

                  <div style={styles.actions}>
                    <button
                      type="button"
                      onClick={() =>
                        openEdit(food.id)
                      }
                      style={
                        styles.editButton
                      }
                      title="Edit"
                    >
                      ✎
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        deleteFood(
                          food.id,
                        )
                      }
                      style={
                        styles.deleteButton
                      }
                      title="Delete"
                    >
                      🗑
                    </button>
                  </div>
                </div>
              ),
            )
          )}
        </div>
      </section>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
}) {
  return (
    <div style={styles.statCard}>
      <div style={styles.statIcon}>
        {icon}
      </div>

      <div>
        <span style={styles.statTitle}>
          {title}
        </span>

        <strong style={styles.statValue}>
          {value}
        </strong>
      </div>
    </div>
  );
}

const styles = {
  page: {
    maxWidth: "1250px",
    margin: "0 auto",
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

  addButton: {
    border: 0,
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    borderRadius: "8px",
    padding: "10px 15px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "700",
  },

  statsGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(4, minmax(0, 1fr))",
    gap: "15px",
    marginBottom: "20px",
  },

  statCard: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    backgroundColor: "#FFFFFF",
    border: "1px solid #E5E7EB",
    borderRadius: "12px",
    padding: "15px",
  },

  statIcon: {
    width: "40px",
    height: "40px",
    borderRadius: "10px",
    backgroundColor: "#E3F2FD",
    color: "#1976D2",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "17px",
    fontWeight: "800",
  },

  statTitle: {
    display: "block",
    color: "#9CA3AF",
    fontSize: "10px",
    marginBottom: "3px",
  },

  statValue: {
    display: "block",
    color: "#1F2937",
    fontSize: "20px",
    fontWeight: "800",
  },

  card: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #E5E7EB",
    borderRadius: "14px",
    overflow: "hidden",
  },

  toolbar: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "17px",
    borderBottom:
      "1px solid #E5E7EB",
  },

  searchBox: {
    flex: 1,
    maxWidth: "400px",
    display: "flex",
    alignItems: "center",
    border: "1px solid #D1D5DB",
    borderRadius: "8px",
    backgroundColor: "#FFFFFF",
  },

  searchIcon: {
    paddingLeft: "10px",
    fontSize: "12px",
  },

  searchInput: {
    flex: 1,
    border: 0,
    outline: "none",
    padding: "10px",
    fontSize: "11px",
    color: "#374151",
  },

  select: {
    border: "1px solid #D1D5DB",
    borderRadius: "8px",
    padding: "9px 11px",
    backgroundColor: "#FFFFFF",
    color: "#374151",
    fontSize: "11px",
    outline: "none",
  },

  resultInfo: {
    padding: "12px 17px",
    color: "#9CA3AF",
    fontSize: "10px",
    borderBottom:
      "1px solid #F1F5F9",
  },

  table: {
    width: "100%",
  },

  tableHeader: {
    display: "grid",
    gridTemplateColumns:
      "2fr 1.1fr .9fr .9fr .8fr .7fr 1fr .7fr",
    gap: "10px",
    alignItems: "center",
    padding: "12px 17px",
    backgroundColor: "#F8FAFC",
    color: "#9CA3AF",
    fontSize: "9px",
    fontWeight: "800",
    textTransform: "uppercase",
  },

  tableRow: {
    display: "grid",
    gridTemplateColumns:
      "2fr 1.1fr .9fr .9fr .8fr .7fr 1fr .7fr",
    gap: "10px",
    alignItems: "center",
    padding: "13px 17px",
    borderTop:
      "1px solid #F1F5F9",
  },

  foodCell: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
    minWidth: 0,
  },

  foodImage: {
    width: "40px",
    height: "40px",
    borderRadius: "8px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "19px",
    flexShrink: 0,
  },

  foodName: {
    display: "block",
    color: "#1F2937",
    fontSize: "11px",
  },

  foodType: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    color: "#9CA3AF",
    fontSize: "8px",
    marginTop: "4px",
  },

  vegDot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
  },

  categoryBadge: {
    width: "fit-content",
    backgroundColor: "#EFF6FF",
    color: "#1976D2",
    borderRadius: "5px",
    padding: "5px 7px",
    fontSize: "8px",
    fontWeight: "700",
  },

  priceCell: {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
    color: "#1F2937",
    fontSize: "11px",
  },

  discountBadge: {
    width: "fit-content",
    backgroundColor: "#DCFCE7",
    color: "#15803D",
    borderRadius: "5px",
    padding: "5px 6px",
    fontSize: "8px",
    fontWeight: "700",
  },

  rating: {
    color: "#374151",
    fontSize: "10px",
    fontWeight: "600",
  },

  orders: {
    color: "#6B7280",
    fontSize: "10px",
  },

  statusBadge: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    width: "fit-content",
    border: 0,
    borderRadius: "20px",
    padding: "6px 8px",
    cursor: "pointer",
    fontSize: "8px",
    fontWeight: "700",
  },

  available: {
    backgroundColor: "#DCFCE7",
    color: "#15803D",
  },

  unavailable: {
    backgroundColor: "#FEE2E2",
    color: "#B91C1C",
  },

  statusDot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    backgroundColor: "currentColor",
  },

  actions: {
    display: "flex",
    gap: "5px",
  },

  editButton: {
    width: "28px",
    height: "28px",
    border: "1px solid #BFDBFE",
    backgroundColor: "#EFF6FF",
    color: "#1976D2",
    borderRadius: "6px",
    cursor: "pointer",
  },

  deleteButton: {
    width: "28px",
    height: "28px",
    border: "1px solid #FECACA",
    backgroundColor: "#FEF2F2",
    color: "#DC2626",
    borderRadius: "6px",
    cursor: "pointer",
  },

  emptyState: {
    minHeight: "220px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "7px",
    color: "#6B7280",
    fontSize: "12px",
  },

  emptyIcon: {
    fontSize: "30px",
    marginBottom: "5px",
  },
};