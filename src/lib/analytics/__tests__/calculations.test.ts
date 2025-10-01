import { AnalyticsCalculator, BangkokFBCalculator } from '../calculations';

describe('AnalyticsCalculator', () => {
  const mockData = [
    { name: 'Restaurant A', revenue: 1000, customers: 50, rating: 4.5 },
    { name: 'Restaurant B', revenue: 1500, customers: 75, rating: 4.2 },
    { name: 'Restaurant C', revenue: 800, customers: 40, rating: 4.8 },
    { name: 'Restaurant D', revenue: 1200, customers: 60, rating: 4.0 }
  ];

  describe('sum', () => {
    it('calculates sum correctly', () => {
      const result = AnalyticsCalculator.sum(mockData, 'revenue');
      expect(result.value).toBe(4500);
      expect(result.count).toBe(4);
      expect(result.field).toBe('revenue');
    });

    it('handles empty data', () => {
      const result = AnalyticsCalculator.sum([], 'revenue');
      expect(result.value).toBe(0);
      expect(result.count).toBe(0);
    });

    it('includes metadata', () => {
      const result = AnalyticsCalculator.sum(mockData, 'revenue');
      expect(result.metadata?.min).toBe(800);
      expect(result.metadata?.max).toBe(1500);
    });
  });

  describe('average', () => {
    it('calculates average correctly', () => {
      const result = AnalyticsCalculator.average(mockData, 'revenue');
      expect(result.value).toBe(1125);
      expect(result.count).toBe(4);
    });

    it('includes comprehensive metadata', () => {
      const result = AnalyticsCalculator.average(mockData, 'revenue');
      expect(result.metadata?.min).toBe(800);
      expect(result.metadata?.max).toBe(1500);
      expect(result.metadata?.median).toBe(1100);
      expect(result.metadata?.standardDeviation).toBeCloseTo(291.55, 2);
    });
  });

  describe('count', () => {
    it('counts total records when no field specified', () => {
      const result = AnalyticsCalculator.count(mockData);
      expect(result.value).toBe(4);
      expect(result.field).toBe('total');
    });

    it('counts non-null values for specific field', () => {
      const dataWithNulls = [
        ...mockData,
        { name: 'Restaurant E', revenue: null, customers: 30, rating: 4.1 }
      ];
      const result = AnalyticsCalculator.count(dataWithNulls, 'revenue');
      expect(result.value).toBe(4);
      expect(result.count).toBe(4);
    });

    it('counts unique values when unique=true', () => {
      const dataWithDuplicates = [
        { category: 'Thai' },
        { category: 'Thai' },
        { category: 'Japanese' },
        { category: 'Chinese' }
      ];
      const result = AnalyticsCalculator.count(dataWithDuplicates, 'category', true);
      expect(result.value).toBe(3);
    });
  });

  describe('percentiles', () => {
    it('calculates percentiles correctly', () => {
      const percentiles = AnalyticsCalculator.percentiles(mockData, 'revenue');
      expect(percentiles.p25).toBe(950);
      expect(percentiles.p50).toBe(1100);
      expect(percentiles.p75).toBe(1275);
    });

    it('handles empty data', () => {
      const percentiles = AnalyticsCalculator.percentiles([], 'revenue');
      expect(percentiles.p50).toBe(0);
    });
  });

  describe('min and max', () => {
    it('calculates minimum correctly', () => {
      const result = AnalyticsCalculator.min(mockData, 'revenue');
      expect(result.value).toBe(800);
    });

    it('calculates maximum correctly', () => {
      const result = AnalyticsCalculator.max(mockData, 'revenue');
      expect(result.value).toBe(1500);
    });
  });

  describe('groupBy', () => {
    const groupedData = [
      { district: 'Sukhumvit', revenue: 1000, customers: 50 },
      { district: 'Sukhumvit', revenue: 1500, customers: 75 },
      { district: 'Silom', revenue: 800, customers: 40 },
      { district: 'Silom', revenue: 1200, customers: 60 }
    ];

    it('groups data and calculates metrics', () => {
      const result = AnalyticsCalculator.groupBy(groupedData, 'district', [
        { field: 'revenue', operation: 'sum' },
        { field: 'customers', operation: 'average' }
      ]);

      expect(result).toHaveLength(2);
      
      const sukhumvitGroup = result.find(g => g.group === 'Sukhumvit');
      expect(sukhumvitGroup?.results[0].value).toBe(2500); // sum of revenue
      expect(sukhumvitGroup?.results[1].value).toBe(62.5); // average customers
    });
  });

  describe('correlation', () => {
    it('calculates correlation coefficient', () => {
      const correlation = AnalyticsCalculator.correlation(mockData, 'revenue', 'customers');
      expect(correlation).toBeCloseTo(0.99, 2); // Strong positive correlation
    });

    it('handles uncorrelated data', () => {
      const uncorrelatedData = [
        { x: 1, y: 10 },
        { x: 2, y: 5 },
        { x: 3, y: 15 },
        { x: 4, y: 8 }
      ];
      const correlation = AnalyticsCalculator.correlation(uncorrelatedData, 'x', 'y');
      expect(Math.abs(correlation)).toBeLessThan(0.5);
    });
  });

  describe('growthRate', () => {
    it('calculates positive growth rate', () => {
      const growth = AnalyticsCalculator.growthRate(1200, 1000);
      expect(growth).toBe(20);
    });

    it('calculates negative growth rate', () => {
      const growth = AnalyticsCalculator.growthRate(800, 1000);
      expect(growth).toBe(-20);
    });

    it('handles zero previous value', () => {
      const growth = AnalyticsCalculator.growthRate(1000, 0);
      expect(growth).toBe(100);
    });
  });

  describe('movingAverage', () => {
    it('calculates moving average', () => {
      const values = [10, 20, 30, 40, 50];
      const movingAvg = AnalyticsCalculator.movingAverage(values, 3);
      expect(movingAvg).toEqual([20, 30, 40]);
    });

    it('handles window size larger than data', () => {
      const values = [10, 20];
      const movingAvg = AnalyticsCalculator.movingAverage(values, 5);
      expect(movingAvg).toEqual([10, 20]);
    });
  });
});

describe('BangkokFBCalculator', () => {
  const fbData = [
    {
      orderValue: 500,
      orderFrequency: 2,
      customerLifespan: 12,
      revenue: 10000,
      areaSize: 100,
      covers: 200,
      seats: 50,
      operatingHours: 12,
      foodCost: 3000
    },
    {
      orderValue: 750,
      orderFrequency: 3,
      customerLifespan: 18,
      revenue: 15000,
      areaSize: 150,
      covers: 300,
      seats: 75,
      operatingHours: 14,
      foodCost: 4500
    }
  ];

  describe('averageOrderValue', () => {
    it('calculates AOV correctly', () => {
      const result = BangkokFBCalculator.averageOrderValue(fbData);
      expect(result.value).toBe(625);
    });
  });

  describe('revenuePerSqm', () => {
    it('calculates revenue per square meter', () => {
      const result = BangkokFBCalculator.revenuePerSqm(fbData);
      expect(result.value).toBe(100); // 25000 revenue / 250 sqm
    });
  });

  describe('tableTurnoverRate', () => {
    it('calculates table turnover rate', () => {
      const result = BangkokFBCalculator.tableTurnoverRate(fbData);
      expect(result.value).toBeCloseTo(0.31, 2);
    });
  });

  describe('foodCostPercentage', () => {
    it('calculates food cost percentage', () => {
      const result = BangkokFBCalculator.foodCostPercentage(fbData);
      expect(result.value).toBe(30); // 7500 food cost / 25000 revenue * 100
    });
  });

  describe('peakHourAnalysis', () => {
    const hourlyData = [
      { hour: 12, revenue: 5000, covers: 100 },
      { hour: 13, revenue: 7000, covers: 140 },
      { hour: 19, revenue: 8000, covers: 160 },
      { hour: 20, revenue: 6000, covers: 120 }
    ];

    it('identifies peak hour', () => {
      const result = BangkokFBCalculator.peakHourAnalysis(hourlyData);
      expect(result.peakHour.value).toBe(19);
      expect(result.peakRevenue.value).toBe(8000);
    });
  });
});