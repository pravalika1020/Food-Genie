import { useEffect, useState } from "react";

const initialForm = {
  name: "",
  description: "",
  email: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  pincode: "",
  cuisine: "",
  image: "",
  deliveryTime: "",
  minimumOrder: "",
  isOpen: true,
};

const RestaurantForm = ({
  restaurant = null,
  onSubmit,
  onCancel,
  loading = false,
}) => {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!restaurant) {
      setForm(initialForm);
      return;
    }

    const address =
      typeof restaurant.address === "object"
        ? restaurant.address
        : {};

    setForm({
      name:
        restaurant.name ||
        restaurant.restaurantName ||
        "",
      description:
        restaurant.description || "",
      email:
        restaurant.email ||
        restaurant.contactEmail ||
        "",
      phone:
        restaurant.phone ||
        restaurant.mobile ||
        restaurant.contactPhone ||
        "",
      addressLine1:
        address.addressLine1 ||
        restaurant.addressLine1 ||
        "",
      addressLine2:
        address.addressLine2 ||
        restaurant.addressLine2 ||
        "",
      city:
        address.city ||
        restaurant.city ||
        "",
      state:
        address.state ||
        restaurant.state ||
        "",
      pincode:
        address.pincode ||
        address.postalCode ||
        restaurant.pincode ||
        "",
      cuisine: Array.isArray(
        restaurant.cuisines
      )
        ? restaurant.cuisines.join(", ")
        : restaurant.cuisine ||
          restaurant.cuisineType ||
          "",
      image:
        restaurant.image ||
        restaurant.imageUrl ||
        restaurant.logo ||
        "",
      deliveryTime:
        restaurant.deliveryTime ?? "",
      minimumOrder:
        restaurant.minimumOrder ?? "",
      isOpen:
        restaurant.isOpen ??
        true,
    });
  }, [restaurant]);

  const handleChange = (event) => {
    const {
      name,
      value,
      type,
      checked,
    } = event.target;

    setForm((current) => ({
      ...current,
      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));

    if (error) {
      setError("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.name.trim()) {
      setError(
        "Restaurant name is required."
      );
      return;
    }

    if (!form.phone.trim()) {
      setError(
        "Restaurant phone number is required."
      );
      return;
    }

    if (!form.addressLine1.trim()) {
      setError(
        "Restaurant address is required."
      );
      return;
    }

    if (!form.city.trim()) {
      setError("City is required.");
      return;
    }

    if (!form.state.trim()) {
      setError("State is required.");
      return;
    }

    if (!form.pincode.trim()) {
      setError("Pincode is required.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      description:
        form.description.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      address: {
        addressLine1:
          form.addressLine1.trim(),
        addressLine2:
          form.addressLine2.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        pincode: form.pincode.trim(),
      },
      cuisine: form.cuisine
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      image: form.image.trim(),
      deliveryTime: form.deliveryTime
        ? Number(form.deliveryTime)
        : undefined,
      minimumOrder: form.minimumOrder
        ? Number(form.minimumOrder)
        : undefined,
      isOpen: form.isOpen,
    };

    try {
      if (typeof onSubmit === "function") {
        await onSubmit(payload);
      }
    } catch (submitError) {
      setError(
        submitError?.response?.data
          ?.message ||
          submitError?.message ||
          "Unable to save restaurant."
      );
    }
  };

  return (
    <form
      className="cc-restaurant-form"
      onSubmit={handleSubmit}
    >
      <div className="cc-form-header">
        <div>
          <h2>
            {restaurant
              ? "Edit Restaurant"
              : "Add Restaurant"}
          </h2>

          <p>
            {restaurant
              ? "Update restaurant information."
              : "Add a new restaurant to CraveCraft."}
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
          <label htmlFor="restaurant-name">
            Restaurant Name
          </label>

          <input
            id="restaurant-name"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
            placeholder="Enter restaurant name"
            required
          />
        </div>

        <div className="cc-form-group">
          <label htmlFor="restaurant-phone">
            Phone
          </label>

          <input
            id="restaurant-phone"
            name="phone"
            type="tel"
            value={form.phone}
            onChange={handleChange}
            placeholder="Enter phone number"
            required
          />
        </div>

        <div className="cc-form-group">
          <label htmlFor="restaurant-email">
            Email
          </label>

          <input
            id="restaurant-email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="restaurant@example.com"
          />
        </div>

        <div className="cc-form-group">
          <label htmlFor="restaurant-cuisine">
            Cuisine
          </label>

          <input
            id="restaurant-cuisine"
            name="cuisine"
            type="text"
            value={form.cuisine}
            onChange={handleChange}
            placeholder="Indian, Chinese, Fast Food"
          />
        </div>

        <div className="cc-form-group">
          <label htmlFor="restaurant-delivery-time">
            Delivery Time
          </label>

          <input
            id="restaurant-delivery-time"
            name="deliveryTime"
            type="number"
            min="0"
            value={form.deliveryTime}
            onChange={handleChange}
            placeholder="Minutes"
          />
        </div>

        <div className="cc-form-group">
          <label htmlFor="restaurant-minimum-order">
            Minimum Order
          </label>

          <input
            id="restaurant-minimum-order"
            name="minimumOrder"
            type="number"
            min="0"
            step="0.01"
            value={form.minimumOrder}
            onChange={handleChange}
            placeholder="₹0"
          />
        </div>

        <div className="cc-form-group cc-form-group-full">
          <label htmlFor="restaurant-image">
            Image URL
          </label>

          <input
            id="restaurant-image"
            name="image"
            type="url"
            value={form.image}
            onChange={handleChange}
            placeholder="https://example.com/restaurant.jpg"
          />
        </div>

        <div className="cc-form-group cc-form-group-full">
          <label htmlFor="restaurant-address-line-1">
            Address Line 1
          </label>

          <input
            id="restaurant-address-line-1"
            name="addressLine1"
            type="text"
            value={form.addressLine1}
            onChange={handleChange}
            placeholder="Building / street address"
            required
          />
        </div>

        <div className="cc-form-group cc-form-group-full">
          <label htmlFor="restaurant-address-line-2">
            Address Line 2
          </label>

          <input
            id="restaurant-address-line-2"
            name="addressLine2"
            type="text"
            value={form.addressLine2}
            onChange={handleChange}
            placeholder="Area / landmark"
          />
        </div>

        <div className="cc-form-group">
          <label htmlFor="restaurant-city">
            City
          </label>

          <input
            id="restaurant-city"
            name="city"
            type="text"
            value={form.city}
            onChange={handleChange}
            placeholder="City"
            required
          />
        </div>

        <div className="cc-form-group">
          <label htmlFor="restaurant-state">
            State
          </label>

          <input
            id="restaurant-state"
            name="state"
            type="text"
            value={form.state}
            onChange={handleChange}
            placeholder="State"
            required
          />
        </div>

        <div className="cc-form-group">
          <label htmlFor="restaurant-pincode">
            Pincode
          </label>

          <input
            id="restaurant-pincode"
            name="pincode"
            type="text"
            inputMode="numeric"
            value={form.pincode}
            onChange={handleChange}
            placeholder="Pincode"
            required
          />
        </div>

        <div className="cc-form-checkboxes">
          <label>
            <input
              type="checkbox"
              name="isOpen"
              checked={form.isOpen}
              onChange={handleChange}
            />
            Restaurant is open
          </label>
        </div>

        <div className="cc-form-group cc-form-group-full">
          <label htmlFor="restaurant-description">
            Description
          </label>

          <textarea
            id="restaurant-description"
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe the restaurant"
            rows={4}
          />
        </div>
      </div>

      <div className="cc-form-actions">
        {typeof onCancel ===
        "function" ? (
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
            : restaurant
              ? "Update Restaurant"
              : "Add Restaurant"}
        </button>
      </div>
    </form>
  );
};

export default RestaurantForm;