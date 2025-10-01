import { 
  CreateUserInput, 
  UpdateUserInput,
  CreateRestaurantInput, 
  UpdateRestaurantInput,
  CreateMenuItemInput, 
  UpdateMenuItemInput,
  CreateTransactionInput,
  CreateReviewInput,
  CreateSessionStateInput,
  CreateAnalyticsResultInput,
  UserRole,
  TransactionChannel,
  AnalyticsType,
  Coordinates
} from './types';

// Validation error class
export class ValidationError extends Error {
  constructor(message: string, public field?: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

// Utility validation functions
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const isValidPhone = (phone: string): boolean => {
  // Thai phone number format: +66-X-XXXX-XXXX or 0X-XXXX-XXXX
  const phoneRegex = /^(\+66|0)[0-9]{1,2}-?[0-9]{3,4}-?[0-9]{4}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
};

export const isValidCoordinates = (coordinates: Coordinates): boolean => {
  const { latitude, longitude } = coordinates;
  return (
    latitude >= -90 && latitude <= 90 &&
    longitude >= -180 && longitude <= 180
  );
};

export const isValidBangkokCoordinates = (coordinates: Coordinates): boolean => {
  const { latitude, longitude } = coordinates;
  // Bangkok approximate bounds
  return (
    latitude >= 13.4 && latitude <= 14.0 &&
    longitude >= 100.2 && longitude <= 100.9
  );
};

export const isValidPrice = (price: number): boolean => {
  return price >= 0 && price <= 100000; // Max 100,000 THB
};

export const isValidRating = (rating: number): boolean => {
  return rating >= 1 && rating <= 5 && Number.isInteger(rating);
};

export const isValidQuantity = (quantity: number): boolean => {
  return quantity > 0 && Number.isInteger(quantity) && quantity <= 1000;
};

// Bangkok-specific validation
export const BANGKOK_DISTRICTS = [
  'Sukhumvit', 'Silom', 'Siam', 'Chatuchak', 'Thonglor', 'Ekkamai',
  'Phrom Phong', 'Asok', 'Ratchathewi', 'Pathum Wan', 'Bang Rak',
  'Sathorn', 'Lumpini', 'Ploenchit', 'Chit Lom', 'Phaya Thai',
  'Victory Monument', 'Saphan Phut', 'Khlong Toei', 'Huai Khwang',
  'Din Daeng', 'Ratchada', 'Lat Phrao', 'Wang Thonglang', 'Saphan Sung',
  'Bueng Kum', 'Nong Chok', 'Min Buri', 'Lat Krabang', 'Suvarnabhumi',
  'Prawet', 'Suan Luang', 'Phra Khanong', 'Watthana', 'Khlong San',
  'Thon Buri', 'Klong Toey', 'Yannawa', 'Sathon', 'Bang Kho Laem',
  'Phra Pradaeng', 'Bang Na', 'Phra Samut Chedi', 'Bang Phli'
];

export const DELIVERY_PLATFORMS = [
  'GrabFood', 'Foodpanda', 'LINE MAN', 'Robinhood', 'GET', 'Lalamove Food'
];

export const CUISINE_TYPES = [
  'Thai', 'Chinese', 'Japanese', 'Korean', 'Italian', 'American',
  'Indian', 'Vietnamese', 'Mexican', 'French', 'Mediterranean',
  'Fusion', 'Street Food', 'Seafood', 'BBQ', 'Vegetarian', 'Vegan',
  'Halal', 'Dessert', 'Coffee', 'Bakery', 'Fast Food'
];

export const isValidBangkokDistrict = (district: string): boolean => {
  return BANGKOK_DISTRICTS.includes(district);
};

export const isValidDeliveryPlatform = (platform: string): boolean => {
  return DELIVERY_PLATFORMS.includes(platform);
};

export const isValidCuisineType = (cuisine: string): boolean => {
  return CUISINE_TYPES.includes(cuisine);
};

// User validation
export const validateCreateUser = (input: CreateUserInput): void => {
  if (!input.email || !isValidEmail(input.email)) {
    throw new ValidationError('Valid email is required', 'email');
  }

  if (!input.password || input.password.length < 8) {
    throw new ValidationError('Password must be at least 8 characters', 'password');
  }

  if (input.name && (input.name.length < 2 || input.name.length > 100)) {
    throw new ValidationError('Name must be between 2 and 100 characters', 'name');
  }

  if (input.role && !Object.values(UserRole).includes(input.role)) {
    throw new ValidationError('Invalid user role', 'role');
  }
};

export const validateUpdateUser = (input: UpdateUserInput): void => {
  if (input.name !== undefined && (input.name.length < 2 || input.name.length > 100)) {
    throw new ValidationError('Name must be between 2 and 100 characters', 'name');
  }

  if (input.role && !Object.values(UserRole).includes(input.role)) {
    throw new ValidationError('Invalid user role', 'role');
  }
};

// Restaurant validation
export const validateCreateRestaurant = (input: CreateRestaurantInput): void => {
  if (!input.name || input.name.length < 2 || input.name.length > 255) {
    throw new ValidationError('Restaurant name must be between 2 and 255 characters', 'name');
  }

  if (!input.cuisineTypes || input.cuisineTypes.length === 0) {
    throw new ValidationError('At least one cuisine type is required', 'cuisineTypes');
  }

  input.cuisineTypes.forEach(cuisine => {
    if (!isValidCuisineType(cuisine)) {
      throw new ValidationError(`Invalid cuisine type: ${cuisine}`, 'cuisineTypes');
    }
  });

  if (input.district && !isValidBangkokDistrict(input.district)) {
    throw new ValidationError(`Invalid Bangkok district: ${input.district}`, 'district');
  }

  if (input.coordinates && !isValidBangkokCoordinates(input.coordinates)) {
    throw new ValidationError('Coordinates must be within Bangkok area', 'coordinates');
  }

  if (input.phone && !isValidPhone(input.phone)) {
    throw new ValidationError('Invalid phone number format', 'phone');
  }

  if (!input.deliveryPlatforms || input.deliveryPlatforms.length === 0) {
    throw new ValidationError('At least one delivery platform is required', 'deliveryPlatforms');
  }

  input.deliveryPlatforms.forEach(platform => {
    if (!isValidDeliveryPlatform(platform)) {
      throw new ValidationError(`Invalid delivery platform: ${platform}`, 'deliveryPlatforms');
    }
  });
};

export const validateUpdateRestaurant = (input: UpdateRestaurantInput): void => {
  if (input.name !== undefined && (input.name.length < 2 || input.name.length > 255)) {
    throw new ValidationError('Restaurant name must be between 2 and 255 characters', 'name');
  }

  if (input.cuisineTypes !== undefined) {
    if (input.cuisineTypes.length === 0) {
      throw new ValidationError('At least one cuisine type is required', 'cuisineTypes');
    }
    input.cuisineTypes.forEach(cuisine => {
      if (!isValidCuisineType(cuisine)) {
        throw new ValidationError(`Invalid cuisine type: ${cuisine}`, 'cuisineTypes');
      }
    });
  }

  if (input.district && !isValidBangkokDistrict(input.district)) {
    throw new ValidationError(`Invalid Bangkok district: ${input.district}`, 'district');
  }

  if (input.coordinates && !isValidBangkokCoordinates(input.coordinates)) {
    throw new ValidationError('Coordinates must be within Bangkok area', 'coordinates');
  }

  if (input.phone && !isValidPhone(input.phone)) {
    throw new ValidationError('Invalid phone number format', 'phone');
  }

  if (input.deliveryPlatforms !== undefined) {
    if (input.deliveryPlatforms.length === 0) {
      throw new ValidationError('At least one delivery platform is required', 'deliveryPlatforms');
    }
    input.deliveryPlatforms.forEach(platform => {
      if (!isValidDeliveryPlatform(platform)) {
        throw new ValidationError(`Invalid delivery platform: ${platform}`, 'deliveryPlatforms');
      }
    });
  }
};

// Menu item validation
export const validateCreateMenuItem = (input: CreateMenuItemInput): void => {
  if (!input.restaurantId) {
    throw new ValidationError('Restaurant ID is required', 'restaurantId');
  }

  if (!input.canonicalName || input.canonicalName.length < 2 || input.canonicalName.length > 255) {
    throw new ValidationError('Menu item name must be between 2 and 255 characters', 'canonicalName');
  }

  if (input.basePrice !== undefined && !isValidPrice(input.basePrice)) {
    throw new ValidationError('Base price must be between 0 and 100,000 THB', 'basePrice');
  }

  if (input.cost !== undefined && !isValidPrice(input.cost)) {
    throw new ValidationError('Cost must be between 0 and 100,000 THB', 'cost');
  }

  if (input.basePrice !== undefined && input.cost !== undefined && input.cost > input.basePrice) {
    throw new ValidationError('Cost cannot be higher than base price', 'cost');
  }

  if (input.description && input.description.length > 1000) {
    throw new ValidationError('Description cannot exceed 1000 characters', 'description');
  }
};

export const validateUpdateMenuItem = (input: UpdateMenuItemInput): void => {
  if (input.canonicalName !== undefined && (input.canonicalName.length < 2 || input.canonicalName.length > 255)) {
    throw new ValidationError('Menu item name must be between 2 and 255 characters', 'canonicalName');
  }

  if (input.basePrice !== undefined && !isValidPrice(input.basePrice)) {
    throw new ValidationError('Base price must be between 0 and 100,000 THB', 'basePrice');
  }

  if (input.cost !== undefined && !isValidPrice(input.cost)) {
    throw new ValidationError('Cost must be between 0 and 100,000 THB', 'cost');
  }

  if (input.description !== undefined && input.description.length > 1000) {
    throw new ValidationError('Description cannot exceed 1000 characters', 'description');
  }
};

// Transaction validation
export const validateCreateTransaction = (input: CreateTransactionInput): void => {
  if (!input.restaurantId) {
    throw new ValidationError('Restaurant ID is required', 'restaurantId');
  }

  if (!input.menuItemId) {
    throw new ValidationError('Menu item ID is required', 'menuItemId');
  }

  if (!input.orderTimestamp) {
    throw new ValidationError('Order timestamp is required', 'orderTimestamp');
  }

  if (!isValidQuantity(input.quantity)) {
    throw new ValidationError('Quantity must be a positive integer between 1 and 1000', 'quantity');
  }

  if (!isValidPrice(input.unitPrice)) {
    throw new ValidationError('Unit price must be between 0 and 100,000 THB', 'unitPrice');
  }

  if (!isValidPrice(input.totalAmount)) {
    throw new ValidationError('Total amount must be between 0 and 100,000 THB', 'totalAmount');
  }

  // Validate total amount calculation
  const expectedTotal = input.quantity * input.unitPrice;
  if (Math.abs(input.totalAmount - expectedTotal) > 0.01) {
    throw new ValidationError('Total amount does not match quantity × unit price', 'totalAmount');
  }

  if (!Object.values(TransactionChannel).includes(input.channel)) {
    throw new ValidationError('Invalid transaction channel', 'channel');
  }

  if (input.platform && !isValidDeliveryPlatform(input.platform)) {
    throw new ValidationError(`Invalid platform: ${input.platform}`, 'platform');
  }
};

// Review validation
export const validateCreateReview = (input: CreateReviewInput): void => {
  if (!input.restaurantId) {
    throw new ValidationError('Restaurant ID is required', 'restaurantId');
  }

  if (!input.platform || input.platform.length < 2 || input.platform.length > 100) {
    throw new ValidationError('Platform name must be between 2 and 100 characters', 'platform');
  }

  if (!isValidRating(input.rating)) {
    throw new ValidationError('Rating must be an integer between 1 and 5', 'rating');
  }

  if (input.reviewText && input.reviewText.length > 5000) {
    throw new ValidationError('Review text cannot exceed 5000 characters', 'reviewText');
  }

  if (input.sentimentScore !== undefined && (input.sentimentScore < -1 || input.sentimentScore > 1)) {
    throw new ValidationError('Sentiment score must be between -1 and 1', 'sentimentScore');
  }

  if (input.reviewDate && input.reviewDate > new Date()) {
    throw new ValidationError('Review date cannot be in the future', 'reviewDate');
  }
};

// Session state validation
export const validateCreateSessionState = (input: CreateSessionStateInput): void => {
  if (!input.sessionId) {
    throw new ValidationError('Session ID is required', 'sessionId');
  }

  if (input.version < 0) {
    throw new ValidationError('Version must be non-negative', 'version');
  }

  if (!input.stateData || typeof input.stateData !== 'object') {
    throw new ValidationError('State data must be a valid object', 'stateData');
  }

  if (input.expiresAt && input.expiresAt <= new Date()) {
    throw new ValidationError('Expiration date must be in the future', 'expiresAt');
  }
};

// Analytics result validation
export const validateCreateAnalyticsResult = (input: CreateAnalyticsResultInput): void => {
  if (!Object.values(AnalyticsType).includes(input.type)) {
    throw new ValidationError('Invalid analytics type', 'type');
  }

  if (!input.data || typeof input.data !== 'object') {
    throw new ValidationError('Data must be a valid object', 'data');
  }

  if (input.expiresAt && input.expiresAt <= new Date()) {
    throw new ValidationError('Expiration date must be in the future', 'expiresAt');
  }
};

// Batch validation utilities
export const validateBatchTransactions = (inputs: CreateTransactionInput[]): void => {
  if (!inputs || inputs.length === 0) {
    throw new ValidationError('At least one transaction is required');
  }

  if (inputs.length > 1000) {
    throw new ValidationError('Cannot process more than 1000 transactions at once');
  }

  inputs.forEach((input, index) => {
    try {
      validateCreateTransaction(input);
    } catch (error) {
      throw new ValidationError(`Transaction ${index + 1}: ${error.message}`, error.field);
    }
  });
};

export const validateBatchReviews = (inputs: CreateReviewInput[]): void => {
  if (!inputs || inputs.length === 0) {
    throw new ValidationError('At least one review is required');
  }

  if (inputs.length > 500) {
    throw new ValidationError('Cannot process more than 500 reviews at once');
  }

  inputs.forEach((input, index) => {
    try {
      validateCreateReview(input);
    } catch (error) {
      throw new ValidationError(`Review ${index + 1}: ${error.message}`, error.field);
    }
  });
};