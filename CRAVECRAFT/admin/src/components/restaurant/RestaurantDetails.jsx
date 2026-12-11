const RestaurantDetails = ({ restaurant, onClose }) => {
  if (!restaurant) {
    return null;
  }

  const getValue = (...values) => {
    for (const value of values) {
      if (
        value !== undefined &&
        value !== null &&
        value !== ""
      ) {
        return value;
      }
    }

    return "-";
  };

  const image =
    restaurant.image ||
    restaurant.imageUrl ||
    restaurant.logo ||
    restaurant.images?.[0] ||
    "";

  const name = getValue(
    restaurant.name,
    restaurant.restaurantName
  );

  const owner =
    restaurant.owner?.name ||
    restaurant.ownerName ||
    restaurant.restaurantOwner?.name ||
    "-";

  const email =
    restaurant.email ||
    restaurant.owner?.email ||
    restaurant.contactEmail ||
    "-";

  const phone =
    restaurant.phone ||
    restaurant.mobile ||
    restaurant.owner?.phone ||
    restaurant.contactPhone ||
    "-";

  const status = getValue(
    restaurant.status,
    restaurant.approvalStatus
  );

  const address =
    typeof restaurant.address === "string"
      ? restaurant.address
      : restaurant.address
        ? [
            restaurant.address.addressLine1,
            restaurant.address.addressLine2,
            restaurant.address.city,
            restaurant.address.state,
            restaurant.address.pincode ||
              restaurant.address.postalCode,
          ]
            .filter(Boolean)
            .join(", ")
        : [
            restaurant.addressLine1,
            restaurant.city,
            restaurant.state,
            restaurant.pincode,
          ]
            .filter(Boolean)
            .join(", ") || "-";

  const rating =
    restaurant.rating ??
    restaurant.averageRating ??
    "-";

  const cuisine = Array.isArray(
    restaurant.cuisines
  )
    ? restaurant.cuisines.join(", ")
    : restaurant.cuisine ||
      restaurant.cuisineType ||
      "-";

  return (
    <div className="cc-restaurant-details">
      <div className="cc-restaurant-details-header">
        <div>
          <h2>{name}</h2>
          <p>Restaurant details</p>
        </div>

        {typeof onClose === "function" ? (
          <button
            type="button"
            className="cc-modal-close"
            onClick={onClose}
            aria-label="Close restaurant details"
          >
            ×
          </button>
        ) : null}
      </div>

      <div className="cc-restaurant-details-content">
        {image ? (
          <div className="cc-restaurant-image">
            <img
              src={image}
              alt={name}
            />
          </div>
        ) : (
          <div className="cc-restaurant-image cc-restaurant-image-placeholder">
            No Image
          </div>
        )}

        <div className="cc-restaurant-info">
          <div className="cc-restaurant-status">
            <span>Status</span>
            <strong>{status}</strong>
          </div>

          <div className="cc-restaurant-meta">
            <div>
              <span>Owner</span>
              <strong>{owner}</strong>
            </div>

            <div>
              <span>Email</span>
              <strong>{email}</strong>
            </div>

            <div>
              <span>Phone</span>
              <strong>{phone}</strong>
            </div>

            <div>
              <span>Rating</span>
              <strong>
                {rating === "-"
                  ? "-"
                  : `${rating} / 5`}
              </strong>
            </div>

            <div>
              <span>Cuisine</span>
              <strong>{cuisine}</strong>
            </div>

            <div>
              <span>Address</span>
              <strong>{address}</strong>
            </div>
          </div>

          <div className="cc-restaurant-description">
            <h3>Description</h3>
            <p>
              {restaurant.description ||
                "No description available."}
            </p>
          </div>

          <div className="cc-restaurant-extra">
            {restaurant.isOpen !== undefined ? (
              <div>
                <span>Currently Open</span>
                <strong>
                  {restaurant.isOpen
                    ? "Yes"
                    : "No"}
                </strong>
              </div>
            ) : null}

            {restaurant.deliveryTime ? (
              <div>
                <span>Delivery Time</span>
                <strong>
                  {restaurant.deliveryTime} min
                </strong>
              </div>
            ) : null}

            {restaurant.minimumOrder ? (
              <div>
                <span>Minimum Order</span>
                <strong>
                  ₹
                  {Number(
                    restaurant.minimumOrder
                  ).toLocaleString("en-IN")}
                </strong>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RestaurantDetails;