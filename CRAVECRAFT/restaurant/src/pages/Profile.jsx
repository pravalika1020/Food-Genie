import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useRestaurant } from "../context/RestaurantContext";

function Profile() {
  const { user, logout } = useAuth();
  const { restaurant, updateRestaurant, updating } = useRestaurant();

  const [editing, setEditing] = useState(false);

  const [formData, setFormData] = useState({
    name: restaurant?.name || "",
    phone: restaurant?.phone || "",
    email: restaurant?.email || "",
    description: restaurant?.description || "",
    cuisine: Array.isArray(restaurant?.cuisines)
      ? restaurant.cuisines.join(", ")
      : restaurant?.cuisine || "",
    address: restaurant?.address?.street || restaurant?.address || "",
  });

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleEdit = () => {
    setFormData({
      name: restaurant?.name || "",
      phone: restaurant?.phone || "",
      email: restaurant?.email || "",
      description: restaurant?.description || "",
      cuisine: Array.isArray(restaurant?.cuisines)
        ? restaurant.cuisines.join(", ")
        : restaurant?.cuisine || "",
      address:
        restaurant?.address?.street ||
        restaurant?.address ||
        "",
    });

    setEditing(true);
  };

  const handleCancel = () => {
    setEditing(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      await updateRestaurant({
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        description: formData.description.trim(),
        cuisines: formData.cuisine
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        address: formData.address.trim(),
      });

      setEditing(false);
    } catch (error) {
      console.error("Failed to update restaurant:", error);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Restaurant Profile</h1>
          <p>Manage your restaurant information.</p>
        </div>

        {!editing && (
          <button
            type="button"
            className="button button--primary"
            onClick={handleEdit}
          >
            Edit Profile
          </button>
        )}
      </div>

      <div className="profile-page">
        <div className="profile-card">
          <div className="profile-card__header">
            <div className="profile-avatar">
              {(restaurant?.name || "C").charAt(0).toUpperCase()}
            </div>

            <div>
              <h2>{restaurant?.name || "CraveCraft Restaurant"}</h2>
              <p>
                {restaurant?.cuisines?.join(", ") ||
                  restaurant?.cuisine ||
                  "Food Restaurant"}
              </p>
            </div>
          </div>

          {editing ? (
            <form onSubmit={handleSubmit} className="form">
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="name">Restaurant Name</label>
                  <input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="phone">Phone</label>
                  <input
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="email">Email</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="cuisine">
                    Cuisine
                  </label>
                  <input
                    id="cuisine"
                    name="cuisine"
                    value={formData.cuisine}
                    onChange={handleChange}
                    placeholder="Indian, Chinese, Pizza"
                  />
                </div>

                <div className="form-group form-group--full">
                  <label htmlFor="address">Address</label>
                  <input
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group form-group--full">
                  <label htmlFor="description">
                    Description
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={4}
                  />
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="button button--secondary"
                  onClick={handleCancel}
                  disabled={updating}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="button button--primary"
                  disabled={updating}
                >
                  {updating ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          ) : (
            <div className="profile-details">
              <div className="profile-detail">
                <span>Restaurant Name</span>
                <strong>
                  {restaurant?.name || "Not available"}
                </strong>
              </div>

              <div className="profile-detail">
                <span>Owner</span>
                <strong>
                  {user?.name ||
                    restaurant?.owner?.name ||
                    "Restaurant Owner"}
                </strong>
              </div>

              <div className="profile-detail">
                <span>Email</span>
                <strong>
                  {restaurant?.email ||
                    user?.email ||
                    "Not available"}
                </strong>
              </div>

              <div className="profile-detail">
                <span>Phone</span>
                <strong>
                  {restaurant?.phone ||
                    user?.phone ||
                    "Not available"}
                </strong>
              </div>

              <div className="profile-detail">
                <span>Cuisine</span>
                <strong>
                  {restaurant?.cuisines?.join(", ") ||
                    restaurant?.cuisine ||
                    "Not available"}
                </strong>
              </div>

              <div className="profile-detail">
                <span>Address</span>
                <strong>
                  {restaurant?.address?.street ||
                    restaurant?.address ||
                    "Not available"}
                </strong>
              </div>

              <div className="profile-detail profile-detail--full">
                <span>Description</span>
                <strong>
                  {restaurant?.description ||
                    "No restaurant description added."}
                </strong>
              </div>
            </div>
          )}
        </div>

        <div className="profile-card profile-card--account">
          <div className="profile-card__section-header">
            <div>
              <h2>Account</h2>
              <p>Restaurant account information and access.</p>
            </div>
          </div>

          <div className="profile-account-info">
            <div>
              <span>Account Status</span>
              <strong className="status-badge status-badge--success">
                Active
              </strong>
            </div>

            <div>
              <span>Restaurant Status</span>
              <strong>
                {restaurant?.isOpen ? "Open" : "Closed"}
              </strong>
            </div>

            <div>
              <span>Approval Status</span>
              <strong>
                {restaurant?.isApproved
                  ? "Approved"
                  : "Pending"}
              </strong>
            </div>
          </div>

          <button
            type="button"
            className="button button--danger"
            onClick={logout}
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}

export default Profile;