const Pagination = ({
  currentPage = 1,
  totalPages = 1,
  onPageChange,
}) => {
  if (totalPages <= 1) {
    return null;
  }

  const handlePageChange = (page) => {
    if (
      page < 1 ||
      page > totalPages ||
      page === currentPage
    ) {
      return;
    }

    if (typeof onPageChange === "function") {
      onPageChange(page);
    }
  };

  const getPages = () => {
    const pages = [];

    if (totalPages <= 7) {
      for (let page = 1; page <= totalPages; page += 1) {
        pages.push(page);
      }

      return pages;
    }

    pages.push(1);

    if (currentPage > 3) {
      pages.push("...");
    }

    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);

    for (let page = start; page <= end; page += 1) {
      pages.push(page);
    }

    if (currentPage < totalPages - 2) {
      pages.push("...");
    }

    pages.push(totalPages);

    return pages;
  };

  return (
    <nav
      className="cc-pagination"
      aria-label="Pagination"
    >
      <button
        type="button"
        className="cc-pagination-button"
        disabled={currentPage === 1}
        onClick={() => handlePageChange(currentPage - 1)}
      >
        Previous
      </button>

      <div className="cc-pagination-pages">
        {getPages().map((page, index) =>
          page === "..." ? (
            <span
              key={`ellipsis-${index}`}
              className="cc-pagination-ellipsis"
            >
              ...
            </span>
          ) : (
            <button
              key={page}
              type="button"
              className={`cc-pagination-button ${
                page === currentPage
                  ? "cc-pagination-active"
                  : ""
              }`}
              aria-current={
                page === currentPage ? "page" : undefined
              }
              onClick={() => handlePageChange(page)}
            >
              {page}
            </button>
          )
        )}
      </div>

      <button
        type="button"
        className="cc-pagination-button"
        disabled={currentPage === totalPages}
        onClick={() => handlePageChange(currentPage + 1)}
      >
        Next
      </button>
    </nav>
  );
};

export default Pagination;