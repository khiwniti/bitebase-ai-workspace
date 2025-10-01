import { postgres } from './postgres';
import { RestaurantRepository } from '../models/repositories/RestaurantRepository';
import { MenuItemRepository } from '../models/repositories/MenuItemRepository';
import { TransactionRepository } from '../models/repositories/TransactionRepository';
import { 
  CreateRestaurantInput, 
  CreateMenuItemInput, 
  CreateTransactionInput,
  TransactionChannel 
} from '../models/types';

// Sample data for Bangkok F&B establishments
const BANGKOK_RESTAURANTS: CreateRestaurantInput[] = [
  {
    name: "Som Tam Nua",
    cuisineTypes: ["Thai", "Street Food"],
    address: "392/14 Siam Square Soi 5, Pathum Wan, Bangkok",
    district: "Siam",
    coordinates: { latitude: 13.7442, longitude: 100.5332 },
    phone: "+66-2-251-4880",
    operatingHours: {
      monday: "11:00-22:00",
      tuesday: "11:00-22:00",
      wednesday: "11:00-22:00",
      thursday: "11:00-22:00",
      friday: "11:00-23:00",
      saturday: "11:00-23:00",
      sunday: "11:00-22:00"
    },
    deliveryPlatforms: ["GrabFood", "Foodpanda", "LINE MAN"]
  },
  {
    name: "Gaggan Anand",
    cuisineTypes: ["Indian", "Fusion"],
    address: "68/1 Soi Langsuan, Ploenchit Rd, Lumpini, Pathum Wan, Bangkok",
    district: "Ploenchit",
    coordinates: { latitude: 13.7408, longitude: 100.5480 },
    phone: "+66-2-652-1700",
    operatingHours: {
      tuesday: "18:00-23:00",
      wednesday: "18:00-23:00",
      thursday: "18:00-23:00",
      friday: "18:00-23:00",
      saturday: "18:00-23:00"
    },
    deliveryPlatforms: []
  },
  {
    name: "Jay Fai",
    cuisineTypes: ["Thai", "Street Food", "Seafood"],
    address: "327 Maha Chai Rd, Samran Rat, Phra Nakhon, Bangkok",
    district: "Phra Nakhon",
    coordinates: { latitude: 13.7539, longitude: 100.5014 },
    phone: "+66-2-223-9384",
    operatingHours: {
      tuesday: "14:00-20:00",
      wednesday: "14:00-20:00",
      thursday: "14:00-20:00",
      friday: "14:00-20:00",
      saturday: "14:00-20:00"
    },
    deliveryPlatforms: ["GrabFood"]
  },
  {
    name: "Thip Samai",
    cuisineTypes: ["Thai", "Street Food"],
    address: "313 Maha Chai Rd, Samran Rat, Phra Nakhon, Bangkok",
    district: "Phra Nakhon",
    coordinates: { latitude: 13.7545, longitude: 100.5018 },
    phone: "+66-2-221-6280",
    operatingHours: {
      monday: "17:00-02:00",
      tuesday: "17:00-02:00",
      wednesday: "17:00-02:00",
      thursday: "17:00-02:00",
      friday: "17:00-02:00",
      saturday: "17:00-02:00",
      sunday: "17:00-02:00"
    },
    deliveryPlatforms: ["GrabFood", "Foodpanda", "LINE MAN"]
  },
  {
    name: "Roast Coffee & Eatery",
    cuisineTypes: ["Coffee", "Western", "Brunch"],
    address: "26/1 Thonglor Soi 8, Sukhumvit 55, Watthana, Bangkok",
    district: "Thonglor",
    coordinates: { latitude: 13.7307, longitude: 100.5756 },
    phone: "+66-2-712-5599",
    operatingHours: {
      monday: "07:00-22:00",
      tuesday: "07:00-22:00",
      wednesday: "07:00-22:00",
      thursday: "07:00-22:00",
      friday: "07:00-23:00",
      saturday: "07:00-23:00",
      sunday: "07:00-22:00"
    },
    deliveryPlatforms: ["GrabFood", "Foodpanda", "LINE MAN", "GET"]
  },
  {
    name: "Sushi Masato",
    cuisineTypes: ["Japanese", "Sushi"],
    address: "10/15 Soi Langsuan, Ploenchit Rd, Lumpini, Pathum Wan, Bangkok",
    district: "Ploenchit",
    coordinates: { latitude: 13.7401, longitude: 100.5475 },
    phone: "+66-2-650-9888",
    operatingHours: {
      tuesday: "18:00-23:00",
      wednesday: "18:00-23:00",
      thursday: "18:00-23:00",
      friday: "18:00-23:00",
      saturday: "18:00-23:00",
      sunday: "18:00-23:00"
    },
    deliveryPlatforms: []
  },
  {
    name: "Cabbages & Condoms",
    cuisineTypes: ["Thai", "Asian"],
    address: "10 Sukhumvit Soi 12, Klongtoei, Bangkok",
    district: "Sukhumvit",
    coordinates: { latitude: 13.7307, longitude: 100.5568 },
    phone: "+66-2-229-4610",
    operatingHours: {
      monday: "11:00-22:00",
      tuesday: "11:00-22:00",
      wednesday: "11:00-22:00",
      thursday: "11:00-22:00",
      friday: "11:00-23:00",
      saturday: "11:00-23:00",
      sunday: "11:00-22:00"
    },
    deliveryPlatforms: ["GrabFood", "Foodpanda"]
  },
  {
    name: "After You Dessert Cafe",
    cuisineTypes: ["Dessert", "Coffee", "Thai"],
    address: "CentralWorld, 4/1-4/2, 7th Floor, Ratchadamri Rd, Pathum Wan, Bangkok",
    district: "Siam",
    coordinates: { latitude: 13.7472, longitude: 100.5398 },
    phone: "+66-2-613-1515",
    operatingHours: {
      monday: "10:00-22:00",
      tuesday: "10:00-22:00",
      wednesday: "10:00-22:00",
      thursday: "10:00-22:00",
      friday: "10:00-23:00",
      saturday: "10:00-23:00",
      sunday: "10:00-22:00"
    },
    deliveryPlatforms: ["GrabFood", "Foodpanda", "LINE MAN", "GET"]
  }
];

// Sample menu items for different restaurant types
const MENU_ITEMS_TEMPLATES = {
  thai: [
    { name: "Pad Thai", category: "Noodles", basePrice: 120, cost: 45, ingredients: ["rice noodles", "shrimp", "tofu", "bean sprouts", "lime"] },
    { name: "Som Tam", category: "Salads", basePrice: 80, cost: 25, ingredients: ["green papaya", "tomatoes", "lime", "fish sauce", "chili"] },
    { name: "Tom Yum Goong", category: "Soups", basePrice: 150, cost: 60, ingredients: ["shrimp", "lemongrass", "lime leaves", "chili", "mushrooms"] },
    { name: "Green Curry", category: "Curries", basePrice: 180, cost: 70, ingredients: ["green curry paste", "coconut milk", "chicken", "eggplant", "basil"] },
    { name: "Mango Sticky Rice", category: "Desserts", basePrice: 90, cost: 30, ingredients: ["mango", "sticky rice", "coconut milk"] }
  ],
  japanese: [
    { name: "Salmon Sashimi", category: "Sashimi", basePrice: 280, cost: 120, ingredients: ["salmon", "wasabi", "soy sauce"] },
    { name: "Tuna Roll", category: "Sushi", basePrice: 220, cost: 90, ingredients: ["tuna", "rice", "nori", "wasabi"] },
    { name: "Chicken Teriyaki", category: "Grilled", basePrice: 250, cost: 100, ingredients: ["chicken", "teriyaki sauce", "rice"] },
    { name: "Miso Soup", category: "Soups", basePrice: 60, cost: 20, ingredients: ["miso paste", "tofu", "seaweed", "green onions"] },
    { name: "Tempura", category: "Fried", basePrice: 200, cost: 80, ingredients: ["shrimp", "vegetables", "tempura batter"] }
  ],
  coffee: [
    { name: "Espresso", category: "Coffee", basePrice: 80, cost: 25, ingredients: ["coffee beans"] },
    { name: "Cappuccino", category: "Coffee", basePrice: 120, cost: 40, ingredients: ["coffee beans", "milk"] },
    { name: "Iced Latte", category: "Coffee", basePrice: 140, cost: 45, ingredients: ["coffee beans", "milk", "ice"] },
    { name: "Croissant", category: "Pastry", basePrice: 90, cost: 30, ingredients: ["flour", "butter", "eggs"] },
    { name: "Avocado Toast", category: "Brunch", basePrice: 180, cost: 60, ingredients: ["bread", "avocado", "lime", "salt"] }
  ],
  dessert: [
    { name: "Shibuya Honey Toast", category: "Toast", basePrice: 280, cost: 90, ingredients: ["bread", "honey", "ice cream", "fruits"] },
    { name: "Mango Cheesecake", category: "Cake", basePrice: 220, cost: 80, ingredients: ["cream cheese", "mango", "graham crackers"] },
    { name: "Thai Tea Ice Cream", category: "Ice Cream", basePrice: 150, cost: 50, ingredients: ["thai tea", "milk", "sugar"] },
    { name: "Chocolate Lava Cake", category: "Cake", basePrice: 200, cost: 70, ingredients: ["chocolate", "flour", "eggs", "butter"] }
  ]
};

export class DatabaseSeeder {
  private restaurantRepo: RestaurantRepository;
  private menuItemRepo: MenuItemRepository;
  private transactionRepo: TransactionRepository;

  constructor() {
    this.restaurantRepo = new RestaurantRepository();
    this.menuItemRepo = new MenuItemRepository();
    this.transactionRepo = new TransactionRepository();
  }

  async seedAll(): Promise<void> {
    console.log('🌱 Starting database seeding...');

    try {
      // Check if data already exists
      const restaurantCount = await this.restaurantRepo.count();
      if (restaurantCount > 0) {
        console.log('📊 Database already contains data. Skipping seeding.');
        return;
      }

      await this.seedRestaurants();
      await this.seedMenuItems();
      await this.seedTransactions();

      console.log('✅ Database seeding completed successfully!');
    } catch (error) {
      console.error('❌ Database seeding failed:', error);
      throw error;
    }
  }

  private async seedRestaurants(): Promise<void> {
    console.log('🏪 Seeding restaurants...');

    for (const restaurantData of BANGKOK_RESTAURANTS) {
      try {
        await this.restaurantRepo.create(restaurantData);
        console.log(`✅ Created restaurant: ${restaurantData.name}`);
      } catch (error) {
        console.error(`❌ Failed to create restaurant ${restaurantData.name}:`, error);
      }
    }

    console.log('🏪 Restaurant seeding completed');
  }

  private async seedMenuItems(): Promise<void> {
    console.log('🍽️ Seeding menu items...');

    const restaurants = await this.restaurantRepo.findAll({ limit: 100 });

    for (const restaurant of restaurants.data) {
      const menuItems = this.generateMenuItemsForRestaurant(restaurant);
      
      try {
        await this.menuItemRepo.bulkCreate(menuItems);
        console.log(`✅ Created ${menuItems.length} menu items for ${restaurant.name}`);
      } catch (error) {
        console.error(`❌ Failed to create menu items for ${restaurant.name}:`, error);
      }
    }

    console.log('🍽️ Menu items seeding completed');
  }

  private generateMenuItemsForRestaurant(restaurant: any): CreateMenuItemInput[] {
    const menuItems: CreateMenuItemInput[] = [];
    
    // Determine menu template based on cuisine types
    let template = MENU_ITEMS_TEMPLATES.thai; // default
    
    if (restaurant.cuisineTypes.includes('Japanese')) {
      template = MENU_ITEMS_TEMPLATES.japanese;
    } else if (restaurant.cuisineTypes.includes('Coffee')) {
      template = MENU_ITEMS_TEMPLATES.coffee;
    } else if (restaurant.cuisineTypes.includes('Dessert')) {
      template = MENU_ITEMS_TEMPLATES.dessert;
    }

    // Add items from template with some variation
    template.forEach(item => {
      const priceVariation = 0.8 + Math.random() * 0.4; // ±20% price variation
      
      menuItems.push({
        restaurantId: restaurant.id,
        canonicalName: item.name,
        category: item.category,
        basePrice: Math.round(item.basePrice * priceVariation),
        cost: Math.round(item.cost * priceVariation),
        ingredients: item.ingredients,
        allergens: this.generateAllergens(item.ingredients)
      });
    });

    // Add some additional random items
    const additionalItems = Math.floor(Math.random() * 5) + 3; // 3-7 additional items
    for (let i = 0; i < additionalItems; i++) {
      const randomTemplate = Object.values(MENU_ITEMS_TEMPLATES)[Math.floor(Math.random() * Object.values(MENU_ITEMS_TEMPLATES).length)];
      const randomItem = randomTemplate[Math.floor(Math.random() * randomTemplate.length)];
      
      menuItems.push({
        restaurantId: restaurant.id,
        canonicalName: `${randomItem.name} (Special)`,
        category: randomItem.category,
        basePrice: Math.round(randomItem.basePrice * (0.9 + Math.random() * 0.2)),
        cost: Math.round(randomItem.cost * (0.9 + Math.random() * 0.2)),
        ingredients: randomItem.ingredients,
        allergens: this.generateAllergens(randomItem.ingredients)
      });
    }

    return menuItems;
  }

  private generateAllergens(ingredients: string[]): string[] {
    const allergens: string[] = [];
    
    // Common allergen mappings
    const allergenMap: Record<string, string[]> = {
      'shrimp': ['shellfish'],
      'eggs': ['eggs'],
      'milk': ['dairy'],
      'flour': ['gluten'],
      'bread': ['gluten'],
      'soy sauce': ['soy', 'gluten'],
      'tofu': ['soy'],
      'cream cheese': ['dairy'],
      'butter': ['dairy']
    };

    ingredients.forEach(ingredient => {
      const lowerIngredient = ingredient.toLowerCase();
      Object.entries(allergenMap).forEach(([key, values]) => {
        if (lowerIngredient.includes(key)) {
          allergens.push(...values);
        }
      });
    });

    return [...new Set(allergens)]; // Remove duplicates
  }

  private async seedTransactions(): Promise<void> {
    console.log('💳 Seeding transactions...');

    const restaurants = await this.restaurantRepo.findAll({ limit: 100 });
    const allMenuItems: any[] = [];

    // Get all menu items
    for (const restaurant of restaurants.data) {
      const menuItems = await this.menuItemRepo.findByRestaurant(restaurant.id, { limit: 100 });
      allMenuItems.push(...menuItems.data.map(item => ({ ...item, restaurantId: restaurant.id })));
    }

    if (allMenuItems.length === 0) {
      console.log('⚠️ No menu items found, skipping transaction seeding');
      return;
    }

    // Generate transactions for the last 30 days
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);

    const transactions: CreateTransactionInput[] = [];
    const transactionsPerDay = 50; // Average transactions per day across all restaurants

    for (let date = new Date(startDate); date <= endDate; date.setDate(date.getDate() + 1)) {
      const dailyTransactions = Math.floor(transactionsPerDay * (0.7 + Math.random() * 0.6)); // ±30% variation

      for (let i = 0; i < dailyTransactions; i++) {
        const menuItem = allMenuItems[Math.floor(Math.random() * allMenuItems.length)];
        const quantity = Math.floor(Math.random() * 3) + 1; // 1-3 items
        const unitPrice = menuItem.basePrice || 100;
        const totalAmount = quantity * unitPrice;

        // Generate realistic order times (peak hours: 12-14, 18-21)
        const hour = this.generateRealisticHour();
        const minute = Math.floor(Math.random() * 60);
        const orderTime = new Date(date);
        orderTime.setHours(hour, minute, 0, 0);

        // Choose channel based on restaurant type and time
        const channel = this.generateRealisticChannel(hour);
        const platform = this.generateRealisticPlatform(channel, menuItem.restaurantId);

        transactions.push({
          restaurantId: menuItem.restaurantId,
          menuItemId: menuItem.id,
          orderTimestamp: orderTime,
          quantity,
          unitPrice,
          totalAmount,
          channel,
          platform,
          customerSegment: this.generateCustomerSegment()
        });
      }
    }

    // Bulk insert transactions in batches
    const batchSize = 100;
    for (let i = 0; i < transactions.length; i += batchSize) {
      const batch = transactions.slice(i, i + batchSize);
      try {
        await this.transactionRepo.bulkCreate(batch);
        console.log(`✅ Created batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(transactions.length / batchSize)} (${batch.length} transactions)`);
      } catch (error) {
        console.error(`❌ Failed to create transaction batch:`, error);
      }
    }

    console.log(`💳 Transaction seeding completed (${transactions.length} transactions)`);
  }

  private generateRealisticHour(): number {
    const random = Math.random();
    
    // Peak hours distribution
    if (random < 0.3) return 12 + Math.floor(Math.random() * 2); // 12-13 (lunch)
    if (random < 0.6) return 18 + Math.floor(Math.random() * 3); // 18-20 (dinner)
    if (random < 0.8) return 8 + Math.floor(Math.random() * 4);  // 8-11 (morning)
    return Math.floor(Math.random() * 24); // Any hour
  }

  private generateRealisticChannel(hour: number): TransactionChannel {
    // Delivery more common during peak hours and late night
    if (hour >= 19 || hour <= 8) {
      return Math.random() < 0.7 ? TransactionChannel.DELIVERY : TransactionChannel.DINE_IN;
    }
    
    // Lunch time - mix of dine-in and takeout
    if (hour >= 11 && hour <= 14) {
      const random = Math.random();
      if (random < 0.4) return TransactionChannel.DINE_IN;
      if (random < 0.7) return TransactionChannel.TAKEOUT;
      return TransactionChannel.DELIVERY;
    }

    // Default distribution
    const random = Math.random();
    if (random < 0.5) return TransactionChannel.DINE_IN;
    if (random < 0.8) return TransactionChannel.DELIVERY;
    return TransactionChannel.TAKEOUT;
  }

  private generateRealisticPlatform(channel: TransactionChannel, restaurantId: string): string | undefined {
    if (channel !== TransactionChannel.DELIVERY) return undefined;

    const platforms = ['GrabFood', 'Foodpanda', 'LINE MAN', 'GET'];
    const weights = [0.4, 0.3, 0.2, 0.1]; // GrabFood is most popular
    
    const random = Math.random();
    let cumulative = 0;
    
    for (let i = 0; i < platforms.length; i++) {
      cumulative += weights[i];
      if (random < cumulative) {
        return platforms[i];
      }
    }
    
    return platforms[0];
  }

  private generateCustomerSegment(): string {
    const segments = ['Regular', 'Premium', 'Tourist', 'Local', 'Business'];
    const weights = [0.4, 0.2, 0.15, 0.15, 0.1];
    
    const random = Math.random();
    let cumulative = 0;
    
    for (let i = 0; i < segments.length; i++) {
      cumulative += weights[i];
      if (random < cumulative) {
        return segments[i];
      }
    }
    
    return segments[0];
  }

  async clearAll(): Promise<void> {
    console.log('🧹 Clearing all seeded data...');

    try {
      await postgres.query('TRUNCATE TABLE transactions CASCADE');
      await postgres.query('TRUNCATE TABLE menu_items CASCADE');
      await postgres.query('TRUNCATE TABLE restaurants CASCADE');
      
      console.log('✅ All seeded data cleared');
    } catch (error) {
      console.error('❌ Failed to clear data:', error);
      throw error;
    }
  }
}

export const seeder = new DatabaseSeeder();