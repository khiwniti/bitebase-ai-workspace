/**
 * Tutorial Content for BiteBase Intelligence
 */

import React from 'react';
import { Tutorial } from '@/components/demo/InteractiveTutorial';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  MessageSquare, 
  BarChart3, 
  Database, 
  Layout, 
  Sparkles,
  ArrowRight,
  Target,
  TrendingUp,
  CheckCircle,
  Circle
} from 'lucide-react';

export const tutorials: Tutorial[] = [
  {
    id: 'getting-started',
    title: 'Getting Started with BiteBase Intelligence',
    description: 'Learn the basics of navigating and using the platform',
    category: 'Basics',
    difficulty: 'beginner',
    estimatedTime: '5',
    prerequisites: [],
    learningObjectives: [
      'Understand the main interface layout',
      'Navigate between different sections',
      'Access sample data and features',
      'Understand the core concepts'
    ],
    steps: [
      {
        id: 'welcome',
        title: 'Welcome to BiteBase Intelligence',
        description: 'Overview of the platform and its capabilities',
        content: (
          <div className="space-y-6">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center mx-auto">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold">Welcome to BiteBase Intelligence!</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                BiteBase Intelligence is an AI-powered analytics platform designed specifically 
                for Bangkok's food and beverage industry.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-blue-600" />
                    AI Chat Interface
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Ask questions in natural language and get instant visualizations
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-green-600" />
                    4Ps Analytics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Comprehensive marketing analysis framework for restaurants
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Database className="w-5 h-5 text-purple-600" />
                    Sample Data
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Rich Bangkok F&B dataset with restaurants, menus, and transactions
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Layout className="w-5 h-5 text-orange-600" />
                    Interactive Workspace
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Build custom dashboards with drag-and-drop components
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        ),
        tips: [
          'Take your time to explore each feature',
          'All data is sample data - feel free to experiment',
          'Use the navigation tabs to switch between sections'
        ]
      },
      {
        id: 'navigation',
        title: 'Platform Navigation',
        description: 'Learn how to navigate between different sections',
        content: (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold">Main Navigation</h3>
            <p className="text-muted-foreground">
              The platform is organized into several main sections, each accessible through the navigation tabs.
            </p>
            
            <div className="space-y-4">
              <div className="p-4 border rounded-lg">
                <h4 className="font-medium mb-2">Overview Tab</h4>
                <p className="text-sm text-muted-foreground">
                  Get a high-level view of all features and capabilities. This is your starting point.
                </p>
              </div>
              
              <div className="p-4 border rounded-lg">
                <h4 className="font-medium mb-2">AI Workflow Tab</h4>
                <p className="text-sm text-muted-foreground">
                  Experience the complete AI-powered workflow from query to visualization.
                </p>
              </div>
              
              <div className="p-4 border rounded-lg">
                <h4 className="font-medium mb-2">Analytics Tab</h4>
                <p className="text-sm text-muted-foreground">
                  Explore the 4Ps marketing analytics framework with real data insights.
                </p>
              </div>
              
              <div className="p-4 border rounded-lg">
                <h4 className="font-medium mb-2">Sample Data Tab</h4>
                <p className="text-sm text-muted-foreground">
                  Browse and manage the Bangkok F&B sample dataset.
                </p>
              </div>
            </div>
          </div>
        ),
        action: {
          type: 'click',
          target: 'navigation-tabs',
          instruction: 'Click on different tabs to explore each section'
        },
        tips: [
          'Each tab represents a major feature area',
          'You can switch between tabs at any time',
          'Your progress is saved as you navigate'
        ]
      },
      {
        id: 'completion',
        title: 'Tutorial Complete!',
        description: 'You\'re ready to explore BiteBase Intelligence',
        content: (
          <div className="space-y-6 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <Target className="w-8 h-8 text-green-600" />
            </div>
            
            <div className="space-y-2">
              <h3 className="text-2xl font-bold">Congratulations!</h3>
              <p className="text-muted-foreground">
                You've completed the getting started tutorial. You now know the basics 
                of navigating and using BiteBase Intelligence.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-md mx-auto">
              <Card className="p-4">
                <h4 className="font-medium mb-2">What's Next?</h4>
                <ul className="space-y-1 text-sm text-muted-foreground text-left">
                  <li>• Explore the AI Workflow tutorial</li>
                  <li>• Try the 4Ps Analytics framework</li>
                  <li>• Build your own workspace</li>
                </ul>
              </Card>
              
              <Card className="p-4">
                <h4 className="font-medium mb-2">Need Help?</h4>
                <ul className="space-y-1 text-sm text-muted-foreground text-left">
                  <li>• Check the documentation</li>
                  <li>• Try other tutorials</li>
                  <li>• Experiment with sample data</li>
                </ul>
              </Card>
            </div>
            
            <Button className="mx-auto">
              <TrendingUp className="w-4 h-4 mr-2" />
              Continue Learning
            </Button>
          </div>
        ),
        tips: [
          'You can always return to this tutorial',
          'Try exploring different features at your own pace',
          'The sample data is safe to experiment with'
        ]
      }
    ]
  },
  
  {
    id: 'ai-workflow',
    title: 'Master the AI Workflow',
    description: 'Learn how to use natural language to generate visualizations',
    category: 'AI Features',
    difficulty: 'intermediate',
    estimatedTime: '10',
    prerequisites: ['Basic platform navigation'],
    learningObjectives: [
      'Understand natural language processing',
      'Learn query optimization techniques',
      'Master chart type selection',
      'Integrate results into workspace'
    ],
    steps: [
      {
        id: 'ai-intro',
        title: 'Understanding AI Workflow',
        description: 'Learn how the AI processes your queries',
        content: (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold">AI-Powered Analytics Pipeline</h3>
            <p className="text-muted-foreground">
              BiteBase Intelligence uses advanced AI to transform your natural language questions 
              into meaningful visualizations. Here's how it works:
            </p>
            
            <div className="space-y-4">
              <div className="flex items-start gap-4 p-4 border rounded-lg">
                <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-bold">
                  1
                </div>
                <div>
                  <h4 className="font-medium">Natural Language Processing</h4>
                  <p className="text-sm text-muted-foreground">
                    AI analyzes your question to understand intent, entities, and context
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-4 p-4 border rounded-lg">
                <div className="w-8 h-8 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-sm font-bold">
                  2
                </div>
                <div>
                  <h4 className="font-medium">Data Query Generation</h4>
                  <p className="text-sm text-muted-foreground">
                    System generates optimized queries to fetch relevant data
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-4 p-4 border rounded-lg">
                <div className="w-8 h-8 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center text-sm font-bold">
                  3
                </div>
                <div>
                  <h4 className="font-medium">Chart Type Selection</h4>
                  <p className="text-sm text-muted-foreground">
                    AI recommends the best visualization type for your data
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-4 p-4 border rounded-lg">
                <div className="w-8 h-8 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-sm font-bold">
                  4
                </div>
                <div>
                  <h4 className="font-medium">Component Generation</h4>
                  <p className="text-sm text-muted-foreground">
                    Interactive React components are generated and rendered
                  </p>
                </div>
              </div>
            </div>
          </div>
        ),
        tips: [
          'The AI learns from context and previous queries',
          'More specific questions yield better results',
          'You can refine queries based on initial results'
        ]
      }
    ]
  },
  
  {
    id: 'analytics-framework',
    title: '4Ps Analytics Deep Dive',
    description: 'Master the marketing analytics framework',
    category: 'Analytics',
    difficulty: 'intermediate',
    estimatedTime: '15',
    prerequisites: ['Basic platform navigation', 'Understanding sample data'],
    learningObjectives: [
      'Understand the 4Ps marketing framework',
      'Analyze product performance metrics',
      'Evaluate place and location factors',
      'Optimize pricing strategies',
      'Measure promotion effectiveness'
    ],
    steps: [
      {
        id: 'framework-intro',
        title: 'Introduction to 4Ps Framework',
        description: 'Understanding Product, Place, Price, Promotion',
        content: (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold">The 4Ps of Marketing</h3>
            <p className="text-muted-foreground">
              The 4Ps framework helps restaurants analyze and optimize their marketing mix 
              for better business performance.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="p-4">
                <h4 className="font-medium text-blue-600 mb-2 flex items-center gap-2">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-sm">P</div>
                  Product
                </h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Menu items, food quality, variety, and customer satisfaction
                </p>
                <ul className="text-xs space-y-1">
                  <li>• Menu performance analysis</li>
                  <li>• Customer ratings and reviews</li>
                  <li>• Popular items identification</li>
                </ul>
              </Card>
              
              <Card className="p-4">
                <h4 className="font-medium text-green-600 mb-2 flex items-center gap-2">
                  <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center text-sm">P</div>
                  Place
                </h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Location, distribution, and geographic factors
                </p>
                <ul className="text-xs space-y-1">
                  <li>• District performance comparison</li>
                  <li>• Location accessibility analysis</li>
                  <li>• Geographic revenue distribution</li>
                </ul>
              </Card>
              
              <Card className="p-4">
                <h4 className="font-medium text-purple-600 mb-2 flex items-center gap-2">
                  <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center text-sm">P</div>
                  Price
                </h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Pricing strategy, value perception, and revenue optimization
                </p>
                <ul className="text-xs space-y-1">
                  <li>• Price point analysis</li>
                  <li>• Revenue per customer</li>
                  <li>• Competitive pricing insights</li>
                </ul>
              </Card>
              
              <Card className="p-4">
                <h4 className="font-medium text-orange-600 mb-2 flex items-center gap-2">
                  <div className="w-6 h-6 bg-orange-100 rounded-full flex items-center justify-center text-sm">P</div>
                  Promotion
                </h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Marketing activities, customer acquisition, and retention
                </p>
                <ul className="text-xs space-y-1">
                  <li>• Customer acquisition trends</li>
                  <li>• Seasonal promotion effects</li>
                  <li>• Marketing ROI analysis</li>
                </ul>
              </Card>
            </div>
          </div>
        ),
        tips: [
          'Each P represents a key business lever',
          'Analyze all 4Ps together for comprehensive insights',
          'Use Bangkok-specific data for local relevance'
        ]
      }
    ]
  },
  
  {
    id: 'data-management',
    title: 'Working with Bangkok F&B Data',
    description: 'Learn to navigate and utilize the sample dataset',
    category: 'Data',
    difficulty: 'beginner',
    estimatedTime: '8',
    prerequisites: [],
    learningObjectives: [
      'Navigate the sample dataset',
      'Understand data structure and relationships',
      'Filter and search data effectively',
      'Export and work with subsets'
    ],
    steps: [
      {
        id: 'data-overview',
        title: 'Dataset Overview',
        description: 'Understanding the Bangkok F&B sample data',
        content: (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold">Bangkok F&B Sample Dataset</h3>
            <p className="text-muted-foreground">
              Comprehensive dataset representing Bangkok's diverse food and beverage industry
            </p>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 border rounded-lg">
                <Database className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <div className="text-2xl font-bold">200+</div>
                <div className="text-sm text-muted-foreground">Restaurants</div>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <BarChart3 className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <div className="text-2xl font-bold">3K+</div>
                <div className="text-sm text-muted-foreground">Menu Items</div>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <TrendingUp className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                <div className="text-2xl font-bold">10K+</div>
                <div className="text-sm text-muted-foreground">Transactions</div>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <MessageSquare className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                <div className="text-2xl font-bold">2K+</div>
                <div className="text-sm text-muted-foreground">Reviews</div>
              </div>
            </div>
          </div>
        )
      }
    ]
  }
];