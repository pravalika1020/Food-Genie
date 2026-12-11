import Table from "../common/Table";

const formatCurrency = (amount) => {
  return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
};

const FoodTable = ({
  foods = [],
  loading = false,
  onView,
  onEdit,
  onDelete,
}) => {
  const columns = [
    {
      key: "image",
      label: "Image",
      render: (food) => {
        const image =
          food.image ||
          food.imageUrl ||
          food.images?.[0];

        return image ? (
          <img
            src={image}
            alt={food.name || "Food"}
            className="cc-food-table-image"
            style={{
              width: 55,
              height: 55,
              objectFit: "cover",
              borderRadius: 8,
            }}
          />
        ) : (
          <span>No Image</span>
        );
      },
    },
    {
      key: "name",
      label: "Food Name",
      render: (food) => (
        <strong>{food.name || food.title || "-"}</strong>
      ),
    },
    {
      key: "restaurant",
      label: "Restaurant",
      render: (food) =>
        food.restaurant?.name ||
        food.restaurantName ||
        "-",
    },
    {
      key: "category",
      label: "Category",
      render: (food) =>
        food.category?.name ||
        food.categoryName ||
        "-",
    },
    {
      key: "price",
      label: "Price",
      render: (food) => {
        const price = food.discountedPrice ?? food.price;

        return (
          <span className="cc-food-table-price">
            {formatCurrency(price)}
          </span>
        );
      },
    },
    {
      key: "discount",
      label: "Discount",
      render: (food) => {
        const originalPrice = Number(
          food.originalPrice ?? food.price ?? 0
        );

        const sellingPrice = Number(
          food.discountedPrice ?? food.price ?? 0
        );

        if (
          originalPrice <= 0 ||
          sellingPrice >= originalPrice
        ) {
          return "0%";
        }

        const discount =
          ((originalPrice - sellingPrice) /
            originalPrice) *
          100;

        return `${Math.round(discount)}%`;
      },
    },
    {
      key: "status",
      label: "Status",
      render: (food) => {
        const isAvailable =
          food.isAvailable ?? food.available ?? true;

        return (
          <span
            className={
              isAvailable
                ? "cc-status-active"
                : "cc-status-inactive"
            }
          >
            {isAvailable ? "Available" : "Unavailable"}
          </span>
        );
      },
    },
    {
      key: "actions",
      label: "Actions",
      render: (food) => (
        <div
          className="cc-table-actions"
          style={{
            display: "flex",
            gap: 8,
            flexWrap: "wrap",
          }}
        >
          {typeof onView === "function" && (
            <button
              type="button"
              className="cc-button cc-button-secondary"
              onClick={() => onView(food)}
            >
              View
            </button>
          )}

          {typeof onEdit === "function" && (
            <button
              type="button"
              className="cc-button cc-button-primary"
              onClick={() => onEdit(food)}
            >
              Edit
            </button>
          )}

          {typeof onDelete === "function" && (
            <button
              type="button"
              className="cc-button cc-button-danger"
              onClick={() => onDelete(food)}
            >
              Delete
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="cc-food-table">
      <Table
        columns={columns}
        data={foods}
        loading={loading}
        emptyMessage="No food items found."
        rowKey="_id"
      />
    </div>
  );
};

export default FoodTable;