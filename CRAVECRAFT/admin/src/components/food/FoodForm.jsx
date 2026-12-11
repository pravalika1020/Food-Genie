import { useEffect, useState } from "react";

const initialForm = {
  name: "",
  description: "",
  price: "",
  originalPrice: "",
  category: "",
  restaurant: "",
  image: "",
  isAvailable: true,
  vegetarian: false,
  preparationTime: "",
};

const FoodForm = ({
  food = null,
  categories = [],
  restaurants = [],
  onSubmit,
  onCancel,
  loading = false,
}) => {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!food) {
      setForm(initialForm);
      return;
    }

    setForm({
      name: food.name || food.title || "",
      description: food.description || "",
      price: food.price ?? "",
      originalPrice: food.originalPrice ?? "",
      category:
        food.category?._id ||
        food.category?.id ||
        food.category ||
        "",
      restaurant:
        food.restaurant?._id ||
        food.restaurant?.id ||
        food.restaurant ||
        "",
      image:
        food.image ||
        food.imageUrl ||
        "",
      isAvailable:
        food.isAvailable ??
        food.available ??
        true,
      vegetarian: Boolean(food.vegetarian),
      preparationTime:
        food.preparationTime ?? "",
    });
  }, [food]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));

    if (error) {
      setError("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.name.trim()) {
      setError("Food name is required.");
      return;
    }

    if (!form.price || Number(form.price) < 0) {
      setError("Please enter a valid price.");
      return;
    }

    if (!form.category) {
      setError("Please select a category.");
      return;
    }

    if (!form.restaurant) {
      setError("Please select a restaurant.");
      return;
    }

    const payload = {
      ...form,
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      originalPrice: form.originalPrice
        ? Number(form.originalPrice)
        : undefined,
      preparationTime: form.preparationTime
        ? Number(form.preparationTime)
        : undefined,
    };

    try {
      if (typeof onSubmit === "function") {
        await onSubmit(payload);
      }
    } catch (submitError) {
      setError(
        submitError?.response?.data?.message ||
          submitError?.message ||
          "Unable to save food item."
      );
    }
  };

  return (
    <form
      className="cc-food-form"
      onSubmit={handleSubmit}
    >
      <div className="cc-form-header">
        <div>
          <h2>
            {food ? "Edit Food" : "Add Food"}
          </h2>

          <p>
            {food
              ? "Update the food item details."
              : "Add a new food item to the menu."}
          </p>
        </div>
      </div>

      {error ? (
        <div
          className="cc-form-error"
          role="alert"
        >
          {error}
        </div>
      ) : null}

      <div className="cc-form-grid">
        <div className="cc-form-group">
          <label htmlFor="food-name">
            Food Name
          </label>

          <input
            id="food-name"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
            placeholder="Enter food name"
            required
          />
        </div>

        <div className="cc-form-group">
          <label htmlFor="food-price">
            Price
          </label>

          <input
            id="food-price"
            name="price"
            type="number"
            min="0"
            step="0.01"
            value={form.price}
            onChange={handleChange}
            placeholder="Enter price"
            required
          />
        </div>

        <div className="cc-form-group">
          <label htmlFor="food-original-price">
            Original Price
          </label>

          <input
            id="food-original-price"
            name="originalPrice"
            type="number"
            min="0"
            step="0.01"
            value={form.originalPrice}
            onChange={handleChange}
            placeholder="Optional"
          />
        </div>

        <div className="cc-form-group">
          <label htmlFor="food-preparation-time">
            Preparation Time
          </label>

          <input
            id="food-preparation-time"
            name="preparationTime"
            type="number"
            min="0"
            value={form.preparationTime}
            onChange={handleChange}
            placeholder="Minutes"
          />
        </div>

        <div className="cc-form-group">
          <label htmlFor="food-category">
            Category
          </label>

          <select
            id="food-category"
            name="category"
            value={form.category}
            onChange={handleChange}
            required
          >
            <option value="">
              Select category
            </option>

            {categories.map((category) => (
              <option
                key={category._id || category.id}
                value={category._id || category.id}
              >
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div className="cc-form-group">
          <label htmlFor="food-restaurant">
            Restaurant
          </label>

          <select
            id="food-restaurant"
            name="restaurant"
            value={form.restaurant}
            onChange={handleChange}
            required
          >
            <option value="">
              Select restaurant
            </option>

            {restaurants.map((restaurant) => (
              <option
                key={
                  restaurant._id ||
                  restaurant.id
                }
                value={
                  restaurant._id ||
                  restaurant.id
                }
              >
                {restaurant.name}
              </option>
            ))}
          </select>
        </div>

        <div className="cc-form-group cc-form-group-full">
          <label htmlFor="food-image">
            Image URL
          </label>

          <input
            id="food-image"
            name="image"
            type="url"
            value={form.image}
            onChange={handleChange}
            placeholder="https://example.com/food.jpg"
          />
        </div>

        <div className="cc-form-group cc-form-group-full">
          <label htmlFor="food-description">
            Description
          </label>

          <textarea
            id="food-description"
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe the food item"
            rows={4}
          />
        </div>

        <div className="cc-form-checkboxes">
          <label>
            <input
              type="checkbox"
              name="isAvailable"
              checked={form.isAvailable}
              onChange={handleChange}
            />
            Available
          </label>

          <label>
            <input
              type="checkbox"
              name="vegetarian"
              checked={form.vegetarian}
              onChange={handleChange}
            />
            Vegetarian
          </label>
        </div>
      </div>

      <div className="cc-form-actions">
        {typeof onCancel === "function" ? (
          <button
            type="button"
            className="cc-button cc-button-secondary"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>
        ) : null}

        <button
          type="submit"
          className="cc-button cc-button-primary"
          disabled={loading}
        >
          {loading
            ? "Saving..."
            : food
              ? "Update Food"
              : "Add Food"}
        </button>
      </div>
    </form>
  );
};

export default FoodForm;