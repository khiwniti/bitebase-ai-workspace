import { IntentRecognizer } from '../intents';

describe('IntentRecognizer', () => {
  describe('recognizeIntent', () => {
    it('recognizes show_data intent', () => {
      const queries = [
        'show me revenue for Thai restaurants',
        'display customer count in Sukhumvit',
        'what is the rating for Japanese cuisine',
        'list top restaurants'
      ];

      queries.forEach(query => {
        const result = IntentRecognizer.recognizeIntent(query);
        expect(result.name).toBe('show_data');
        expect(result.confidence).toBeGreaterThan(0.6);
      });
    });

    it('recognizes compare intent', () => {
      const queries = [
        'compare Thai vs Japanese cuisine',
        'difference between Sukhumvit and Silom',
        'how does revenue compare to last month',
        'Thai restaurants versus Chinese restaurants'
      ];

      queries.forEach(query => {
        const result = IntentRecognizer.recognizeIntent(query);
        expect(result.name).toBe('compare');
        expect(result.confidence).toBeGreaterThan(0.6);
      });
    });

    it('recognizes find_top intent', () => {
      const queries = [
        'top 10 restaurants by revenue',
        'best performing Thai restaurants',
        'highest rated restaurants in Bangkok',
        'most popular dishes'
      ];

      queries.forEach(query => {
        const result = IntentRecognizer.recognizeIntent(query);
        expect(result.name).toBe('find_top');
        expect(result.confidence).toBeGreaterThan(0.6);
      });
    });

    it('recognizes find_bottom intent', () => {
      const queries = [
        'bottom 5 restaurants by rating',
        'worst performing cuisines',
        'lowest revenue restaurants',
        'least popular menu items'
      ];

      queries.forEach(query => {
        const result = IntentRecognizer.recognizeIntent(query);
        expect(result.name).toBe('find_bottom');
        expect(result.confidence).toBeGreaterThan(0.6);
      });
    });

    it('recognizes calculate_metric intent', () => {
      const queries = [
        'calculate average revenue',
        'what is the sum of customers',
        'total orders this month',
        'how much revenue did we make'
      ];

      queries.forEach(query => {
        const result = IntentRecognizer.recognizeIntent(query);
        expect(result.name).toBe('calculate_metric');
        expect(result.confidence).toBeGreaterThan(0.6);
      });
    });

    it('recognizes analyze_trend intent', () => {
      const queries = [
        'revenue trend over time',
        'how has customer count changed',
        'analyze growth in Thai cuisine',
        'show me trends for last quarter'
      ];

      queries.forEach(query => {
        const result = IntentRecognizer.recognizeIntent(query);
        expect(result.name).toBe('analyze_trend');
        expect(result.confidence).toBeGreaterThan(0.6);
      });
    });

    it('recognizes filter_data intent', () => {
      const queries = [
        'filter restaurants by rating above 4.5',
        'show me Thai restaurants in Sukhumvit',
        'restaurants with revenue over 100000',
        'only Japanese cuisine'
      ];

      queries.forEach(query => {
        const result = IntentRecognizer.recognizeIntent(query);
        expect(result.name).toBe('filter_data');
        expect(result.confidence).toBeGreaterThan(0.6);
      });
    });

    it('recognizes greeting intent', () => {
      const queries = [
        'hello',
        'hi there',
        'good morning',
        'hey'
      ];

      queries.forEach(query => {
        const result = IntentRecognizer.recognizeIntent(query);
        expect(result.name).toBe('greeting');
        expect(result.confidence).toBeGreaterThan(0.6);
      });
    });

    it('recognizes help intent', () => {
      const queries = [
        'help',
        'what can you do',
        'how do I search for restaurants',
        'show me commands'
      ];

      queries.forEach(query => {
        const result = IntentRecognizer.recognizeIntent(query);
        expect(result.name).toBe('help');
        expect(result.confidence).toBeGreaterThan(0.6);
      });
    });

    it('returns unknown intent for unclear queries', () => {
      const queries = [
        'asdfghjkl',
        'random text here',
        'xyz abc def'
      ];

      queries.forEach(query => {
        const result = IntentRecognizer.recognizeIntent(query);
        expect(result.name).toBe('unknown');
        expect(result.confidence).toBeLessThan(0.6);
      });
    });

    it('extracts entities from matched patterns', () => {
      const result = IntentRecognizer.recognizeIntent('show me revenue for Thai restaurants in Sukhumvit');
      
      expect(result.entities).toBeDefined();
      expect(result.entities.length).toBeGreaterThan(0);
      
      // Should extract "Thai restaurants in Sukhumvit" as entities
      const entityValues = result.entities.map(e => e.value);
      expect(entityValues.some(v => v.includes('Thai') || v.includes('Sukhumvit'))).toBe(true);
    });

    it('extracts parameters for specific intents', () => {
      const topResult = IntentRecognizer.recognizeIntent('top 5 restaurants by revenue');
      expect(topResult.parameters.limit).toBe(5);

      const compareResult = IntentRecognizer.recognizeIntent('compare Thai vs Japanese');
      expect(compareResult.parameters.subject1).toBeDefined();
      expect(compareResult.parameters.subject2).toBeDefined();
    });

    it('handles case insensitive matching', () => {
      const queries = [
        'SHOW ME REVENUE',
        'Show Me Revenue',
        'show me revenue'
      ];

      queries.forEach(query => {
        const result = IntentRecognizer.recognizeIntent(query);
        expect(result.name).toBe('show_data');
        expect(result.confidence).toBeGreaterThan(0.6);
      });
    });

    it('handles queries with punctuation', () => {
      const queries = [
        'Show me revenue, please!',
        'What is the revenue?',
        'Compare Thai vs. Japanese cuisine.',
        'Top 10 restaurants - by revenue'
      ];

      queries.forEach(query => {
        const result = IntentRecognizer.recognizeIntent(query);
        expect(result.name).not.toBe('unknown');
        expect(result.confidence).toBeGreaterThan(0.5);
      });
    });
  });

  describe('confidence calculation', () => {
    it('gives higher confidence to exact matches', () => {
      const exactMatch = IntentRecognizer.recognizeIntent('show me revenue');
      const partialMatch = IntentRecognizer.recognizeIntent('please show me the revenue data for analysis');
      
      expect(exactMatch.confidence).toBeGreaterThan(partialMatch.confidence);
    });

    it('gives higher confidence to specific patterns', () => {
      const withNumber = IntentRecognizer.recognizeIntent('top 10 restaurants');
      const withoutNumber = IntentRecognizer.recognizeIntent('top restaurants');
      
      expect(withNumber.confidence).toBeGreaterThanOrEqual(withoutNumber.confidence);
    });
  });

  describe('entity classification', () => {
    it('classifies Bangkok districts correctly', () => {
      const result = IntentRecognizer.recognizeIntent('show restaurants in Sukhumvit');
      const districtEntities = result.entities.filter(e => e.type === 'district');
      
      expect(districtEntities.length).toBeGreaterThan(0);
      expect(districtEntities[0].resolved).toBeDefined();
      expect(districtEntities[0].resolved.name).toBe('Sukhumvit');
    });

    it('classifies cuisine types correctly', () => {
      const result = IntentRecognizer.recognizeIntent('show Thai restaurants');
      const cuisineEntities = result.entities.filter(e => e.type === 'cuisine');
      
      expect(cuisineEntities.length).toBeGreaterThan(0);
      expect(cuisineEntities[0].resolved).toBeDefined();
      expect(cuisineEntities[0].resolved.name).toBe('Thai');
    });

    it('classifies metrics correctly', () => {
      const result = IntentRecognizer.recognizeIntent('show revenue data');
      const metricEntities = result.entities.filter(e => e.type === 'metric');
      
      expect(metricEntities.length).toBeGreaterThan(0);
      expect(metricEntities[0].resolved).toBeDefined();
      expect(metricEntities[0].resolved.field).toBe('revenue');
    });

    it('classifies numbers correctly', () => {
      const result = IntentRecognizer.recognizeIntent('top 10 restaurants');
      const numberEntities = result.entities.filter(e => e.type === 'number');
      
      expect(numberEntities.length).toBeGreaterThan(0);
      expect(numberEntities[0].resolved).toBe(10);
    });
  });
});