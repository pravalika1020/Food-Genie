const toDate = (
  value: Date | string | number
): Date => {
  if (value instanceof Date) {
    return value;
  }

  return new Date(value);
};

export const formatDate = (
  value: Date | string | number | null | undefined
): string => {
  if (value === null || value === undefined) {
    return "";
  }

  const date = toDate(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

export const formatDateTime = (
  value: Date | string | number | null | undefined
): string => {
  if (value === null || value === undefined) {
    return "";
  }

  const date = toDate(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
};

export const formatTime = (
  value: Date | string | number | null | undefined
): string => {
  if (value === null || value === undefined) {
    return "";
  }

  const date = toDate(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
};

export const getRelativeTime = (
  value: Date | string | number | null | undefined
): string => {
  if (value === null || value === undefined) {
    return "";
  }

  const date = toDate(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const now = Date.now();
  const difference = now - date.getTime();

  const seconds = Math.floor(
    Math.abs(difference) / 1000
  );

  if (seconds < 60) {
    return difference >= 0
      ? "Just now"
      : "In a few seconds";
  }

  const minutes = Math.floor(seconds / 60);

  if (minutes < 60) {
    return difference >= 0
      ? `${minutes} ${
          minutes === 1 ? "minute" : "minutes"
        } ago`
      : `In ${minutes} ${
          minutes === 1 ? "minute" : "minutes"
        }`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return difference >= 0
      ? `${hours} ${hours === 1 ? "hour" : "hours"} ago`
      : `In ${hours} ${hours === 1 ? "hour" : "hours"}`;
  }

  const days = Math.floor(hours / 24);

  if (days < 7) {
    return difference >= 0
      ? `${days} ${days === 1 ? "day" : "days"} ago`
      : `In ${days} ${days === 1 ? "day" : "days"}`;
  }

  return formatDate(date);
};

export const isToday = (
  value: Date | string | number | null | undefined
): boolean => {
  if (value === null || value === undefined) {
    return false;
  }

  const date = toDate(value);

  if (Number.isNaN(date.getTime())) {
    return false;
  }

  const today = new Date();

  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
};

export const isYesterday = (
  value: Date | string | number | null | undefined
): boolean => {
  if (value === null || value === undefined) {
    return false;
  }

  const date = toDate(value);

  if (Number.isNaN(date.getTime())) {
    return false;
  }

  const yesterday = new Date();

  yesterday.setDate(yesterday.getDate() - 1);

  return (
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear()
  );
};

export const getDateLabel = (
  value: Date | string | number | null | undefined
): string => {
  if (value === null || value === undefined) {
    return "";
  }

  if (isToday(value)) {
    return "Today";
  }

  if (isYesterday(value)) {
    return "Yesterday";
  }

  return formatDate(value);
};