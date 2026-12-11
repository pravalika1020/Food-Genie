import React from "react";

function Button({
  children,
  type = "button",
  variant = "primary",
  size = "medium",
  loading = false,
  disabled = false,
  fullWidth = false,
  onClick,
  className = "",
}) {
  const classes = [
    "common-button",
    `common-button--${variant}`,
    `common-button--${size}`,
    fullWidth ? "common-button--full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type={type}
      className={classes}
      onClick={onClick}
      disabled={disabled || loading}
    >
      {loading ? (
        <>
          <span
            className="common-button__spinner"
            aria-hidden="true"
          />
          Processing...
        </>
      ) : (
        children
      )}
    </button>
  );
}

export default Button;