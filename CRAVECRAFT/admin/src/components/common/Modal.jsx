const Modal = ({
  isOpen,
  onClose,
  title = "",
  children,
  size = "medium",
}) => {
  if (!isOpen) {
    return null;
  }

  const modalClassName = [
    "cc-modal",
    `cc-modal-${size}`,
  ].join(" ");

  return (
    <div
      className="cc-modal-overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className={modalClassName}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? "cc-modal-title" : undefined}
      >
        <div className="cc-modal-header">
          {title && (
            <h2 id="cc-modal-title" className="cc-modal-title">
              {title}
            </h2>
          )}

          <button
            type="button"
            className="cc-modal-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        <div className="cc-modal-body">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;