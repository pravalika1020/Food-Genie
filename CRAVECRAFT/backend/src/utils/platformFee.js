const DEFAULT_PLATFORM_FEE = 10;

const getPlatformFee = () => {
  const fee = Number(
    process.env.CRAVECRAFT_PLATFORM_FEE
  );

  if (!Number.isFinite(fee) || fee < 0) {
    return DEFAULT_PLATFORM_FEE;
  }

  return Number(fee.toFixed(2));
};

const CRAVECRAFT_PLATFORM_FEE =
  getPlatformFee();

const calculatePlatformFee = () => {
  return CRAVECRAFT_PLATFORM_FEE;
};

const isPlatformFeeEnabled = () => {
  return CRAVECRAFT_PLATFORM_FEE > 0;
};

module.exports = {
  DEFAULT_PLATFORM_FEE,
  CRAVECRAFT_PLATFORM_FEE,
  getPlatformFee,
  calculatePlatformFee,
  isPlatformFeeEnabled,
};