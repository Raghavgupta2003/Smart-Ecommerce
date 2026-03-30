const MS_PER_DAY = 24 * 60 * 60 * 1000;

const toStartOfDay = (dateInput) => {
  const date = new Date(dateInput);
  date.setHours(0, 0, 0, 0);
  return date;
};

const getDiscountPercentageByDaysLeft = (daysToExpiry) => {
  if (daysToExpiry < 0) {
    return 0;
  }

  if (daysToExpiry <= 1) {
    return 50;
  }

  if (daysToExpiry <= 3) {
    return 25;
  }

  if (daysToExpiry <= 7) {
    return 10;
  }

  return 0;
};

const getGroceryExpiryInfo = (product, now = new Date()) => {
  const isGrocery = product?.category === "grocery";

  if (!isGrocery || !product?.expiryDate) {
    const basePrice = Number(product?.price || 0);

    return {
      isGrocery,
      hasExpiryDate: Boolean(product?.expiryDate),
      expiryDate: product?.expiryDate || null,
      daysToExpiry: null,
      isExpired: false,
      isExpiringSoon: false,
      expiryBadge: null,
      discountPercentage: 0,
      originalPrice: basePrice,
      discountedPrice: basePrice,
      savings: 0,
    };
  }

  const expiryDay = toStartOfDay(product.expiryDate);
  const today = toStartOfDay(now);
  const diffDays = Math.round((expiryDay.getTime() - today.getTime()) / MS_PER_DAY);
  const discountPercentage = getDiscountPercentageByDaysLeft(diffDays);
  const originalPrice = Number(product.price || 0);
  const discountedPrice = Number(
    (originalPrice * (1 - discountPercentage / 100)).toFixed(2)
  );

  return {
    isGrocery,
    hasExpiryDate: true,
    expiryDate: product.expiryDate,
    daysToExpiry: diffDays,
    isExpired: diffDays < 0,
    isExpiringSoon: diffDays >= 0 && diffDays <= 7,
    expiryBadge: diffDays >= 0 && diffDays <= 7 ? "Expiring Soon" : null,
    discountPercentage,
    originalPrice,
    discountedPrice,
    savings: Number((originalPrice - discountedPrice).toFixed(2)),
  };
};

const enrichProductWithPricing = (product, now = new Date()) => {
  const plain = product.toObject ? product.toObject() : { ...product };
  const pricing = getGroceryExpiryInfo(plain, now);

  return {
    ...plain,
    pricing,
  };
};

module.exports = {
  getGroceryExpiryInfo,
  enrichProductWithPricing,
};
