import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';

export const generateBookingCode = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `TKT${timestamp}${random}`;
};

export const generateTransactionId = () => {
  return `TXN${Date.now()}${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
};

export const generatePromoCode = () => {
  return crypto.randomBytes(4).toString('hex').toUpperCase();
};

export const generatePasswordResetToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

export const calculateDiscount = (totalAmount, promoCode) => {
  if (!promoCode) return 0;

  if (totalAmount < promoCode.minPurchase) return 0;

  let discount;
  if (promoCode.discountType === 'percentage') {
    discount = (totalAmount * promoCode.discountValue) / 100;
  } else {
    discount = promoCode.discountValue;
  }

  if (promoCode.maxDiscount && discount > promoCode.maxDiscount) {
    discount = promoCode.maxDiscount;
  }

  return parseFloat(discount.toFixed(2));
};

export const calculateTaxes = (amount, taxRate = 18) => {
  return parseFloat(((amount * taxRate) / 100).toFixed(2));
};

export const calculateConvenienceFee = (amount, feePercentage = 2.5) => {
  return parseFloat(((amount * feePercentage) / 100).toFixed(2));
};

export const formatDateTime = (date, time) => {
  const dateObj = new Date(`${date}T${time}`);
  return dateObj.toLocaleString();
};

export const addMinutes = (date, minutes) => {
  return new Date(date.getTime() + minutes * 60000);
};

export const isExpired = (date) => {
  return new Date() > new Date(date);
};
