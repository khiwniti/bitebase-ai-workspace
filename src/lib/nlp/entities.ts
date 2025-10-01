/**
 * Entity extraction for Bangkok F&B domain
 */

import { Entity, EntityType } from './intents';

export interface EntityExtractor {
    extract(text: string): Entity[];
}

export interface EntityPattern {
    type: EntityType;
    patterns: RegExp[];
    resolver?: (match: string) => any;
}

/**
 * Bangkok F&B Entity Patterns
 */
const ENTITY_PATTERNS: EntityPattern[] = [
    // Districts
    {
        type: 'district',
        patterns: [
            /\b(sukhumvit|suk)\b/i,
            /\b(silom|si\s*lom)\b/i,
            /\b(siam|sayam)\b/i,
            /\b(chatuchak|jj\s*market)\b/i,
            /\b(thonglor|thong\s*lor)\b/i,
            /\b(ekkamai|ekamai)\b/i,
            /\b(ari|aree)\b/i,
            /\b(phrom\s*phong|prom\s*pong)\b/i,
            /\b(asok|asoke)\b/i,
            /\b(nana|na\s*na)\b/i,
            /\b(ratchathewi|rajathevi)\b/i,
            /\b(pathum\s*wan|pathumwan)\b/i,
            /\b(lumpini|lumphini)\b/i,
            /\b(sathorn|sathon)\b/i,
            /\b(bang\s*rak|bangrak)\b/i
        ],
        resolver: (match: string) => resolveDistrict(match)
    },

    // Cuisines
    {
        type: 'cuisine',
        patterns: [
            /\b(thai|thailand)\s*(food|cuisine|restaurant)?\b/i,
            /\b(japanese|japan)\s*(food|cuisine|restaurant)?\b/i,
            /\b(chinese|china)\s*(food|cuisine|restaurant)?\b/i,
            /\b(italian|italy)\s*(food|cuisine|restaurant)?\b/i,
            /\b(korean|korea)\s*(food|cuisine|restaurant)?\b/i,
            /\b(indian|india)\s*(food|cuisine|restaurant)?\b/i,
            /\b(french|france)\s*(food|cuisine|restaurant)?\b/i,
            /\b(american|usa|us)\s*(food|cuisine|restaurant)?\b/i,
            /\b(vietnamese|vietnam)\s*(food|cuisine|restaurant)?\b/i,
            /\b(mexican|mexico)\s*(food|cuisine|restaurant)?\b/i,
            /\b(mediterranean)\s*(food|cuisine|restaurant)?\b/i,
            /\b(fusion)\s*(food|cuisine|restaurant)?\b/i
        ],
        resolver: (match: string) => resolveCuisine(match)
    },

    // Menu Items (Thai dishes)
    {
        type: 'menu_item',
        patterns: [
            /\b(pad\s*thai|phad\s*thai)\b/i,
            /\b(som\s*tam|som\s*tum)\b/i,
            /\b(tom\s*yum|tom\s*yam)\b/i,
            /\b(green\s*curry|gaeng\s*keow\s*wan)\b/i,
            /\b(massaman|matsaman)\b/i,
            /\b(pad\s*krapow|basil\s*stir\s*fry)\b/i,
            /\b(mango\s*sticky\s*rice|khao\s*niao\s*mamuang)\b/i,
            /\b(larb|laab)\b/i,
            /\b(khao\s*pad|fried\s*rice)\b/i,
            /\b(pad\s*see\s*ew)\b/i,
            /\b(boat\s*noodles|kuay\s*teow\s*reua)\b/i,
            /\b(papaya\s*salad)\b/i
        ],
        resolver: (match: string) => resolveMenuItem(match)
    },

    // Metrics
    {
        type: 'metric',
        patterns: [
            /\b(revenue|sales|income|earnings)\b/i,
            /\b(profit|margin|profitability)\b/i,
            /\b(customers?|guests?|visitors?)\b/i,
            /\b(orders?|transactions?)\b/i,
            /\b(rating|score|review)\b/i,
            /\b(price|cost|expense)\b/i,
            /\b(turnover|rotation)\b/i,
            /\b(occupancy|capacity|utilization)\b/i,
            /\b(growth|increase|decrease)\b/i,
            /\b(average|mean|median)\b/i,
            /\b(total|sum|count)\b/i,
            /\b(percentage|percent|%)\b/i
        ],
        resolver: (match: string) => resolveMetric(match)
    },

    // Time Periods
    {
        type: 'time_period',
        patterns: [
            /\b(today|now)\b/i,
            /\b(yesterday)\b/i,
            /\b(tomorrow)\b/i,
            /\b(this\s+(week|month|year|quarter))\b/i,
            /\b(last\s+(week|month|year|quarter))\b/i,
            /\b(next\s+(week|month|year|quarter))\b/i,
            /\b(past\s+\d+\s+(days?|weeks?|months?|years?))\b/i,
            /\b(\d+\s+(days?|weeks?|months?|years?)\s+ago)\b/i,
            /\b(daily|weekly|monthly|yearly|quarterly)\b/i,
            /\b(morning|afternoon|evening|night)\b/i,
            /\b(weekday|weekend)\b/i,
            /\b(peak\s*hours?|rush\s*hours?)\b/i,
            /\b(lunch\s*time|dinner\s*time)\b/i
        ],
        resolver: (match: string) => resolveTimePeriod(match)
    },

    // Numbers
    {
        type: 'number',
        patterns: [
            /\b(\d{1,3}(?:,\d{3})*(?:\.\d+)?)\b/g,
            /\b(zero|one|two|three|four|five|six|seven|eight|nine|ten)\b/i,
            /\b(eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)\b/i,
            /\b(thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|billion)\b/i
        ],
        resolver: (match: string) => resolveNumber(match)
    },

    // Currency
    {
        type: 'currency',
        patterns: [
            /\b(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)\s*(baht|thb|฿)\b/i,
            /\b(฿\s*\d{1,3}(?:,\d{3})*(?:\.\d{2})?)\b/i,
            /\b(\$\s*\d{1,3}(?:,\d{3})*(?:\.\d{2})?)\b/i,
            /\b(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)\s*(dollars?|usd)\b/i
        ],
        resolver: (match: string) => resolveCurrency(match)
    },

    // Percentages
    {
        type: 'percentage',
        patterns: [
            /\b(\d{1,3}(?:\.\d+)?)\s*%\b/g,
            /\b(\d{1,3}(?:\.\d+)?)\s*percent\b/i
        ],
        resolver: (match: string) => resolvePercentage(match)
    },

    // Comparisons
    {
        type: 'comparison',
        patterns: [
            /\b(higher|lower|greater|less|more|fewer)\s*than\b/i,
            /\b(above|below|over|under)\b/i,
            /\b(better|worse|superior|inferior)\b/i,
            /\b(increase|decrease|growth|decline)\b/i,
            /\b(vs|versus|compared\s*to|against)\b/i
        ],
        resolver: (match: string) => resolveComparison(match)
    }
];

/**
 * Named Entity Recognition Engine
 */
export class EntityRecognizer implements EntityExtractor {
    /**
     * Extract entities from text
     */
    extract(text: string): Entity[] {
        const entities: Entity[] = [];
        const processedRanges: Array<[number, number]> = [];

        for (const pattern of ENTITY_PATTERNS) {
            for (const regex of pattern.patterns) {
                const matches = Array.from(text.matchAll(new RegExp(regex.source, regex.flags + 'g')));

                for (const match of matches) {
                    if (match.index === undefined) continue;

                    const start = match.index;
                    const end = start + match[0].length;

                    // Check for overlaps with already processed entities
                    const hasOverlap = processedRanges.some(([pStart, pEnd]) =>
                        (start >= pStart && start < pEnd) || (end > pStart && end <= pEnd)
                    );

                    if (!hasOverlap) {
                        const value = match[1] || match[0];
                        const confidence = this.calculateEntityConfidence(value, pattern.type, match[0]);

                        entities.push({
                            type: pattern.type,
                            value: value.trim(),
                            start,
                            end,
                            confidence,
                            resolved: pattern.resolver ? pattern.resolver(value) : value
                        });

                        processedRanges.push([start, end]);
                    }
                }
            }
        }

        // Sort entities by position
        return entities.sort((a, b) => a.start - b.start);
    }

    /**
     * Calculate confidence for entity extraction
     */
    private calculateEntityConfidence(value: string, type: EntityType, fullMatch: string): number {
        let confidence = 0.7; // Base confidence

        // Boost confidence for exact matches
        if (value === fullMatch) {
            confidence += 0.1;
        }

        // Type-specific confidence adjustments
        switch (type) {
            case 'number':
            case 'currency':
            case 'percentage':
                confidence += 0.2; // High confidence for numeric entities
                break;
            case 'district':
            case 'cuisine':
                confidence += 0.15; // High confidence for known categories
                break;
            case 'time_period':
                confidence += 0.1;
                break;
            default:
                break;
        }

        // Length-based adjustment
        if (value.length > 10) {
            confidence -= 0.05; // Slightly lower confidence for very long entities
        }

        return Math.min(confidence, 1.0);
    }
}

/**
 * Entity Resolution Functions
 */

function resolveDistrict(match: string): any {
    const districtMap: Record<string, any> = {
        'sukhumvit': {
            name: 'Sukhumvit',
            code: 'SUK',
            zone: 'Central',
            bts: ['Asok', 'Nana', 'Phrom Phong', 'Thong Lo', 'Ekkamai'],
            characteristics: ['Business District', 'Expat Area', 'Nightlife']
        },
        'silom': {
            name: 'Silom',
            code: 'SIL',
            zone: 'Central',
            bts: ['Sala Daeng', 'Chong Nonsi'],
            characteristics: ['Financial District', 'Business Area', 'Nightlife']
        },
        'siam': {
            name: 'Siam',
            code: 'SIA',
            zone: 'Central',
            bts: ['Siam', 'Chit Lom', 'Ratchadamri'],
            characteristics: ['Shopping District', 'Tourist Area', 'Central Hub']
        },
        'chatuchak': {
            name: 'Chatuchak',
            code: 'CHA',
            zone: 'North',
            bts: ['Mo Chit', 'Saphan Phut'],
            characteristics: ['Weekend Market', 'Local Area', 'Cultural']
        },
        'thonglor': {
            name: 'Thonglor',
            code: 'THO',
            zone: 'East',
            bts: ['Thong Lo'],
            characteristics: ['Trendy Area', 'Upscale Dining', 'Nightlife']
        }
    };

    const normalized = match.toLowerCase().replace(/\s+/g, '');

    for (const [key, district] of Object.entries(districtMap)) {
        if (normalized.includes(key.replace(/\s+/g, ''))) {
            return district;
        }
    }

    return {
        name: match,
        code: match.toUpperCase().substring(0, 3),
        zone: 'Unknown',
        characteristics: []
    };
}

function resolveCuisine(match: string): any {
    const cuisineMap: Record<string, any> = {
        'thai': {
            name: 'Thai',
            category: 'Asian',
            spiceLevel: 'Medium-High',
            popularDishes: ['Pad Thai', 'Som Tam', 'Tom Yum', 'Green Curry'],
            priceRange: 'Low-Medium'
        },
        'japanese': {
            name: 'Japanese',
            category: 'Asian',
            spiceLevel: 'Low',
            popularDishes: ['Sushi', 'Ramen', 'Tempura', 'Yakitori'],
            priceRange: 'Medium-High'
        },
        'chinese': {
            name: 'Chinese',
            category: 'Asian',
            spiceLevel: 'Medium',
            popularDishes: ['Dim Sum', 'Fried Rice', 'Sweet and Sour', 'Kung Pao'],
            priceRange: 'Low-Medium'
        },
        'italian': {
            name: 'Italian',
            category: 'European',
            spiceLevel: 'Low',
            popularDishes: ['Pizza', 'Pasta', 'Risotto', 'Gelato'],
            priceRange: 'Medium-High'
        },
        'korean': {
            name: 'Korean',
            category: 'Asian',
            spiceLevel: 'High',
            popularDishes: ['Kimchi', 'Bulgogi', 'Bibimbap', 'Korean BBQ'],
            priceRange: 'Medium'
        }
    };

    const normalized = match.toLowerCase();

    for (const [key, cuisine] of Object.entries(cuisineMap)) {
        if (normalized.includes(key)) {
            return cuisine;
        }
    }

    return {
        name: match,
        category: 'Other',
        spiceLevel: 'Unknown',
        popularDishes: [],
        priceRange: 'Unknown'
    };
}

function resolveMenuItem(match: string): any {
    const menuItemMap: Record<string, any> = {
        'pad thai': {
            name: 'Pad Thai',
            cuisine: 'Thai',
            category: 'Noodles',
            spiceLevel: 'Mild',
            ingredients: ['Rice noodles', 'Shrimp/Chicken', 'Bean sprouts', 'Eggs'],
            averagePrice: 80,
            popularity: 'Very High'
        },
        'som tam': {
            name: 'Som Tam',
            cuisine: 'Thai',
            category: 'Salad',
            spiceLevel: 'High',
            ingredients: ['Green papaya', 'Tomatoes', 'Chili', 'Fish sauce'],
            averagePrice: 60,
            popularity: 'High'
        },
        'tom yum': {
            name: 'Tom Yum',
            cuisine: 'Thai',
            category: 'Soup',
            spiceLevel: 'High',
            ingredients: ['Shrimp', 'Lemongrass', 'Lime leaves', 'Chili'],
            averagePrice: 120,
            popularity: 'Very High'
        }
    };

    const normalized = match.toLowerCase().replace(/\s+/g, ' ').trim();

    for (const [key, item] of Object.entries(menuItemMap)) {
        if (normalized.includes(key)) {
            return item;
        }
    }

    return {
        name: match,
        cuisine: 'Unknown',
        category: 'Unknown',
        spiceLevel: 'Unknown',
        ingredients: [],
        averagePrice: 0,
        popularity: 'Unknown'
    };
}

function resolveMetric(match: string): any {
    const metricMap: Record<string, any> = {
        'revenue': { field: 'revenue', type: 'currency', aggregation: 'sum', unit: 'THB' },
        'sales': { field: 'sales', type: 'currency', aggregation: 'sum', unit: 'THB' },
        'profit': { field: 'profit', type: 'currency', aggregation: 'sum', unit: 'THB' },
        'customers': { field: 'customerCount', type: 'number', aggregation: 'sum', unit: 'count' },
        'orders': { field: 'orderCount', type: 'number', aggregation: 'sum', unit: 'count' },
        'rating': { field: 'rating', type: 'number', aggregation: 'average', unit: 'stars' },
        'price': { field: 'averagePrice', type: 'currency', aggregation: 'average', unit: 'THB' },
        'turnover': { field: 'tableTurnover', type: 'number', aggregation: 'average', unit: 'times/hour' }
    };

    const normalized = match.toLowerCase();

    for (const [key, metric] of Object.entries(metricMap)) {
        if (normalized.includes(key)) {
            return metric;
        }
    }

    return {
        field: match,
        type: 'number',
        aggregation: 'sum',
        unit: 'unknown'
    };
}

function resolveTimePeriod(match: string): any {
    const now = new Date();
    const normalized = match.toLowerCase();

    if (normalized.includes('today')) {
        return {
            type: 'absolute',
            start: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
            end: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1),
            period: 'day',
            label: 'Today'
        };
    }

    if (normalized.includes('yesterday')) {
        const yesterday = new Date(now);
        yesterday.setDate(now.getDate() - 1);
        return {
            type: 'absolute',
            start: new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate()),
            end: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
            period: 'day',
            label: 'Yesterday'
        };
    }

    if (normalized.includes('this week')) {
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - now.getDay());
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 7);

        return {
            type: 'absolute',
            start: startOfWeek,
            end: endOfWeek,
            period: 'week',
            label: 'This Week'
        };
    }

    if (normalized.includes('this month')) {
        return {
            type: 'absolute',
            start: new Date(now.getFullYear(), now.getMonth(), 1),
            end: new Date(now.getFullYear(), now.getMonth() + 1, 1),
            period: 'month',
            label: 'This Month'
        };
    }

    return {
        type: 'relative',
        period: match,
        label: match
    };
}

function resolveNumber(match: string): number {
    // Handle written numbers
    const numberWords: Record<string, number> = {
        'zero': 0, 'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
        'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
        'eleven': 11, 'twelve': 12, 'thirteen': 13, 'fourteen': 14, 'fifteen': 15,
        'sixteen': 16, 'seventeen': 17, 'eighteen': 18, 'nineteen': 19, 'twenty': 20,
        'thirty': 30, 'forty': 40, 'fifty': 50, 'sixty': 60, 'seventy': 70,
        'eighty': 80, 'ninety': 90, 'hundred': 100, 'thousand': 1000,
        'million': 1000000, 'billion': 1000000000
    };

    const normalized = match.toLowerCase();

    if (numberWords[normalized]) {
        return numberWords[normalized];
    }

    // Handle numeric strings
    return parseFloat(match.replace(/,/g, ''));
}

function resolveCurrency(match: string): any {
    const amount = parseFloat(match.replace(/[^\d.]/g, ''));

    let currency = 'THB';
    if (match.includes('$') || match.toLowerCase().includes('usd') || match.toLowerCase().includes('dollar')) {
        currency = 'USD';
    }

    return {
        amount,
        currency,
        formatted: currency === 'THB' ? `฿${amount.toLocaleString()}` : `$${amount.toLocaleString()}`
    };
}

function resolvePercentage(match: string): number {
    return parseFloat(match.replace(/[^\d.]/g, ''));
}

function resolveComparison(match: string): any {
    const normalized = match.toLowerCase();

    const comparisonTypes: Record<string, any> = {
        'higher': { type: 'greater', direction: 'up' },
        'lower': { type: 'less', direction: 'down' },
        'greater': { type: 'greater', direction: 'up' },
        'less': { type: 'less', direction: 'down' },
        'more': { type: 'greater', direction: 'up' },
        'fewer': { type: 'less', direction: 'down' },
        'above': { type: 'greater', direction: 'up' },
        'below': { type: 'less', direction: 'down' },
        'better': { type: 'greater', direction: 'up', quality: true },
        'worse': { type: 'less', direction: 'down', quality: true },
        'increase': { type: 'change', direction: 'up' },
        'decrease': { type: 'change', direction: 'down' }
    };

    for (const [key, comparison] of Object.entries(comparisonTypes)) {
        if (normalized.includes(key)) {
            return comparison;
        }
    }

    return { type: 'compare', direction: 'neutral' };
}