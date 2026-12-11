import React, { useMemo, useState } from "react";

const initialReviews = [
  {
    id: 1,
    customer: "Rahul Sharma",
    rating: 5,
    comment:
      "Amazing biryani! The food was hot, fresh and delivered quickly. Will definitely order again.",
    orderId: "#CC-1048",
    date: "Today, 10:32 AM",
    replied: false,
  },
  {
    id: 2,
    customer: "Priya Reddy",
    rating: 4,
    comment:
      "Very tasty food and good quantity. Packaging was also excellent.",
    orderId: "#CC-1045",
    date: "Today, 9:15 AM",
    replied: true,
    reply:
      "Thank you for your valuable feedback. We are happy you enjoyed your meal!",
  },
  {
    id: 3,
    customer: "Arjun Kumar",
    rating: 5,
    comment:
      "Chicken 65 was perfectly cooked and the biryani was delicious. Great experience.",
    orderId: "#CC-1041",
    date: "Yesterday, 8:40 PM",
    replied: false,
  },
  {
    id: 4,
    customer: "Sneha Rao",
    rating: 3,
    comment:
      "Food was good but delivery took longer than expected.",
    orderId: "#CC-1039",
    date: "Yesterday, 7:20 PM",
    replied: false,
  },
  {
    id: 5,
    customer: "Vikram Singh",
    rating: 2,
    comment:
      "The food arrived cold. The taste was okay, but the overall experience needs improvement.",
    orderId: "#CC-1035",
    date: "Yesterday, 5:45 PM",
    replied: false,
  },
  {
    id: 6,
    customer: "Ananya Patel",
    rating: 5,
    comment:
      "Excellent restaurant. Everything from taste to packaging was perfect.",
    orderId: "#CC-1031",
    date: "2 days ago",
    replied: false,
  },
];

const ratingOptions = [
  "All Ratings",
  "5",
  "4",
  "3",
  "2",
  "1",
];

export default function Reviews() {
  const [reviews, setReviews] =
    useState(initialReviews);

  const [search, setSearch] =
    useState("");

  const [ratingFilter, setRatingFilter] =
    useState("All Ratings");

  const [replyId, setReplyId] =
    useState(null);

  const [replyText, setReplyText] =
    useState("");

  const filteredReviews = useMemo(() => {
    return reviews.filter((review) => {
      const matchesSearch =
        review.customer
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        review.comment
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        review.orderId
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesRating =
        ratingFilter === "All Ratings" ||
        review.rating ===
          Number(ratingFilter);

      return (
        matchesSearch &&
        matchesRating
      );
    });
  }, [reviews, search, ratingFilter]);

  const averageRating =
    reviews.length === 0
      ? 0
      : reviews.reduce(
          (sum, review) =>
            sum + review.rating,
          0,
        ) / reviews.length;

  const ratingCount = (rating) =>
    reviews.filter(
      (review) =>
        review.rating === rating,
    ).length;

  const ratingPercentage = (rating) =>
    reviews.length === 0
      ? 0
      : Math.round(
          (ratingCount(rating) /
            reviews.length) *
            100,
        );

  const submitReply = (reviewId) => {
    if (!replyText.trim()) return;

    setReviews((current) =>
      current.map((review) =>
        review.id === reviewId
          ? {
              ...review,
              replied: true,
              reply: replyText.trim(),
            }
          : review,
      ),
    );

    setReplyText("");
    setReplyId(null);
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>
            Customer Reviews
          </h2>

          <p style={styles.subtitle}>
            See what customers are saying
            about your restaurant.
          </p>
        </div>
      </div>

      <div style={styles.summaryGrid}>
        <section style={styles.ratingCard}>
          <div style={styles.ratingScore}>
            {averageRating.toFixed(1)}
          </div>

          <div style={styles.stars}>
            {"★★★★★"}
          </div>

          <div style={styles.totalReviews}>
            Based on {reviews.length} reviews
          </div>
        </section>

        <section style={styles.breakdownCard}>
          {[5, 4, 3, 2, 1].map(
            (rating) => (
              <div
                key={rating}
                style={styles.ratingRow}
              >
                <span
                  style={styles.ratingLabel}
                >
                  {rating} ★
                </span>

                <div
                  style={
                    styles.progressTrack
                  }
                >
                  <div
                    style={{
                      ...styles.progressBar,
                      width: `${ratingPercentage(
                        rating,
                      )}%`,
                    }}
                  />
                </div>

                <span
                  style={styles.ratingCount}
                >
                  {ratingCount(rating)}
                </span>
              </div>
            ),
          )}
        </section>

        <section style={styles.metricCard}>
          <Metric
            label="5 Star Reviews"
            value={ratingCount(5)}
          />

          <Metric
            label="Positive Reviews"
            value={`${ratingPercentage(4) + ratingPercentage(5)}%`}
          />

          <Metric
            label="Total Reviews"
            value={reviews.length}
          />
        </section>
      </div>

      <section style={styles.reviewCard}>
        <div style={styles.toolbar}>
          <div style={styles.searchBox}>
            <span>🔍</span>

            <input
              value={search}
              onChange={(event) =>
                setSearch(
                  event.target.value,
                )
              }
              placeholder="Search reviews..."
              style={styles.searchInput}
            />
          </div>

          <select
            value={ratingFilter}
            onChange={(event) =>
              setRatingFilter(
                event.target.value,
              )
            }
            style={styles.select}
          >
            {ratingOptions.map(
              (option) => (
                <option
                  key={option}
                  value={option}
                >
                  {option}
                </option>
              ),
            )}
          </select>
        </div>

        <div style={styles.resultBar}>
          <span>
            Showing{" "}
            <strong>
              {filteredReviews.length}
            </strong>{" "}
            reviews
          </span>

          <span>
            Keep responding to customers
            to build trust.
          </span>
        </div>

        <div>
          {filteredReviews.map(
            (review) => (
              <div
                key={review.id}
                style={styles.review}
              >
                <div
                  style={styles.reviewTop}
                >
                  <div
                    style={
                      styles.customerSection
                    }
                  >
                    <div
                      style={styles.avatar}
                    >
                      {review.customer.charAt(
                        0,
                      )}
                    </div>

                    <div>
                      <strong
                        style={
                          styles.customerName
                        }
                      >
                        {review.customer}
                      </strong>

                      <span
                        style={styles.order}
                      >
                        Order{" "}
                        {review.orderId}
                      </span>
                    </div>
                  </div>

                  <span
                    style={styles.date}
                  >
                    {review.date}
                  </span>
                </div>

                <div
                  style={styles.reviewContent}
                >
                  <div
                    style={styles.reviewStars}
                  >
                    {"★".repeat(
                      review.rating,
                    )}
                    <span
                      style={
                        styles.emptyStars
                      }
                    >
                      {"★".repeat(
                        5 - review.rating,
                      )}
                    </span>
                  </div>

                  <p
                    style={
                      styles.reviewComment
                    }
                  >
                    {review.comment}
                  </p>
                </div>

                {review.replied && (
                  <div
                    style={styles.replyBox}
                  >
                    <div
                      style={
                        styles.replyHeader
                      }
                    >
                      <strong>
                        Your response
                      </strong>

                      <span>
                        ✓ Replied
                      </span>
                    </div>

                    <p
                      style={
                        styles.replyText
                      }
                    >
                      {review.reply}
                    </p>
                  </div>
                )}

                {!review.replied &&
                  replyId !== review.id && (
                    <button
                      type="button"
                      onClick={() => {
                        setReplyId(review.id);
                        setReplyText("");
                      }}
                      style={styles.replyButton}
                    >
                      ↩ Reply to Customer
                    </button>
                  )}

                {replyId === review.id && (
                  <div
                    style={
                      styles.replyComposer
                    }
                  >
                    <textarea
                      value={replyText}
                      onChange={(event) =>
                        setReplyText(
                          event.target.value,
                        )
                      }
                      placeholder="Write a professional response..."
                      rows={3}
                      style={
                        styles.replyInput
                      }
                    />

                    <div
                      style={
                        styles.replyActions
                      }
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setReplyId(null);
                          setReplyText("");
                        }}
                        style={
                          styles.cancelButton
                        }
                      >
                        Cancel
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          submitReply(
                            review.id,
                          )
                        }
                        style={
                          styles.sendButton
                        }
                      >
                        Send Reply
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ),
          )}

          {filteredReviews.length ===
            0 && (
            <div style={styles.empty}>
              <div style={styles.emptyIcon}>
                ⭐
              </div>

              <strong>
                No reviews found
              </strong>

              <span>
                Try changing your search
                or rating filter.
              </span>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div style={styles.metric}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

const styles = {
  page: {
    maxWidth: "1250px",
    margin: "0 auto",
    paddingBottom: "30px",
  },

  header: {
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

  summaryGrid: {
    display: "grid",
    gridTemplateColumns:
      "230px 1fr 280px",
    gap: "15px",
    marginBottom: "20px",
  },

  ratingCard: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #E5E7EB",
    borderRadius: "13px",
    padding: "20px",
    textAlign: "center",
  },

  ratingScore: {
    color: "#1F2937",
    fontSize: "38px",
    fontWeight: "800",
  },

  stars: {
    color: "#F59E0B",
    fontSize: "20px",
    letterSpacing: "2px",
    margin: "5px 0",
  },

  totalReviews: {
    color: "#9CA3AF",
    fontSize: "10px",
  },

  breakdownCard: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #E5E7EB",
    borderRadius: "13px",
    padding: "17px 20px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    gap: "9px",
  },

  ratingRow: {
    display: "grid",
    gridTemplateColumns:
      "45px 1fr 25px",
    alignItems: "center",
    gap: "8px",
  },

  ratingLabel: {
    color: "#6B7280",
    fontSize: "9px",
  },

  progressTrack: {
    height: "7px",
    backgroundColor: "#E5E7EB",
    borderRadius: "10px",
    overflow: "hidden",
  },

  progressBar: {
    height: "100%",
    backgroundColor: "#1976D2",
    borderRadius: "10px",
  },

  ratingCount: {
    color: "#6B7280",
    fontSize: "9px",
    textAlign: "right",
  },

  metricCard: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #E5E7EB",
    borderRadius: "13px",
    padding: "15px",
  },

  metric: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px 0",
    borderBottom:
      "1px solid #F1F5F9",
  },

  metric: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px 0",
    borderBottom:
      "1px solid #F1F5F9",
    color: "#6B7280",
    fontSize: "10px",
  },

  reviewCard: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #E5E7EB",
    borderRadius: "13px",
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
    maxWidth: "450px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    border: "1px solid #D1D5DB",
    borderRadius: "8px",
    padding: "0 10px",
  },

  searchInput: {
    width: "100%",
    border: 0,
    outline: "none",
    padding: "10px 0",
    fontSize: "11px",
  },

  select: {
    border: "1px solid #D1D5DB",
    borderRadius: "8px",
    padding: "9px 11px",
    backgroundColor: "#FFFFFF",
    color: "#374151",
    fontSize: "10px",
    outline: "none",
  },

  resultBar: {
    display: "flex",
    justifyContent: "space-between",
    padding: "10px 17px",
    color: "#9CA3AF",
    fontSize: "9px",
    backgroundColor: "#F8FAFC",
  },

  review: {
    padding: "18px",
    borderTop:
      "1px solid #F1F5F9",
  },

  reviewTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  customerSection: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  avatar: {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    backgroundColor: "#E3F2FD",
    color: "#1976D2",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "800",
    fontSize: "11px",
  },

  customerName: {
    display: "block",
    color: "#1F2937",
    fontSize: "11px",
  },

  order: {
    display: "block",
    color: "#9CA3AF",
    fontSize: "8px",
    marginTop: "3px",
  },

  date: {
    color: "#9CA3AF",
    fontSize: "9px",
  },

  reviewContent: {
    marginLeft: "46px",
    marginTop: "9px",
  },

  reviewStars: {
    color: "#F59E0B",
    fontSize: "14px",
    letterSpacing: "1px",
  },

  emptyStars: {
    color: "#D1D5DB",
  },

  reviewComment: {
    color: "#4B5563",
    fontSize: "10px",
    lineHeight: "1.6",
    margin: "6px 0 0",
    maxWidth: "850px",
  },

  replyButton: {
    marginLeft: "46px",
    marginTop: "10px",
    border: 0,
    backgroundColor: "#EFF6FF",
    color: "#1976D2",
    borderRadius: "6px",
    padding: "7px 10px",
    cursor: "pointer",
    fontSize: "9px",
    fontWeight: "700",
  },

  replyBox: {
    marginLeft: "46px",
    marginTop: "12px",
    backgroundColor: "#F8FAFC",
    borderLeft:
      "3px solid #1976D2",
    borderRadius: "0 7px 7px 0",
    padding: "10px 12px",
  },

  replyHeader: {
    display: "flex",
    justifyContent: "space-between",
    color: "#1976D2",
    fontSize: "9px",
  },

  replyText: {
    color: "#6B7280",
    fontSize: "9px",
    lineHeight: "1.5",
    margin: "6px 0 0",
  },

  replyComposer: {
    marginLeft: "46px",
    marginTop: "12px",
    maxWidth: "700px",
  },

  replyInput: {
    width: "100%",
    boxSizing: "border-box",
    border: "1px solid #D1D5DB",
    borderRadius: "7px",
    padding: "9px",
    outline: "none",
    resize: "vertical",
    fontFamily: "inherit",
    fontSize: "10px",
  },

  replyActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "7px",
    marginTop: "7px",
  },

  cancelButton: {
    border: "1px solid #D1D5DB",
    backgroundColor: "#FFFFFF",
    color: "#6B7280",
    borderRadius: "6px",
    padding: "7px 11px",
    cursor: "pointer",
    fontSize: "9px",
  },

  sendButton: {
    border: 0,
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    borderRadius: "6px",
    padding: "7px 12px",
    cursor: "pointer",
    fontSize: "9px",
    fontWeight: "700",
  },

  empty: {
    minHeight: "220px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "7px",
    color: "#6B7280",
    fontSize: "11px",
  },

  emptyIcon: {
    fontSize: "30px",
    marginBottom: "4px",
  },
};