import Table from "../common/Table";

const getStatusClass = (status) => {
  const normalized = String(status || "pending")
    .toLowerCase()
    .replace(/\s+/g, "-");

  return `cc-restaurant-status-${normalized}`;
};

const RestaurantTable = ({
  restaurants = [],
  loading = false,
  onView,
  onEdit,
  onApprove,
  onReject,
}) => {
  const columns = [
    {
      key: "name",
      label: "Restaurant",
      render: (restaurant) => (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          {restaurant.image ||
          restaurant.imageUrl ||
          restaurant.logo ? (
            <img
              src={
                restaurant.image ||
                restaurant.imageUrl ||
                restaurant.logo
              }
              alt={restaurant.name || "Restaurant"}
              style={{
                width: 45,
                height: 45,
                objectFit: "cover",
                borderRadius: 8,
              }}
            />
          ) : (
            <div
              style={{
                width: 45,
                height: 45,
                borderRadius: 8,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              C
            </div>
          )}

          <strong>
            {restaurant.name ||
              restaurant.restaurantName ||
              "-"}
          </strong>
        </div>
      ),
    },

    {
      key: "owner",
      label: "Owner",
      render: (restaurant) =>
        restaurant.owner?.name ||
        restaurant.ownerName ||
        restaurant.restaurantOwner?.name ||
        "-",
    },

    {
      key: "phone",
      label: "Phone",
      render: (restaurant) =>
        restaurant.phone ||
        restaurant.mobile ||
        restaurant.contactPhone ||
        "-",
    },

    {
      key: "city",
      label: "City",
      render: (restaurant) =>
        restaurant.address?.city ||
        restaurant.city ||
        "-",
    },

    {
      key: "cuisine",
      label: "Cuisine",
      render: (restaurant) => {
        if (Array.isArray(restaurant.cuisines)) {
          return restaurant.cuisines.join(", ");
        }

        return (
          restaurant.cuisine ||
          restaurant.cuisineType ||
          "-"
        );
      },
    },

    {
      key: "rating",
      label: "Rating",
      render: (restaurant) => {
        const rating =
          restaurant.rating ??
          restaurant.averageRating;

        return rating !== undefined &&
          rating !== null
          ? `${rating} / 5`
          : "-";
      },
    },

    {
      key: "status",
      label: "Status",
      render: (restaurant) => {
        const status =
          restaurant.status ||
          restaurant.approvalStatus ||
          "Pending";

        return (
          <span className={getStatusClass(status)}>
            {status}
          </span>
        );
      },
    },

    {
      key: "actions",
      label: "Actions",
      render: (restaurant) => (
        <div
          className="cc-table-actions"
          style={{
            display: "flex",
            gap: 8,
            flexWrap: "wrap",
          }}
        >
          {typeof onView === "function" ? (
            <button
              type="button"
              className="cc-button cc-button-secondary"
              onClick={() => onView(restaurant)}
            >
              View
            </button>
          ) : null}

          {typeof onEdit === "function" ? (
            <button
              type="button"
              className="cc-button cc-button-primary"
              onClick={() => onEdit(restaurant)}
            >
              Edit
            </button>
          ) : null}

          {typeof onApprove === "function" ? (
            <button
              type="button"
              className="cc-button cc-button-success"
              onClick={() => onApprove(restaurant)}
            >
              Approve
            </button>
          ) : null}

          {typeof onReject === "function" ? (
            <button
              type="button"
              className="cc-button cc-button-danger"
              onClick={() => onReject(restaurant)}
            >
              Reject
            </button>
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <div className="cc-restaurant-table">
      <Table
        columns={columns}
        data={restaurants}
        loading={loading}
        emptyMessage="No restaurants found."
        rowKey="_id"
      />
    </div>
  );
};

export default RestaurantTable;