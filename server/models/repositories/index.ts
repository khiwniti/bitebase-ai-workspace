import { UserRepository } from './UserRepository';

import { TransactionRepository } from './TransactionRepository';

import { MenuItemRepository } from './MenuItemRepository';

import { RestaurantRepository } from './RestaurantRepository';

// Repository exports for easy importing
export { BaseRepository } from './BaseRepository';
export { RestaurantRepository } from './RestaurantRepository';
export { MenuItemRepository } from './MenuItemRepository';
export { TransactionRepository } from './TransactionRepository';
export { UserRepository } from './UserRepository';

// Create singleton instances for use throughout the application
export const restaurantRepository = new RestaurantRepository();
export const menuItemRepository = new MenuItemRepository();
export const transactionRepository = new TransactionRepository();
export const userRepository = new UserRepository();