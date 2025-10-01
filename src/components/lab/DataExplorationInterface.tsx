'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { useLabState } from '@/lib/state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChartContainer } from '../visualizations/ChartContainer';
import { QuickInsights } from '../visualizations/QuickInsights';
import { StatisticsCard } from '../visualizations/StatisticsCard';
import { InsightsEngine } from './InsightsEngine';
import {
  Brain,
  Search,
  Wand2,
  TrendingUp,
  BarChart3,
  PieChart,
  Activity,
  Lightbulb,
  MessageSquare,
  Send,
  Loader2,
  Download,
  Share,
  BookOpen,
  Filter,
  Settings,
  Sparkles
} from 'lucide-react';

interface AIOperation {
  id: string;
  type: 'analysis' | 'insight' | 'chart' | 'summary' | 'prediction';
  name: string;
  description: string;
  icon: React.ReactNode;
  prompt?: string;
  parameters?: Record<string, any>;
}

interface AIResult {
  id: string;
  operationId: string;
  type: string;
  content: any;
  confidence: number;
  timestamp: Date;
  metadata?: Record<string, any>;
}

interface DataExplorationInterfaceProps {
  className?: string;
}

export function DataExplorationInterface({ className }: DataExplorationInterfaceProps) {
  const { activeDataset, datasets, selectedRows } = useLabState();
  const [currentQuery, setCurrentQuery] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState<AIResult[]>([]);
  const [selectedOperation, setSelectedOperation] = useState<AIOperation | null>(null);
  const [conversationHistory, setConversationHistory] = useState<Array<{
    id: string;
    type: 'user' | 'ai';
    content: string;
    timestamp: Date;
    results?: AIResult[];
  }>>([]);
  const [activeAITab, setActiveAITab] = useState('chat');

  // Get active dataset
  const activeDatasetInfo = datasets.find(d => d.id === activeDataset);

  // Available AI operations for Bangkok F&B data analysis
  const aiOperations: AIOperation[] = [
    {
      id: 'market-analysis',
      type: 'analysis',
      name: 'Market Analysis',
      description: 'Analyze restaurant market dynamics, competition, and opportunities',
      icon: <TrendingUp className="w-5 h-5" />,
      prompt: 'Analyze the Bangkok restaurant market data for trends, patterns, and insights'
    },
    {
      id: 'cuisine-insights',
      type: 'insight',
      name: 'Cuisine Insights',
      description: 'Generate insights about cuisine preferences and distribution',
      icon: <PieChart className="w-5 h-5" />,
      prompt: 'Analyze cuisine distribution and preferences in Bangkok restaurants'
    },
    {
      id: 'pricing-strategy',
      type: 'analysis',
      name: 'Pricing Strategy',
      description: 'Analyze pricing patterns and recommend optimal pricing strategies',
      icon: <BarChart3 className="w-5 h-5" />,
      prompt: 'Analyze restaurant pricing patterns and suggest optimal pricing strategies'
    },
    {
      id: 'location-analysis',
      type: 'analysis',
      name: 'Location Analysis',
      description: 'Analyze geographic distribution and high-potential areas',
      icon: <Activity className="w-5 h-5" />,
      prompt: 'Analyze restaurant locations and identify high-potential districts'
    },
    {
      id: 'trend-prediction',
      type: 'prediction',
      name: 'Trend Prediction',
      description: 'Predict future trends in the Bangkok F&B market',
      icon: <Sparkles className="w-5 h-5" />,
      prompt: 'Predict future trends in Bangkok restaurant industry based on current data'
    },
    {
      id: 'competitive-analysis',
      type: 'analysis',
      name: 'Competitive Analysis',
      description: 'Analyze competitive landscape and positioning opportunities',
      icon: <Brain className="w-5 h-5" />,
      prompt: 'Analyze competitive landscape and identify positioning opportunities'
    }
  ];

  // Sample AI-generated results for demonstration
  const generateSampleResults = (operation: AIOperation): AIResult[] => {
    const baseId = Date.now().toString();

    switch (operation.type) {
      case 'analysis':
        return [
          {
            id: `${baseId}-1`,
            operationId: operation.id,
            type: 'chart',
            content: {
              type: 'bar',
              data: {
                labels: ['Sukhumvit', 'Siam', 'Silom', 'Chatuchak', 'Thonglor'],
                datasets: [{
                  label: 'Market Opportunity Score',
                  data: [85, 78, 72, 65, 92],
                  backgroundColor: 'rgba(34, 197, 94, 0.8)'
                }]
              },
              options: {
                responsive: true,
                plugins: {
                  title: { display: true, text: 'Market Opportunity by District' }
                }
              }
            },
            confidence: 0.87,
            timestamp: new Date()
          },
          {
            id: `${baseId}-2`,
            operationId: operation.id,
            type: 'insight',
            content: {
              title: 'High Growth Potential in Thonglor',
              description: 'Thonglor district shows the highest market opportunity score (92) with premium positioning and growing demand for international cuisines.',
              recommendations: [
                'Target high-end international cuisine concepts',
                'Focus on experiential dining experiences',
                'Leverage social media marketing for affluent demographics'
              ]
            },
            confidence: 0.92,
            timestamp: new Date()
          }
        ];

      case 'insight':
        return [
          {
            id: `${baseId}-1`,
            operationId: operation.id,
            type: 'summary',
            content: {
              title: 'Bangkok Cuisine Landscape Analysis',
              insights: [
                'Thai cuisine dominates with 45.2% market share',
                'Japanese cuisine shows strongest growth (+23% YoY)',
                'Italian cuisine has highest average price point (650 THB)',
                'Korean cuisine emerging in younger demographics'
              ],
              charts: [
                {
                  type: 'pie',
                  data: {
                    labels: ['Thai', 'Japanese', 'Italian', 'Chinese', 'Korean'],
                    datasets: [{
                      data: [45.2, 21.7, 17.1, 9.8, 6.2],
                      backgroundColor: [
                        '#ef4444', '#22c55e', '#3b82f6', '#f59e0b', '#a855f7'
                      ]
                    }]
                  }
                }
              ]
            },
            confidence: 0.94,
            timestamp: new Date()
          }
        ];

      default:
        return [
          {
            id: baseId,
            operationId: operation.id,
            type: 'text',
            content: {
              text: `AI analysis completed for ${operation.name}. Generated insights based on Bangkok F&B market data.`
            },
            confidence: 0.85,
            timestamp: new Date()
          }
        ];
    }
  };

  const handleRunOperation = useCallback(async (operation: AIOperation) => {
    if (!activeDatasetInfo) return;

    setIsProcessing(true);
    setSelectedOperation(operation);

    try {
      // Simulate AI processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Generate sample results
      const newResults = generateSampleResults(operation);
      setResults(prev => [...prev, ...newResults]);

      // Add to conversation history
      const newConversation = {
        id: Date.now().toString(),
        type: 'ai' as const,
        content: `Generated ${operation.name} results`,
        timestamp: new Date(),
        results: newResults
      };

      setConversationHistory(prev => [...prev, newConversation]);

    } catch (error) {
      console.error('AI operation failed:', error);
    } finally {
      setIsProcessing(false);
      setSelectedOperation(null);
    }
  }, [activeDatasetInfo]);

  const handleSendQuery = useCallback(async () => {
    if (!currentQuery.trim() || !activeDatasetInfo) return;

    const userMessage = {
      id: Date.now().toString(),
      type: 'user' as const,
      content: currentQuery,
      timestamp: new Date()
    };

    setConversationHistory(prev => [...prev, userMessage]);
    setCurrentQuery('');
    setIsProcessing(true);

    try {
      // Simulate AI processing
      await new Promise(resolve => setTimeout(resolve, 1500));

      const aiResponse = {
        id: (Date.now() + 1).toString(),
        type: 'ai' as const,
        content: `Based on your query about "${currentQuery}", I've analyzed the Bangkok F&B data. Here are the key insights: The data shows strong performance in premium districts with growth opportunities in emerging areas.`,
        timestamp: new Date()
      };

      setConversationHistory(prev => [...prev, aiResponse]);

    } catch (error) {
      console.error('Query processing failed:', error);
    } finally {
      setIsProcessing(false);
    }
  }, [currentQuery, activeDatasetInfo]);

  const latestResults = useMemo(() => {
    return results.slice(-3); // Show last 3 results
  }, [results]);

  if (!activeDatasetInfo) {
    return (
      <div className={cn("p-8 text-center", className)}>
        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
          <Brain className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold mb-2">No Data Selected</h3>
        <p className="text-muted-foreground mb-4">
          Select a dataset to start AI-powered data exploration and analysis.
        </p>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col h-full", className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold">AI Data Exploration</h2>
          <Badge variant="secondary">{activeDatasetInfo.name}</Badge>
          {selectedRows.length > 0 && (
            <Badge variant="outline">
              {selectedRows.length} rows selected
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export Results
          </Button>
          <Button variant="outline" size="sm">
            <Share className="w-4 h-4 mr-2" />
            Share Analysis
          </Button>
          <Button variant="ghost" size="sm">
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* AI Operations Panel */}
        <div className="w-80 border-r flex flex-col">
          {/* Quick Operations */}
          <div className="p-4 border-b">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Wand2 className="w-4 h-4" />
              AI Operations
            </h3>
            <div className="space-y-2">
              {aiOperations.map((operation) => (
                <Button
                  key={operation.id}
                  variant="outline"
                  size="sm"
                  onClick={() => handleRunOperation(operation)}
                  disabled={isProcessing}
                  className="w-full justify-start h-auto p-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-0.5">
                      {operation.icon}
                    </div>
                    <div className="text-left">
                      <div className="font-medium text-sm">{operation.name}</div>
                      <div className="text-xs text-muted-foreground leading-relaxed">
                        {operation.description}
                      </div>
                    </div>
                  </div>
                </Button>
              ))}
            </div>
          </div>

          {/* Natural Language Query */}
          <div className="p-4 border-b">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              Ask AI
            </h3>
            <div className="space-y-2">
              <Textarea
                placeholder="Ask questions about your data... e.g., 'What are the trending cuisines in Bangkok?'"
                value={currentQuery}
                onChange={(e) => setCurrentQuery(e.target.value)}
                className="min-h-[80px] resize-none"
                disabled={isProcessing}
              />
              <Button
                onClick={handleSendQuery}
                disabled={!currentQuery.trim() || isProcessing}
                className="w-full"
                size="sm"
              >
                {isProcessing ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Send className="w-4 h-4 mr-2" />
                )}
                Send Query
              </Button>
            </div>
          </div>

          {/* Recent Results */}
          {latestResults.length > 0 && (
            <div className="p-4 flex-1">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Lightbulb className="w-4 h-4" />
                Recent Results
              </h3>
              <ScrollArea className="h-64">
                <div className="space-y-2">
                  {latestResults.map((result) => (
                    <Card key={result.id} className="p-3">
                      <div className="flex items-start justify-between mb-2">
                        <Badge variant="secondary" className="text-xs">
                          {result.type}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {Math.round(result.confidence * 100)}%
                        </Badge>
                      </div>
                      <div className="text-sm">
                        {result.type === 'insight' && result.content.title}
                        {result.type === 'chart' && 'Chart generated'}
                        {result.type === 'summary' && result.content.title}
                        {result.type === 'text' && result.content.text?.substring(0, 100)}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {result.timestamp.toLocaleTimeString()}
                      </div>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            </div>
          )}
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <Tabs value={activeAITab} onValueChange={setActiveAITab} className="flex flex-col h-full">
            <div className="px-6 pt-4 border-b">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="chat" className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  AI Chat
                </TabsTrigger>
                <TabsTrigger value="insights" className="flex items-center gap-2">
                  <Lightbulb className="w-4 h-4" />
                  Insights Engine
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="chat" className="flex-1 m-0">
              {/* Conversation Area */}
              <div className="flex-1 p-6 overflow-y-auto">
                {conversationHistory.length === 0 ? (
                  <div className="text-center py-12">
                    <Brain className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Start Your AI Analysis</h3>
                    <p className="text-muted-foreground mb-6">
                      Choose an AI operation or ask a question to begin exploring your Bangkok F&B data.
                    </p>
                    <div className="flex flex-wrap justify-center gap-2">
                      <Badge variant="outline">Market Analysis</Badge>
                      <Badge variant="outline">Cuisine Insights</Badge>
                      <Badge variant="outline">Location Analysis</Badge>
                      <Badge variant="outline">Trend Prediction</Badge>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {conversationHistory.map((message) => (
                      <div key={message.id} className="space-y-4">
                        <div className={cn(
                          "flex gap-3",
                          message.type === 'user' ? 'justify-end' : 'justify-start'
                        )}>
                          <div className={cn(
                            "max-w-[80%] rounded-lg px-4 py-3",
                            message.type === 'user'
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted'
                          )}>
                            <div className="text-sm">{message.content}</div>
                            <div className="text-xs opacity-70 mt-1">
                              {message.timestamp.toLocaleTimeString()}
                            </div>
                          </div>
                        </div>

                        {/* Display AI Results */}
                        {message.results && message.results.length > 0 && (
                          <div className="ml-12 space-y-4">
                            {message.results.map((result) => (
                              <div key={result.id}>
                                {result.type === 'chart' && (
                                  <ChartContainer
                                    config={result.content}
                                    options={{ height: 300 }}
                                    className="max-w-2xl"
                                  />
                                )}

                                {result.type === 'insight' && (
                                  <Card className="max-w-2xl">
                                    <CardHeader>
                                      <CardTitle className="text-base">
                                        {result.content.title}
                                      </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                      <p className="text-sm text-muted-foreground mb-3">
                                        {result.content.description}
                                      </p>
                                      {result.content.recommendations && (
                                        <div>
                                          <h4 className="font-medium text-sm mb-2">Recommendations:</h4>
                                          <ul className="text-sm space-y-1">
                                            {result.content.recommendations.map((rec: string, i: number) => (
                                              <li key={i} className="flex items-start gap-2">
                                                <span className="text-primary">•</span>
                                                {rec}
                                              </li>
                                            ))}
                                          </ul>
                                        </div>
                                      )}
                                    </CardContent>
                                  </Card>
                                )}

                                {result.type === 'summary' && (
                                  <Card className="max-w-2xl">
                                    <CardHeader>
                                      <CardTitle className="text-base">
                                        {result.content.title}
                                      </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                      <div className="space-y-3">
                                        <div>
                                          <h4 className="font-medium text-sm mb-2">Key Insights:</h4>
                                          <ul className="text-sm space-y-1">
                                            {result.content.insights.map((insight: string, i: number) => (
                                              <li key={i} className="flex items-start gap-2">
                                                <span className="text-primary">•</span>
                                                {insight}
                                              </li>
                                            ))}
                                          </ul>
                                        </div>

                                        {result.content.charts && result.content.charts.length > 0 && (
                                          <div className="pt-3 border-t">
                                            {result.content.charts.map((chart: any, i: number) => (
                                              <ChartContainer
                                                key={i}
                                                config={{
                                                  ...chart,
                                                  options: {
                                                    ...chart.options,
                                                    responsive: true,
                                                    plugins: {
                                                      ...chart.options?.plugins,
                                                      title: {
                                                        display: true,
                                                        text: 'Cuisine Distribution'
                                                      }
                                                    }
                                                  }
                                                }}
                                                options={{ height: 250 }}
                                              />
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    </CardContent>
                                  </Card>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}

                    {/* Processing Indicator */}
                    {isProcessing && (
                      <div className="flex justify-start">
                        <div className="bg-muted rounded-lg px-4 py-3 flex items-center gap-2">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span className="text-sm">
                            {selectedOperation
                              ? `Running ${selectedOperation.name}...`
                              : 'Processing your query...'
                            }
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="insights" className="flex-1 m-0">
              <InsightsEngine />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}