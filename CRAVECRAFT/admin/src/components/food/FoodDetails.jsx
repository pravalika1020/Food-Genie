const FoodDetails = ({ food, onClose }) => {
  if (!food) {
    return null;
  }

  const formatCurrency = (value) => {
    return `₹${Number(value || 0).toLocaleString("en-IN")}`;
  };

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
    food.image ||
    food.imageUrl ||
    food.images?.[0] ||
    "";

  const restaurant =
    food.restaurant?.name ||
    food.restaurantName ||
    "-";

  const category =
    food.category?.name ||
    food.categoryName ||
    "-";

  const price = getValue(
    food.discountedPrice,
    food.price
  );

  const originalPrice =
    food.originalPrice &&
    Number(food.originalPrice) > Number(price)
      ? food.originalPrice
      : null;

  const description =
    food.description || "No description available.";

  const isAvailable =
    food.isAvailable ??
    food.available ??
    true;

  return (
    <div className="cc-food-details">
      <div className="cc-food-details-header">
        <div>
          <h2>{getValue(food.name, food.title)}</h2>
          <p>Food item details</p>
        </div>

        {typeof onClose === "function" ? (
          <button
            type="button"
            className="cc-modal-close"
            onClick={onClose}
            aria-label="Close food details"
          >
            ×
          </button>
        ) : null}
      </div>

      <div className="cc-food-details-content">
        {image ? (
          <div className="cc-food-image">
            <img
              src={image}
              alt={getValue(food.name, food.title)}
            />
          </div>
        ) : (
          <div className="cc-food-image cc-food-image-placeholder">
            No Image
          </div>
        )}

        <div className="cc-food-info">
          <div className="cc-food-price">
            <strong>{formatCurrency(price)}</strong>

            {originalPrice ? (
              <span>
                {formatCurrency(originalPrice)}
              </span>
            ) : null}
          </div>

          <div className="cc-food-status">
            <span
              className={
                isAvailable
                  ? "cc-status-active"
                  : "cc-status-inactive"
              }
            >
              {isAvailable
                ? "Available"
                : "Unavailable"}
            </span>
          </div>

          <div className="cc-food-meta">
            <div>
              <span>Restaurant</span>
              <strong>{restaurant}</strong>
            </div>

            <div>
              <span>Category</span>
              <strong>{category}</strong>
            </div>

            {food.vegetarian !== undefined ? (
              <div>
                <span>Food Type</span>
                <strong>
                  {food.vegetarian
                    ? "Vegetarian"
                    : "Non-Vegetarian"}
                </strong>
              </div>
            ) : null}

            {food.preparationTime ? (
              <div>
                <span>Preparation Time</span>
                <strong>
                  {food.preparationTime} min
                </strong>
              </div>
            ) : null}
          </div>

          <div className="cc-food-description">
            <h3>Description</h3>
            <p>{description}</p>
          </div>

          {Array.isArray(food.ingredients) &&
          food.ingredients.length > 0 ? (
            <div className="cc-food-description">
              <h3>Ingredients</h3>

              <ul>
                {food.ingredients.map(
                  (ingredient, index) => (
                    <li key={`${ingredient}-${index}`}>
                      {ingredient}
                    </li>
                  )
                )}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default FoodDetails;