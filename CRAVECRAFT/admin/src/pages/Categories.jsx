import { useEffect, useState } from "react";

import apiClient from "../services/api";

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState("");

  const loadCategories = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiClient.get("/categories");

      const data =
        response.data?.data ??
        response.data?.categories ??
        response.data ??
        [];

      setCategories(Array.isArray(data) ? data : []);
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          requestError?.message ||
          "Unable to load categories."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const categoryName = name.trim();

    if (!categoryName) {
      setError("Category name is required.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      await apiClient.post("/categories", {
        name: categoryName,
      });

      setName("");
      await loadCategories();
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          requestError?.message ||
          "Unable to create category."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (category) => {
    const categoryId =
      category?._id || category?.id;

    if (!categoryId) {
      return;
    }

    const confirmed = window.confirm(
      `Delete "${category.name || "this category"}"?`
    );

    if (!confirmed) {
      return;
    }

    setError("");

    try {
      await apiClient.delete(
        `/categories/${categoryId}`
      );

      setCategories((current) =>
        current.filter(
          (item) =>
            (item._id || item.id) !== categoryId
        )
      );
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          requestError?.message ||
          "Unable to delete category."
      );
    }
  };

  return (
    <div className="cc-page">
      <div className="cc-page-header">
        <div>
          <h1>Categories</h1>
          <p>
            Manage food categories available on
            CraveCraft.
          </p>
        </div>

        <button
          type="button"
          className="cc-button cc-button-secondary"
          onClick={loadCategories}
          disabled={loading}
        >
          Refresh
        </button>
      </div>

      {error ? (
        <div
          className="cc-form-error"
          role="alert"
        >
          {error}
        </div>
      ) : null}

      <div className="cc-content-card">
        <div className="cc-content-card-header">
          <div>
            <h2>Add Category</h2>
            <p>
              Create a new category for food items.
            </p>
          </div>
        </div>

        <form
          className="cc-form"
          onSubmit={handleSubmit}
        >
          <div className="cc-form-group">
            <label htmlFor="category-name">
              Category Name
            </label>

            <input
              id="category-name"
              type="text"
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              placeholder="e.g. Biryani"
              maxLength={100}
            />
          </div>

          <div className="cc-form-actions">
            <button
              type="submit"
              className="cc-button cc-button-primary"
              disabled={saving}
            >
              {saving
                ? "Adding..."
                : "Add Category"}
            </button>
          </div>
        </form>
      </div>

      <div className="cc-content-card">
        <div className="cc-content-card-header">
          <div>
            <h2>All Categories</h2>
            <p>
              {categories.length} categor
              {categories.length === 1
                ? "y"
                : "ies"}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="cc-page-loading">
            Loading categories...
          </div>
        ) : categories.length === 0 ? (
          <div className="cc-page-empty">
            No categories found.
          </div>
        ) : (
          <div className="cc-category-list">
            {categories.map((category) => {
              const categoryId =
                category._id || category.id;

              return (
                <div
                  className="cc-category-item"
                  key={categoryId}
                >
                  <div>
                    <strong>
                      {category.name ||
                        "Unnamed Category"}
                    </strong>

                    {category.description ? (
                      <p>
                        {category.description}
                      </p>
                    ) : null}
                  </div>

                  <button
                    type="button"
                    className="cc-button cc-button-danger"
                    onClick={() =>
                      handleDelete(category)
                    }
                  >
                    Delete
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Categories;