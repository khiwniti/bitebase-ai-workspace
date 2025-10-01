/**
 * Tests for the generative UI pipeline
 */

import { GenerativeUIPipeline } from '../pipeline';
import { NLPProcessor } from '@/lib/nlp';

// Mock the NLP processor
jest.mock('@/lib/nlp', () => ({
  NLPProcessor: {
    parseQuery: jest.fn()
  }
}));

const mockNLPProcessor = NLPProcessor as jest.Mocked<typeof NLPProcessor>;

describe('GenerativeUIPipeline', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('processQuery', () => {
    it('should process a simple query successfully', async () => {
      // Mock NLP response
      mockNLPProcessor.parseQuery.mockReturnValue({
        originalQuery: 'show revenue by district',
        intent: { name: 'show_data', confidence: 0.9 },
        entities: [
          { type: 'metric', value: 'revenue', confidence: 0.9 },
          { type: 'district', value: 'district', confidence: 0.8 }
        ],
        queryType: 'data_retrieval',
        parameters: {
          metrics: ['revenue'],
          groupBy: ['district']
        },
        confidence: 0.85
      });

      const request = {
        query: 'show revenue by district',
        options: {
          theme: 'light' as const,
          responsive: true
        }
      };

      const result = await GenerativeUIPipeline.processQuery(request);

      expect(result.success).toBe(true);
      expect(result.component).toBeDefined();
      expect(result.spec).toBeDefined();
      expect(result.query).toBeDefined();
      expect(result.recommendation).toBeDefined();
      expect(result.metadata).toBeDefined();
      expect(result.metadata.confidence).toBeGreaterThan(0);
      expect(result.metadata.processingTime).toBeGreaterThan(0);
    });

    it('should handle parsing errors gracefully', async () => {
      mockNLPProcessor.parseQuery.mockImplementation(() => {
        throw new Error('Invalid query format');
      });

      const request = {
        query: 'invalid query',
      };

      const result = await GenerativeUIPipeline.processQuery(request);

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
      expect(result.error?.type).toBe('parsing');
      expect(result.error?.message).toContain('Query parsing failed');
      expect(result.error?.suggestions).toBeDefined();
    });

    it('should handle low confidence queries', async () => {
      mockNLPProcessor.parseQuery.mockReturnValue({
        originalQuery: 'unclear query',
        intent: { name: 'unknown', confidence: 0.1 },
        entities: [],
        queryType: 'unknown',
        parameters: {},
        confidence: 0.05
      });

      const request = {
        query: 'unclear query',
      };

      const result = await GenerativeUIPipeline.processQuery(request);

      expect(result.success).toBe(false);
      expect(result.error?.message).toContain('confidence too low');
    });

    it('should generate appropriate chart recommendations', async () => {
      mockNLPProcessor.parseQuery.mockReturnValue({
        originalQuery: 'compare revenue across districts',
        intent: { name: 'compare', confidence: 0.9 },
        entities: [
          { type: 'metric', value: 'revenue', confidence: 0.9 },
          { type: 'district', value: 'districts', confidence: 0.8 }
        ],
        queryType: 'comparison',
        parameters: {
          metrics: ['revenue'],
          groupBy: ['district']
        },
        confidence: 0.85
      });

      const request = {
        query: 'compare revenue across districts',
      };

      const result = await GenerativeUIPipeline.processQuery(request);

      expect(result.success).toBe(true);
      expect(result.recommendation?.chartType).toBe('bar');
      expect(result.recommendation?.confidence).toBeGreaterThan(0.7);
    });

    it('should include context in processing', async () => {
      mockNLPProcessor.parseQuery.mockReturnValue({
        originalQuery: 'show data',
        intent: { name: 'show_data', confidence: 0.8 },
        entities: [],
        queryType: 'data_retrieval',
        parameters: {},
        confidence: 0.8
      });

      const request = {
        query: 'show data',
        context: {
          userId: 'test-user',
          sessionId: 'test-session',
          workspaceState: {
            currentFilters: { district: 'Sukhumvit' }
          },
          previousQueries: ['show revenue']
        }
      };

      const result = await GenerativeUIPipeline.processQuery(request);

      expect(result.success).toBe(true);
      expect(result.metadata.debugInfo).toBeDefined();
    });
  });

  describe('processQueries', () => {
    it('should process multiple queries in batch', async () => {
      mockNLPProcessor.parseQuery.mockReturnValue({
        originalQuery: 'test query',
        intent: { name: 'show_data', confidence: 0.8 },
        entities: [],
        queryType: 'data_retrieval',
        parameters: {},
        confidence: 0.8
      });

      const requests = [
        { query: 'show revenue' },
        { query: 'show customers' },
        { query: 'show ratings' }
      ];

      const results = await GenerativeUIPipeline.processQueries(requests);

      expect(results).toHaveLength(3);
      expect(results.every(r => r.success)).toBe(true);
    });

    it('should handle mixed success/failure in batch', async () => {
      let callCount = 0;
      mockNLPProcessor.parseQuery.mockImplementation(() => {
        callCount++;
        if (callCount === 2) {
          throw new Error('Parse error');
        }
        return {
          originalQuery: 'test query',
          intent: { name: 'show_data', confidence: 0.8 },
          entities: [],
          queryType: 'data_retrieval',
          parameters: {},
          confidence: 0.8
        };
      });

      const requests = [
        { query: 'good query 1' },
        { query: 'bad query' },
        { query: 'good query 2' }
      ];

      const results = await GenerativeUIPipeline.processQueries(requests);

      expect(results).toHaveLength(3);
      expect(results[0].success).toBe(true);
      expect(results[1].success).toBe(false);
      expect(results[2].success).toBe(true);
    });
  });

  describe('getHealthStatus', () => {
    it('should return health status', () => {
      const health = GenerativeUIPipeline.getHealthStatus();

      expect(health.healthy).toBe(true);
      expect(health.components).toBeDefined();
      expect(health.components.nlpProcessor).toBe(true);
      expect(health.components.specGenerator).toBe(true);
      expect(health.components.queryGenerator).toBe(true);
      expect(health.components.componentRenderer).toBe(true);
      expect(health.components.chartSelector).toBe(true);
    });
  });
});

describe('Pipeline Integration', () => {
  it('should generate consistent results for the same query', async () => {
    mockNLPProcessor.parseQuery.mockReturnValue({
      originalQuery: 'show revenue by district',
      intent: { name: 'show_data', confidence: 0.9 },
      entities: [
        { type: 'metric', value: 'revenue', confidence: 0.9 },
        { type: 'district', value: 'district', confidence: 0.8 }
      ],
      queryType: 'data_retrieval',
      parameters: {
        metrics: ['revenue'],
        groupBy: ['district']
      },
      confidence: 0.85
    });

    const request = { query: 'show revenue by district' };

    const result1 = await GenerativeUIPipeline.processQuery(request);
    const result2 = await GenerativeUIPipeline.processQuery(request);

    expect(result1.success).toBe(result2.success);
    expect(result1.spec?.type).toBe(result2.spec?.type);
    expect(result1.recommendation?.chartType).toBe(result2.recommendation?.chartType);
  });

  it('should handle different query types appropriately', async () => {
    const testCases = [
      {
        query: 'calculate total revenue',
        expectedType: 'metric',
        queryType: 'aggregation'
      },
      {
        query: 'show revenue trend over time',
        expectedChartType: 'line',
        queryType: 'trend_analysis'
      },
      {
        query: 'compare districts by customer count',
        expectedChartType: 'bar',
        queryType: 'comparison'
      }
    ];

    for (const testCase of testCases) {
      mockNLPProcessor.parseQuery.mockReturnValue({
        originalQuery: testCase.query,
        intent: { name: 'show_data', confidence: 0.8 },
        entities: [],
        queryType: testCase.queryType as any,
        parameters: {},
        confidence: 0.8
      });

      const result = await GenerativeUIPipeline.processQuery({ query: testCase.query });

      expect(result.success).toBe(true);
      
      if (testCase.expectedType) {
        expect(result.spec?.type).toBe(testCase.expectedType);
      }
      
      if (testCase.expectedChartType) {
        expect(result.spec?.chartType).toBe(testCase.expectedChartType);
      }
    }
  });
});