/**
 * Feature Showcase with Real-time Interactions
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Sparkles,
  Play,
  Pause,
  RotateCcw,
  Zap,
  Database,
  BarChart3,
  MessageSquare,
  Layout,
  ArrowRight,
  CheckCircle,
  Clock,
  Target,
  TrendingUp,
  Users,
  DollarSign,
  MapPin,
  Star
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, LineChart, Line, PieChart, Pie, Cell } from 'recharts';

interface ShowcaseDemo {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  duration: number;
  steps: {
    title: string;
    description: string;
    data?: any;
    chartType?: 'bar' | 'line' | 'pie';
  }[];
}

export function FeatureShowcase() {
  const [activeDemo, setActiveDemo] = useState<string>('ai-workflow');
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());

  const showcaseDemos: ShowcaseDemo[] = [
    {
      id: 'ai-workflow',
      title: 'AI Workflow in Action',
      description: 'Watch natural language transform into visualizations',
      icon: <Sparkles className="w-5 h-5" />,
      color: 'bg-gradient-to-r from-purple-500 to-pink-500',
      duration: 8000,
      steps: [
        {
          title: 'User Query',
          description: 'User asks: "Show me revenue by district"',
        },
        {
          title: 'AI Processing',
          description: 'AI analyzes intent and identifies entities',
        },
        {
          title: 'Data Retrieval',
          description: 'System fetches relevant data from Bangkok F&B dataset',
          data: [
            { district: 'Sukhumvit', revenue: 2500000 },
            { district: 'Silom', revenue: 2200000 },
            { district: 'Siam', revenue: 2800000 },
            { district: 'Chatuchak', revenue: 1800000 },
            { district: 'Thonglor', revenue: 2100000 }
          ],
          chartType: 'bar'
        },
        {
          title: 'Chart Generation',
          description: 'Interactive bar chart created with hover effects and filtering',
        }
      ]
    },
    {
      id: 'analytics-framework',
      title: '4Ps Analytics Demo',
      description: 'Comprehensive marketing analysis in real-time',
      icon: <BarChart3 className="w-5 h-5" />,
      color: 'bg-gradient-to-r from-green-500 to-emerald-500',
      duration: 10000,
      steps: [
        {
          title: 'Product Analysis',
          description: 'Analyzing menu performance and customer satisfaction',
          data: [
            { item: 'Pad Thai', popularity: 95, rating: 4.8 },
            { item: 'Tom Yum', popularity: 88, rating: 4.6 },
            { item: 'Green Curry', popularity: 82, rating: 4.7 },
            { item: 'Mango Sticky Rice', popularity: 76, rating: 4.9 }
          ],
          chartType: 'bar'
        },
        {
          title: 'Place Analysis',
          description: 'Geographic distribution and location performance',
          data: [
            { district: 'Central', restaurants: 45, avgRevenue: 250000 },
            { district: 'North', restaurants: 32, avgRevenue: 180000 },
            { district: 'South', restaurants: 28, avgRevenue: 220000 },
            { district: 'East', restaurants: 38, avgRevenue: 200000 }
          ],
          chartType: 'pie'
        },
        {
          title: 'Price Analysis',
          description: 'Revenue optimization and pricing strategy insights',
          data: [
            { priceRange: '฿100-200', count: 45, avgRating: 4.2 },
            { priceRange: '฿200-400', count: 68, avgRating: 4.5 },
            { priceRange: '฿400-600', count: 52, avgRating: 4.7 },
            { priceRange: '฿600+', count: 28, avgRating: 4.8 }
          ],
          chartType: 'line'
        },
        {
          title: 'Promotion Analysis',
          description: 'Marketing effectiveness and customer acquisition trends',
        }
      ]
    },
    {
      id: 'data-insights',
      title: 'Real-time Data Insights',
      description: 'Live data processing and pattern recognition',
      icon: <Database className="w-5 h-5" />,
      color: 'bg-gradient-to-r from-blue-500 to-cyan-500',
      duration: 6000,
      steps: [
        {
          title: 'Data Ingestion',
          description: 'Processing 10,000+ transactions from Bangkok restaurants',
        },
        {
          title: 'Pattern Recognition',
          description: 'AI identifies seasonal trends and customer behavior patterns',
          data: [
            { month: 'Jan', transactions: 850, avgOrder: 320 },
            { month: 'Feb', transactions: 920, avgOrder: 340 },
            { month: 'Mar', transactions: 1100, avgOrder: 380 },
            { month: 'Apr', transactions: 1250, avgOrder: 420 },
            { month: 'May', transactions: 980, avgOrder: 360 },
            { month: 'Jun', transactions: 890, avgOrder: 340 }
          ],
          chartType: 'line'
        },
        {
          title: 'Insight Generation',
          description: 'Automated insights: Peak season identified, price optimization suggested',
        }
      ]
    }
  ];

  const currentDemo = showcaseDemos.find(demo => demo.id === activeDemo);
  const currentStepData = currentDemo?.steps[currentStep];

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isPlaying && currentDemo) {
      interval = setInterval(() => {
        setCurrentStep(prev => {
          const nextStep = prev + 1;
          if (nextStep >= currentDemo.steps.length) {
            setIsPlaying(false);
            setCompletedSteps(new Set(Array.from({ length: currentDemo.steps.length }, (_, i) => i)));
            return prev;
          }
          setCompletedSteps(prev => new Set([...prev, prev]));
          return nextStep;
        });
      }, currentDemo.duration / currentDemo.steps.length);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, currentDemo]);

  const handlePlay = () => {
    setIsPlaying(true);
    setCurrentStep(0);
    setCompletedSteps(new Set());
  };

  const handlePause = () => {
    setIsPlaying(false);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentStep(0);
    setCompletedSteps(new Set());
  };

  const renderChart = (data: any[], type: 'bar' | 'line' | 'pie') => {
    const colors = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#00ff00'];

    switch (type) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={Object.keys(data[0] || {})[0]} />
              <YAxis />
              <Tooltip />
              <Bar dataKey={Object.keys(data[0] || {})[1]} fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        );

      case 'line':
        return (
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={Object.keys(data[0] || {})[0]} />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey={Object.keys(data[0] || {})[1]} stroke="#8884d8" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        );

      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                outerRadius={60}
                fill="#8884d8"
                dataKey={Object.keys(data[0] || {})[1]}
                label
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold">Live Feature Showcase</h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Watch BiteBase Intelligence features in action with real-time demonstrations
          and interactive examples.
        </p>
      </div>

      {/* Demo Selection */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {showcaseDemos.map((demo) => (
          <Card
            key={demo.id}
            className={`cursor-pointer transition-all hover:shadow-lg ${
              activeDemo === demo.id ? 'ring-2 ring-primary-500' : ''
            }`}
            onClick={() => {
              setActiveDemo(demo.id);
              handleReset();
            }}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg ${demo.color} flex items-center justify-center text-white`}>
                  {demo.icon}
                </div>
                <div>
                  <CardTitle className="text-lg">{demo.title}</CardTitle>
                  <CardDescription className="text-sm">{demo.description}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <Badge variant={activeDemo === demo.id ? 'default' : 'secondary'}>
                  {demo.steps.length} steps
                </Badge>
                <span className="text-sm text-muted-foreground">
                  {Math.round(demo.duration / 1000)}s demo
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Demo Controls */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">{currentDemo?.title}</h3>
              <p className="text-sm text-muted-foreground">
                Step {currentStep + 1} of {currentDemo?.steps.length}: {currentStepData?.title}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={handlePlay}
                disabled={isPlaying}
                className="flex items-center gap-2"
              >
                {isPlaying ? (
                  <>
                    <Clock className="w-4 h-4 animate-spin" />
                    Running...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    Start Demo
                  </>
                )}
              </Button>
              <Button variant="outline" onClick={handlePause} disabled={!isPlaying}>
                <Pause className="w-4 h-4" />
              </Button>
              <Button variant="outline" onClick={handleReset}>
                <RotateCcw className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Demo Visualization */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Step Progress */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Demo Steps</h3>
          <div className="space-y-3">
            {currentDemo?.steps.map((step, index) => (
              <Card
                key={index}
                className={`transition-all ${
                  index === currentStep && isPlaying
                    ? 'ring-2 ring-primary-500 bg-primary-50'
                    : completedSteps.has(index)
                    ? 'bg-green-50 border-green-200'
                    : index < currentStep
                    ? 'bg-gray-50'
                    : ''
                }`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                      completedSteps.has(index)
                        ? 'bg-green-500 text-white'
                        : index === currentStep && isPlaying
                        ? 'bg-primary-500 text-white'
                        : 'bg-gray-200 text-gray-600'
                    }`}>
                      {completedSteps.has(index) ? (
                        <CheckCircle className="w-4 h-4" />
                      ) : (
                        index + 1
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium">{step.title}</h4>
                      <p className="text-sm text-muted-foreground">{step.description}</p>
                      {index === currentStep && isPlaying && (
                        <div className="mt-2 flex items-center gap-2 text-sm text-primary-600">
                          <div className="w-2 h-2 bg-primary-600 rounded-full animate-pulse"></div>
                          Processing...
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Visualization Area */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5" />
                Current Step: {currentStepData?.title}
              </CardTitle>
              <CardDescription>{currentStepData?.description}</CardDescription>
            </CardHeader>
            <CardContent>
              {currentStepData?.data && currentStepData?.chartType ? (
                <div className="space-y-4">
                  <div className="text-center">
                    <Badge variant="outline">Live Visualization</Badge>
                  </div>
                  {renderChart(currentStepData.data, currentStepData.chartType)}
                </div>
              ) : (
                <div className="h-48 flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg">
                  <div className="text-center space-y-2">
                    {isPlaying && currentStep >= 0 ? (
                      <>
                        <div className="w-8 h-8 border-2 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                        <p className="text-sm text-muted-foreground">Processing step...</p>
                      </>
                    ) : (
                      <>
                        <Zap className="w-8 h-8 text-muted-foreground mx-auto" />
                        <p className="text-sm text-muted-foreground">Visualization will appear here</p>
                      </>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Real-time Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">2.3s</div>
                <div className="text-sm text-muted-foreground">Processing Time</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-green-600">98%</div>
                <div className="text-sm text-muted-foreground">Accuracy</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-purple-600">15K</div>
                <div className="text-sm text-muted-foreground">Data Points</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-orange-600">Live</div>
                <div className="text-sm text-muted-foreground">Status</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Demo Performance Metrics
          </CardTitle>
          <CardDescription>
            Real-time performance indicators for the current demonstration
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-4">
              <h4 className="font-medium">Processing Speed</h4>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Query Analysis</span>
                  <span>0.8s</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: '85%' }}></div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Data Retrieval</span>
                  <span>1.2s</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-green-600 h-2 rounded-full" style={{ width: '92%' }}></div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Visualization</span>
                  <span>0.3s</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-purple-600 h-2 rounded-full" style={{ width: '95%' }}></div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium">Data Quality</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <div className="text-lg font-bold text-green-600">99.2%</div>
                  <div className="text-xs text-muted-foreground">Accuracy</div>
                </div>
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="text-lg font-bold text-blue-600">15.2K</div>
                  <div className="text-xs text-muted-foreground">Records</div>
                </div>
                <div className="text-center p-3 bg-purple-50 rounded-lg">
                  <div className="text-lg font-bold text-purple-600">0.1%</div>
                  <div className="text-xs text-muted-foreground">Error Rate</div>
                </div>
                <div className="text-center p-3 bg-orange-50 rounded-lg">
                  <div className="text-lg font-bold text-orange-600">Real-time</div>
                  <div className="text-xs text-muted-foreground">Updates</div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium">User Experience</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Response Time</span>
                  <Badge variant="outline" className="bg-green-50 text-green-700">
                    Excellent
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Visualization Quality</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Interactivity</span>
                  <Badge variant="outline" className="bg-blue-50 text-blue-700">
                    High
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}