const {
  roundMoney,
} = require("./calculateOrderTotal");

/*
|--------------------------------------------------------------------------
| Normalize Discount Value
|--------------------------------------------------------------------------
*/

const normalizeDiscount = (value) => {
  const discount = Number(value);

  if (
    !Number.isFinite(discount) ||
    discount < 0
  ) {
    return 0;
  }

  return roundMoney(discount);
};

/*
|--------------------------------------------------------------------------
| Percentage Discount
|--------------------------------------------------------------------------
*/

const calculatePercentageDiscount = ({
  amount = 0,
  percentage = 0,
  maximumDiscount = null,
} = {}) => {
  const normalizedAmount =
    normalizeDiscount(amount);

  const normalizedPercentage =
    Number(percentage);

  if (
    !Number.isFinite(normalizedPercentage) ||
    normalizedPercentage < 0
  ) {
    return 0;
  }

  let discount =
    normalizedAmount *
    (normalizedPercentage / 100);

  if (
    maximumDiscount !== null &&
    maximumDiscount !== undefined
  ) {
    const maxDiscount =
      normalizeDiscount(maximumDiscount);

    discount = Math.min(
      discount,
      maxDiscount
    );
  }

  return roundMoney(
    Math.min(
      discount,
      normalizedAmount
    )
  );
};

/*
|--------------------------------------------------------------------------
| Fixed Amount Discount
|--------------------------------------------------------------------------
*/

const calculateFixedDiscount = ({
  amount = 0,
  discount = 0,
} = {}) => {
  const normalizedAmount =
    normalizeDiscount(amount);

  const normalizedDiscount =
    normalizeDiscount(discount);

  return roundMoney(
    Math.min(
      normalizedAmount,
      normalizedDiscount
    )
  );
};

/*
|--------------------------------------------------------------------------
| Generic Discount Calculator
|--------------------------------------------------------------------------
*/

const calculateDiscount = ({
  amount = 0,
  discountType = "percentage",
  discountValue = 0,
  maximumDiscount = null,
} = {}) => {
  const normalizedAmount =
    normalizeDiscount(amount);

  switch (discountType) {
    case "percentage":
      return calculatePercentageDiscount({
        amount: normalizedAmount,
        percentage: discountValue,
        maximumDiscount,
      });

    case "fixed":
    case "flat":
    case "amount":
      return calculateFixedDiscount({
        amount: normalizedAmount,
        discount: discountValue,
      });

    case "free_delivery":
      return 0;

    default:
      throw new Error(
        `Unsupported discount type: ${discountType}`
      );
  }
};

/*
|--------------------------------------------------------------------------
| Apply Discount to Amount
|--------------------------------------------------------------------------
*/

const applyDiscount = ({
  amount = 0,
  discountType = "percentage",
  discountValue = 0,
  maximumDiscount = null,
} = {}) => {
  const normalizedAmount =
    normalizeDiscount(amount);

  const discount =
    calculateDiscount({
      amount: normalizedAmount,
      discountType,
      discountValue,
      maximumDiscount,
    });

  return {
    originalAmount: normalizedAmount,
    discount,
    finalAmount: roundMoney(
      normalizedAmount - discount
    ),
  };
};

/*
|--------------------------------------------------------------------------
| Apply Multiple Discounts
|--------------------------------------------------------------------------
|
| Discounts are applied sequentially and the result
| can never become negative.
|--------------------------------------------------------------------------
*/

const applyDiscounts = (
  amount,
  discounts = []
) => {
  let currentAmount =
    normalizeDiscount(amount);

  let totalDiscount = 0;

  for (const discount of discounts) {
    const result = applyDiscount({
      amount: currentAmount,
      ...discount,
    });

    totalDiscount += result.discount;
    currentAmount = result.finalAmount;
  }

  return {
    originalAmount:
      normalizeDiscount(amount),
    totalDiscount: roundMoney(
      totalDiscount
    ),
    finalAmount: roundMoney(
      currentAmount
    ),
  };
};

/*
|--------------------------------------------------------------------------
| Exports
|--------------------------------------------------------------------------
*/

module.exports = {
  normalizeDiscount,
  calculatePercentageDiscount,
  calculateFixedDiscount,
  calculateDiscount,
  applyDiscount,
  applyDiscounts,
};