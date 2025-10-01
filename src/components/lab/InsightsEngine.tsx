'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { useLabState } from '@/lib/state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChartContainer } from '../visualizations/ChartContainer';
import {
  Lightbulb,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Target,
  Users,
  MapPin,
  DollarSign,
  Star,
  Calendar,
  BarChart3,
  PieChart,
  Activity,
  Zap,
  Brain,
  Download,
  Share,
  RefreshCw,
  ChevronRight,
  Eye,
  ThumbsUp,
  ThumbsDown,
  BookOpen
} from 'lucide-react';

interface Insight {
  id: string;
  type: 'trend' | 'anomaly' | 'opportunity' | 'risk' | 'recommendation' | 'correlation';
  title: string;
  description: string;
  confidence: number;
  impact: 'low' | 'medium' | 'high';
  category: 'market' | 'pricing' | 'location' | 'cuisine' | 'performance' | 'customer';
  data: any;
  timestamp: Date;
  tags: string[];
  actionable: boolean;
  relatedInsights?: string[];
}

interface InsightSummary {
  id: string;
  title: string;
  period: string;
  totalInsights: number;
  keyFindings: string[];
  recommendations: string[];
  riskFactors: string[];
  opportunities: string[];
  confidence: number;
  generatedAt: Date;
  charts: any[];
}

interface InsightsEngineProps {
  className?: string;
}

export function InsightsEngine({ className }: InsightsEngineProps) {
  const { datasets, activeDataset } = useLabState();
  const [insights, setInsights] = useState<Insight[]>([]);
  const [summaries, setSummaries] = useState<InsightSummary[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedInsight, setSelectedInsight] = useState<Insight | null>(null);
  const [insightFilter, setInsightFilter] = useState<string>('all');

  // Get active dataset
  const activeDatasetInfo = datasets.find(d => d.id === activeDataset);

  // Sample insights for Bangkok F&B market
  const generateSampleInsights = useCallback((): Insight[] => {
    const baseTimestamp = new Date();

    return [
      {
        id: 'insight_1',
        type: 'trend',
        title: 'Rising Demand for Korean Cuisine',
        description: 'Korean restaurants show 34% growth in average ratings over the past 6 months, with particularly strong performance in Thonglor and Sukhumvit areas.',
        confidence: 0.92,
        impact: 'high',
        category: 'cuisine',
        data: {
          growth_rate: 0.34,
          districts: ['Thonglor', 'Sukhumvit'],
          timeframe: '6 months',
          sample_size: 47
        },
        timestamp: new Date(baseTimestamp.getTime() - 2 * 60 * 60 * 1000),
        tags: ['korean', 'growth', 'rating'],
        actionable: true,
        relatedInsights: ['insight_3', 'insight_5']
      },
      {
        id: 'insight_2',
        type: 'opportunity',
        title: 'Underserved Premium Market in Chatuchak',
        description: 'Analysis reveals a significant gap in high-end dining options in Chatuchak district, with only 3 restaurants in the $$$ price range despite strong economic indicators.',
        confidence: 0.87,
        impact: 'high',
        category: 'location',
        data: {
          current_premium_count: 3,
          market_potential: 'high',
          avg_income: 'above_average',
          competition_density: 'low'
        },
        timestamp: new Date(baseTimestamp.getTime() - 4 * 60 * 60 * 1000),
        tags: ['premium', 'chatuchak', 'opportunity'],
        actionable: true
      },
      {
        id: 'insight_3',
        type: 'anomaly',
        title: 'Unusual Price Increases in Italian Restaurants',
        description: 'Italian restaurants in Silom have increased average prices by 18% in the last quarter, significantly above market average of 5%.',
        confidence: 0.78,
        impact: 'medium',
        category: 'pricing',
        data: {
          price_increase: 0.18,
          market_average: 0.05,
          affected_restaurants: 12,
          district: 'Silom'
        },
        timestamp: new Date(baseTimestamp.getTime() - 6 * 60 * 60 * 1000),
        tags: ['pricing', 'italian', 'silom'],
        actionable: false
      },
      {
        id: 'insight_4',
        type: 'risk',
        title: 'Declining Performance in Traditional Thai Restaurants',
        description: 'Traditional Thai restaurants show a 12% decline in review volume and 0.3 point drop in average rating, suggesting potential market saturation.',
        confidence: 0.85,
        impact: 'medium',
        category: 'performance',
        data: {
          review_decline: 0.12,
          rating_drop: 0.3,
          affected_count: 89,
          cuisine: 'Traditional Thai'
        },
        timestamp: new Date(baseTimestamp.getTime() - 8 * 60 * 60 * 1000),
        tags: ['thai', 'decline', 'traditional'],
        actionable: true
      },
      {
        id: 'insight_5',
        type: 'recommendation',
        title: 'Optimize Lunch Hours for Better Revenue',
        description: 'Data suggests restaurants with extended lunch hours (11:30 AM - 3:00 PM) generate 23% more revenue than those with standard hours.',
        confidence: 0.91,
        impact: 'medium',
        category: 'performance',
        data: {
          revenue_increase: 0.23,
          optimal_hours: '11:30 AM - 3:00 PM',
          sample_size: 156
        },
        timestamp: new Date(baseTimestamp.getTime() - 10 * 60 * 60 * 1000),
        tags: ['hours', 'revenue', 'optimization'],
        actionable: true
      },
      {
        id: 'insight_6',
        type: 'correlation',
        title: 'Strong Link Between Social Media Presence and Ratings',
        description: 'Restaurants with active Instagram accounts (3+ posts/week) maintain 0.8 points higher average rating than those without social media presence.',
        confidence: 0.89,
        impact: 'high',
        category: 'marketing',
        data: {
          rating_difference: 0.8,
          posting_frequency: '3+ posts/week',
          correlation_strength: 0.74
        },
        timestamp: new Date(baseTimestamp.getTime() - 12 * 60 * 60 * 1000),
        tags: ['social media', 'rating', 'marketing'],
        actionable: true
      }
    ];
  }, []);

  const generateInsightSummary = useCallback((insights: Insight[]): InsightSummary => {
    const keyFindings = [
      'Korean cuisine shows strongest growth trajectory (+34% in ratings)',
      'Premium dining opportunity identified in Chatuchak district',
      'Traditional Thai restaurants experiencing market saturation signals',
      'Social media presence strongly correlates with customer ratings'
    ];

    const recommendations = [
      'Consider Korean cuisine concepts for new restaurant ventures',
      'Explore premium dining options in underserved Chatuchak area',
      'Extend lunch service hours to capture additional revenue',
      'Implement active social media strategy for rating improvements'
    ];

    const riskFactors = [
      'Traditional Thai restaurant performance declining',
      'Italian restaurant pricing may be reaching customer resistance levels',
      'Market saturation signals in mature cuisine segments'
    ];

    const opportunities = [
      'High-end dining expansion in Chatuchak district',
      'Korean cuisine market penetration',
      'Lunch service optimization for revenue growth',
      'Social media marketing for customer engagement'
    ];

    const charts = [
      {
        type: 'bar',
        data: {
          labels: ['Korean', 'Japanese', 'Italian', 'Chinese', 'Thai'],
          datasets: [{
            label: 'Rating Growth (%)',
            data: [34, 15, 8, 5, -12],
            backgroundColor: ['#22c55e', '#3b82f6', '#f59e0b', '#6366f1', '#ef4444']
          }]
        },
        options: {
          responsive: true,
          plugins: {
            title: { display: true, text: 'Cuisine Rating Growth Trends' }
          }
        }
      }
    ];

    return {
      id: `summary_${Date.now()}`,
      title: 'Bangkok F&B Market Intelligence Summary',
      period: 'Last 30 Days',
      totalInsights: insights.length,
      keyFindings,
      recommendations,
      riskFactors,
      opportunities,
      confidence: insights.reduce((sum, insight) => sum + insight.confidence, 0) / insights.length,
      generatedAt: new Date(),
      charts
    };
  }, []);

  const generateInsights = useCallback(async () => {
    if (!activeDatasetInfo) return;

    setIsGenerating(true);

    try {
      // Simulate AI processing time
      await new Promise(resolve => setTimeout(resolve, 3000));

      const newInsights = generateSampleInsights();
      setInsights(newInsights);

      // Generate summary
      const summary = generateInsightSummary(newInsights);
      setSummaries(prev => [summary, ...prev.slice(0, 4)]); // Keep last 5 summaries

    } catch (error) {
      console.error('Failed to generate insights:', error);
    } finally {
      setIsGenerating(false);
    }
  }, [activeDatasetInfo, generateSampleInsights, generateInsightSummary]);

  const filteredInsights = useMemo(() => {
    if (insightFilter === 'all') return insights;
    return insights.filter(insight =>
      insight.type === insightFilter ||
      insight.category === insightFilter ||
      insight.impact === insightFilter
    );
  }, [insights, insightFilter]);

  const insightCategories = [
    { value: 'all', label: 'All Insights', count: insights.length },
    { value: 'trend', label: 'Trends', count: insights.filter(i => i.type === 'trend').length },
    { value: 'opportunity', label: 'Opportunities', count: insights.filter(i => i.type === 'opportunity').length },
    { value: 'risk', label: 'Risks', count: insights.filter(i => i.type === 'risk').length },
    { value: 'high', label: 'High Impact', count: insights.filter(i => i.impact === 'high').length }
  ];

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'trend': return <TrendingUp className="w-4 h-4" />;
      case 'anomaly': return <AlertTriangle className="w-4 h-4" />;
      case 'opportunity': return <Target className="w-4 h-4" />;
      case 'risk': return <TrendingDown className="w-4 h-4" />;
      case 'recommendation': return <Lightbulb className="w-4 h-4" />;
      case 'correlation': return <Activity className="w-4 h-4" />;
      default: return <Brain className="w-4 h-4" />;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'trend': return 'text-blue-600 bg-blue-50';
      case 'anomaly': return 'text-yellow-600 bg-yellow-50';
      case 'opportunity': return 'text-green-600 bg-green-50';
      case 'risk': return 'text-red-600 bg-red-50';
      case 'recommendation': return 'text-purple-600 bg-purple-50';
      case 'correlation': return 'text-indigo-600 bg-indigo-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getImpactBadge = (impact: string) => {
    const variants = {
      low: 'secondary',
      medium: 'outline',
      high: 'default'
    } as const;
    return variants[impact as keyof typeof variants] || 'secondary';
  };

  if (!activeDatasetInfo) {
    return (
      <div className={cn("p-8 text-center", className)}>
        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
          <Lightbulb className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold mb-2">No Data Available</h3>
        <p className="text-muted-foreground mb-4">
          Select a dataset to generate AI-powered insights and summaries.
        </p>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col h-full", className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold">Insights Engine</h2>
          <Badge variant="secondary">{activeDatasetInfo.name}</Badge>
          {insights.length > 0 && (
            <Badge variant="outline">{insights.length} insights</Badge>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={generateInsights}
            disabled={isGenerating}
            size="sm"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 mr-2" />
                Generate Insights
              </>
            )}
          </Button>
          <Button variant="outline" size="sm" disabled={insights.length === 0}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button variant="outline" size="sm" disabled={insights.length === 0}>
            <Share className="w-4 h-4 mr-2" />
            Share
          </Button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-80 border-r flex flex-col">
          {/* Filter Categories */}
          <div className="p-4 border-b">
            <h3 className="font-semibold mb-3">Insight Categories</h3>
            <div className="space-y-2">
              {insightCategories.map((category) => (
                <Button
                  key={category.value}
                  variant={insightFilter === category.value ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setInsightFilter(category.value)}
                  className="w-full justify-between"
                >
                  <span>{category.label}</span>
                  <Badge variant="secondary" className="text-xs">
                    {category.count}
                  </Badge>
                </Button>
              ))}
            </div>
          </div>

          {/* Recent Summaries */}
          {summaries.length > 0 && (
            <div className="p-4 border-b">
              <h3 className="font-semibold mb-3">Recent Summaries</h3>
              <ScrollArea className="h-40">
                <div className="space-y-2">
                  {summaries.map((summary) => (
                    <Card key={summary.id} className="p-3 cursor-pointer hover:bg-muted/50">
                      <div className="text-sm font-medium mb-1">{summary.title}</div>
                      <div className="text-xs text-muted-foreground mb-2">
                        {summary.period} • {summary.totalInsights} insights
                      </div>
                      <div className="flex items-center gap-2">
                        <Progress value={summary.confidence * 100} className="flex-1 h-1" />
                        <span className="text-xs text-muted-foreground">
                          {Math.round(summary.confidence * 100)}%
                        </span>
                      </div>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            </div>
          )}

          {/* Insights List */}
          <div className="flex-1 p-4">
            <h3 className="font-semibold mb-3">Insights</h3>
            <ScrollArea className="h-96">
              <div className="space-y-2">
                {filteredInsights.map((insight) => (
                  <Card
                    key={insight.id}
                    className={cn(
                      "p-3 cursor-pointer transition-colors",
                      selectedInsight?.id === insight.id
                        ? "border-primary bg-primary/5"
                        : "hover:bg-muted/50"
                    )}
                    onClick={() => setSelectedInsight(insight)}
                  >
                    <div className="flex items-start gap-3">
                      <div className={cn("p-1 rounded", getInsightColor(insight.type))}>
                        {getInsightIcon(insight.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium text-sm truncate">{insight.title}</h4>
                          <Badge variant={getImpactBadge(insight.impact)} className="text-xs">
                            {insight.impact}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {insight.description}
                        </p>
                        <div className="flex items-center justify-between mt-2">
                          <Badge variant="outline" className="text-xs capitalize">
                            {insight.type}
                          </Badge>
                          <div className="flex items-center gap-1">
                            <Progress value={insight.confidence * 100} className="w-8 h-1" />
                            <span className="text-xs text-muted-foreground">
                              {Math.round(insight.confidence * 100)}%
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {selectedInsight ? (
            <>
              {/* Insight Header */}
              <div className="p-6 border-b">
                <div className="flex items-start gap-4">
                  <div className={cn("p-3 rounded-lg", getInsightColor(selectedInsight.type))}>
                    {getInsightIcon(selectedInsight.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-semibold">{selectedInsight.title}</h3>
                      <Badge variant={getImpactBadge(selectedInsight.impact)}>
                        {selectedInsight.impact} impact
                      </Badge>
                      {selectedInsight.actionable && (
                        <Badge variant="outline" className="text-green-600">
                          Actionable
                        </Badge>
                      )}
                    </div>
                    <p className="text-muted-foreground mb-4">
                      {selectedInsight.description}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>Generated: {selectedInsight.timestamp.toLocaleString()}</span>
                      <span>Confidence: {Math.round(selectedInsight.confidence * 100)}%</span>
                      <span>Category: {selectedInsight.category}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Insight Details */}
              <div className="flex-1 p-6 overflow-y-auto">
                <div className="space-y-6">
                  {/* Data Details */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Supporting Data</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.entries(selectedInsight.data).map(([key, value]) => (
                          <div key={key} className="flex justify-between">
                            <span className="text-sm font-medium capitalize">
                              {key.replace(/_/g, ' ')}:
                            </span>
                            <span className="text-sm text-muted-foreground">
                              {typeof value === 'number' && value < 1 && value > 0
                                ? `${Math.round(value * 100)}%`
                                : Array.isArray(value)
                                ? value.join(', ')
                                : String(value)
                              }
                            </span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Tags */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Tags & Categories</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {selectedInsight.tags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        <Badge variant="outline" className="text-xs">
                          {selectedInsight.category}
                        </Badge>
                        <Badge variant="outline" className="text-xs capitalize">
                          {selectedInsight.type}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Actions */}
                  {selectedInsight.actionable && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Recommended Actions</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {selectedInsight.type === 'opportunity' && (
                            <div className="flex items-start gap-3">
                              <Target className="w-5 h-5 text-green-600 mt-0.5" />
                              <div>
                                <h4 className="font-medium">Market Entry Strategy</h4>
                                <p className="text-sm text-muted-foreground">
                                  Consider establishing premium dining presence in Chatuchak district
                                </p>
                              </div>
                            </div>
                          )}
                          {selectedInsight.type === 'trend' && (
                            <div className="flex items-start gap-3">
                              <TrendingUp className="w-5 h-5 text-blue-600 mt-0.5" />
                              <div>
                                <h4 className="font-medium">Trend Capitalization</h4>
                                <p className="text-sm text-muted-foreground">
                                  Explore Korean cuisine concepts for new restaurant ventures
                                </p>
                              </div>
                            </div>
                          )}
                          {selectedInsight.type === 'recommendation' && (
                            <div className="flex items-start gap-3">
                              <Lightbulb className="w-5 h-5 text-purple-600 mt-0.5" />
                              <div>
                                <h4 className="font-medium">Implementation</h4>
                                <p className="text-sm text-muted-foreground">
                                  Adjust operating hours to capture extended lunch period revenue
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>
            </>
          ) : insights.length > 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <Eye className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Select an Insight</h3>
                <p className="text-muted-foreground">
                  Choose an insight from the sidebar to view detailed analysis and recommendations.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <Lightbulb className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Insights Generated</h3>
                <p className="text-muted-foreground mb-6">
                  Generate AI-powered insights from your Bangkok F&B data to discover trends, opportunities, and actionable recommendations.
                </p>
                <Button onClick={generateInsights} disabled={isGenerating}>
                  {isGenerating ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Generating Insights...
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4 mr-2" />
                      Generate Insights
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}