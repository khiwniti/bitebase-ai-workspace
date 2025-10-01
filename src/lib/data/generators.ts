/**
 * Data generators for Bangkok F&B sample dataset
 */

import { 
  Restaurant, MenuItem, Transaction, Review, TransactionItem,
  BangkokDistrict, CuisineType, PriceRange, OrderType, PaymentMethod,
  MenuCategory, AmbianceType, WeatherCondition, ReviewPlatform,
  OpeningHours, DayHours, DataGenerationOptions, SeasonalPattern,
  HolidayEffect, ReviewAspect
} from './models';

/**
 * Bangkok F&B Data Generator
 */
export class BangkokDataGenerator {
  private static readonly DISTRICTS: BangkokDistrict[] = [
    'Sukhumvit', 'Silom', 'Siam', 'Chatuchak', 'Thonglor', 'Ekkamai',
    'Phrom Phong', 'Asok', 'Ari', 'Saphan Phut', 'Khao San', 'Chinatown',
    'Ratchathewi', 'Phaya Thai', 'Victory Monument', 'Huai Khwang',
    'Din Daeng', 'Dusit', 'Phra Nakhon', 'Bang Rak', 'Pathum Wan'
  ];

  private static readonly CUISINES: CuisineType[] = [
    'Thai', 'Chinese', 'Japanese', 'Korean', 'Italian', 'French',
    'American', 'Mexican', 'Indian', 'Vietnamese', 'Malaysian',
    'Singaporean', 'Indonesian', 'Mediterranean', 'Middle Eastern',
    'Street Food', 'Seafood', 'BBQ', 'Vegetarian', 'Fusion'
  ];

  private static readonly THAI_RESTAURANT_NAMES = [
    'Krua Thai', 'Baan Thai', 'Rim Tang', 'Suan Phlu', 'Thip Samai',
    'Jay Fai', 'Somtum Der', 'Bo.lan', 'Gaggan', 'Nahm',
    'Paste Bangkok', 'R-Haan', 'Sra Bua', 'Le Du', 'Err Urban Rustic Thai',
    'Supanniga Eating Room', 'Methavalai Sorndaeng', 'Raan Jay Fai',
    'Polo Fried Chicken', 'Thipsamai Pad Thai', 'Kuang Heng Pratunam Chicken Rice',
    'Jok Prince', 'Roti-Mataba', 'Hoy Tod Chaw Lae', 'Khao Gaeng Jake Puey'
  ];

  private static readonly INTERNATIONAL_RESTAURANT_NAMES = [
    'The Deck', 'Vertigo', 'Sirocco', 'Lebua', 'Breeze',
    'Above Eleven', 'Octave', 'Red Sky', 'Moon Bar', 'Sky Bar',
    'Zoom', 'Attitude', 'Three Sixty', 'Vanilla Sky', 'Cloud 47',
    'Char', 'Prime', 'Steakhouse Co', 'Ruth\'s Chris', 'Wolfgang\'s',
    'Nobu', 'Zuma', 'Mizuki', 'Sushi Masato', 'Ginza Sushi Ichi',
    'Pizza Massilia', 'Peppina', 'Appia', 'Il Bolognese', 'Rossini\'s'
  ];

  private static readonly THAI_DISHES = [
    'Pad Thai', 'Tom Yum Goong', 'Green Curry', 'Massaman Curry', 'Som Tam',
    'Mango Sticky Rice', 'Pad Krapow', 'Tom Kha Gai', 'Larb', 'Pad See Ew',
    'Boat Noodles', 'Khao Pad', 'Gaeng Keow Wan', 'Yam Wun Sen', 'Satay',
    'Moo Ping', 'Khao Soi', 'Pad Woon Sen', 'Thai Fried Rice', 'Panang Curry'
  ];

  private static readonly SEASONAL_PATTERNS: SeasonalPattern[] = [
    { month: 1, multiplier: 0.9, popularCuisines: ['Thai', 'Chinese'], weatherImpact: 0.1 },
    { month: 2, multiplier: 0.95, popularCuisines: ['Thai', 'Chinese'], weatherImpact: 0.1 },
    { month: 3, multiplier: 1.1, popularCuisines: ['Thai', 'Street Food'], weatherImpact: 0.2 },
    { month: 4, multiplier: 1.2, popularCuisines: ['Thai', 'Street Food'], weatherImpact: 0.3 },
    { month: 5, multiplier: 1.0, popularCuisines: ['Thai', 'Japanese'], weatherImpact: 0.4 },
    { month: 6, multiplier: 0.8, popularCuisines: ['Japanese', 'Korean'], weatherImpact: 0.5 },
    { month: 7, multiplier: 0.85, popularCuisines: ['Japanese', 'Korean'], weatherImpact: 0.5 },
    { month: 8, multiplier: 0.9, popularCuisines: ['Japanese', 'Korean'], weatherImpact: 0.4 },
    { month: 9, multiplier: 0.95, popularCuisines: ['Thai', 'Italian'], weatherImpact: 0.4 },
    { month: 10, multiplier: 1.05, popularCuisines: ['Thai', 'Italian'], weatherImpact: 0.3 },
    { month: 11, multiplier: 1.15, popularCuisines: ['Thai', 'International'], weatherImpact: 0.2 },
    { month: 12, multiplier: 1.25, popularCuisines: ['International', 'Thai'], weatherImpact: 0.1 }
  ];

  private static readonly HOLIDAY_EFFECTS: HolidayEffect[] = [
    {
      date: new Date(2024, 0, 1), // New Year
      name: 'New Year\'s Day',
      multiplier: 1.5,
      affectedCuisines: ['International', 'Thai'],
      orderTypeImpact: { dine_in: 1.8, takeaway: 1.2, delivery: 1.3, catering: 2.0 }
    },
    {
      date: new Date(2024, 3, 13), // Songkran
      name: 'Songkran Festival',
      multiplier: 2.0,
      affectedCuisines: ['Thai', 'Street Food'],
      orderTypeImpact: { dine_in: 2.5, takeaway: 1.8, delivery: 1.5, catering: 3.0 }
    },
    {
      date: new Date(2024, 11, 25), // Christmas
      name: 'Christmas Day',
      multiplier: 1.8,
      affectedCuisines: ['International', 'Italian', 'French'],
      orderTypeImpact: { dine_in: 2.2, takeaway: 1.4, delivery: 1.6, catering: 2.5 }
    }
  ];

  /**
   * Generate complete Bangkok F&B dataset
   */
  static generateDataset(options: DataGenerationOptions): {
    restaurants: Restaurant[];
    menuItems: MenuItem[];
    transactions: Transaction[];
    reviews: Review[];
  } {
    console.log('Generating Bangkok F&B dataset...');
    
    const restaurants = this.generateRestaurants(options.restaurantCount);
    console.log(`Generated ${restaurants.length} restaurants`);
    
    const menuItems = this.generateMenuItems(restaurants, options.menuItemsPerRestaurant);
    console.log(`Generated ${menuItems.length} menu items`);
    
    const transactions = this.generateTransactions(
      restaurants, 
      menuItems, 
      options.transactionsPerDay,
      options.dateRange,
      options.includeSeasonality,
      options.includeWeatherEffects,
      options.includeHolidayEffects
    );
    console.log(`Generated ${transactions.length} transactions`);
    
    const reviews = this.generateReviews(restaurants, menuItems, options.reviewsPerRestaurant);
    console.log(`Generated ${reviews.length} reviews`);
    
    return { restaurants, menuItems, transactions, reviews };
  }

  /**
   * Generate restaurants
   */
  static generateRestaurants(count: number): Restaurant[] {
    const restaurants: Restaurant[] = [];
    
    for (let i = 0; i < count; i++) {
      const cuisine = this.randomChoice(this.CUISINES);
      const district = this.randomChoice(this.DISTRICTS);
      const priceRange = this.randomChoice(['budget', 'mid-range', 'upscale', 'fine-dining'] as PriceRange[]);
      
      const restaurant: Restaurant = {
        id: `restaurant-${i + 1}`,
        name: this.generateRestaurantName(cuisine),
        nameLocal: cuisine === 'Thai' ? this.generateThaiName() : undefined,
        district,
        subDistrict: this.generateSubDistrict(district),
        address: this.generateAddress(district),
        coordinates: this.generateCoordinates(district),
        cuisine,
        priceRange,
        rating: this.randomFloat(3.0, 5.0, 1),
        reviewCount: this.randomInt(10, 2000),
        isOpen24Hours: Math.random() < 0.1,
        hasDelivery: Math.random() < 0.8,
        hasParking: Math.random() < 0.6,
        isHalal: Math.random() < 0.2,
        isVegetarianFriendly: Math.random() < 0.4,
        openingHours: this.generateOpeningHours(),
        phoneNumber: this.generatePhoneNumber(),
        website: Math.random() < 0.6 ? this.generateWebsite() : undefined,
        socialMedia: Math.random() < 0.7 ? this.generateSocialMedia() : undefined,
        establishedYear: this.randomInt(1990, 2024),
        seatingCapacity: this.generateSeatingCapacity(priceRange),
        averageOrderValue: this.generateAverageOrderValue(priceRange),
        monthlyRevenue: this.generateMonthlyRevenue(priceRange),
        monthlyCustomers: this.generateMonthlyCustomers(priceRange),
        monthlyOrders: this.generateMonthlyOrders(priceRange),
        popularDishes: this.generatePopularDishes(cuisine),
        specialties: this.generateSpecialties(cuisine),
        ambiance: this.generateAmbiance(priceRange),
        paymentMethods: this.generatePaymentMethods(),
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      restaurants.push(restaurant);
    }
    
    return restaurants;
  }

  /**
   * Generate menu items for restaurants
   */
  static generateMenuItems(
    restaurants: Restaurant[], 
    itemsPerRestaurant: { min: number; max: number }
  ): MenuItem[] {
    const menuItems: MenuItem[] = [];
    
    restaurants.forEach(restaurant => {
      const itemCount = this.randomInt(itemsPerRestaurant.min, itemsPerRestaurant.max);
      
      for (let i = 0; i < itemCount; i++) {
        const category = this.randomChoice([
          'appetizer', 'soup', 'salad', 'main_course', 'side_dish',
          'dessert', 'beverage', 'coffee', 'tea'
        ] as MenuCategory[]);
        
        const menuItem: MenuItem = {
          id: `menu-${restaurant.id}-${i + 1}`,
          restaurantId: restaurant.id,
          name: this.generateMenuItemName(restaurant.cuisine, category),
          nameLocal: restaurant.cuisine === 'Thai' ? this.generateThaiDishName() : undefined,
          description: this.generateMenuItemDescription(restaurant.cuisine, category),
          category,
          price: this.generateMenuItemPrice(restaurant.priceRange, category),
          originalPrice: Math.random() < 0.2 ? this.generateOriginalPrice() : undefined,
          isSpicy: restaurant.cuisine === 'Thai' ? Math.random() < 0.6 : Math.random() < 0.2,
          spiceLevel: Math.random() < 0.6 ? this.randomChoice([1, 2, 3, 4, 5]) : undefined,
          isVegetarian: Math.random() < 0.3,
          isVegan: Math.random() < 0.15,
          isGlutenFree: Math.random() < 0.2,
          isHalal: restaurant.isHalal || Math.random() < 0.1,
          allergens: this.generateAllergens(),
          ingredients: this.generateIngredients(restaurant.cuisine),
          preparationTime: this.randomInt(5, 45),
          calories: Math.random() < 0.7 ? this.randomInt(150, 800) : undefined,
          isPopular: Math.random() < 0.2,
          isRecommended: Math.random() < 0.15,
          isAvailable: Math.random() < 0.95,
          imageUrl: Math.random() < 0.6 ? this.generateImageUrl() : undefined,
          monthlyOrders: this.randomInt(5, 500),
          rating: this.randomFloat(3.0, 5.0, 1),
          reviewCount: this.randomInt(0, 200),
          profitMargin: this.randomFloat(0.2, 0.7, 2),
          createdAt: new Date(),
          updatedAt: new Date()
        };
        
        menuItems.push(menuItem);
      }
    });
    
    return menuItems;
  }

  /**
   * Generate transactions with seasonal patterns
   */
  static generateTransactions(
    restaurants: Restaurant[],
    menuItems: MenuItem[],
    transactionsPerDay: { min: number; max: number },
    dateRange: { start: Date; end: Date },
    includeSeasonality: boolean,
    includeWeatherEffects: boolean,
    includeHolidayEffects: boolean
  ): Transaction[] {
    const transactions: Transaction[] = [];
    const restaurantMenuItems = this.groupMenuItemsByRestaurant(menuItems);
    
    const currentDate = new Date(dateRange.start);
    let transactionId = 1;
    
    while (currentDate <= dateRange.end) {
      const isWeekend = currentDate.getDay() === 0 || currentDate.getDay() === 6;
      const isHoliday = this.isHoliday(currentDate);
      const seasonalMultiplier = includeSeasonality ? this.getSeasonalMultiplier(currentDate) : 1;
      const weatherCondition = this.generateWeatherCondition(currentDate);
      const weatherMultiplier = includeWeatherEffects ? this.getWeatherMultiplier(weatherCondition) : 1;
      const holidayMultiplier = includeHolidayEffects ? this.getHolidayMultiplier(currentDate) : 1;
      
      const totalMultiplier = seasonalMultiplier * weatherMultiplier * holidayMultiplier;
      const weekendMultiplier = isWeekend ? 1.3 : 1.0;
      
      restaurants.forEach(restaurant => {
        const baseTransactions = this.randomInt(transactionsPerDay.min, transactionsPerDay.max);
        const adjustedTransactions = Math.round(baseTransactions * totalMultiplier * weekendMultiplier);
        
        for (let i = 0; i < adjustedTransactions; i++) {
          const transaction = this.generateTransaction(
            `transaction-${transactionId++}`,
            restaurant,
            restaurantMenuItems[restaurant.id] || [],
            currentDate,
            isWeekend,
            isHoliday,
            weatherCondition
          );
          
          transactions.push(transaction);
        }
      });
      
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return transactions;
  }

  /**
   * Generate reviews with sentiment analysis
   */
  static generateReviews(
    restaurants: Restaurant[],
    menuItems: MenuItem[],
    reviewsPerRestaurant: { min: number; max: number }
  ): Review[] {
    const reviews: Review[] = [];
    const restaurantMenuItems = this.groupMenuItemsByRestaurant(menuItems);
    
    restaurants.forEach(restaurant => {
      const reviewCount = this.randomInt(reviewsPerRestaurant.min, reviewsPerRestaurant.max);
      
      for (let i = 0; i < reviewCount; i++) {
        const rating = this.generateReviewRating(restaurant.rating);
        const sentimentScore = this.ratingsToSentiment(rating);
        const sentimentLabel = this.sentimentToLabel(sentimentScore);
        
        const review: Review = {
          id: `review-${restaurant.id}-${i + 1}`,
          restaurantId: restaurant.id,
          menuItemId: Math.random() < 0.3 ? this.randomChoice(restaurantMenuItems[restaurant.id] || [])?.id : undefined,
          customerName: Math.random() < 0.7 ? this.generateCustomerName() : undefined,
          rating,
          title: this.generateReviewTitle(rating, restaurant.cuisine),
          content: this.generateReviewContent(rating, restaurant.cuisine),
          contentLocal: Math.random() < 0.4 ? this.generateThaiReviewContent(rating) : undefined,
          sentimentScore,
          sentimentLabel,
          aspects: this.generateReviewAspects(rating),
          isVerified: Math.random() < 0.8,
          helpfulCount: this.randomInt(0, 50),
          platform: this.randomChoice(['google', 'facebook', 'tripadvisor', 'zomato', 'wongnai'] as ReviewPlatform[]),
          timestamp: this.generateReviewTimestamp(),
          customerAge: Math.random() < 0.6 ? this.randomInt(18, 65) : undefined,
          customerGender: Math.random() < 0.8 ? this.randomChoice(['male', 'female', 'other']) : undefined,
          visitType: this.randomChoice(['dine_in', 'takeaway', 'delivery']),
          createdAt: new Date(),
        };
        
        reviews.push(review);
      }
    });
    
    return reviews;
  }

  // Helper methods for data generation

  private static randomChoice<T>(array: T[]): T {
    return array[Math.floor(Math.random() * array.length)];
  }

  private static randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  private static randomFloat(min: number, max: number, decimals: number = 2): number {
    return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
  }

  private static generateRestaurantName(cuisine: CuisineType): string {
    if (cuisine === 'Thai') {
      return this.randomChoice(this.THAI_RESTAURANT_NAMES);
    }
    return this.randomChoice(this.INTERNATIONAL_RESTAURANT_NAMES);
  }

  private static generateThaiName(): string {
    const thaiNames = [
      'ครัวไทย', 'บ้านไทย', 'ริมแต้ง', 'สวนพลู', 'ทิพย์สมัย',
      'เจ๊ไฝ', 'ส้มตำเดอร์', 'โบ.ลาน', 'แกกแกน', 'น่าม'
    ];
    return this.randomChoice(thaiNames);
  }

  private static generateSubDistrict(district: BangkokDistrict): string {
    const subDistricts: Record<string, string[]> = {
      'Sukhumvit': ['Khlong Toei', 'Watthana', 'Khlong Tan'],
      'Silom': ['Bang Rak', 'Suriyawong', 'Mahanakhon'],
      'Siam': ['Pathum Wan', 'Rong Muang', 'Wang Mai'],
      'Chatuchak': ['Chatuchak', 'Lat Yao', 'Chomphon']
    };
    
    const options = subDistricts[district] || ['Central', 'North', 'South'];
    return this.randomChoice(options);
  }

  private static generateAddress(district: BangkokDistrict): string {
    const streetNumbers = this.randomInt(1, 999);
    const streets = [
      'Sukhumvit Road', 'Silom Road', 'Sathorn Road', 'Ratchadamri Road',
      'Ploenchit Road', 'Wireless Road', 'Langsuan Road', 'Sarasin Road'
    ];
    
    return `${streetNumbers} ${this.randomChoice(streets)}, ${district}, Bangkok 10110`;
  }

  private static generateCoordinates(district: BangkokDistrict): { lat: number; lng: number } {
    // Approximate coordinates for Bangkok districts
    const districtCoords: Record<string, { lat: number; lng: number }> = {
      'Sukhumvit': { lat: 13.7307, lng: 100.5418 },
      'Silom': { lat: 13.7248, lng: 100.5340 },
      'Siam': { lat: 13.7460, lng: 100.5340 },
      'Chatuchak': { lat: 13.7997, lng: 100.5447 }
    };
    
    const baseCoords = districtCoords[district] || { lat: 13.7563, lng: 100.5018 };
    
    return {
      lat: baseCoords.lat + (Math.random() - 0.5) * 0.02,
      lng: baseCoords.lng + (Math.random() - 0.5) * 0.02
    };
  }

  private static generateOpeningHours(): OpeningHours {
    const standardHours: DayHours = {
      isOpen: true,
      openTime: '10:00',
      closeTime: '22:00'
    };
    
    const lateHours: DayHours = {
      isOpen: true,
      openTime: '11:00',
      closeTime: '24:00'
    };
    
    const isLateNight = Math.random() < 0.3;
    const hours = isLateNight ? lateHours : standardHours;
    
    return {
      monday: hours,
      tuesday: hours,
      wednesday: hours,
      thursday: hours,
      friday: hours,
      saturday: hours,
      sunday: Math.random() < 0.9 ? hours : { isOpen: false }
    };
  }

  private static generatePhoneNumber(): string {
    return `+66 ${this.randomInt(2, 9)} ${this.randomInt(100, 999)} ${this.randomInt(1000, 9999)}`;
  }

  private static generateWebsite(): string {
    const domains = ['restaurant.com', 'food.co.th', 'dining.bangkok', 'eat.th'];
    return `https://www.${this.randomChoice(domains)}`;
  }

  private static generateSocialMedia() {
    return {
      facebook: Math.random() < 0.8 ? 'facebook.com/restaurant' : undefined,
      instagram: Math.random() < 0.9 ? '@restaurant_bkk' : undefined,
      line: Math.random() < 0.6 ? '@restaurant' : undefined
    };
  }

  private static generateSeatingCapacity(priceRange: PriceRange): number {
    const ranges = {
      'budget': [20, 80],
      'mid-range': [40, 120],
      'upscale': [30, 100],
      'fine-dining': [20, 60]
    };
    
    const [min, max] = ranges[priceRange];
    return this.randomInt(min, max);
  }

  private static generateAverageOrderValue(priceRange: PriceRange): number {
    const ranges = {
      'budget': [80, 200],
      'mid-range': [200, 500],
      'upscale': [500, 1200],
      'fine-dining': [1200, 3000]
    };
    
    const [min, max] = ranges[priceRange];
    return this.randomInt(min, max);
  }

  private static generateMonthlyRevenue(priceRange: PriceRange): number {
    const ranges = {
      'budget': [50000, 200000],
      'mid-range': [200000, 800000],
      'upscale': [800000, 2000000],
      'fine-dining': [1500000, 5000000]
    };
    
    const [min, max] = ranges[priceRange];
    return this.randomInt(min, max);
  }

  private static generateMonthlyCustomers(priceRange: PriceRange): number {
    const ranges = {
      'budget': [800, 3000],
      'mid-range': [500, 2000],
      'upscale': [300, 1200],
      'fine-dining': [200, 800]
    };
    
    const [min, max] = ranges[priceRange];
    return this.randomInt(min, max);
  }

  private static generateMonthlyOrders(priceRange: PriceRange): number {
    const ranges = {
      'budget': [1000, 4000],
      'mid-range': [600, 2500],
      'upscale': [400, 1500],
      'fine-dining': [250, 1000]
    };
    
    const [min, max] = ranges[priceRange];
    return this.randomInt(min, max);
  }

  private static generatePopularDishes(cuisine: CuisineType): string[] {
    if (cuisine === 'Thai') {
      return this.randomChoice([
        this.THAI_DISHES.slice(0, 3),
        this.THAI_DISHES.slice(2, 5),
        this.THAI_DISHES.slice(4, 7)
      ]);
    }
    
    const internationalDishes = [
      'Signature Dish', 'Chef Special', 'House Favorite',
      'Popular Choice', 'Customer Favorite', 'Must Try'
    ];
    
    return this.randomChoice([
      internationalDishes.slice(0, 3),
      internationalDishes.slice(1, 4),
      internationalDishes.slice(2, 5)
    ]);
  }

  private static generateSpecialties(cuisine: CuisineType): string[] {
    const specialties: Record<CuisineType, string[]> = {
      'Thai': ['Authentic Thai Flavors', 'Traditional Recipes', 'Fresh Herbs'],
      'Japanese': ['Fresh Sashimi', 'Authentic Sushi', 'Traditional Preparation'],
      'Italian': ['Handmade Pasta', 'Wood-fired Pizza', 'Imported Ingredients'],
      'Chinese': ['Dim Sum', 'Peking Duck', 'Szechuan Spices'],
      'Korean': ['Korean BBQ', 'Kimchi', 'Traditional Banchan'],
      'French': ['Classic French Cuisine', 'Wine Pairing', 'Fine Dining'],
      'Indian': ['Authentic Spices', 'Tandoor Cooking', 'Regional Specialties'],
      'Mexican': ['Fresh Guacamole', 'Authentic Tacos', 'Spicy Salsas'],
      'American': ['Gourmet Burgers', 'BBQ Ribs', 'Craft Beer'],
      'Vietnamese': ['Pho', 'Fresh Spring Rolls', 'Vietnamese Coffee'],
      'Mediterranean': ['Fresh Seafood', 'Olive Oil', 'Grilled Vegetables'],
      'Street Food': ['Local Favorites', 'Quick Service', 'Affordable Prices'],
      'Fusion': ['Creative Combinations', 'Modern Techniques', 'Unique Flavors'],
      'Seafood': ['Fresh Catch', 'Grilled Fish', 'Seafood Platters'],
      'Vegetarian': ['Plant-based', 'Organic Ingredients', 'Healthy Options'],
      'Dessert': ['Artisan Sweets', 'Fresh Pastries', 'Custom Cakes']
    };
    
    return specialties[cuisine] || ['Quality Ingredients', 'Excellent Service', 'Great Atmosphere'];
  }

  private static generateAmbiance(priceRange: PriceRange): AmbianceType[] {
    const ambianceByPrice: Record<PriceRange, AmbianceType[]> = {
      'budget': ['casual', 'family_friendly', 'lively'],
      'mid-range': ['casual', 'trendy', 'cozy', 'modern'],
      'upscale': ['elegant', 'sophisticated', 'intimate', 'modern'],
      'fine-dining': ['formal', 'elegant', 'romantic', 'intimate', 'sophisticated']
    };
    
    const options = ambianceByPrice[priceRange];
    const count = this.randomInt(1, 3);
    
    return Array.from(new Set(
      Array.from({ length: count }, () => this.randomChoice(options))
    ));
  }

  private static generatePaymentMethods(): PaymentMethod[] {
    const allMethods: PaymentMethod[] = [
      'cash', 'credit_card', 'debit_card', 'mobile_banking', 'e_wallet',
      'qr_code', 'bank_transfer'
    ];
    
    const count = this.randomInt(3, 6);
    const methods = [];
    
    // Always include cash and credit card
    methods.push('cash', 'credit_card');
    
    // Add random additional methods
    while (methods.length < count) {
      const method = this.randomChoice(allMethods);
      if (!methods.includes(method)) {
        methods.push(method);
      }
    }
    
    return methods;
  }

  private static generateMenuItemName(cuisine: CuisineType, category: MenuCategory): string {
    if (cuisine === 'Thai' && category === 'main_course') {
      return this.randomChoice(this.THAI_DISHES);
    }
    
    const names: Record<MenuCategory, string[]> = {
      'appetizer': ['Spring Rolls', 'Chicken Wings', 'Calamari', 'Bruschetta', 'Nachos'],
      'soup': ['Tom Yum', 'Mushroom Soup', 'Chicken Soup', 'Seafood Bisque', 'Miso Soup'],
      'salad': ['Caesar Salad', 'Greek Salad', 'Som Tam', 'Garden Salad', 'Quinoa Salad'],
      'main_course': ['Grilled Chicken', 'Beef Steak', 'Salmon Fillet', 'Pasta Carbonara', 'Fried Rice'],
      'side_dish': ['French Fries', 'Steamed Rice', 'Garlic Bread', 'Vegetables', 'Mashed Potato'],
      'dessert': ['Chocolate Cake', 'Ice Cream', 'Tiramisu', 'Mango Sticky Rice', 'Cheesecake'],
      'beverage': ['Fresh Juice', 'Smoothie', 'Soft Drink', 'Iced Tea', 'Lemonade'],
      'coffee': ['Espresso', 'Cappuccino', 'Latte', 'Americano', 'Thai Coffee'],
      'tea': ['Green Tea', 'Thai Tea', 'Earl Grey', 'Jasmine Tea', 'Oolong Tea']
    };
    
    return this.randomChoice(names[category] || ['Special Dish']);
  }

  private static generateThaiDishName(): string {
    return this.randomChoice([
      'ผัดไทย', 'ต้มยำกุ้ง', 'แกงเขียวหวาน', 'แกงมัสมั่น', 'ส้มตำ',
      'ข้าวเหนียวมะม่วง', 'ผัดกะเพรา', 'ต้มข่าไก่', 'ลาบ', 'ผัดซีอิ๊ว'
    ]);
  }

  private static generateMenuItemDescription(cuisine: CuisineType, category: MenuCategory): string {
    const descriptions = [
      'A delicious and authentic dish prepared with fresh ingredients',
      'Traditional recipe with a modern twist',
      'Chef\'s special recommendation',
      'Popular choice among our customers',
      'Made with premium quality ingredients',
      'Perfectly seasoned and expertly prepared',
      'A flavorful combination of spices and herbs',
      'Served with our signature sauce'
    ];
    
    return this.randomChoice(descriptions);
  }

  private static generateMenuItemPrice(priceRange: PriceRange, category: MenuCategory): number {
    const baseRanges = {
      'budget': { min: 50, max: 200 },
      'mid-range': { min: 150, max: 400 },
      'upscale': { min: 300, max: 800 },
      'fine-dining': { min: 600, max: 1500 }
    };
    
    const categoryMultipliers = {
      'appetizer': 0.6,
      'soup': 0.7,
      'salad': 0.8,
      'main_course': 1.0,
      'side_dish': 0.4,
      'dessert': 0.7,
      'beverage': 0.3,
      'coffee': 0.3,
      'tea': 0.2
    };
    
    const range = baseRanges[priceRange];
    const multiplier = categoryMultipliers[category] || 1.0;
    
    const min = Math.round(range.min * multiplier);
    const max = Math.round(range.max * multiplier);
    
    return this.randomInt(min, max);
  }

  private static generateOriginalPrice(): number {
    return this.randomInt(100, 500);
  }

  private static generateAllergens(): string[] {
    const allergens = ['nuts', 'dairy', 'eggs', 'soy', 'wheat', 'shellfish', 'fish'];
    const count = this.randomInt(0, 3);
    
    return Array.from(new Set(
      Array.from({ length: count }, () => this.randomChoice(allergens))
    ));
  }

  private static generateIngredients(cuisine: CuisineType): string[] {
    const ingredientsByCuisine: Record<CuisineType, string[]> = {
      'Thai': ['lemongrass', 'galangal', 'kaffir lime', 'fish sauce', 'coconut milk', 'chili', 'basil'],
      'Japanese': ['soy sauce', 'miso', 'sake', 'mirin', 'nori', 'wasabi', 'ginger'],
      'Italian': ['tomatoes', 'basil', 'mozzarella', 'parmesan', 'olive oil', 'garlic', 'oregano'],
      'Chinese': ['soy sauce', 'ginger', 'garlic', 'scallions', 'sesame oil', 'rice wine', 'star anise'],
      'Indian': ['turmeric', 'cumin', 'coriander', 'garam masala', 'cardamom', 'ginger', 'garlic']
    };
    
    const ingredients = ingredientsByCuisine[cuisine] || ['salt', 'pepper', 'oil', 'herbs', 'spices'];
    const count = this.randomInt(3, 6);
    
    return Array.from(new Set(
      Array.from({ length: count }, () => this.randomChoice(ingredients))
    ));
  }

  private static generateImageUrl(): string {
    return `https://images.restaurant.com/dish-${this.randomInt(1, 1000)}.jpg`;
  }

  private static groupMenuItemsByRestaurant(menuItems: MenuItem[]): Record<string, MenuItem[]> {
    return menuItems.reduce((acc, item) => {
      if (!acc[item.restaurantId]) {
        acc[item.restaurantId] = [];
      }
      acc[item.restaurantId].push(item);
      return acc;
    }, {} as Record<string, MenuItem[]>);
  }

  private static generateTransaction(
    id: string,
    restaurant: Restaurant,
    menuItems: MenuItem[],
    date: Date,
    isWeekend: boolean,
    isHoliday: boolean,
    weatherCondition: WeatherCondition
  ): Transaction {
    const orderType = this.randomChoice(['dine_in', 'takeaway', 'delivery'] as OrderType[]);
    const paymentMethod = this.randomChoice(restaurant.paymentMethods);
    const customerCount = orderType === 'dine_in' ? this.randomInt(1, 6) : this.randomInt(1, 3);
    
    // Generate transaction items
    const itemCount = this.randomInt(1, 5);
    const items: TransactionItem[] = [];
    let subtotal = 0;
    
    for (let i = 0; i < itemCount; i++) {
      const menuItem = this.randomChoice(menuItems);
      const quantity = this.randomInt(1, 3);
      const totalPrice = menuItem.price * quantity;
      
      items.push({
        menuItemId: menuItem.id,
        quantity,
        unitPrice: menuItem.price,
        totalPrice,
        modifications: Math.random() < 0.2 ? ['extra spicy', 'no onions'] : undefined,
        notes: Math.random() < 0.1 ? 'Special request' : undefined
      });
      
      subtotal += totalPrice;
    }
    
    const tax = subtotal * 0.07; // 7% VAT in Thailand
    const serviceCharge = orderType === 'dine_in' ? subtotal * 0.1 : 0; // 10% service charge
    const discount = Math.random() < 0.1 ? subtotal * 0.1 : 0; // 10% discount sometimes
    const deliveryFee = orderType === 'delivery' ? this.randomInt(30, 80) : 0;
    const total = subtotal + tax + serviceCharge - discount + deliveryFee;
    
    // Generate random timestamp within the day
    const timestamp = new Date(date);
    timestamp.setHours(this.randomInt(8, 23), this.randomInt(0, 59), this.randomInt(0, 59));
    
    return {
      id,
      restaurantId: restaurant.id,
      timestamp,
      orderType,
      paymentMethod,
      customerCount,
      items,
      subtotal,
      tax,
      serviceCharge,
      discount,
      total,
      tip: orderType === 'dine_in' && Math.random() < 0.3 ? this.randomInt(20, 100) : undefined,
      customerAge: Math.random() < 0.7 ? this.randomInt(18, 65) : undefined,
      customerGender: Math.random() < 0.8 ? this.randomChoice(['male', 'female', 'other']) : undefined,
      customerNationality: Math.random() < 0.3 ? this.randomChoice(['Thai', 'Japanese', 'Chinese', 'American', 'European']) : undefined,
      isFirstTimeCustomer: Math.random() < 0.2,
      waitTime: orderType === 'dine_in' ? this.randomInt(5, 30) : undefined,
      tableNumber: orderType === 'dine_in' ? `T${this.randomInt(1, 20)}` : undefined,
      deliveryAddress: orderType === 'delivery' ? this.generateAddress(restaurant.district) : undefined,
      deliveryFee: orderType === 'delivery' ? deliveryFee : undefined,
      promotionCode: Math.random() < 0.05 ? 'SAVE10' : undefined,
      loyaltyPointsEarned: Math.round(total * 0.01),
      loyaltyPointsUsed: Math.random() < 0.1 ? this.randomInt(10, 100) : undefined,
      weatherCondition,
      isWeekend,
      isHoliday,
      createdAt: new Date()
    };
  }

  private static isHoliday(date: Date): boolean {
    return this.HOLIDAY_EFFECTS.some(holiday => 
      holiday.date.getMonth() === date.getMonth() && 
      holiday.date.getDate() === date.getDate()
    );
  }

  private static getSeasonalMultiplier(date: Date): number {
    const month = date.getMonth() + 1;
    const pattern = this.SEASONAL_PATTERNS.find(p => p.month === month);
    return pattern?.multiplier || 1.0;
  }

  private static generateWeatherCondition(date: Date): WeatherCondition {
    const month = date.getMonth() + 1;
    
    // Rainy season (May - October)
    if (month >= 5 && month <= 10) {
      return this.randomChoice(['rainy', 'cloudy', 'humid', 'stormy']);
    }
    
    // Cool season (November - February)
    if (month >= 11 || month <= 2) {
      return this.randomChoice(['sunny', 'cloudy', 'cool']);
    }
    
    // Hot season (March - April)
    return this.randomChoice(['sunny', 'hot', 'humid']);
  }

  private static getWeatherMultiplier(weather: WeatherCondition): number {
    const multipliers: Record<WeatherCondition, number> = {
      'sunny': 1.1,
      'cloudy': 1.0,
      'rainy': 0.8,
      'stormy': 0.6,
      'hot': 0.9,
      'humid': 0.95,
      'cool': 1.05
    };
    
    return multipliers[weather] || 1.0;
  }

  private static getHolidayMultiplier(date: Date): number {
    const holiday = this.HOLIDAY_EFFECTS.find(h => 
      h.date.getMonth() === date.getMonth() && 
      h.date.getDate() === date.getDate()
    );
    
    return holiday?.multiplier || 1.0;
  }

  private static generateReviewRating(restaurantRating: number): number {
    // Generate ratings that cluster around the restaurant's average rating
    const variance = 0.8;
    const rating = restaurantRating + (Math.random() - 0.5) * variance;
    return Math.max(1, Math.min(5, Math.round(rating)));
  }

  private static ratingsToSentiment(rating: number): number {
    // Convert 1-5 rating to -1 to 1 sentiment
    return (rating - 3) / 2;
  }

  private static sentimentToLabel(sentiment: number): 'negative' | 'neutral' | 'positive' {
    if (sentiment < -0.2) return 'negative';
    if (sentiment > 0.2) return 'positive';
    return 'neutral';
  }

  private static generateReviewTitle(rating: number, cuisine: CuisineType): string {
    const titles = {
      5: ['Excellent!', 'Amazing experience!', 'Perfect!', 'Outstanding!', 'Highly recommended!'],
      4: ['Very good', 'Great food', 'Nice place', 'Good service', 'Worth visiting'],
      3: ['Okay', 'Average', 'Not bad', 'Decent', 'Could be better'],
      2: ['Disappointing', 'Below expectations', 'Not great', 'Poor service', 'Overpriced'],
      1: ['Terrible', 'Awful experience', 'Never again', 'Worst meal ever', 'Complete disaster']
    };
    
    return this.randomChoice(titles[rating as keyof typeof titles] || titles[3]);
  }

  private static generateReviewContent(rating: number, cuisine: CuisineType): string {
    const positiveContent = [
      'The food was absolutely delicious and the service was excellent. Highly recommend this place!',
      'Amazing authentic flavors and great atmosphere. Will definitely come back.',
      'Outstanding quality and presentation. The staff was very friendly and attentive.',
      'Perfect dining experience. Every dish was cooked to perfection.',
      'Exceptional food and service. This is now one of my favorite restaurants in Bangkok.'
    ];
    
    const neutralContent = [
      'The food was okay, nothing special but not bad either. Service was average.',
      'Decent place with reasonable prices. Food quality is acceptable.',
      'Average dining experience. Some dishes were good, others were mediocre.',
      'Not bad but not great either. Would consider coming back if in the area.',
      'Acceptable food quality and service. Nothing to complain about but nothing outstanding.'
    ];
    
    const negativeContent = [
      'Very disappointing experience. Food was cold and service was slow.',
      'Overpriced for the quality. Would not recommend to others.',
      'Poor service and mediocre food. Expected much better.',
      'Long wait times and the food was not worth it. Will not return.',
      'Terrible experience. Food was bland and staff was unfriendly.'
    ];
    
    if (rating >= 4) return this.randomChoice(positiveContent);
    if (rating <= 2) return this.randomChoice(negativeContent);
    return this.randomChoice(neutralContent);
  }

  private static generateThaiReviewContent(rating: number): string {
    const positiveContent = [
      'อาหารอร่อยมาก บริการดีเยี่ยม แนะนำเลยครับ',
      'รสชาติแท้ๆ บรรยากาศดี จะกลับมาอีกแน่นอน',
      'คุณภาพดีมาก การนำเสนออาหารสวยงาม พนักงานใจดี',
      'ประสบการณ์การรับประทานอาหารที่สมบูรณ์แบบ',
      'อาหารและบริการยอดเยี่ยม ตอนนี้เป็นร้านโปรดแล้ว'
    ];
    
    const neutralContent = [
      'อาหารโอเค ไม่เลวแต่ก็ไม่พิเศษ บริการปานกลาง',
      'ร้านดีพอใช้ ราคาสมเหตุสมผล คุณภาพอาหารพอรับได้',
      'ประสบการณ์การรับประทานอาหารปานกลาง',
      'ไม่เลวแต่ก็ไม่ดีเยี่ยม อาจจะกลับมาอีกถ้าผ่านมาทางนี้',
      'คุณภาพอาหารและบริการพอรับได้'
    ];
    
    const negativeContent = [
      'ผิดหวังมาก อาหารเย็นและบริการช้า',
      'แพงเกินไปสำหรับคุณภาพ ไม่แนะนำ',
      'บริการแย่และอาหารปานกลาง คาดหวังไว้ดีกว่านี้',
      'รอนานและอาหารไม่คุ้ม จะไม่กลับมาอีก',
      'ประสบการณ์แย่มาก อาหารจืดและพนักงานไม่เป็นมิตร'
    ];
    
    if (rating >= 4) return this.randomChoice(positiveContent);
    if (rating <= 2) return this.randomChoice(negativeContent);
    return this.randomChoice(neutralContent);
  }

  private static generateReviewAspects(rating: number): ReviewAspect[] {
    const aspects: ReviewAspect['aspect'][] = ['food', 'service', 'ambiance', 'value', 'location', 'cleanliness'];
    const aspectCount = this.randomInt(3, 6);
    
    return Array.from(new Set(
      Array.from({ length: aspectCount }, () => this.randomChoice(aspects))
    )).map(aspect => ({
      aspect,
      score: Math.max(1, Math.min(5, rating + this.randomInt(-1, 1))),
      sentiment: this.ratingsToSentiment(rating) + (Math.random() - 0.5) * 0.4
    }));
  }

  private static generateCustomerName(): string {
    const firstNames = [
      'Somchai', 'Siriporn', 'Niran', 'Malee', 'Kamon', 'Pranee',
      'John', 'Sarah', 'David', 'Emma', 'Michael', 'Lisa',
      'Hiroshi', 'Yuki', 'Chen', 'Wei', 'Kumar', 'Priya'
    ];
    
    const lastNames = [
      'Smith', 'Johnson', 'Brown', 'Davis', 'Wilson', 'Miller',
      'Tanaka', 'Sato', 'Wang', 'Li', 'Singh', 'Patel',
      'Jaidee', 'Somjai', 'Kaewta', 'Malee'
    ];
    
    return `${this.randomChoice(firstNames)} ${this.randomChoice(lastNames)}`;
  }

  private static generateReviewTimestamp(): Date {
    const now = new Date();
    const daysAgo = this.randomInt(1, 365);
    const reviewDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
    
    return reviewDate;
  }
}