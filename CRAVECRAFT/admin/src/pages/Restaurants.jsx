import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import apiClient from "../services/api";

const Restaurants = () => {
  const navigate = useNavigate();

  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");

  const loadRestaurants = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiClient.get(
        "/admin/restaurants"
      );

      const data =
        response.data?.data ??
        response.data?.restaurants ??
        response.data ??
        [];

      setRestaurants(
        Array.isArray(data) ? data : []
      );
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          requestError?.message ||
          "Unable to load restaurants."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRestaurants();
  }, []);

  const getName = (restaurant) =>
    restaurant.name ||
    restaurant.restaurantName ||
    "Unnamed Restaurant";

  const getOwner = (restaurant) =>
    restaurant.owner?.name ||
    restaurant.ownerName ||
    restaurant.restaurantOwner?.name ||
    "-";

  const getPhone = (restaurant) =>
    restaurant.phone ||
    restaurant.mobile ||
    restaurant.contactNumber ||
    "-";

  const getCuisine = (restaurant) => {
    if (Array.isArray(restaurant.cuisines)) {
      return restaurant.cuisines.join(", ");
    }

    return (
      restaurant.cuisine ||
      restaurant.cuisineType ||
      "-"
    );
  };

  const getRating = (restaurant) =>
    restaurant.rating ??
    restaurant.averageRating ??
    0;

  const getStatus = (restaurant) =>
    restaurant.status ||
    (restaurant.isActive
      ? "Active"
      : "Inactive");

  const getLocation = (restaurant) => {
    if (typeof restaurant.address === "string") {
      return restaurant.address;
    }

    if (restaurant.address) {
      return [
        restaurant.address.area,
        restaurant.address.city,
        restaurant.address.state,
      ]
        .filter(Boolean)
        .join(", ");
    }

    return [
      restaurant.area,
      restaurant.city,
      restaurant.state,
    ]
      .filter(Boolean)
      .join(", ") || "-";
  };

  const getStatusClass = (status) =>
    String(status)
      .toLowerCase()
      .replace(/\s+/g, "-");

  const filteredRestaurants = useMemo(() => {
    const normalizedSearch =
      search.trim().toLowerCase();

    return restaurants.filter((restaurant) => {
      const status = String(
        getStatus(restaurant)
      ).toLowerCase();

      const matchesStatus =
        statusFilter === "all" ||
        status === statusFilter;

      if (!normalizedSearch) {
        return matchesStatus;
      }

      const searchableText = [
        getName(restaurant),
        getOwner(restaurant),
        getPhone(restaurant),
        getCuisine(restaurant),
        getLocation(restaurant),
      ]
        .join(" ")
        .toLowerCase();

      return (
        matchesStatus &&
        searchableText.includes(
          normalizedSearch
        )
      );
    });
  }, [
    restaurants,
    search,
    statusFilter,
  ]);

  const updateStatus = async (
    restaurant,
    status
  ) => {
    const id =
      restaurant._id ||
      restaurant.id;

    if (!id) {
      return;
    }

    try {
      await apiClient.patch(
        `/admin/restaurants/${id}/status`,
        { status }
      );

      setRestaurants((current) =>
        current.map((item) =>
          (item._id || item.id) === id
            ? {
                ...item,
                status,
                isActive: status === "active",
              }
            : item
        )
      );
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          requestError?.message ||
          "Unable to update restaurant status."
      );
    }
  };

  return (
    <div className="cc-page">
      <div className="cc-page-header">
        <div>
          <h1>Restaurants</h1>
          <p>
            Manage restaurants registered on
            CraveCraft.
          </p>
        </div>

        <button
          type="button"
          className="cc-button cc-button-secondary"
          onClick={loadRestaurants}
          disabled={loading}
        >
          {loading ? "Loading..." : "Refresh"}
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
            <h2>Restaurant List</h2>
            <p>
              Showing{" "}
              {filteredRestaurants.length} of{" "}
              {restaurants.length} restaurants
            </p>
          </div>
        </div>

        <div className="cc-page-toolbar">
          <input
            type="search"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search restaurant, owner or cuisine..."
            aria-label="Search restaurants"
          />

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
            aria-label="Filter restaurants by status"
          >
            <option value="all">
              All Statuses
            </option>
            <option value="active">
              Active
            </option>
            <option value="inactive">
              Inactive
            </option>
            <option value="pending">
              Pending
            </option>
            <option value="rejected">
              Rejected
            </option>
          </select>
        </div>

        {loading ? (
          <div className="cc-page-loading">
            Loading restaurants...
          </div>
        ) : filteredRestaurants.length ===
          0 ? (
          <div className="cc-page-empty">
            No restaurants found.
          </div>
        ) : (
          <div className="cc-table-wrapper">
            <table className="cc-table">
              <thead>
                <tr>
                  <th>Restaurant</th>
                  <th>Owner</th>
                  <th>Phone</th>
                  <th>Cuisine</th>
                  <th>Location</th>
                  <th>Rating</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredRestaurants.map(
                  (restaurant) => {
                    const id =
                      restaurant._id ||
                      restaurant.id;

                    const status =
                      getStatus(restaurant);

                    return (
                      <tr key={id}>
                        <td>
                          <strong>
                            {getName(
                              restaurant
                            )}
                          </strong>
                        </td>

                        <td>
                          {getOwner(
                            restaurant
                          )}
                        </td>

                        <td>
                          {getPhone(
                            restaurant
                          )}
                        </td>

                        <td>
                          {getCuisine(
                            restaurant
                          )}
                        </td>

                        <td>
                          {getLocation(
                            restaurant
                          )}
                        </td>

                        <td>
                          ⭐{" "}
                          {Number(
                            getRating(
                              restaurant
                            )
                          ).toFixed(1)}
                        </td>

                        <td>
                          <span
                            className={getStatusClass(
                              status
                            )}
                          >
                            {status}
                          </span>
                        </td>

                        <td>
                          <div className="cc-table-actions">
                            <button
                              type="button"
                              className="cc-button cc-button-small"
                              onClick={() =>
                                navigate(
                                  `/restaurants/${id}`
                                )
                              }
                            >
                              View
                            </button>

                            {String(
                              status
                            ).toLowerCase() ===
                            "active" ? (
                              <button
                                type="button"
                                className="cc-button cc-button-small cc-button-danger"
                                onClick={() =>
                                  updateStatus(
                                    restaurant,
                                    "inactive"
                                  )
                                }
                              >
                                Deactivate
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="cc-button cc-button-small cc-button-primary"
                                onClick={() =>
                                  updateStatus(
                                    restaurant,
                                    "active"
                                  )
                                }
                              >
                                Activate
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  }
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Restaurants;