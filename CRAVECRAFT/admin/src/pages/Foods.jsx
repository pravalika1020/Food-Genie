import { useEffect, useState } from "react";

import apiClient from "../services/api";

const Foods = () => {
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadFoods = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiClient.get("/admin/foods");

      const data =
        response.data?.data ??
        response.data?.foods ??
        response.data ??
        [];

      setFoods(Array.isArray(data) ? data : []);
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          requestError?.message ||
          "Unable to load foods."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFoods();
  }, []);

  const getFoodName = (food) =>
    food.name ||
    food.title ||
    "Unnamed Food";

  const getRestaurantName = (food) =>
    food.restaurant?.name ||
    food.restaurantName ||
    "-";

  const getCategoryName = (food) =>
    food.category?.name ||
    food.categoryName ||
    "-";

  const getPrice = (food) =>
    food.price ??
    food.basePrice ??
    0;

  const getDiscount = (food) =>
    food.discountPercentage ??
    food.discount ??
    0;

  const getFinalPrice = (food) => {
    const price = Number(getPrice(food));
    const discount = Number(getDiscount(food));

    if (!discount) {
      return price;
    }

    return Math.max(
      0,
      price - (price * discount) / 100
    );
  };

  const isAvailable = (food) =>
    food.isAvailable ??
    food.available ??
    food.status === "active";

  const formatCurrency = (value) =>
    `₹${Number(value || 0).toLocaleString(
      "en-IN"
    )}`;

  return (
    <div className="cc-page">
      <div className="cc-page-header">
        <div>
          <h1>Foods</h1>
          <p>
            Manage food items available across
            CraveCraft restaurants.
          </p>
        </div>

        <button
          type="button"
          className="cc-button cc-button-secondary"
          onClick={loadFoods}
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
            <h2>Food Items</h2>
            <p>
              {foods.length} item
              {foods.length === 1 ? "" : "s"}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="cc-page-loading">
            Loading food items...
          </div>
        ) : foods.length === 0 ? (
          <div className="cc-page-empty">
            No food items found.
          </div>
        ) : (
          <div className="cc-table-wrapper">
            <table className="cc-table">
              <thead>
                <tr>
                  <th>Food</th>
                  <th>Restaurant</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Discount</th>
                  <th>Final Price</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {foods.map((food) => {
                  const id =
                    food._id ||
                    food.id;

                  const available =
                    isAvailable(food);

                  return (
                    <tr key={id}>
                      <td>
                        <strong>
                          {getFoodName(food)}
                        </strong>
                      </td>

                      <td>
                        {getRestaurantName(food)}
                      </td>

                      <td>
                        {getCategoryName(food)}
                      </td>

                      <td>
                        {formatCurrency(
                          getPrice(food)
                        )}
                      </td>

                      <td>
                        {Number(
                          getDiscount(food)
                        ) > 0
                          ? `${Number(
                              getDiscount(food)
                            )}%`
                          : "-"}
                      </td>

                      <td>
                        <strong>
                          {formatCurrency(
                            getFinalPrice(food)
                          )}
                        </strong>
                      </td>

                      <td>
                        <span
                          className={
                            available
                              ? "active"
                              : "inactive"
                          }
                        >
                          {available
                            ? "Available"
                            : "Unavailable"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Foods;