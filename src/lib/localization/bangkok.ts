/**
 * Bangkok-specific localization utilities
 */

import { BangkokDistrict, CuisineType } from '@/lib/data/models';

export interface BangkokLocalization {
  districts: Record<BangkokDistrict, {
    thai: string;
    english: string;
    coordinates: { lat: number; lng: number };
    zone: 'central' | 'north' | 'south' | 'east' | 'west';
    characteristics: string[];
  }>;
  cuisines: Record<CuisineType, {
    thai: string;
    english: string;
    description: string;
    popularDishes: string[];
  }>;
  timeZone: string;
  currency: {
    code: string;
    symbol: string;
    name: string;
    nameThai: string;
  };
}

/**
 * Bangkok Localization Data
 */
export const BANGKOK_LOCALIZATION: BangkokLocalization = {
  districts: {
    'Sukhumvit': {
      thai: 'สุขุมวิท',
      english: 'Sukhumvit',
      coordinates: { lat: 13.7307, lng: 100.5418 },
      zone: 'central',
      characteristics: ['Business District', 'Expat Area', 'Shopping', 'Nightlife']
    },
    'Silom': {
      thai: 'สีลม',
      english: 'Silom',
      coordinates: { lat: 13.7248, lng: 100.5340 },
      zone: 'central',
      characteristics: ['Financial District', 'Business Hub', 'Fine Dining', 'Nightlife']
    },
    'Siam': {
      thai: 'สยาม',
      english: 'Siam',
      coordinates: { lat: 13.7460, lng: 100.5340 },
      zone: 'central',
      characteristics: ['Shopping Center', 'Tourist Hub', 'Entertainment', 'Luxury']
    },
    'Chatuchak': {
      thai: 'จตุจักร',
      english: 'Chatuchak',
      coordinates: { lat: 13.7997, lng: 100.5447 },
      zone: 'north',
      characteristics: ['Weekend Market', 'Local Food', 'Cultural', 'Traditional']
    },
    'Thonglor': {
      thai: 'ทองหล่อ',
      english: 'Thonglor',
      coordinates: { lat: 13.7308, lng: 100.5856 },
      zone: 'central',
      characteristics: ['Trendy', 'Hip Restaurants', 'Nightlife', 'Young Professionals']
    },
    'Ekkamai': {
      thai: 'เอกมัย',
      english: 'Ekkamai',
      coordinates: { lat: 13.7200, lng: 100.5850 },
      zone: 'central',
      characteristics: ['Trendy', 'Cafes', 'Art Scene', 'Creative Hub']
    },
    'Phrom Phong': {
      thai: 'พร้อมพงษ์',
      english: 'Phrom Phong',
      coordinates: { lat: 13.7308, lng: 100.5700 },
      zone: 'central',
      characteristics: ['Upscale', 'Family-Friendly', 'International', 'Shopping']
    },
    'Asok': {
      thai: 'อโศก',
      english: 'Asok',
      coordinates: { lat: 13.7365, lng: 100.5601 },
      zone: 'central',
      characteristics: ['Business District', 'Transport Hub', 'Hotels', 'International']
    },
    'Ari': {
      thai: 'อารีย์',
      english: 'Ari',
      coordinates: { lat: 13.7797, lng: 100.5426 },
      zone: 'north',
      characteristics: ['Hip Neighborhood', 'Cafes', 'Local Vibe', 'Artisanal']
    },
    'Saphan Phut': {
      thai: 'สะพานพุทธ',
      english: 'Saphan Phut',
      coordinates: { lat: 13.7430, lng: 100.5070 },
      zone: 'central',
      characteristics: ['Market Area', 'Local Food', 'Traditional', 'Wholesale']
    },
    'Khao San': {
      thai: 'ข้าวสาร',
      english: 'Khao San',
      coordinates: { lat: 13.7590, lng: 100.4970 },
      zone: 'central',
      characteristics: ['Backpacker Area', 'Street Food', 'Budget Dining', 'Tourist']
    },
    'Chinatown': {
      thai: 'เยาวราช',
      english: 'Chinatown',
      coordinates: { lat: 13.7400, lng: 100.5090 },
      zone: 'central',
      characteristics: ['Chinese Heritage', 'Street Food', 'Traditional', 'Historic']
    },
    'Ratchathewi': {
      thai: 'ราชเทวี',
      english: 'Ratchathewi',
      coordinates: { lat: 13.7539, lng: 100.5418 },
      zone: 'central',
      characteristics: ['Central Location', 'Shopping', 'Transport Hub', 'Mixed Use']
    },
    'Phaya Thai': {
      thai: 'พญาไท',
      english: 'Phaya Thai',
      coordinates: { lat: 13.7539, lng: 100.5418 },
      zone: 'central',
      characteristics: ['Transport Hub', 'University Area', 'Student Food', 'Affordable']
    },
    'Victory Monument': {
      thai: 'อนุสาวรีย์ชัยสมรภูมิ',
      english: 'Victory Monument',
      coordinates: { lat: 13.7650, lng: 100.5370 },
      zone: 'central',
      characteristics: ['Transport Hub', 'Local Food', 'Street Food', 'Busy']
    },
    'Huai Khwang': {
      thai: 'ห้วยขวาง',
      english: 'Huai Khwang',
      coordinates: { lat: 13.7800, lng: 100.5700 },
      zone: 'north',
      characteristics: ['Residential', 'Local Dining', 'Night Market', 'Community']
    },
    'Din Daeng': {
      thai: 'ดินแดง',
      english: 'Din Daeng',
      coordinates: { lat: 13.7700, lng: 100.5500 },
      zone: 'central',
      characteristics: ['Residential', 'Local Food', 'Community', 'Traditional']
    },
    'Dusit': {
      thai: 'ดุสิต',
      english: 'Dusit',
      coordinates: { lat: 13.7700, lng: 100.5150 },
      zone: 'central',
      characteristics: ['Royal District', 'Government', 'Traditional', 'Cultural']
    },
    'Phra Nakhon': {
      thai: 'พระนคร',
      english: 'Phra Nakhon',
      coordinates: { lat: 13.7600, lng: 100.5000 },
      zone: 'central',
      characteristics: ['Historic', 'Temples', 'Traditional Food', 'Cultural']
    },
    'Bang Rak': {
      thai: 'บางรัก',
      english: 'Bang Rak',
      coordinates: { lat: 13.7200, lng: 100.5150 },
      zone: 'central',
      characteristics: ['Riverside', 'Fine Dining', 'Hotels', 'International']
    },
    'Pathum Wan': {
      thai: 'ปทุมวัน',
      english: 'Pathum Wan',
      coordinates: { lat: 13.7400, lng: 100.5350 },
      zone: 'central',
      characteristics: ['Shopping', 'Malls', 'Tourist Area', 'Central']
    }
  },
  cuisines: {
    'Thai': {
      thai: 'อาหารไทย',
      english: 'Thai',
      description: 'Traditional Thai cuisine with authentic flavors',
      popularDishes: ['Pad Thai', 'Tom Yum Goong', 'Green Curry', 'Som Tam']
    },
    'Chinese': {
      thai: 'อาหารจีน',
      english: 'Chinese',
      description: 'Chinese cuisine adapted to Thai tastes',
      popularDishes: ['Dim Sum', 'Peking Duck', 'Fried Rice', 'Sweet and Sour']
    },
    'Japanese': {
      thai: 'อาหารญี่ปุ่น',
      english: 'Japanese',
      description: 'Authentic Japanese cuisine and sushi',
      popularDishes: ['Sushi', 'Sashimi', 'Ramen', 'Tempura']
    },
    'Korean': {
      thai: 'อาหารเกาหลี',
      english: 'Korean',
      description: 'Korean BBQ and traditional dishes',
      popularDishes: ['Korean BBQ', 'Kimchi', 'Bibimbap', 'Bulgogi']
    },
    'Italian': {
      thai: 'อาหารอิตาเลียน',
      english: 'Italian',
      description: 'Italian pasta, pizza, and Mediterranean cuisine',
      popularDishes: ['Pizza', 'Pasta', 'Risotto', 'Gelato']
    },
    'French': {
      thai: 'อาหารฝรั่งเศส',
      english: 'French',
      description: 'Fine French cuisine and pastries',
      popularDishes: ['Croissant', 'Coq au Vin', 'Bouillabaisse', 'Crème Brûlée']
    },
    'American': {
      thai: 'อาหารอเมริกัน',
      english: 'American',
      description: 'American comfort food and fast food',
      popularDishes: ['Burger', 'Steak', 'BBQ Ribs', 'Mac and Cheese']
    },
    'Mexican': {
      thai: 'อาหารเม็กซิกัน',
      english: 'Mexican',
      description: 'Spicy Mexican cuisine and tex-mex',
      popularDishes: ['Tacos', 'Burritos', 'Quesadillas', 'Guacamole']
    },
    'Indian': {
      thai: 'อาหารอินเดีย',
      english: 'Indian',
      description: 'Spicy Indian curries and tandoor dishes',
      popularDishes: ['Curry', 'Biryani', 'Naan', 'Tandoori']
    },
    'Vietnamese': {
      thai: 'อาหารเวียดนาม',
      english: 'Vietnamese',
      description: 'Fresh Vietnamese cuisine and pho',
      popularDishes: ['Pho', 'Banh Mi', 'Spring Rolls', 'Vietnamese Coffee']
    },
    'Malaysian': {
      thai: 'อาหารมาเลเซีย',
      english: 'Malaysian',
      description: 'Malaysian fusion cuisine',
      popularDishes: ['Nasi Lemak', 'Rendang', 'Laksa', 'Satay']
    },
    'Singaporean': {
      thai: 'อาหารสิงคโปร์',
      english: 'Singaporean',
      description: 'Singaporean street food and fusion',
      popularDishes: ['Hainanese Chicken Rice', 'Chili Crab', 'Laksa', 'Kaya Toast']
    },
    'Indonesian': {
      thai: 'อาหารอินโดนีเซีย',
      english: 'Indonesian',
      description: 'Indonesian spicy cuisine',
      popularDishes: ['Nasi Goreng', 'Rendang', 'Satay', 'Gado-gado']
    },
    'Mediterranean': {
      thai: 'อาหารเมดิเตอร์เรเนียน',
      english: 'Mediterranean',
      description: 'Healthy Mediterranean cuisine',
      popularDishes: ['Hummus', 'Falafel', 'Greek Salad', 'Kebab']
    },
    'Middle Eastern': {
      thai: 'อาหารตะวันออกกลาง',
      english: 'Middle Eastern',
      description: 'Middle Eastern cuisine and kebabs',
      popularDishes: ['Shawarma', 'Kebab', 'Hummus', 'Baklava']
    },
    'German': {
      thai: 'อาหารเยอรมัน',
      english: 'German',
      description: 'German cuisine and beer',
      popularDishes: ['Bratwurst', 'Schnitzel', 'Sauerkraut', 'Pretzel']
    },
    'British': {
      thai: 'อาหารอังกฤษ',
      english: 'British',
      description: 'Traditional British pub food',
      popularDishes: ['Fish and Chips', 'Bangers and Mash', 'Shepherd\'s Pie', 'Sunday Roast']
    },
    'Australian': {
      thai: 'อาหารออสเตรเลีย',
      english: 'Australian',
      description: 'Australian cuisine and cafe culture',
      popularDishes: ['Meat Pie', 'Pavlova', 'Barramundi', 'Flat White']
    },
    'Fusion': {
      thai: 'อาหารฟิวชั่น',
      english: 'Fusion',
      description: 'Creative fusion of different cuisines',
      popularDishes: ['Asian Fusion', 'Modern Thai', 'East-West Fusion', 'Creative Dishes']
    },
    'International': {
      thai: 'อาหารนานาชาติ',
      english: 'International',
      description: 'International cuisine buffet style',
      popularDishes: ['International Buffet', 'Mixed Cuisine', 'Global Dishes', 'Variety']
    },
    'Street Food': {
      thai: 'อาหารข้างทาง',
      english: 'Street Food',
      description: 'Thai street food and local favorites',
      popularDishes: ['Mango Sticky Rice', 'Grilled Squid', 'Thai Pancake', 'Coconut Ice Cream']
    },
    'Seafood': {
      thai: 'อาหารทะเล',
      english: 'Seafood',
      description: 'Fresh seafood and fish dishes',
      popularDishes: ['Grilled Fish', 'Tom Yum Seafood', 'Crab Curry', 'Steamed Fish']
    },
    'BBQ': {
      thai: 'บาร์บีคิว',
      english: 'BBQ',
      description: 'Grilled and barbecue dishes',
      popularDishes: ['Grilled Pork', 'BBQ Chicken', 'Grilled Beef', 'Moo Ping']
    },
    'Vegetarian': {
      thai: 'อาหารมังสวิรัติ',
      english: 'Vegetarian',
      description: 'Vegetarian and plant-based dishes',
      popularDishes: ['Vegetable Curry', 'Tofu Dishes', 'Fresh Salads', 'Veggie Burgers']
    },
    'Vegan': {
      thai: 'อาหารวีแกน',
      english: 'Vegan',
      description: 'Vegan and plant-based cuisine',
      popularDishes: ['Vegan Curry', 'Plant-based Meat', 'Raw Salads', 'Smoothie Bowls']
    },
    'Halal': {
      thai: 'อาหารฮาลาล',
      english: 'Halal',
      description: 'Halal-certified cuisine',
      popularDishes: ['Halal Thai', 'Middle Eastern', 'Indian Muslim', 'Halal Chinese']
    },
    'Dessert': {
      thai: 'ของหวาน',
      english: 'Dessert',
      description: 'Thai and international desserts',
      popularDishes: ['Mango Sticky Rice', 'Thai Coconut Cake', 'Ice Cream', 'Thai Sweets']
    },
    'Bakery': {
      thai: 'เบเกอรี่',
      english: 'Bakery',
      description: 'Fresh bread and pastries',
      popularDishes: ['Croissant', 'Danish Pastry', 'Thai Bread', 'Cakes']
    },
    'Coffee': {
      thai: 'กาแฟ',
      english: 'Coffee',
      description: 'Coffee shops and cafes',
      popularDishes: ['Thai Coffee', 'Espresso', 'Latte', 'Cold Brew']
    },
    'Bar': {
      thai: 'บาร์',
      english: 'Bar',
      description: 'Bars and pubs with food',
      popularDishes: ['Bar Snacks', 'Wings', 'Nachos', 'Cocktails']
    },
    'Buffet': {
      thai: 'บุฟเฟ่ต์',
      english: 'Buffet',
      description: 'All-you-can-eat buffet restaurants',
      popularDishes: ['International Buffet', 'Seafood Buffet', 'Thai Buffet', 'BBQ Buffet']
    }
  },
  timeZone: 'Asia/Bangkok',
  currency: {
    code: 'THB',
    symbol: '฿',
    name: 'Thai Baht',
    nameThai: 'บาท'
  }
};

/**
 * Bangkok Localization Utilities
 */
export class BangkokLocalizer {
  /**
   * Format Thai Baht currency
   */
  static formatCurrency(
    amount: number, 
    options: {
      showSymbol?: boolean;
      showCode?: boolean;
      locale?: 'en' | 'th';
      decimals?: number;
    } = {}
  ): string {
    const {
      showSymbol = true,
      showCode = false,
      locale = 'en',
      decimals = 0
    } = options;

    const formatted = new Intl.NumberFormat(locale === 'th' ? 'th-TH' : 'en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(amount);

    let result = formatted;
    
    if (showSymbol) {
      result = `${BANGKOK_LOCALIZATION.currency.symbol}${result}`;
    }
    
    if (showCode) {
      result += ` ${BANGKOK_LOCALIZATION.currency.code}`;
    }

    return result;
  }

  /**
   * Format Bangkok time
   */
  static formatTime(
    date: Date,
    options: {
      format?: 'short' | 'medium' | 'long' | 'full';
      locale?: 'en' | 'th';
      includeSeconds?: boolean;
    } = {}
  ): string {
    const {
      format = 'medium',
      locale = 'en',
      includeSeconds = false
    } = options;

    const timeOptions: Intl.DateTimeFormatOptions = {
      timeZone: BANGKOK_LOCALIZATION.timeZone,
      hour: '2-digit',
      minute: '2-digit',
      ...(includeSeconds && { second: '2-digit' })
    };

    if (format === 'full' || format === 'long') {
      timeOptions.timeZoneName = 'short';
    }

    return new Intl.DateTimeFormat(
      locale === 'th' ? 'th-TH' : 'en-US',
      timeOptions
    ).format(date);
  }

  /**
   * Format Bangkok date
   */
  static formatDate(
    date: Date,
    options: {
      format?: 'short' | 'medium' | 'long' | 'full';
      locale?: 'en' | 'th';
      includeTime?: boolean;
    } = {}
  ): string {
    const {
      format = 'medium',
      locale = 'en',
      includeTime = false
    } = options;

    const dateOptions: Intl.DateTimeFormatOptions = {
      timeZone: BANGKOK_LOCALIZATION.timeZone,
      year: 'numeric',
      month: format === 'short' ? '2-digit' : 'long',
      day: '2-digit'
    };

    if (includeTime) {
      dateOptions.hour = '2-digit';
      dateOptions.minute = '2-digit';
    }

    return new Intl.DateTimeFormat(
      locale === 'th' ? 'th-TH' : 'en-US',
      dateOptions
    ).format(date);
  }

  /**
   * Get district information
   */
  static getDistrictInfo(district: BangkokDistrict) {
    return BANGKOK_LOCALIZATION.districts[district];
  }

  /**
   * Get cuisine information
   */
  static getCuisineInfo(cuisine: CuisineType) {
    return BANGKOK_LOCALIZATION.cuisines[cuisine];
  }

  /**
   * Format district name with Thai translation
   */
  static formatDistrictName(
    district: BangkokDistrict,
    options: {
      showThai?: boolean;
      showEnglish?: boolean;
      format?: 'english' | 'thai' | 'both';
    } = {}
  ): string {
    const {
      showThai = true,
      showEnglish = true,
      format = 'both'
    } = options;

    const info = this.getDistrictInfo(district);
    if (!info) return district;

    switch (format) {
      case 'english':
        return info.english;
      case 'thai':
        return info.thai;
      case 'both':
      default:
        if (showEnglish && showThai) {
          return `${info.english} (${info.thai})`;
        } else if (showEnglish) {
          return info.english;
        } else if (showThai) {
          return info.thai;
        }
        return info.english;
    }
  }

  /**
   * Format cuisine name with Thai translation
   */
  static formatCuisineName(
    cuisine: CuisineType,
    options: {
      showThai?: boolean;
      showEnglish?: boolean;
      format?: 'english' | 'thai' | 'both';
    } = {}
  ): string {
    const {
      showThai = true,
      showEnglish = true,
      format = 'both'
    } = options;

    const info = this.getCuisineInfo(cuisine);
    if (!info) return cuisine;

    switch (format) {
      case 'english':
        return info.english;
      case 'thai':
        return info.thai;
      case 'both':
      default:
        if (showEnglish && showThai) {
          return `${info.english} (${info.thai})`;
        } else if (showEnglish) {
          return info.english;
        } else if (showThai) {
          return info.thai;
        }
        return info.english;
    }
  }

  /**
   * Get current Bangkok time
   */
  static getCurrentBangkokTime(): Date {
    return new Date(new Date().toLocaleString("en-US", {
      timeZone: BANGKOK_LOCALIZATION.timeZone
    }));
  }

  /**
   * Convert UTC time to Bangkok time
   */
  static toBangkokTime(utcDate: Date): Date {
    return new Date(utcDate.toLocaleString("en-US", {
      timeZone: BANGKOK_LOCALIZATION.timeZone
    }));
  }

  /**
   * Get districts by zone
   */
  static getDistrictsByZone(zone: 'central' | 'north' | 'south' | 'east' | 'west'): BangkokDistrict[] {
    return Object.entries(BANGKOK_LOCALIZATION.districts)
      .filter(([, info]) => info.zone === zone)
      .map(([district]) => district as BangkokDistrict);
  }

  /**
   * Get popular dishes for a cuisine
   */
  static getPopularDishes(cuisine: CuisineType): string[] {
    const info = this.getCuisineInfo(cuisine);
    return info?.popularDishes || [];
  }

  /**
   * Format number in Thai style
   */
  static formatNumber(
    number: number,
    options: {
      locale?: 'en' | 'th';
      style?: 'decimal' | 'percent';
      minimumFractionDigits?: number;
      maximumFractionDigits?: number;
    } = {}
  ): string {
    const {
      locale = 'en',
      style = 'decimal',
      minimumFractionDigits = 0,
      maximumFractionDigits = 2
    } = options;

    return new Intl.NumberFormat(
      locale === 'th' ? 'th-TH' : 'en-US',
      {
        style,
        minimumFractionDigits,
        maximumFractionDigits
      }
    ).format(number);
  }

  /**
   * Get district characteristics
   */
  static getDistrictCharacteristics(district: BangkokDistrict): string[] {
    const info = this.getDistrictInfo(district);
    return info?.characteristics || [];
  }

  /**
   * Check if district is in central Bangkok
   */
  static isCentralDistrict(district: BangkokDistrict): boolean {
    const info = this.getDistrictInfo(district);
    return info?.zone === 'central';
  }

  /**
   * Get distance between two districts (approximate)
   */
  static getDistrictDistance(district1: BangkokDistrict, district2: BangkokDistrict): number {
    const info1 = this.getDistrictInfo(district1);
    const info2 = this.getDistrictInfo(district2);

    if (!info1 || !info2) return 0;

    const lat1 = info1.coordinates.lat;
    const lng1 = info1.coordinates.lng;
    const lat2 = info2.coordinates.lat;
    const lng2 = info2.coordinates.lng;

    // Haversine formula for distance calculation
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c; // Distance in kilometers
  }

  /**
   * Enhanced Thai Baht formatting with business context
   */
  static formatBusinessCurrency(
    amount: number,
    options: {
      precision?: 'exact' | 'rounded' | 'thousands' | 'millions';
      context?: 'menu' | 'revenue' | 'report' | 'summary';
      locale?: 'en' | 'th';
    } = {}
  ): string {
    const { precision = 'rounded', context = 'report', locale = 'en' } = options;

    let formattedAmount = amount;
    let suffix = '';
    let decimals = 0;

    switch (precision) {
      case 'exact':
        decimals = 2;
        break;
      case 'rounded':
        decimals = amount < 100 ? 2 : 0;
        break;
      case 'thousands':
        if (amount >= 1000) {
          formattedAmount = amount / 1000;
          suffix = 'K';
          decimals = 1;
        }
        break;
      case 'millions':
        if (amount >= 1000000) {
          formattedAmount = amount / 1000000;
          suffix = 'M';
          decimals = 1;
        } else if (amount >= 1000) {
          formattedAmount = amount / 1000;
          suffix = 'K';
          decimals = 1;
        }
        break;
    }

    const formatted = new Intl.NumberFormat(locale === 'th' ? 'th-TH' : 'en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(formattedAmount);

    return `${BANGKOK_LOCALIZATION.currency.symbol}${formatted}${suffix}`;
  }

  /**
   * Format business hours in Bangkok time
   */
  static formatBusinessHours(
    openTime: string,
    closeTime: string,
    options: {
      format?: '12h' | '24h';
      locale?: 'en' | 'th';
      showTimezone?: boolean;
    } = {}
  ): string {
    const { format = '12h', locale = 'en', showTimezone = false } = options;

    const formatTime = (time: string) => {
      const [hours, minutes] = time.split(':').map(Number);
      const date = new Date();
      date.setHours(hours, minutes, 0, 0);

      const timeOptions: Intl.DateTimeFormatOptions = {
        hour: 'numeric',
        minute: '2-digit',
        hour12: format === '12h'
      };

      return new Intl.DateTimeFormat(
        locale === 'th' ? 'th-TH' : 'en-US',
        timeOptions
      ).format(date);
    };

    const open = formatTime(openTime);
    const close = formatTime(closeTime);
    const result = `${open} - ${close}`;

    return showTimezone ? `${result} (ICT)` : result;
  }

  /**
   * Create time series data adjusted for Bangkok timezone
   */
  static createBangkokTimeSeries(
    data: Array<{ timestamp: string | Date; value: number }>,
    options: {
      groupBy?: 'hour' | 'day' | 'week' | 'month';
      aggregation?: 'sum' | 'average' | 'count' | 'max' | 'min';
    } = {}
  ): Array<{ timestamp: Date; value: number; label: string }> {
    const { groupBy = 'day', aggregation = 'sum' } = options;

    const bangkokData = data.map(item => ({
      timestamp: this.toBangkokTime(
        typeof item.timestamp === 'string'
          ? new Date(item.timestamp)
          : item.timestamp
      ),
      value: item.value
    }));

    // Group data by specified time period
    const grouped = new Map<string, number[]>();

    bangkokData.forEach(({ timestamp, value }) => {
      let key: string;

      switch (groupBy) {
        case 'hour':
          key = `${timestamp.getFullYear()}-${timestamp.getMonth()}-${timestamp.getDate()}-${timestamp.getHours()}`;
          break;
        case 'day':
          key = `${timestamp.getFullYear()}-${timestamp.getMonth()}-${timestamp.getDate()}`;
          break;
        case 'week':
          const weekStart = new Date(timestamp);
          weekStart.setDate(timestamp.getDate() - timestamp.getDay());
          key = `${weekStart.getFullYear()}-${weekStart.getMonth()}-${weekStart.getDate()}`;
          break;
        case 'month':
          key = `${timestamp.getFullYear()}-${timestamp.getMonth()}`;
          break;
        default:
          key = timestamp.toISOString();
      }

      if (!grouped.has(key)) {
        grouped.set(key, []);
      }
      grouped.get(key)!.push(value);
    });

    // Aggregate grouped data
    return Array.from(grouped.entries()).map(([key, values]) => {
      let aggregatedValue: number;

      switch (aggregation) {
        case 'sum':
          aggregatedValue = values.reduce((sum, val) => sum + val, 0);
          break;
        case 'average':
          aggregatedValue = values.reduce((sum, val) => sum + val, 0) / values.length;
          break;
        case 'count':
          aggregatedValue = values.length;
          break;
        case 'max':
          aggregatedValue = Math.max(...values);
          break;
        case 'min':
          aggregatedValue = Math.min(...values);
          break;
        default:
          aggregatedValue = values[0];
      }

      // Reconstruct timestamp from key
      const [year, month, day, hour] = key.split('-').map(Number);
      const timestamp = new Date(year, month, day || 1, hour || 0);

      return {
        timestamp,
        value: aggregatedValue,
        label: this.formatDate(timestamp, { format: 'short' })
      };
    }).sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  }

  /**
   * Get Thai restaurant name with transliteration
   */
  static formatThaiRestaurantName(
    englishName: string,
    thaiName?: string,
    options: {
      showBoth?: boolean;
      prioritizeThai?: boolean;
      maxLength?: number;
    } = {}
  ): string {
    const { showBoth = true, prioritizeThai = false, maxLength = 50 } = options;

    if (!thaiName) return englishName;

    let result: string;

    if (showBoth) {
      if (prioritizeThai) {
        result = `${thaiName} (${englishName})`;
      } else {
        result = `${englishName} (${thaiName})`;
      }
    } else {
      result = prioritizeThai ? thaiName : englishName;
    }

    // Truncate if too long
    if (result.length > maxLength) {
      result = result.substring(0, maxLength - 3) + '...';
    }

    return result;
  }

  /**
   * Format Thai menu item with English translation
   */
  static formatThaiMenuItem(
    englishName: string,
    thaiName?: string,
    description?: string,
    options: {
      showDescription?: boolean;
      locale?: 'en' | 'th';
      maxLength?: number;
    } = {}
  ): { name: string; description?: string } {
    const { showDescription = true, locale = 'en', maxLength = 100 } = options;

    let name: string;
    if (thaiName && locale === 'th') {
      name = `${thaiName} (${englishName})`;
    } else if (thaiName) {
      name = `${englishName} (${thaiName})`;
    } else {
      name = englishName;
    }

    // Truncate name if too long
    if (name.length > maxLength) {
      name = name.substring(0, maxLength - 3) + '...';
    }

    const result: { name: string; description?: string } = { name };

    if (showDescription && description) {
      result.description = description;
    }

    return result;
  }

  /**
   * Check if current time is during Bangkok business hours
   */
  static isBusinessHours(
    openTime: string = '08:00',
    closeTime: string = '22:00'
  ): boolean {
    const now = this.getCurrentBangkokTime();
    const [openHour, openMinute] = openTime.split(':').map(Number);
    const [closeHour, closeMinute] = closeTime.split(':').map(Number);

    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const openMinutes = openHour * 60 + openMinute;
    const closeMinutes = closeHour * 60 + closeMinute;

    if (closeMinutes > openMinutes) {
      // Same day (e.g., 8:00 - 22:00)
      return currentMinutes >= openMinutes && currentMinutes <= closeMinutes;
    } else {
      // Crosses midnight (e.g., 20:00 - 02:00)
      return currentMinutes >= openMinutes || currentMinutes <= closeMinutes;
    }
  }

  /**
   * Get Bangkok meal time period
   */
  static getMealTimePeriod(): 'breakfast' | 'lunch' | 'dinner' | 'late-night' {
    const now = this.getCurrentBangkokTime();
    const hour = now.getHours();

    if (hour >= 6 && hour < 11) return 'breakfast';
    if (hour >= 11 && hour < 16) return 'lunch';
    if (hour >= 16 && hour < 23) return 'dinner';
    return 'late-night';
  }

  /**
   * Calculate peak hours for Bangkok restaurants
   */
  static getPeakHours(): {
    breakfast: { start: string; end: string };
    lunch: { start: string; end: string };
    dinner: { start: string; end: string };
  } {
    return {
      breakfast: { start: '07:30', end: '09:30' },
      lunch: { start: '12:00', end: '14:00' },
      dinner: { start: '18:30', end: '21:00' }
    };
  }

  /**
   * Format relative time in Bangkok timezone
   */
  static formatRelativeTime(
    date: Date,
    options: {
      locale?: 'en' | 'th';
      unit?: 'second' | 'minute' | 'hour' | 'day' | 'week' | 'month' | 'year';
    } = {}
  ): string {
    const { locale = 'en' } = options;
    const now = this.getCurrentBangkokTime();
    const bangkokDate = this.toBangkokTime(date);

    const rtf = new Intl.RelativeTimeFormat(
      locale === 'th' ? 'th-TH' : 'en-US',
      { numeric: 'auto' }
    );

    const diffMs = bangkokDate.getTime() - now.getTime();
    const diffSeconds = Math.round(diffMs / 1000);
    const diffMinutes = Math.round(diffMs / (1000 * 60));
    const diffHours = Math.round(diffMs / (1000 * 60 * 60));
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

    if (Math.abs(diffSeconds) < 60) {
      return rtf.format(diffSeconds, 'second');
    } else if (Math.abs(diffMinutes) < 60) {
      return rtf.format(diffMinutes, 'minute');
    } else if (Math.abs(diffHours) < 24) {
      return rtf.format(diffHours, 'hour');
    } else {
      return rtf.format(diffDays, 'day');
    }
  }
}