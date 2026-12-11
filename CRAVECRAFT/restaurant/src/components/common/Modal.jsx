import React, { useEffect } from "react";

function Modal({
  isOpen = false,
  title = "",
  children,
  onClose,
  footer = null,
  size = "medium",
  closeOnOverlayClick = true,
  showCloseButton = true,
}) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleOverlayClick = (event) => {
    if (
      closeOnOverlayClick &&
      event.target === event.currentTarget
    ) {
      onClose?.();
    }
  };

  return (
    <div
      className="common-modal__overlay"
      onMouseDown={handleOverlayClick}
      role="presentation"
    >
      <div
        className={`common-modal common-modal--${size}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? "common-modal-title" : undefined}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="common-modal__header">
          <div className="common-modal__title">
            {title && (
              <h2 id="common-modal-title">
                {title}
              </h2>
            )}
          </div>

          {showCloseButton && (
            <button
              type="button"
              className="common-modal__close"
              onClick={onClose}
              aria-label="Close modal"
            >
              ×
            </button>
          )}
        </div>

        <div className="common-modal__body">
          {children}
        </div>

        {footer && (
          <div className="common-modal__footer">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export default Modal;