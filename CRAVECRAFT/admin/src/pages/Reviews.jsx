import { useEffect, useMemo, useState } from "react";

import apiClient from "../services/api";

const Reviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [search, setSearch] = useState("");

  const loadReviews = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiClient.get(
        "/admin/reviews"
      );

      const data =
        response.data?.data ??
        response.data?.reviews ??
        response.data ??
        [];

      setReviews(
        Array.isArray(data) ? data : []
      );
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          requestError?.message ||
          "Unable to load reviews."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const getCustomerName = (review) =>
    review.user?.name ||
    review.customer?.name ||
    review.customerName ||
    review.userName ||
    "Anonymous";

  const getRestaurantName = (review) =>
    review.restaurant?.name ||
    review.restaurantName ||
    "-";

  const getFoodName = (review) =>
    review.food?.name ||
    review.foodName ||
    review.item?.name ||
    "-";

  const getRating = (review) =>
    Number(
      review.rating ??
        review.stars ??
        0
    );

  const getComment = (review) =>
    review.comment ||
    review.review ||
    review.text ||
    "No written review.";

  const getStatus = (review) =>
    review.status ||
    (review.isPublished === false
      ? "Hidden"
      : "Published");

  const formatDate = (value) => {
    if (!value) {
      return "-";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "-";
    }

    return date.toLocaleDateString(
      "en-IN",
      {
        dateStyle: "medium",
      }
    );
  };

  const filteredReviews = useMemo(() => {
    const normalizedSearch =
      search.trim().toLowerCase();

    return reviews.filter((review) => {
      const rating = getRating(review);

      const matchesRating =
        ratingFilter === "all" ||
        rating === Number(ratingFilter);

      if (!normalizedSearch) {
        return matchesRating;
      }

      const searchableText = [
        getCustomerName(review),
        getRestaurantName(review),
        getFoodName(review),
        getComment(review),
        getStatus(review),
      ]
        .join(" ")
        .toLowerCase();

      return (
        matchesRating &&
        searchableText.includes(
          normalizedSearch
        )
      );
    });
  }, [
    reviews,
    ratingFilter,
    search,
  ]);

  const summary = useMemo(() => {
    if (reviews.length === 0) {
      return {
        average: 0,
        five: 0,
        four: 0,
        three: 0,
        two: 0,
        one: 0,
      };
    }

    const totals = reviews.reduce(
      (result, review) => {
        const rating = getRating(review);

        if (rating >= 1 && rating <= 5) {
          result[rating] += 1;
          result.total += rating;
        }

        return result;
      },
      {
        total: 0,
        1: 0,
        2: 0,
        3: 0,
        4: 0,
        5: 0,
      }
    );

    return {
      average:
        totals.total / reviews.length,
      one: totals[1],
      two: totals[2],
      three: totals[3],
      four: totals[4],
      five: totals[5],
    };
  }, [reviews]);

  const renderStars = (rating) => {
    const rounded = Math.round(rating);

    return (
      <span
        aria-label={`${rating} out of 5 stars`}
      >
        {"★".repeat(rounded)}
        {"☆".repeat(
          Math.max(0, 5 - rounded)
        )}
      </span>
    );
  };

  return (
    <div className="cc-page">
      <div className="cc-page-header">
        <div>
          <h1>Reviews</h1>
          <p>
            Monitor customer feedback and
            restaurant ratings.
          </p>
        </div>

        <button
          type="button"
          className="cc-button cc-button-secondary"
          onClick={loadReviews}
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

      <div className="cc-dashboard-grid">
        <div className="cc-stat-card">
          <span>Average Rating</span>
          <strong>
            ⭐ {summary.average.toFixed(1)}
          </strong>
        </div>

        <div className="cc-stat-card">
          <span>5 Star Reviews</span>
          <strong>{summary.five}</strong>
        </div>

        <div className="cc-stat-card">
          <span>4 Star Reviews</span>
          <strong>{summary.four}</strong>
        </div>

        <div className="cc-stat-card">
          <span>1 Star Reviews</span>
          <strong>{summary.one}</strong>
        </div>
      </div>

      <div className="cc-content-card">
        <div className="cc-content-card-header">
          <div>
            <h2>Customer Reviews</h2>
            <p>
              Showing {filteredReviews.length} of{" "}
              {reviews.length} reviews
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
            placeholder="Search customer, restaurant or review..."
            aria-label="Search reviews"
          />

          <select
            value={ratingFilter}
            onChange={(event) =>
              setRatingFilter(event.target.value)
            }
            aria-label="Filter reviews by rating"
          >
            <option value="all">
              All Ratings
            </option>
            <option value="5">
              5 Stars
            </option>
            <option value="4">
              4 Stars
            </option>
            <option value="3">
              3 Stars
            </option>
            <option value="2">
              2 Stars
            </option>
            <option value="1">
              1 Star
            </option>
          </select>
        </div>

        {loading ? (
          <div className="cc-page-loading">
            Loading reviews...
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="cc-page-empty">
            No reviews found.
          </div>
        ) : (
          <div className="cc-table-wrapper">
            <table className="cc-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Restaurant</th>
                  <th>Food</th>
                  <th>Rating</th>
                  <th>Review</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {filteredReviews.map(
                  (review) => {
                    const id =
                      review._id ||
                      review.id;

                    const rating =
                      getRating(review);

                    return (
                      <tr key={id}>
                        <td>
                          <strong>
                            {getCustomerName(
                              review
                            )}
                          </strong>
                        </td>

                        <td>
                          {getRestaurantName(
                            review
                          )}
                        </td>

                        <td>
                          {getFoodName(review)}
                        </td>

                        <td>
                          <span
                            aria-hidden="true"
                          >
                            {renderStars(
                              rating
                            )}
                          </span>{" "}
                          {rating.toFixed(1)}
                        </td>

                        <td>
                          {getComment(review)}
                        </td>

                        <td>
                          {getStatus(review)}
                        </td>

                        <td>
                          {formatDate(
                            review.createdAt ||
                              review.created_at
                          )}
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

export default Reviews;