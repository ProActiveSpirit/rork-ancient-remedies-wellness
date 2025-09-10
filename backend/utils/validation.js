const { body, param, query } = require('express-validator');

// Common validation patterns
const emailValidation = body('email')
  .isEmail()
  .normalizeEmail()
  .withMessage('Please provide a valid email address');

const passwordValidation = body('password')
  .isLength({ min: 6 })
  .withMessage('Password must be at least 6 characters long')
  .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
  .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number');

const nameValidation = body('name')
  .trim()
  .isLength({ min: 2, max: 100 })
  .withMessage('Name must be between 2 and 100 characters')
  .matches(/^[a-zA-Z\s'-]+$/)
  .withMessage('Name can only contain letters, spaces, hyphens, and apostrophes');

const amountValidation = body('amount')
  .isInt({ min: 50 })
  .withMessage('Amount must be at least 50 cents');

const currencyValidation = body('currency')
  .isIn(['usd', 'eur', 'gbp', 'cad', 'aud'])
  .withMessage('Currency must be usd, eur, gbp, cad, or aud');

const messageValidation = body('message')
  .trim()
  .isLength({ min: 1, max: 4000 })
  .withMessage('Message must be between 1 and 4000 characters');

const modelValidation = body('model')
  .optional()
  .isIn(['claude-3-sonnet-20240229', 'claude-3-haiku-20240307', 'claude-3-opus-20240229'])
  .withMessage('Invalid model selection');

const contextValidation = body('context')
  .optional()
  .isObject()
  .withMessage('Context must be an object');

// ID validation
const idValidation = param('id')
  .isUUID(4)
  .withMessage('Invalid ID format');

const customerIdValidation = param('customerId')
  .notEmpty()
  .withMessage('Customer ID is required');

const subscriptionIdValidation = param('subscriptionId')
  .notEmpty()
  .withMessage('Subscription ID is required');

// Query validation
const paginationValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
];

// Stripe specific validations
const stripePaymentIntentValidation = [
  amountValidation,
  currencyValidation,
  emailValidation,
  body('metadata')
    .optional()
    .isObject()
    .withMessage('Metadata must be an object')
];

const stripeSubscriptionValidation = [
  body('priceId')
    .notEmpty()
    .withMessage('Price ID is required'),
  emailValidation,
  body('payment_method_id')
    .notEmpty()
    .withMessage('Payment method ID is required'),
  body('metadata')
    .optional()
    .isObject()
    .withMessage('Metadata must be an object')
];

// AI specific validations
const aiRequestValidation = [
  messageValidation,
  modelValidation,
  contextValidation
];

// Auth specific validations
const loginValidation = [
  emailValidation,
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

const registerValidation = [
  emailValidation,
  passwordValidation,
  nameValidation
];

const changePasswordValidation = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  passwordValidation
];

const forgotPasswordValidation = [
  emailValidation
];

const resetPasswordValidation = [
  body('token')
    .notEmpty()
    .withMessage('Reset token is required'),
  passwordValidation
];

// Profile validation
const profileUpdateValidation = [
  nameValidation.optional(),
  body('preferences')
    .optional()
    .isObject()
    .withMessage('Preferences must be an object'),
  body('preferences.theme')
    .optional()
    .isIn(['light', 'dark', 'auto'])
    .withMessage('Theme must be light, dark, or auto'),
  body('preferences.notifications')
    .optional()
    .isBoolean()
    .withMessage('Notifications must be a boolean'),
  body('preferences.language')
    .optional()
    .isIn(['en', 'es', 'fr', 'de'])
    .withMessage('Language must be en, es, fr, or de')
];

// Utility functions
const sanitizeInput = (input) => {
  if (typeof input === 'string') {
    return input.trim().replace(/[<>]/g, '');
  }
  return input;
};

const validateObjectId = (id) => {
  const objectIdPattern = /^[0-9a-fA-F]{24}$/;
  return objectIdPattern.test(id);
};

const validateEmail = (email) => {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailPattern.test(email);
};

const validatePhone = (phone) => {
  const phonePattern = /^\+?[\d\s\-\(\)]{10,}$/;
  return phonePattern.test(phone);
};

module.exports = {
  // Validation chains
  emailValidation,
  passwordValidation,
  nameValidation,
  amountValidation,
  currencyValidation,
  messageValidation,
  modelValidation,
  contextValidation,
  idValidation,
  customerIdValidation,
  subscriptionIdValidation,
  paginationValidation,
  stripePaymentIntentValidation,
  stripeSubscriptionValidation,
  aiRequestValidation,
  loginValidation,
  registerValidation,
  changePasswordValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
  profileUpdateValidation,
  
  // Utility functions
  sanitizeInput,
  validateObjectId,
  validateEmail,
  validatePhone
}; 