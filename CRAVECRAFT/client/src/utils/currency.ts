export const formatCurrency = (
  amount: number | null | undefined,
  currency = "INR"
): string => {
  const value = Number(amount ?? 0);

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value);
};

export const formatPrice = (
  amount: number | null | undefined
): string => {
  return formatCurrency(amount, "INR");
};

export const roundAmount = (
  amount: number | null | undefined,
  decimals = 2
): number => {
  const value = Number(amount ?? 0);
  const multiplier = Math.pow(10, decimals);

  return Math.round((value + Number.EPSILON) * multiplier) / multiplier;
};

export const calculateDiscountAmount = (
  originalPrice: number,
  discountPrice: number
): number => {
  return Math.max(
    0,
    roundAmount(originalPrice - discountPrice)
  );
};

export const calculateDiscountPercentage = (
  originalPrice: number,
  discountPrice: number
): number => {
  if (originalPrice <= 0) {
    return 0;
  }

  const percentage =
    ((originalPrice - discountPrice) / originalPrice) * 100;

  return Math.max(0, Math.round(percentage));
};

export const formatDiscount = (
  originalPrice: number,
  discountPrice: number
): string => {
  const percentage = calculateDiscountPercentage(
    originalPrice,
    discountPrice
  );

  return `${percentage}% OFF`;
};