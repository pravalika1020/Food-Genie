import React from "react";

function MenuItem({
  item,
  onEdit,
  onDelete,
  onToggleAvailability,
  loading = false,
}) {
  if (!item) {
    return null;
  }

  const itemId = item._id || item.id;

  const image =
    item.image ||
    item.images?.[0]?.url ||
    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800";

  const category =
    item.category?.name ||
    item.categoryName ||
    (typeof item.category === "string"
      ? item.category
      : "Uncategorized");

  const price = Number(item.price) || 0;
  const discount = Number(item.discount) || 0;

  const finalPrice =
    item.finalPrice !== undefined
      ? Number(item.finalPrice)
      : price - (price * discount) / 100;

  const isAvailable = item.isAvailable !== false;
  const isVeg = item.isVeg !== false;

  return (
    <article
      className={`menu-item ${
        isAvailable
          ? "menu-item--available"
          : "menu-item--unavailable"
      }`}
    >
      <div className="menu-item__image-wrapper">
        <img
          className="menu-item__image"
          src={image}
          alt={item.name || "Menu item"}
          onError={(event) => {
            event.currentTarget.src =
              "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800";
          }}
        />

        {!isAvailable && (
          <span className="menu-item__unavailable">
            Unavailable
          </span>
        )}

        {discount > 0 && (
          <span className="menu-item__discount">
            {discount}% OFF
          </span>
        )}
      </div>

      <div className="menu-item__content">
        <div className="menu-item__header">
          <div>
            <div className="menu-item__title-row">
              <span
                className={`menu-item__veg ${
                  isVeg
                    ? "menu-item__veg--veg"
                    : "menu-item__veg--nonveg"
                }`}
                title={
                  isVeg
                    ? "Vegetarian"
                    : "Non-vegetarian"
                }
              >
                <span />
              </span>

              <h3>{item.name || "Unnamed Item"}</h3>
            </div>

            <span className="menu-item__category">
              {category}
            </span>
          </div>

          <button
            type="button"
            className={`menu-item__availability ${
              isAvailable
                ? "menu-item__availability--active"
                : "menu-item__availability--inactive"
            }`}
            onClick={() =>
              onToggleAvailability?.(
                itemId,
                isAvailable
              )
            }
            disabled={loading}
            title={
              isAvailable
                ? "Mark unavailable"
                : "Mark available"
            }
          >
            {isAvailable
              ? "Available"
              : "Unavailable"}
          </button>
        </div>

        <p className="menu-item__description">
          {item.description ||
            "Freshly prepared delicious food."}
        </p>

        <div className="menu-item__pricing">
          {discount > 0 ? (
            <>
              <strong>
                ₹{finalPrice.toFixed(2)}
              </strong>

              <span className="menu-item__original-price">
                ₹{price.toFixed(2)}
              </span>
            </>
          ) : (
            <strong>
              ₹{price.toFixed(2)}
            </strong>
          )}
        </div>

        <div className="menu-item__actions">
          <button
            type="button"
            className="menu-item__button menu-item__button--edit"
            onClick={() => onEdit?.(item)}
            disabled={loading}
          >
            Edit
          </button>

          <button
            type="button"
            className="menu-item__button menu-item__button--delete"
            onClick={() => onDelete?.(item)}
            disabled={loading}
          >
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}

export default MenuItem;