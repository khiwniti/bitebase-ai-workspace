/**
 * Data models for Bangkok F&B dataset
 */

export interface Restaurant {
  id: string;
  name: string;
  nameLocal?: string; // Thai name
  district: BangkokDistrict;
  subDistrict?: string;
  address: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  cuisine: CuisineType;
  priceRange: PriceRange;
  rating: number;
  reviewCount: number;
  isOpen24Hours: boolean;
  hasDelivery: boolean;
  hasParking: boolean;
  isHalal: boolean;
  isVegetarianFriendly: boolean;
  openingHours: OpeningHours;
  phoneNumber: string;
  website?: string;
  socialMedia?: {
    facebook?: string;
    instagram?: string;
    line?: string;
  };
  establishedYear: number;
  seatingCapacity: number;
  averageOrderValue: number;
  monthlyRevenue: number;
  monthlyCustomers: number;
  monthlyOrders: number;
  popularDishes: string[];
  specialties: string[];
  ambiance: AmbianceType[];
  paymentMethods: PaymentMethod[];
  createdAt: Date;
  updatedAt: Date;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  nameLocal?: string; // Thai name
  description: string;
  category: MenuCategory;
  price: number;
  originalPrice?: number; // For discounted items
  isSpicy: boolean;
  spiceLevel?: 1 | 2 | 3 | 4 | 5;
  isVegetarian: boolean;
  isVegan: boolean;
  isGlutenFree: boolean;
  isHalal: boolean;
  allergens: string[];
  ingredients: string[];
  preparationTime: number; // minutes
  calories?: number;
  isPopular: boolean;
  isRecommended: boolean;
  isAvailable: boolean;
  imageUrl?: string;
  monthlyOrders: number;
  rating: number;
  reviewCount: number;
  profitMargin: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Transaction {
  id: string;
  restaurantId: string;
  timestamp: Date;
  orderType: OrderType;
  paymentMethod: PaymentMethod;
  customerCount: number;
  items: TransactionItem[];
  subtotal: number;
  tax: number;
  serviceCharge: number;
  discount: number;
  total: number;
  tip?: number;
  customerAge?: number;
  customerGender?: 'male' | 'female' | 'other';
  customerNationality?: string;
  isFirstTimeCustomer: boolean;
  waitTime?: number; // minutes
  tableNumber?: string;
  deliveryAddress?: string;
  deliveryFee?: number;
  promotionCode?: string;
  loyaltyPointsEarned?: number;
  loyaltyPointsUsed?: number;
  weatherCondition?: WeatherCondition;
  isWeekend: boolean;
  isHoliday: boolean;
  createdAt: Date;
}

export interface TransactionItem {
  menuItemId: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  modifications?: string[];
  notes?: string;
}

export interface Review {
  id: string;
  restaurantId: string;
  menuItemId?: string;
  customerName?: string;
  rating: number;
  title?: string;
  content: string;
  contentLocal?: string; // Thai review
  sentimentScore: number; // -1 to 1
  sentimentLabel: 'negative' | 'neutral' | 'positive';
  aspects: ReviewAspect[];
  isVerified: boolean;
  helpfulCount: number;
  platform: ReviewPlatform;
  timestamp: Date;
  customerAge?: number;
  customerGender?: 'male' | 'female' | 'other';
  visitType?: 'dine_in' | 'takeaway' | 'delivery';
  createdAt: Date;
}

export interface ReviewAspect {
  aspect: 'food' | 'service' | 'ambiance' | 'value' | 'location' | 'cleanliness';
  score: number; // 1-5
  sentiment: number; // -1 to 1
}

// Enums and Types

export type BangkokDistrict = 
  | 'Sukhumvit' | 'Silom' | 'Siam' | 'Chatuchak' | 'Thonglor' | 'Ekkamai'
  | 'Phrom Phong' | 'Asok' | 'Ari' | 'Saphan Phut' | 'Khao San' | 'Chinatown'
  | 'Ratchathewi' | 'Phaya Thai' | 'Victory Monument' | 'Huai Khwang'
  | 'Din Daeng' | 'Dusit' | 'Phra Nakhon' | 'Bang Rak' | 'Pathum Wan'
  | 'Pom Prap Sattru Phai' | 'Samphanthawong' | 'Bang Kho Laem' | 'Yan Nawa'
  | 'Sathon' | 'Bang Kapi' | 'Huai Khwang' | 'Wang Thonglang' | 'Lat Phrao'
  | 'Chatuchak' | 'Bang Sue' | 'Laksi' | 'Don Mueang' | 'Sai Mai'
  | 'Khan Na Yao' | 'Saphan Sung' | 'Wang Thonglang' | 'Bueng Kum'
  | 'Nong Chok' | 'Min Buri' | 'Lat Krabang' | 'Prawet' | 'Suan Luang'
  | 'Saphan Sung' | 'Wang Thonglang' | 'Bueng Kum' | 'Nong Chok'
  | 'Min Buri' | 'Lat Krabang' | 'Prawet' | 'Suan Luang';

export type CuisineType = 
  | 'Thai' | 'Chinese' | 'Japanese' | 'Korean' | 'Italian' | 'French'
  | 'American' | 'Mexican' | 'Indian' | 'Vietnamese' | 'Malaysian'
  | 'Singaporean' | 'Indonesian' | 'Mediterranean' | 'Middle Eastern'
  | 'German' | 'British' | 'Australian' | 'Fusion' | 'International'
  | 'Street Food' | 'Seafood' | 'BBQ' | 'Vegetarian' | 'Vegan'
  | 'Halal' | 'Dessert' | 'Bakery' | 'Coffee' | 'Bar' | 'Buffet';

export type PriceRange = 'budget' | 'mid-range' | 'upscale' | 'fine-dining';

export type OrderType = 'dine_in' | 'takeaway' | 'delivery' | 'catering';

export type PaymentMethod = 
  | 'cash' | 'credit_card' | 'debit_card' | 'mobile_banking' | 'e_wallet'
  | 'qr_code' | 'bank_transfer' | 'cryptocurrency' | 'loyalty_points';

export type MenuCategory = 
  | 'appetizer' | 'soup' | 'salad' | 'main_course' | 'side_dish'
  | 'dessert' | 'beverage' | 'alcohol' | 'coffee' | 'tea'
  | 'smoothie' | 'juice' | 'snack' | 'breakfast' | 'lunch'
  | 'dinner' | 'brunch' | 'late_night' | 'kids_menu' | 'healthy'
  | 'spicy' | 'vegetarian' | 'vegan' | 'gluten_free' | 'halal';

export type AmbianceType = 
  | 'casual' | 'formal' | 'romantic' | 'family_friendly' | 'business'
  | 'trendy' | 'cozy' | 'lively' | 'quiet' | 'outdoor' | 'rooftop'
  | 'waterfront' | 'garden' | 'modern' | 'traditional' | 'rustic'
  | 'elegant' | 'hip' | 'intimate' | 'spacious' | 'artistic';

export type WeatherCondition = 
  | 'sunny' | 'cloudy' | 'rainy' | 'stormy' | 'hot' | 'humid' | 'cool';

export type ReviewPlatform = 
  | 'google' | 'facebook' | 'tripadvisor' | 'zomato' | 'foursquare'
  | 'yelp' | 'wongnai' | 'grab_food' | 'food_panda' | 'line_man';

export interface OpeningHours {
  monday: DayHours;
  tuesday: DayHours;
  wednesday: DayHours;
  thursday: DayHours;
  friday: DayHours;
  saturday: DayHours;
  sunday: DayHours;
}

export interface DayHours {
  isOpen: boolean;
  openTime?: string; // "09:00"
  closeTime?: string; // "22:00"
  breakStart?: string; // "14:00"
  breakEnd?: string; // "17:00"
}

// Utility types for data generation
export interface DataGenerationOptions {
  restaurantCount: number;
  menuItemsPerRestaurant: { min: number; max: number };
  transactionsPerDay: { min: number; max: number };
  reviewsPerRestaurant: { min: number; max: number };
  dateRange: {
    start: Date;
    end: Date;
  };
  includeSeasonality: boolean;
  includeWeatherEffects: boolean;
  includeHolidayEffects: boolean;
}

export interface SeasonalPattern {
  month: number;
  multiplier: number;
  popularCuisines: CuisineType[];
  weatherImpact: number;
}

export interface HolidayEffect {
  date: Date;
  name: string;
  multiplier: number;
  affectedCuisines: CuisineType[];
  orderTypeImpact: Record<OrderType, number>;
}