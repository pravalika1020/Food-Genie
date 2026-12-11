import React, { useState } from "react";

const initialCategories = [
  {
    id: 1,
    name: "Main Course",
    description: "Rice, curries and complete meals",
    items: 24,
    status: "Active",
  },
  {
    id: 2,
    name: "Starters",
    description: "Delicious starters and appetizers",
    items: 16,
    status: "Active",
  },
  {
    id: 3,
    name: "Biryani",
    description: "Traditional rice and biryani dishes",
    items: 12,
    status: "Active",
  },
  {
    id: 4,
    name: "Pizza",
    description: "Freshly prepared pizzas",
    items: 9,
    status: "Active",
  },
  {
    id: 5,
    name: "Burgers",
    description: "Burgers and loaded meals",
    items: 8,
    status: "Active",
  },
  {
    id: 6,
    name: "Desserts",
    description: "Sweet dishes and desserts",
    items: 11,
    status: "Active",
  },
  {
    id: 7,
    name: "Beverages",
    description: "Cold drinks, juices and shakes",
    items: 14,
    status: "Active",
  },
];

export default function Categories() {
  const [categories, setCategories] =
    useState(initialCategories);

  const [search, setSearch] = useState("");

  const [showForm, setShowForm] =
    useState(false);

  const [editingCategory, setEditingCategory] =
    useState(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
  });

  const filteredCategories =
    categories.filter((category) => {
      const value =
        `${category.name} ${category.description}`.toLowerCase();

      return value.includes(
        search.toLowerCase(),
      );
    });

  const openAddForm = () => {
    setEditingCategory(null);

    setForm({
      name: "",
      description: "",
    });

    setShowForm(true);
  };

  const openEditForm = (category) => {
    setEditingCategory(category);

    setForm({
      name: category.name,
      description: category.description,
    });

    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingCategory(null);
  };

  const handleChange = (event) => {
    const { name, value } =
      event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const name =
      form.name.trim();

    const description =
      form.description.trim();

    if (!name) {
      return;
    }

    if (editingCategory) {
      setCategories((previous) =>
        previous.map((category) =>
          category.id ===
          editingCategory.id
            ? {
                ...category,
                name,
                description,
              }
            : category,
        ),
      );
    } else {
      setCategories((previous) => [
        ...previous,
        {
          id: Date.now(),
          name,
          description,
          items: 0,
          status: "Active",
        },
      ]);
    }

    closeForm();
  };

  const handleDelete = (category) => {
    const confirmed =
      window.confirm(
        `Delete "${category.name}" category?`,
      );

    if (!confirmed) {
      return;
    }

    setCategories((previous) =>
      previous.filter(
        (item) =>
          item.id !== category.id,
      ),
    );
  };

  const toggleStatus = (category) => {
    setCategories((previous) =>
      previous.map((item) =>
        item.id === category.id
          ? {
              ...item,
              status:
                item.status === "Active"
                  ? "Inactive"
                  : "Active",
            }
          : item,
      ),
    );
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>
            Categories
          </h2>

          <p style={styles.subtitle}>
            Organize your restaurant menu
            into categories.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          style={styles.addButton}
        >
          + Add Category
        </button>
      </div>

      <div style={styles.summaryGrid}>
        <div style={styles.summaryCard}>
          <div style={styles.summaryIcon}>
            📂
          </div>

          <div>
            <span style={styles.summaryLabel}>
              Total Categories
            </span>

            <strong style={styles.summaryValue}>
              {categories.length}
            </strong>
          </div>
        </div>

        <div style={styles.summaryCard}>
          <div style={styles.summaryIcon}>
            🍽️
          </div>

          <div>
            <span style={styles.summaryLabel}>
              Menu Items
            </span>

            <strong style={styles.summaryValue}>
              {categories.reduce(
                (total, category) =>
                  total + category.items,
                0,
              )}
            </strong>
          </div>
        </div>

        <div style={styles.summaryCard}>
          <div style={styles.summaryIcon}>
            ✅
          </div>

          <div>
            <span style={styles.summaryLabel}>
              Active Categories
            </span>

            <strong style={styles.summaryValue}>
              {
                categories.filter(
                  (category) =>
                    category.status ===
                    "Active",
                ).length
              }
            </strong>
          </div>
        </div>
      </div>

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
            placeholder="Search categories..."
            style={styles.searchInput}
          />
        </div>

        <span style={styles.resultText}>
          {filteredCategories.length}{" "}
          categories
        </span>
      </div>

      <div style={styles.card}>
        <div style={styles.tableHeader}>
          <span>Category</span>
          <span>Items</span>
          <span>Status</span>
          <span>Actions</span>
        </div>

        {filteredCategories.length ===
        0 ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>
              📂
            </div>

            <h3 style={styles.emptyTitle}>
              No categories found
            </h3>

            <p style={styles.emptyText}>
              Try another search or create
              a new category.
            </p>
          </div>
        ) : (
          filteredCategories.map(
            (category) => (
              <div
                key={category.id}
                style={styles.categoryRow}
              >
                <div
                  style={
                    styles.categoryInfo
                  }
                >
                  <div
                    style={
                      styles.categoryIcon
                    }
                  >
                    🍽️
                  </div>

                  <div>
                    <strong
                      style={
                        styles.categoryName
                      }
                    >
                      {category.name}
                    </strong>

                    <p
                      style={
                        styles.categoryDescription
                      }
                    >
                      {category.description}
                    </p>
                  </div>
                </div>

                <div
                  style={styles.itemCount}
                >
                  {category.items}
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() =>
                      toggleStatus(
                        category,
                      )
                    }
                    style={{
                      ...styles.statusButton,
                      ...(category.status ===
                      "Active"
                        ? styles.activeStatus
                        : styles.inactiveStatus),
                    }}
                  >
                    {category.status}
                  </button>
                </div>

                <div
                  style={styles.actions}
                >
                  <button
                    type="button"
                    onClick={() =>
                      openEditForm(
                        category,
                      )
                    }
                    style={
                      styles.editButton
                    }
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleDelete(
                        category,
                      )
                    }
                    style={
                      styles.deleteButton
                    }
                  >
                    Delete
                  </button>
                </div>
              </div>
            ),
          )
        )}
      </div>

      {showForm && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <div>
                <h3
                  style={
                    styles.modalTitle
                  }
                >
                  {editingCategory
                    ? "Edit Category"
                    : "Add Category"}
                </h3>

                <p
                  style={
                    styles.modalSubtitle
                  }
                >
                  {editingCategory
                    ? "Update category details."
                    : "Create a new menu category."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                style={
                  styles.closeButton
                }
              >
                ×
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
            >
              <div style={styles.field}>
                <label style={styles.label}>
                  Category Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Example: Biryani"
                  autoFocus
                  style={styles.input}
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>
                  Description
                </label>

                <textarea
                  name="description"
                  value={
                    form.description
                  }
                  onChange={handleChange}
                  placeholder="Describe this category..."
                  rows={4}
                  style={{
                    ...styles.input,
                    resize: "vertical",
                  }}
                />
              </div>

              <div
                style={
                  styles.modalActions
                }
              >
                <button
                  type="button"
                  onClick={closeForm}
                  style={
                    styles.cancelButton
                  }
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  style={
                    styles.saveButton
                  }
                >
                  {editingCategory
                    ? "Save Changes"
                    : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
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
    marginBottom: "22px",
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

  addButton: {
    border: 0,
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    borderRadius: "9px",
    padding: "11px 17px",
    fontSize: "13px",
    fontWeight: "700",
    cursor: "pointer",
  },

  summaryGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(3, minmax(0, 1fr))",
    gap: "16px",
    marginBottom: "20px",
  },

  summaryCard: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #E5E7EB",
    borderRadius: "13px",
    padding: "17px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },

  summaryIcon: {
    width: "42px",
    height: "42px",
    borderRadius: "10px",
    backgroundColor: "#E3F2FD",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "19px",
  },

  summaryLabel: {
    display: "block",
    color: "#6B7280",
    fontSize: "11px",
    marginBottom: "4px",
  },

  summaryValue: {
    display: "block",
    color: "#1F2937",
    fontSize: "21px",
  },

  toolbar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "14px",
  },

  searchBox: {
    width: "320px",
    height: "40px",
    border: "1px solid #D1D5DB",
    borderRadius: "8px",
    backgroundColor: "#FFFFFF",
    display: "flex",
    alignItems: "center",
    padding: "0 11px",
  },

  searchIcon: {
    fontSize: "13px",
    marginRight: "8px",
  },

  searchInput: {
    flex: 1,
    border: 0,
    outline: "none",
    fontSize: "12px",
    color: "#1F2937",
  },

  resultText: {
    color: "#6B7280",
    fontSize: "11px",
  },

  card: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #E5E7EB",
    borderRadius: "14px",
    overflow: "hidden",
  },

  tableHeader: {
    display: "grid",
    gridTemplateColumns:
      "minmax(300px, 2fr) 100px 130px 170px",
    alignItems: "center",
    padding: "13px 18px",
    backgroundColor: "#F8FAFC",
    color: "#6B7280",
    fontSize: "11px",
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: "0.3px",
  },

  categoryRow: {
    display: "grid",
    gridTemplateColumns:
      "minmax(300px, 2fr) 100px 130px 170px",
    alignItems: "center",
    padding: "15px 18px",
    borderTop:
      "1px solid #F1F5F9",
  },

  categoryInfo: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },

  categoryIcon: {
    width: "42px",
    height: "42px",
    borderRadius: "10px",
    backgroundColor: "#F1F5F9",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "18px",
  },

  categoryName: {
    display: "block",
    color: "#1F2937",
    fontSize: "13px",
  },

  categoryDescription: {
    margin: "4px 0 0",
    color: "#9CA3AF",
    fontSize: "10px",
  },

  itemCount: {
    color: "#374151",
    fontSize: "13px",
    fontWeight: "700",
  },

  statusButton: {
    border: 0,
    borderRadius: "20px",
    padding: "5px 10px",
    fontSize: "10px",
    fontWeight: "700",
    cursor: "pointer",
  },

  activeStatus: {
    backgroundColor: "#DCFCE7",
    color: "#15803D",
  },

  inactiveStatus: {
    backgroundColor: "#F3F4F6",
    color: "#6B7280",
  },

  actions: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
  },

  editButton: {
    border: "1px solid #BFDBFE",
    backgroundColor: "#EFF6FF",
    color: "#1976D2",
    borderRadius: "7px",
    padding: "6px 10px",
    fontSize: "10px",
    fontWeight: "700",
    cursor: "pointer",
  },

  deleteButton: {
    border: "1px solid #FECACA",
    backgroundColor: "#FEF2F2",
    color: "#DC2626",
    borderRadius: "7px",
    padding: "6px 10px",
    fontSize: "10px",
    fontWeight: "700",
    cursor: "pointer",
  },

  emptyState: {
    padding: "65px 20px",
    textAlign: "center",
  },

  emptyIcon: {
    fontSize: "40px",
    marginBottom: "10px",
  },

  emptyTitle: {
    margin: 0,
    color: "#1F2937",
    fontSize: "16px",
  },

  emptyText: {
    margin: "6px 0 0",
    color: "#9CA3AF",
    fontSize: "12px",
  },

  overlay: {
    position: "fixed",
    inset: 0,
    backgroundColor:
      "rgba(15, 23, 42, 0.45)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    zIndex: 100,
  },

  modal: {
    width: "100%",
    maxWidth: "480px",
    backgroundColor: "#FFFFFF",
    borderRadius: "15px",
    padding: "22px",
    boxShadow:
      "0 20px 50px rgba(0,0,0,0.15)",
  },

  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "22px",
  },

  modalTitle: {
    margin: 0,
    color: "#1F2937",
    fontSize: "18px",
  },

  modalSubtitle: {
    margin: "5px 0 0",
    color: "#6B7280",
    fontSize: "11px",
  },

  closeButton: {
    border: 0,
    background: "transparent",
    color: "#6B7280",
    fontSize: "25px",
    lineHeight: 1,
    cursor: "pointer",
  },

  field: {
    marginBottom: "17px",
  },

  label: {
    display: "block",
    marginBottom: "7px",
    color: "#374151",
    fontSize: "12px",
    fontWeight: "700",
  },

  input: {
    width: "100%",
    boxSizing: "border-box",
    border: "1px solid #D1D5DB",
    borderRadius: "8px",
    padding: "10px 11px",
    fontSize: "12px",
    color: "#1F2937",
    outline: "none",
    fontFamily:
      "Inter, Arial, sans-serif",
  },

  modalActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "9px",
    marginTop: "22px",
  },

  cancelButton: {
    border: "1px solid #D1D5DB",
    backgroundColor: "#FFFFFF",
    color: "#374151",
    borderRadius: "8px",
    padding: "10px 15px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "600",
  },

  saveButton: {
    border: 0,
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    borderRadius: "8px",
    padding: "10px 15px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "700",
  },
};