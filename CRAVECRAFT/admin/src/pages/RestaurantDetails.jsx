import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import apiClient from "../services/api";

const RestaurantDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");

  const loadRestaurant = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiClient.get(
        `/admin/restaurants/${id}`
      );

      const data =
        response.data?.data ??
        response.data?.restaurant ??
        response.data;

      setRestaurant(data || null);
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          requestError?.message ||
          "Unable to load restaurant details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      loadRestaurant();
    }
  }, [id]);

  const getName = () =>
    restaurant?.name ||
    restaurant?.restaurantName ||
    "Unnamed Restaurant";

  const getOwnerName = () =>
    restaurant?.owner?.name ||
    restaurant?.ownerName ||
    restaurant?.restaurantOwner?.name ||
    "-";

  const getPhone = () =>
    restaurant?.phone ||
    restaurant?.mobile ||
    restaurant?.contactNumber ||
    "-";

  const getEmail = () =>
    restaurant?.email ||
    restaurant?.owner?.email ||
    "-";

  const getAddress = () => {
    if (typeof restaurant?.address === "string") {
      return restaurant.address;
    }

    if (restaurant?.address) {
      return [
        restaurant.address.line1,
        restaurant.address.line2,
        restaurant.address.area,
        restaurant.address.city,
        restaurant.address.state,
        restaurant.address.pincode,
        restaurant.address.postalCode,
      ]
        .filter(Boolean)
        .join(", ");
    }

    return [
      restaurant?.area,
      restaurant?.city,
      restaurant?.state,
      restaurant?.pincode,
    ]
      .filter(Boolean)
      .join(", ") || "-";
  };

  const getStatus = () =>
    restaurant?.status ||
    (restaurant?.isActive
      ? "Active"
      : "Inactive");

  const getRating = () =>
    restaurant?.rating ??
    restaurant?.averageRating ??
    0;

  const getCuisine = () => {
    if (Array.isArray(restaurant?.cuisines)) {
      return restaurant.cuisines.join(", ");
    }

    return (
      restaurant?.cuisine ||
      restaurant?.cuisineType ||
      "-"
    );
  };

  const getDeliveryFee = () =>
    restaurant?.deliveryFee ??
    restaurant?.deliveryCharges ??
    0;

  const getMinimumOrder = () =>
    restaurant?.minimumOrderAmount ??
    restaurant?.minOrderAmount ??
    0;

  const formatCurrency = (value) =>
    `₹${Number(value || 0).toLocaleString(
      "en-IN"
    )}`;

  const formatDate = (value) => {
    if (!value) {
      return "-";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "-";
    }

    return date.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const updateStatus = async (status) => {
    if (!id) {
      return;
    }

    setUpdating(true);
    setError("");

    try {
      const response = await apiClient.patch(
        `/admin/restaurants/${id}/status`,
        {
          status,
        }
      );

      const updatedRestaurant =
        response.data?.data ??
        response.data?.restaurant;

      if (updatedRestaurant) {
        setRestaurant(updatedRestaurant);
      } else {
        await loadRestaurant();
      }
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          requestError?.message ||
          "Unable to update restaurant status."
      );
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="cc-page">
        <div className="cc-page-loading">
          Loading restaurant details...
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="cc-page">
        <div className="cc-page-header">
          <div>
            <h1>Restaurant Details</h1>
            <p>
              Restaurant information could not be
              found.
            </p>
          </div>

          <button
            type="button"
            className="cc-button cc-button-secondary"
            onClick={() => navigate("/restaurants")}
          >
            Back to Restaurants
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
      </div>
    );
  }

  const status = getStatus();

  return (
    <div className="cc-page">
      <div className="cc-page-header">
        <div>
          <button
            type="button"
            className="cc-button cc-button-secondary"
            onClick={() => navigate("/restaurants")}
          >
            ← Back
          </button>

          <h1>{getName()}</h1>

          <p>
            View restaurant profile, owner,
            operational and business details.
          </p>
        </div>

        <div className="cc-page-actions">
          <button
            type="button"
            className="cc-button cc-button-secondary"
            onClick={loadRestaurant}
            disabled={loading || updating}
          >
            Refresh
          </button>

          {String(status).toLowerCase() ===
          "active" ? (
            <button
              type="button"
              className="cc-button cc-button-danger"
              onClick={() =>
                updateStatus("inactive")
              }
              disabled={updating}
            >
              {updating
                ? "Updating..."
                : "Deactivate"}
            </button>
          ) : (
            <button
              type="button"
              className="cc-button cc-button-primary"
              onClick={() =>
                updateStatus("active")
              }
              disabled={updating}
            >
              {updating
                ? "Updating..."
                : "Activate"}
            </button>
          )}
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

      <div className="cc-dashboard-grid">
        <div className="cc-stat-card">
          <span>Rating</span>
          <strong>
            ⭐ {Number(getRating()).toFixed(1)}
          </strong>
        </div>

        <div className="cc-stat-card">
          <span>Delivery Fee</span>
          <strong>
            {formatCurrency(getDeliveryFee())}
          </strong>
        </div>

        <div className="cc-stat-card">
          <span>Minimum Order</span>
          <strong>
            {formatCurrency(getMinimumOrder())}
          </strong>
        </div>

        <div className="cc-stat-card">
          <span>Status</span>
          <strong>{status}</strong>
        </div>
      </div>

      <div className="cc-content-card">
        <div className="cc-content-card-header">
          <div>
            <h2>Restaurant Information</h2>
            <p>
              Basic information registered with
              CraveCraft.
            </p>
          </div>
        </div>

        <div className="cc-details-grid">
          <div>
            <span>Restaurant Name</span>
            <strong>{getName()}</strong>
          </div>

          <div>
            <span>Owner</span>
            <strong>{getOwnerName()}</strong>
          </div>

          <div>
            <span>Phone</span>
            <strong>{getPhone()}</strong>
          </div>

          <div>
            <span>Email</span>
            <strong>{getEmail()}</strong>
          </div>

          <div>
            <span>Cuisine</span>
            <strong>{getCuisine()}</strong>
          </div>

          <div>
            <span>Status</span>
            <strong>{status}</strong>
          </div>

          <div className="cc-details-wide">
            <span>Address</span>
            <strong>{getAddress()}</strong>
          </div>

          <div>
            <span>Created</span>
            <strong>
              {formatDate(
                restaurant.createdAt
              )}
            </strong>
          </div>

          <div>
            <span>Last Updated</span>
            <strong>
              {formatDate(
                restaurant.updatedAt
              )}
            </strong>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RestaurantDetails;