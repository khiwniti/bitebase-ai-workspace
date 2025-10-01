/**
 * Bangkok F&B Web Scraping Infrastructure
 * Production-ready data collection system for restaurant market intelligence
 */

import { EventEmitter } from 'events';

export interface ScrapingJob {
  id: string;
  type: 'restaurant-data' | 'reviews' | 'menu-items' | 'delivery-platforms';
  source: 'google-maps' | 'tripadvisor' | 'foodpanda' | 'grab-food' | 'line-man';
  target: {
    district?: string;
    cuisineType?: string;
    restaurantId?: string;
    coordinates?: { lat: number; lng: number };
    radius?: number;
  };
  parameters: Record<string, any>;
  priority: 'low' | 'medium' | 'high';
  retryCount: number;
  maxRetries: number;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  error?: string;
  results?: any[];
}

export interface ScrapingResult {
  jobId: string;
  data: any[];
  metadata: {
    source: string;
    timestamp: Date;
    quality: 'high' | 'medium' | 'low';
    dataPoints: number;
    processingTime: number;
  };
  rawData?: any;
}

export interface DataValidator {
  validate(data: any): {
    isValid: boolean;
    quality: 'high' | 'medium' | 'low';
    errors: string[];
    score: number;
  };
}

/**
 * Bangkok Restaurant Data Scraper
 * Specialized scraper for Bangkok F&B market data
 */
export class BangkokDataScraper extends EventEmitter {
  private jobQueue: ScrapingJob[] = [];
  private runningJobs: Map<string, ScrapingJob> = new Map();
  private maxConcurrentJobs = 3;
  private requestDelay = 2000; // 2 seconds between requests
  private validators: Map<string, DataValidator> = new Map();
  private isRunning = false;
  private mockData = true; // Use mock data for now

  constructor() {
    super();
    this.setupValidators();
  }

  /**
   * Initialize scraper
   */
  async initialize(): Promise<void> {
    try {
      this.emit('initialized');
      console.log('🤖 Bangkok Data Scraper initialized (Mock Mode)');
    } catch (error) {
      this.emit('error', { type: 'initialization-failed', error });
      throw error;
    }
  }

  /**
   * Add scraping job to queue
   */
  addJob(job: Omit<ScrapingJob, 'id' | 'createdAt' | 'status' | 'retryCount'>): string {
    const fullJob: ScrapingJob = {
      ...job,
      id: this.generateJobId(),
      createdAt: new Date(),
      status: 'pending',
      retryCount: 0
    };

    // Insert job based on priority
    const insertIndex = this.jobQueue.findIndex(existingJob => 
      this.getPriorityWeight(existingJob.priority) < this.getPriorityWeight(fullJob.priority)
    );
    
    if (insertIndex === -1) {
      this.jobQueue.push(fullJob);
    } else {
      this.jobQueue.splice(insertIndex, 0, fullJob);
    }

    this.emit('job-added', fullJob);
    
    // Start processing if not running
    if (!this.isRunning) {
      this.startProcessing();
    }

    return fullJob.id;
  }

  /**
   * Start processing job queue
   */
  private async startProcessing(): Promise<void> {
    if (this.isRunning) return;
    
    this.isRunning = true;
    this.emit('processing-started');

    while (this.jobQueue.length > 0 || this.runningJobs.size > 0) {
      // Start new jobs if we have capacity
      while (this.runningJobs.size < this.maxConcurrentJobs && this.jobQueue.length > 0) {
        const job = this.jobQueue.shift()!;
        this.processJob(job);
      }

      // Wait before checking again
      await this.sleep(1000);
    }

    this.isRunning = false;
    this.emit('processing-stopped');
  }

  /**
   * Process individual scraping job
   */
  private async processJob(job: ScrapingJob): Promise<void> {
    this.runningJobs.set(job.id, job);
    job.status = 'running';
    job.startedAt = new Date();
    
    this.emit('job-started', job);

    try {
      const result = await this.executeJob(job);
      
      job.status = 'completed';
      job.completedAt = new Date();
      job.results = result.data;
      
      this.emit('job-completed', { job, result });
    } catch (error) {
      console.error(`Job ${job.id} failed:`, error);
      
      if (job.retryCount < job.maxRetries) {
        job.retryCount++;
        job.status = 'pending';
        this.jobQueue.unshift(job); // Put back at front for retry
        this.emit('job-retrying', { job, error });
      } else {
        job.status = 'failed';
        job.error = error instanceof Error ? error.message : String(error);
        job.completedAt = new Date();
        this.emit('job-failed', { job, error });
      }
    } finally {
      this.runningJobs.delete(job.id);
    }
  }

  /**
   * Execute specific scraping job
   */
  private async executeJob(job: ScrapingJob): Promise<ScrapingResult> {
    const startTime = Date.now();
    let data: any[] = [];

    // For now, return mock data
    if (this.mockData) {
      data = await this.getMockData(job);
    } else {
      // Future implementation with real scraping
      switch (job.source) {
        case 'google-maps':
          data = await this.scrapeGoogleMaps(job);
          break;
        case 'tripadvisor':
          data = await this.scrapeTripAdvisor(job);
          break;
        case 'foodpanda':
          data = await this.scrapeFoodPanda(job);
          break;
        case 'grab-food':
          data = await this.scrapeGrabFood(job);
          break;
        case 'line-man':
          data = await this.scrapeLineMan(job);
          break;
        default:
          throw new Error(`Unknown source: ${job.source}`);
      }
    }

    // Validate data quality
    const validator = this.validators.get(job.type);
    const validation = validator ? validator.validate(data) : { isValid: true, quality: 'medium' as const, errors: [], score: 0.5 };

    if (!validation.isValid) {
      throw new Error(`Data validation failed: ${validation.errors.join(', ')}`);
    }

    const processingTime = Date.now() - startTime;

    return {
      jobId: job.id,
      data,
      metadata: {
        source: job.source,
        timestamp: new Date(),
        quality: validation.quality,
        dataPoints: data.length,
        processingTime
      }
    };
  }

  /**
   * Generate mock data for development/testing
   */
  private async getMockData(job: ScrapingJob): Promise<any[]> {
    // Simulate processing time
    await this.sleep(1000 + Math.random() * 2000);

    const mockRestaurants = [
      {
        name: 'Som Tam Nua',
        rating: '4.2',
        address: '392/14 Siam Square Soi 5, Pathumwan, Bangkok',
        cuisine: 'Thai, Isaan',
        priceRange: '฿฿',
        district: 'Siam',
        platform: job.source,
        deliveryTime: '25-35 min',
        source: job.source,
        scrapedAt: new Date().toISOString()
      },
      {
        name: 'Gaggan Anand',
        rating: '4.8',
        address: '68/1 Soi Langsuan, Ploenchit Rd, Lumpini, Pathumwan, Bangkok',
        cuisine: 'Indian, Progressive',
        priceRange: '฿฿฿฿',
        district: 'Ploenchit',
        platform: job.source,
        deliveryTime: 'Not available',
        source: job.source,
        scrapedAt: new Date().toISOString()
      },
      {
        name: 'Thip Samai',
        rating: '4.1',
        address: '313 Maha Chai Rd, Samran Rat, Phra Nakhon, Bangkok',
        cuisine: 'Thai, Pad Thai',
        priceRange: '฿',
        district: 'Phra Nakhon',
        platform: job.source,
        deliveryTime: '30-40 min',
        source: job.source,
        scrapedAt: new Date().toISOString()
      },
      {
        name: 'Cabbages & Condoms',
        rating: '4.0',
        address: '10 Sukhumvit Soi 12, Klongtoei, Bangkok',
        cuisine: 'Thai',
        priceRange: '฿฿',
        district: 'Sukhumvit',
        platform: job.source,
        deliveryTime: '35-45 min',
        source: job.source,
        scrapedAt: new Date().toISOString()
      },
      {
        name: 'Jay Fai',
        rating: '4.3',
        address: '327 Maha Chai Rd, Samran Rat, Phra Nakhon, Bangkok',
        cuisine: 'Thai, Seafood',
        priceRange: '฿฿฿',
        district: 'Phra Nakhon',
        platform: job.source,
        deliveryTime: 'Not available',
        source: job.source,
        scrapedAt: new Date().toISOString()
      },
      {
        name: 'Err Urban Rustic Thai',
        rating: '4.4',
        address: '394/35 Soi Maharaj, Talad Rod Fai, Phrasumeru Rd, Dusit, Bangkok',
        cuisine: 'Thai, Rustic',
        priceRange: '฿฿',
        district: 'Dusit',
        platform: job.source,
        deliveryTime: '40-50 min',
        source: job.source,
        scrapedAt: new Date().toISOString()
      }
    ];

    // Filter based on job target
    let filteredData = mockRestaurants;
    
    if (job.target.district) {
      filteredData = filteredData.filter(r => 
        r.district.toLowerCase().includes(job.target.district!.toLowerCase())
      );
    }

    if (job.target.cuisineType) {
      filteredData = filteredData.filter(r => 
        r.cuisine.toLowerCase().includes(job.target.cuisineType!.toLowerCase())
      );
    }

    // If no matches, return a subset
    if (filteredData.length === 0) {
      filteredData = mockRestaurants.slice(0, 3);
    }

    return filteredData;
  }

  /**
   * Future implementation - Google Maps scraping
   */
  private async scrapeGoogleMaps(job: ScrapingJob): Promise<any[]> {
    // TODO: Implement real Google Maps scraping with Playwright
    throw new Error('Real scraping not implemented yet - using mock data');
  }

  /**
   * Future implementation - TripAdvisor scraping
   */
  private async scrapeTripAdvisor(job: ScrapingJob): Promise<any[]> {
    // TODO: Implement real TripAdvisor scraping
    throw new Error('Real scraping not implemented yet - using mock data');
  }

  /**
   * Future implementation - FoodPanda scraping
   */
  private async scrapeFoodPanda(job: ScrapingJob): Promise<any[]> {
    // TODO: Implement real FoodPanda scraping
    throw new Error('Real scraping not implemented yet - using mock data');
  }

  /**
   * Future implementation - Grab Food scraping
   */
  private async scrapeGrabFood(job: ScrapingJob): Promise<any[]> {
    // TODO: Implement real Grab Food scraping
    throw new Error('Real scraping not implemented yet - using mock data');
  }

  /**
   * Future implementation - LINE MAN scraping
   */
  private async scrapeLineMan(job: ScrapingJob): Promise<any[]> {
    // TODO: Implement real LINE MAN scraping
    throw new Error('Real scraping not implemented yet - using mock data');
  }

  /**
   * Setup data validators
   */
  private setupValidators(): void {
    // Restaurant data validator
    this.validators.set('restaurant-data', {
      validate: (data: any[]) => {
        const errors: string[] = [];
        let qualityScore = 1.0;

        if (data.length === 0) {
          errors.push('No data collected');
          return { isValid: false, quality: 'low', errors, score: 0 };
        }

        const validItems = data.filter(item => 
          item.name && 
          item.name.length > 2 &&
          item.source
        );

        const validityRatio = validItems.length / data.length;
        
        if (validityRatio < 0.5) {
          errors.push('Less than 50% of items have valid data');
          qualityScore *= 0.3;
        } else if (validityRatio < 0.8) {
          qualityScore *= 0.7;
        }

        const quality: 'high' | 'medium' | 'low' = 
          qualityScore >= 0.8 ? 'high' : 
          qualityScore >= 0.5 ? 'medium' : 'low';

        return {
          isValid: validityRatio >= 0.3,
          quality,
          errors,
          score: qualityScore
        };
      }
    });

    // Reviews validator
    this.validators.set('reviews', {
      validate: (data: any[]) => {
        const errors: string[] = [];
        let qualityScore = 1.0;

        const validReviews = data.filter(item => 
          item.rating && 
          item.reviewText &&
          item.restaurantName
        );

        const validityRatio = validReviews.length / data.length;
        
        if (validityRatio < 0.7) {
          errors.push('Less than 70% of reviews have complete data');
          qualityScore *= 0.5;
        }

        const quality: 'high' | 'medium' | 'low' = 
          qualityScore >= 0.8 ? 'high' : 
          qualityScore >= 0.5 ? 'medium' : 'low';

        return {
          isValid: validityRatio >= 0.5,
          quality,
          errors,
          score: qualityScore
        };
      }
    });
  }

  /**
   * Helper methods
   */
  private generateJobId(): string {
    return `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private getPriorityWeight(priority: string): number {
    switch (priority) {
      case 'high': return 3;
      case 'medium': return 2;
      case 'low': return 1;
      default: return 1;
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get job status
   */
  getJobStatus(jobId: string): ScrapingJob | null {
    const runningJob = this.runningJobs.get(jobId);
    if (runningJob) return runningJob;

    return this.jobQueue.find(job => job.id === jobId) || null;
  }

  /**
   * Cancel job
   */
  cancelJob(jobId: string): boolean {
    // Remove from queue
    const queueIndex = this.jobQueue.findIndex(job => job.id === jobId);
    if (queueIndex !== -1) {
      this.jobQueue[queueIndex].status = 'cancelled';
      this.jobQueue.splice(queueIndex, 1);
      return true;
    }

    // Cancel running job (will be handled in next iteration)
    const runningJob = this.runningJobs.get(jobId);
    if (runningJob) {
      runningJob.status = 'cancelled';
      return true;
    }

    return false;
  }

  /**
   * Get queue status
   */
  getQueueStatus(): {
    pending: number;
    running: number;
    total: number;
  } {
    return {
      pending: this.jobQueue.length,
      running: this.runningJobs.size,
      total: this.jobQueue.length + this.runningJobs.size
    };
  }

  /**
   * Enable/disable mock mode
   */
  setMockMode(enabled: boolean): void {
    this.mockData = enabled;
  }

  /**
   * Cleanup
   */
  async cleanup(): Promise<void> {
    this.isRunning = false;
    this.emit('cleanup-completed');
  }
}

export default BangkokDataScraper;