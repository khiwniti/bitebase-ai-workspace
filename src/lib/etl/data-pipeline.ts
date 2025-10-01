/**
 * ETL Pipeline for Bangkok F&B Data Processing
 * Comprehensive data cleaning, enrichment, and normalization for restaurant intelligence
 */

import { EventEmitter } from 'events';

export interface DataPoint {
  id: string;
  source: string;
  rawData: any;
  processedData?: any;
  quality: 'high' | 'medium' | 'low';
  confidence: number;
  timestamp: Date;
  processingSteps: string[];
  errors: string[];
}

export interface ETLJob {
  id: string;
  type: 'extract' | 'transform' | 'load' | 'full-pipeline';
  status: 'pending' | 'running' | 'completed' | 'failed';
  input: DataPoint[];
  output?: DataPoint[];
  config: ETLConfig;
  startTime?: Date;
  endTime?: Date;
  metrics: ETLMetrics;
  errors: string[];
}

export interface ETLConfig {
  enableGeocoding: boolean;
  enableDuplicateDetection: boolean;
  enableSentimentAnalysis: boolean;
  enableDataNormalization: boolean;
  qualityThreshold: number;
  batchSize: number;
  retryAttempts: number;
}

export interface ETLMetrics {
  totalRecords: number;
  processedRecords: number;
  failedRecords: number;
  duplicatesFound: number;
  qualityImprovements: number;
  processingTimeMs: number;
}

export interface GeocodingResult {
  latitude: number;
  longitude: number;
  district: string;
  subDistrict: string;
  postalCode?: string;
  confidence: number;
}

export interface DuplicateMatch {
  id1: string;
  id2: string;
  similarity: number;
  matchedFields: string[];
  confidence: number;
}

/**
 * Bangkok F&B Data Normalizer
 * Specialized data cleaning for Bangkok restaurant data
 */
export class BangkokDataNormalizer {
  private bangkokDistricts = [
    'Phra Nakhon', 'Dusit', 'Nong Chok', 'Bang Rak', 'Bang Kho Laem',
    'Pathumwan', 'Pom Prap Sattru Phai', 'Samphanthawong', 'Bang Sue',
    'Chatuchak', 'Bang Pho', 'Taling Chan', 'Bangkok Yai', 'Phasi Charoen',
    'Thon Buri', 'Bangkok Noi', 'Bang Khun Thian', 'Rat Burana',
    'Khlong Toei', 'Suan Luang', 'Chom Thong', 'Don Mueang', 'Ratchathewi',
    'Lat Phrao', 'Watthana', 'Bang Khae', 'Lak Si', 'Sai Mai',
    'Khan Na Yao', 'Saphan Phut', 'Wang Thonglang', 'Khlong Sam Wa',
    'Bang Na', 'Prawet', 'Khlong Toei', 'Suan Luang', 'Chom Thong',
    'Don Mueang', 'Ratchathewi', 'Lat Phrao', 'Watthana', 'Bang Khae',
    'Lak Si', 'Sai Mai', 'Khan Na Yao', 'Saphan Phut', 'Wang Thonglang',
    'Khlong Sam Wa', 'Bang Na', 'Prawet', 'Thung Khru', 'Bueng Kum',
    'Lat Krabang', 'Yan Nawa', 'Bang Bon', 'Min Buri', 'Laksi'
  ];

  private cuisineTypes = [
    'Thai', 'Chinese', 'Japanese', 'Korean', 'Italian', 'American',
    'Indian', 'Vietnamese', 'French', 'Mexican', 'Seafood', 'BBQ',
    'Vegetarian', 'Vegan', 'Street Food', 'Fine Dining', 'Casual Dining',
    'Fast Food', 'Cafe', 'Bakery', 'Dessert', 'International', 'Fusion'
  ];

  /**
   * Normalize restaurant name
   */
  normalizeRestaurantName(name: string): string {
    if (!name) return '';

    return name
      .trim()
      .replace(/\s+/g, ' ')
      .replace(/[^\w\s\u0E00-\u0E7F-]/g, '') // Keep Thai characters and basic punctuation
      .toLowerCase()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  /**
   * Normalize address and extract district
   */
  normalizeAddress(address: string): { normalizedAddress: string; district?: string; confidence: number } {
    if (!address) return { normalizedAddress: '', confidence: 0 };

    const normalized = address
      .trim()
      .replace(/\s+/g, ' ')
      .replace(/[\r\n\t]/g, ' ');

    // Extract district from address
    let detectedDistrict: string | undefined;
    let confidence = 0;

    for (const district of this.bangkokDistricts) {
      if (normalized.toLowerCase().includes(district.toLowerCase())) {
        detectedDistrict = district;
        confidence = 0.8;
        break;
      }
    }

    // Try alternative district name patterns
    if (!detectedDistrict) {
      const districtPatterns = [
        /(?:district|เขต)\s*([^\s,]+)/i,
        /([^\s,]+)\s*(?:district|เขต)/i
      ];

      for (const pattern of districtPatterns) {
        const match = normalized.match(pattern);
        if (match) {
          const candidateDistrict = match[1];
          const bestMatch = this.bangkokDistricts.find(d => 
            d.toLowerCase().includes(candidateDistrict.toLowerCase()) ||
            candidateDistrict.toLowerCase().includes(d.toLowerCase())
          );
          if (bestMatch) {
            detectedDistrict = bestMatch;
            confidence = 0.6;
            break;
          }
        }
      }
    }

    return {
      normalizedAddress: normalized,
      district: detectedDistrict,
      confidence
    };
  }

  /**
   * Normalize cuisine type
   */
  normalizeCuisine(cuisine: string): { normalizedCuisines: string[]; confidence: number } {
    if (!cuisine) return { normalizedCuisines: [], confidence: 0 };

    const cuisineLower = cuisine.toLowerCase();
    const detected: string[] = [];
    let confidence = 0;

    for (const type of this.cuisineTypes) {
      if (cuisineLower.includes(type.toLowerCase())) {
        detected.push(type);
        confidence = Math.max(confidence, 0.8);
      }
    }

    // Handle common variations
    const variations: Record<string, string> = {
      'thai food': 'Thai',
      'chinese food': 'Chinese',
      'japanese food': 'Japanese',
      'korean food': 'Korean',
      'isaan': 'Thai',
      'som tam': 'Thai',
      'pad thai': 'Thai',
      'tom yum': 'Thai',
      'dim sum': 'Chinese',
      'sushi': 'Japanese',
      'ramen': 'Japanese',
      'kimchi': 'Korean',
      'pasta': 'Italian',
      'pizza': 'Italian',
      'burger': 'American',
      'steak': 'American'
    };

    for (const [variation, normalized] of Object.entries(variations)) {
      if (cuisineLower.includes(variation) && !detected.includes(normalized)) {
        detected.push(normalized);
        confidence = Math.max(confidence, 0.7);
      }
    }

    return {
      normalizedCuisines: detected.length > 0 ? detected : ['International'],
      confidence: detected.length > 0 ? confidence : 0.3
    };
  }

  /**
   * Normalize price range
   */
  normalizePriceRange(priceRange: string): { normalizedPrice: string; numericRange: [number, number]; confidence: number } {
    if (!priceRange) return { normalizedPrice: 'Unknown', numericRange: [0, 0], confidence: 0 };

    const price = priceRange.toLowerCase().trim();

    // Thai Baht patterns
    if (price.includes('฿')) {
      const bahtCount = (price.match(/฿/g) || []).length;
      
      if (bahtCount === 1) {
        return { normalizedPrice: 'Budget', numericRange: [50, 200], confidence: 0.8 };
      } else if (bahtCount === 2) {
        return { normalizedPrice: 'Moderate', numericRange: [200, 500], confidence: 0.8 };
      } else if (bahtCount === 3) {
        return { normalizedPrice: 'Expensive', numericRange: [500, 1000], confidence: 0.8 };
      } else if (bahtCount >= 4) {
        return { normalizedPrice: 'Very Expensive', numericRange: [1000, 3000], confidence: 0.8 };
      }
    }

    // Dollar patterns
    if (price.includes('$')) {
      const dollarCount = (price.match(/\$/g) || []).length;
      
      if (dollarCount === 1) {
        return { normalizedPrice: 'Budget', numericRange: [50, 200], confidence: 0.7 };
      } else if (dollarCount === 2) {
        return { normalizedPrice: 'Moderate', numericRange: [200, 500], confidence: 0.7 };
      } else if (dollarCount === 3) {
        return { normalizedPrice: 'Expensive', numericRange: [500, 1000], confidence: 0.7 };
      } else if (dollarCount >= 4) {
        return { normalizedPrice: 'Very Expensive', numericRange: [1000, 3000], confidence: 0.7 };
      }
    }

    // Text-based patterns
    const textPatterns: Record<string, { normalized: string; range: [number, number]; confidence: number }> = {
      'budget': { normalized: 'Budget', range: [50, 200], confidence: 0.6 },
      'cheap': { normalized: 'Budget', range: [50, 200], confidence: 0.6 },
      'affordable': { normalized: 'Budget', range: [50, 200], confidence: 0.6 },
      'moderate': { normalized: 'Moderate', range: [200, 500], confidence: 0.6 },
      'mid-range': { normalized: 'Moderate', range: [200, 500], confidence: 0.6 },
      'expensive': { normalized: 'Expensive', range: [500, 1000], confidence: 0.6 },
      'high-end': { normalized: 'Expensive', range: [500, 1000], confidence: 0.6 },
      'luxury': { normalized: 'Very Expensive', range: [1000, 3000], confidence: 0.6 },
      'fine dining': { normalized: 'Very Expensive', range: [1000, 3000], confidence: 0.6 }
    };

    for (const [pattern, result] of Object.entries(textPatterns)) {
      if (price.includes(pattern)) {
        return {
          normalizedPrice: result.normalized,
          numericRange: result.range,
          confidence: result.confidence
        };
      }
    }

    return { normalizedPrice: 'Moderate', numericRange: [200, 500], confidence: 0.3 };
  }

  /**
   * Normalize rating
   */
  normalizeRating(rating: string | number): { normalizedRating: number; confidence: number } {
    if (!rating) return { normalizedRating: 0, confidence: 0 };

    let numericRating: number;
    let confidence = 0;

    if (typeof rating === 'number') {
      numericRating = rating;
      confidence = 0.9;
    } else {
      // Extract numeric rating from string
      const ratingStr = rating.toString();
      const numericMatch = ratingStr.match(/(\d+\.?\d*)/);
      
      if (numericMatch) {
        numericRating = parseFloat(numericMatch[1]);
        confidence = 0.8;
      } else {
        return { normalizedRating: 0, confidence: 0 };
      }
    }

    // Normalize to 5-point scale
    if (numericRating > 5) {
      // Assuming 10-point scale
      numericRating = numericRating / 2;
      confidence *= 0.9;
    }

    // Ensure within valid range
    numericRating = Math.max(0, Math.min(5, numericRating));

    return { normalizedRating: Math.round(numericRating * 10) / 10, confidence };
  }

  /**
   * Extract phone number
   */
  extractPhoneNumber(text: string): { phoneNumber?: string; confidence: number } {
    if (!text) return { confidence: 0 };

    // Thai phone number patterns
    const phonePatterns = [
      /(\+66|66)?[-\s]?([0-9]{1,2})[-\s]?([0-9]{3,4})[-\s]?([0-9]{4})/g,
      /0([0-9]{1,2})[-\s]?([0-9]{3,4})[-\s]?([0-9]{4})/g
    ];

    for (const pattern of phonePatterns) {
      const match = text.match(pattern);
      if (match) {
        const cleanNumber = match[0].replace(/[-\s]/g, '');
        return {
          phoneNumber: cleanNumber.startsWith('+66') ? cleanNumber : '+66' + cleanNumber.replace(/^0/, ''),
          confidence: 0.8
        };
      }
    }

    return { confidence: 0 };
  }
}

/**
 * Geographic Data Enricher
 * Geocoding and geographic data enhancement for Bangkok locations
 */
export class GeographicEnricher {
  private bangkokBounds = {
    north: 14.2,
    south: 13.5,
    east: 100.9,
    west: 100.3
  };

  /**
   * Mock geocoding (in production, use Google Maps API or similar)
   */
  async geocodeAddress(address: string): Promise<GeocodingResult | null> {
    if (!address) return null;

    // Simulate API call delay
    await this.delay(500 + Math.random() * 1000);

    // Mock geocoding based on district detection
    const normalizer = new BangkokDataNormalizer();
    const { district, confidence } = normalizer.normalizeAddress(address);

    if (!district) return null;

    // Mock coordinates for known districts
    const districtCoordinates: Record<string, { lat: number; lng: number }> = {
      'Phra Nakhon': { lat: 13.7563, lng: 100.5018 },
      'Dusit': { lat: 13.7819, lng: 100.5156 },
      'Bang Rak': { lat: 13.7248, lng: 100.5153 },
      'Pathumwan': { lat: 13.7372, lng: 100.5315 },
      'Chatuchak': { lat: 13.8014, lng: 100.5538 },
      'Khlong Toei': { lat: 13.7203, lng: 100.5579 },
      'Watthana': { lat: 13.7307, lng: 100.5418 },
      'Ratchathewi': { lat: 13.7564, lng: 100.5379 },
      'Sukhumvit': { lat: 13.7307, lng: 100.5418 },
      'Silom': { lat: 13.7248, lng: 100.5153 },
      'Siam': { lat: 13.7372, lng: 100.5315 }
    };

    const coords = districtCoordinates[district];
    if (!coords) return null;

    // Add some random variation to simulate exact location
    const lat = coords.lat + (Math.random() - 0.5) * 0.01;
    const lng = coords.lng + (Math.random() - 0.5) * 0.01;

    return {
      latitude: lat,
      longitude: lng,
      district,
      subDistrict: 'Mock Sub-district',
      postalCode: '10' + Math.floor(Math.random() * 100).toString().padStart(3, '0'),
      confidence: confidence * 0.8
    };
  }

  /**
   * Validate coordinates are within Bangkok bounds
   */
  isValidBangkokCoordinate(lat: number, lng: number): boolean {
    return (
      lat >= this.bangkokBounds.south &&
      lat <= this.bangkokBounds.north &&
      lng >= this.bangkokBounds.west &&
      lng <= this.bangkokBounds.east
    );
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

/**
 * Duplicate Detection Engine
 * Advanced duplicate detection for restaurant data
 */
export class DuplicateDetector {
  /**
   * Find potential duplicates in dataset
   */
  findDuplicates(data: DataPoint[]): DuplicateMatch[] {
    const matches: DuplicateMatch[] = [];
    
    for (let i = 0; i < data.length; i++) {
      for (let j = i + 1; j < data.length; j++) {
        const similarity = this.calculateSimilarity(data[i], data[j]);
        
        if (similarity.similarity >= 0.8) {
          matches.push({
            id1: data[i].id,
            id2: data[j].id,
            similarity: similarity.similarity,
            matchedFields: similarity.matchedFields,
            confidence: similarity.confidence
          });
        }
      }
    }

    return matches.sort((a, b) => b.similarity - a.similarity);
  }

  /**
   * Calculate similarity between two restaurant records
   */
  private calculateSimilarity(data1: DataPoint, data2: DataPoint): {
    similarity: number;
    matchedFields: string[];
    confidence: number;
  } {
    const record1 = data1.processedData || data1.rawData;
    const record2 = data2.processedData || data2.rawData;

    const weights = {
      name: 0.4,
      address: 0.3,
      phone: 0.2,
      coordinates: 0.1
    };

    let totalScore = 0;
    let totalWeight = 0;
    const matchedFields: string[] = [];

    // Name similarity
    if (record1.name && record2.name) {
      const nameSimilarity = this.stringSimilarity(record1.name, record2.name);
      if (nameSimilarity > 0.7) {
        totalScore += nameSimilarity * weights.name;
        matchedFields.push('name');
      }
      totalWeight += weights.name;
    }

    // Address similarity
    if (record1.address && record2.address) {
      const addressSimilarity = this.stringSimilarity(record1.address, record2.address);
      if (addressSimilarity > 0.6) {
        totalScore += addressSimilarity * weights.address;
        matchedFields.push('address');
      }
      totalWeight += weights.address;
    }

    // Phone similarity
    if (record1.phone && record2.phone) {
      const phoneSimilarity = this.phoneSimilarity(record1.phone, record2.phone);
      if (phoneSimilarity > 0.8) {
        totalScore += phoneSimilarity * weights.phone;
        matchedFields.push('phone');
      }
      totalWeight += weights.phone;
    }

    // Coordinate similarity
    if (record1.coordinates && record2.coordinates) {
      const coordSimilarity = this.coordinateSimilarity(record1.coordinates, record2.coordinates);
      if (coordSimilarity > 0.8) {
        totalScore += coordSimilarity * weights.coordinates;
        matchedFields.push('coordinates');
      }
      totalWeight += weights.coordinates;
    }

    const similarity = totalWeight > 0 ? totalScore / totalWeight : 0;
    const confidence = Math.min(1, totalWeight);

    return {
      similarity,
      matchedFields,
      confidence
    };
  }

  /**
   * Calculate string similarity using Levenshtein distance
   */
  private stringSimilarity(str1: string, str2: string): number {
    const s1 = str1.toLowerCase().trim();
    const s2 = str2.toLowerCase().trim();

    if (s1 === s2) return 1;

    const longer = s1.length > s2.length ? s1 : s2;
    const shorter = s1.length > s2.length ? s2 : s1;

    if (longer.length === 0) return 1;

    const distance = this.levenshteinDistance(longer, shorter);
    return (longer.length - distance) / longer.length;
  }

  /**
   * Calculate Levenshtein distance
   */
  private levenshteinDistance(str1: string, str2: string): number {
    const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null));

    for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
    for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;

    for (let j = 1; j <= str2.length; j++) {
      for (let i = 1; i <= str1.length; i++) {
        const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
        matrix[j][i] = Math.min(
          matrix[j][i - 1] + 1,
          matrix[j - 1][i] + 1,
          matrix[j - 1][i - 1] + indicator
        );
      }
    }

    return matrix[str2.length][str1.length];
  }

  /**
   * Calculate phone number similarity
   */
  private phoneSimilarity(phone1: string, phone2: string): number {
    const normalized1 = phone1.replace(/[^\d]/g, '');
    const normalized2 = phone2.replace(/[^\d]/g, '');

    if (normalized1 === normalized2) return 1;

    // Check if one is contained in the other (for different formats)
    if (normalized1.includes(normalized2) || normalized2.includes(normalized1)) {
      return 0.9;
    }

    return 0;
  }

  /**
   * Calculate coordinate similarity (within 100 meters)
   */
  private coordinateSimilarity(coord1: { lat: number; lng: number }, coord2: { lat: number; lng: number }): number {
    const distance = this.haversineDistance(coord1.lat, coord1.lng, coord2.lat, coord2.lng);
    
    if (distance <= 0.1) return 1; // Within 100 meters
    if (distance <= 0.5) return 0.8; // Within 500 meters
    if (distance <= 1.0) return 0.6; // Within 1 km
    
    return 0;
  }

  /**
   * Calculate distance between coordinates using Haversine formula
   */
  private haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRad(lat2 - lat1);
    const dLng = this.toRad(lng2 - lng1);
    
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
              Math.sin(dLng / 2) * Math.sin(dLng / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }
}

/**
 * Main ETL Pipeline Manager
 */
export class ETLPipeline extends EventEmitter {
  private normalizer: BangkokDataNormalizer;
  private geocoder: GeographicEnricher;
  private duplicateDetector: DuplicateDetector;
  private jobs: Map<string, ETLJob> = new Map();

  constructor() {
    super();
    this.normalizer = new BangkokDataNormalizer();
    this.geocoder = new GeographicEnricher();
    this.duplicateDetector = new DuplicateDetector();
  }

  /**
   * Process data through ETL pipeline
   */
  async process(input: DataPoint[], config: ETLConfig): Promise<{ jobId: string; result: DataPoint[] }> {
    const jobId = this.generateJobId();
    
    const job: ETLJob = {
      id: jobId,
      type: 'full-pipeline',
      status: 'running',
      input,
      config,
      startTime: new Date(),
      metrics: {
        totalRecords: input.length,
        processedRecords: 0,
        failedRecords: 0,
        duplicatesFound: 0,
        qualityImprovements: 0,
        processingTimeMs: 0
      },
      errors: []
    };

    this.jobs.set(jobId, job);
    this.emit('job-started', job);

    try {
      const result = await this.runPipeline(job);
      
      job.status = 'completed';
      job.endTime = new Date();
      job.output = result;
      job.metrics.processingTimeMs = job.endTime.getTime() - job.startTime!.getTime();
      
      this.emit('job-completed', job);
      return { jobId, result };
    } catch (error) {
      job.status = 'failed';
      job.endTime = new Date();
      job.errors.push(error instanceof Error ? error.message : String(error));
      
      this.emit('job-failed', job);
      throw error;
    }
  }

  /**
   * Run the complete ETL pipeline
   */
  private async runPipeline(job: ETLJob): Promise<DataPoint[]> {
    const { input, config } = job;
    let processedData = [...input];

    // Phase 1: Data Normalization
    this.emit('phase-started', { jobId: job.id, phase: 'normalization' });
    processedData = await this.normalizeData(processedData, job);

    // Phase 2: Geographic Enrichment
    if (config.enableGeocoding) {
      this.emit('phase-started', { jobId: job.id, phase: 'geocoding' });
      processedData = await this.enrichGeographicData(processedData, job);
    }

    // Phase 3: Duplicate Detection
    if (config.enableDuplicateDetection) {
      this.emit('phase-started', { jobId: job.id, phase: 'duplicate-detection' });
      processedData = await this.detectAndMergeDuplicates(processedData, job);
    }

    // Phase 4: Quality Assessment
    this.emit('phase-started', { jobId: job.id, phase: 'quality-assessment' });
    processedData = this.assessDataQuality(processedData, job);

    return processedData;
  }

  /**
   * Normalize raw data
   */
  private async normalizeData(data: DataPoint[], job: ETLJob): Promise<DataPoint[]> {
    const normalized: DataPoint[] = [];

    for (const dataPoint of data) {
      try {
        const raw = dataPoint.rawData;
        const processed: any = { ...raw };

        // Normalize restaurant name
        if (raw.name) {
          processed.name = this.normalizer.normalizeRestaurantName(raw.name);
          dataPoint.processingSteps.push('name-normalized');
        }

        // Normalize address
        if (raw.address) {
          const addressResult = this.normalizer.normalizeAddress(raw.address);
          processed.address = addressResult.normalizedAddress;
          if (addressResult.district) {
            processed.district = addressResult.district;
            dataPoint.processingSteps.push('district-extracted');
          }
        }

        // Normalize cuisine
        if (raw.cuisine) {
          const cuisineResult = this.normalizer.normalizeCuisine(raw.cuisine);
          processed.cuisineTypes = cuisineResult.normalizedCuisines;
          dataPoint.processingSteps.push('cuisine-normalized');
        }

        // Normalize price range
        if (raw.priceRange) {
          const priceResult = this.normalizer.normalizePriceRange(raw.priceRange);
          processed.priceRange = priceResult.normalizedPrice;
          processed.priceRangeNumeric = priceResult.numericRange;
          dataPoint.processingSteps.push('price-normalized');
        }

        // Normalize rating
        if (raw.rating) {
          const ratingResult = this.normalizer.normalizeRating(raw.rating);
          processed.rating = ratingResult.normalizedRating;
          dataPoint.processingSteps.push('rating-normalized');
        }

        // Extract phone number
        const phoneResult = this.normalizer.extractPhoneNumber(raw.phone || raw.contact || '');
        if (phoneResult.phoneNumber) {
          processed.phone = phoneResult.phoneNumber;
          dataPoint.processingSteps.push('phone-extracted');
        }

        dataPoint.processedData = processed;
        normalized.push(dataPoint);
        job.metrics.processedRecords++;

      } catch (error) {
        dataPoint.errors.push(`Normalization failed: ${error}`);
        job.metrics.failedRecords++;
        normalized.push(dataPoint);
      }
    }

    return normalized;
  }

  /**
   * Enrich with geographic data
   */
  private async enrichGeographicData(data: DataPoint[], job: ETLJob): Promise<DataPoint[]> {
    const enriched: DataPoint[] = [];

    for (const dataPoint of data) {
      try {
        const processed = dataPoint.processedData || dataPoint.rawData;
        
        if (processed.address && !processed.coordinates) {
          const geoResult = await this.geocoder.geocodeAddress(processed.address);
          
          if (geoResult) {
            processed.coordinates = {
              latitude: geoResult.latitude,
              longitude: geoResult.longitude
            };
            processed.district = processed.district || geoResult.district;
            processed.postalCode = geoResult.postalCode;
            
            dataPoint.processingSteps.push('geocoded');
            job.metrics.qualityImprovements++;
          }
        }

        enriched.push(dataPoint);
      } catch (error) {
        dataPoint.errors.push(`Geocoding failed: ${error}`);
        enriched.push(dataPoint);
      }
    }

    return enriched;
  }

  /**
   * Detect and merge duplicates
   */
  private async detectAndMergeDuplicates(data: DataPoint[], job: ETLJob): Promise<DataPoint[]> {
    const duplicates = this.duplicateDetector.findDuplicates(data);
    job.metrics.duplicatesFound = duplicates.length;

    // Create a set of IDs to remove (keep the first occurrence)
    const toRemove = new Set<string>();
    
    for (const duplicate of duplicates) {
      if (duplicate.confidence > 0.8) {
        toRemove.add(duplicate.id2);
      }
    }

    const deduplicated = data.filter(item => !toRemove.has(item.id));
    
    // Mark remaining items as checked for duplicates
    for (const item of deduplicated) {
      item.processingSteps.push('duplicate-checked');
    }

    return deduplicated;
  }

  /**
   * Assess data quality
   */
  private assessDataQuality(data: DataPoint[], job: ETLJob): DataPoint[] {
    for (const dataPoint of data) {
      const processed = dataPoint.processedData || dataPoint.rawData;
      
      let qualityScore = 0;
      let maxScore = 0;

      // Required fields
      if (processed.name) {
        qualityScore += 30;
      }
      maxScore += 30;

      if (processed.address) {
        qualityScore += 20;
      }
      maxScore += 20;

      // Optional but valuable fields
      if (processed.coordinates) {
        qualityScore += 15;
      }
      maxScore += 15;

      if (processed.phone) {
        qualityScore += 10;
      }
      maxScore += 10;

      if (processed.rating) {
        qualityScore += 10;
      }
      maxScore += 10;

      if (processed.cuisineTypes && processed.cuisineTypes.length > 0) {
        qualityScore += 10;
      }
      maxScore += 10;

      if (processed.priceRange) {
        qualityScore += 5;
      }
      maxScore += 5;

      const finalScore = qualityScore / maxScore;
      
      if (finalScore >= 0.8) {
        dataPoint.quality = 'high';
      } else if (finalScore >= 0.6) {
        dataPoint.quality = 'medium';
      } else {
        dataPoint.quality = 'low';
      }

      dataPoint.confidence = finalScore;
      dataPoint.processingSteps.push('quality-assessed');
    }

    return data;
  }

  /**
   * Get job status
   */
  getJobStatus(jobId: string): ETLJob | null {
    return this.jobs.get(jobId) || null;
  }

  /**
   * Get all jobs
   */
  getAllJobs(): ETLJob[] {
    return Array.from(this.jobs.values());
  }

  private generateJobId(): string {
    return `etl_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

export default {
  ETLPipeline,
  BangkokDataNormalizer,
  GeographicEnricher,
  DuplicateDetector
};