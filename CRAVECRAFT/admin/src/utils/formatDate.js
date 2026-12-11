const formatDate = (value, options = {}) => {
  const {
    locale = "en-IN",
    dateStyle = "medium",
    timeStyle,
    includeTime = false,
  } = options;

  if (!value) {
    return "N/A";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Invalid date";
  }

  const formatOptions = {
    dateStyle,
  };

  if (includeTime || timeStyle) {
    formatOptions.timeStyle = timeStyle || "short";
  }

  return new Intl.DateTimeFormat(
    locale,
    formatOptions
  ).format(date);
};

export default formatDate;