/**
 * Comprehensive Documentation System
 */

'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BookOpen, 
  Search, 
  FileText, 
  Code, 
  Lightbulb,
  ExternalLink,
  Download,
  Copy,
  CheckCircle,
  ArrowRight,
  Zap,
  Database,
  BarChart3,
  MessageSquare,
  Layout,
  Settings,
  HelpCircle,
  Star,
  Clock
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface DocumentationSection {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  category: 'getting-started' | 'features' | 'api' | 'tutorials' | 'troubleshooting';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedTime: string;
  content: React.ReactNode;
  codeExamples?: {
    title: string;
    language: string;
    code: string;
  }[];
  relatedSections?: string[];
}

export function DocumentationSystem() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const documentationSections: DocumentationSection[] = [
    {
      id: 'quick-start',
      title: 'Quick Start Guide',
      description: 'Get up and running with BiteBase Intelligence in 5 minutes',
      icon: <Zap className="w-5 h-5" />,
      category: 'getting-started',
      difficulty: 'beginner',
      estimatedTime: '5 min',
      content: (
        <div className="space-y-6">
          <div className="prose max-w-none">
            <h3>Welcome to BiteBase Intelligence</h3>
            <p>
              BiteBase Intelligence is an AI-powered analytics platform designed specifically
              for Bangkok's food and beverage industry. This guide will help you get started quickly.
            </p>

            <h4>Step 1: Understanding the Interface</h4>
            <p>
              The platform is organized into several main sections accessible through navigation tabs:
            </p>
            <ul>
              <li><strong>Overview:</strong> High-level feature summary and quick access</li>
              <li><strong>AI Workflow:</strong> Natural language to visualization pipeline</li>
              <li><strong>Analytics:</strong> 4Ps marketing framework analysis</li>
              <li><strong>Sample Data:</strong> Bangkok F&B dataset exploration</li>
              <li><strong>Workspace:</strong> Interactive dashboard builder</li>
            </ul>

            <h4>Step 2: Try Your First Query</h4>
            <p>
              Navigate to the AI Workflow section and try asking a simple question like:
            </p>
            <div className="bg-gray-100 p-4 rounded-lg font-mono text-sm">
              "Show me revenue by district for Thai restaurants"
            </div>

            <h4>Step 3: Explore the Results</h4>
            <p>
              The AI will generate an interactive visualization that you can:
            </p>
            <ul>
              <li>Hover over for detailed information</li>
              <li>Filter and customize</li>
              <li>Export to your workspace</li>
              <li>Download as image or data</li>
            </ul>
          </div>
        </div>
      ),
      relatedSections: ['ai-workflow', 'sample-data']
    },
    {
      id: 'ai-workflow',
      title: 'AI Workflow System',
      description: 'Deep dive into the natural language processing pipeline',
      icon: <MessageSquare className="w-5 h-5" />,
      category: 'features',
      difficulty: 'intermediate',
      estimatedTime: '10 min',
      content: (
        <div className="space-y-6">
          <div className="prose max-w-none">
            <h3>Understanding the AI Pipeline</h3>
            <p>
              The AI workflow transforms natural language queries into interactive visualizations
              through a sophisticated multi-step process.
            </p>

            <h4>Pipeline Steps</h4>
            <ol>
              <li><strong>Natural Language Processing:</strong> Analyzes query intent and extracts entities</li>
              <li><strong>Data Query Generation:</strong> Creates optimized database queries</li>
              <li><strong>Chart Type Selection:</strong> Recommends best visualization type</li>
              <li><strong>Component Generation:</strong> Builds interactive React components</li>
              <li><strong>Rendering:</strong> Displays results with full interactivity</li>
            </ol>

            <h4>Supported Query Types</h4>
            <ul>
              <li><strong>Aggregation:</strong> "Total revenue by district"</li>
              <li><strong>Comparison:</strong> "Compare ratings across cuisines"</li>
              <li><strong>Ranking:</strong> "Top 10 restaurants by customer count"</li>
              <li><strong>Trends:</strong> "Revenue trends over time"</li>
              <li><strong>Distribution:</strong> "Rating distribution for Thai restaurants"</li>
            </ul>
          </div>
        </div>
      ),
      codeExamples: [
        {
          title: 'Example Query Processing',
          language: 'typescript',
          code: `// Natural language input
const query = "Show me revenue by district for Thai restaurants";

// AI processing result
const processedQuery = {
  intent: 'visualization',
  metric: 'revenue',
  groupBy: 'district',
  filters: [{ field: 'cuisine', value: 'Thai' }],
  chartType: 'bar'
};

// Generated data query
const dataQuery = {
  select: ['district', 'SUM(revenue) as total_revenue'],
  from: 'transactions',
  join: 'restaurants ON transactions.restaurant_id = restaurants.id',
  where: 'restaurants.cuisine = "Thai"',
  groupBy: 'district'
};`
        }
      ],
      relatedSections: ['query-optimization', 'chart-types']
    },
    {
      id: 'sample-data',
      title: 'Bangkok F&B Dataset',
      description: 'Comprehensive guide to the sample data structure and content',
      icon: <Database className="w-5 h-5" />,
      category: 'features',
      difficulty: 'beginner',
      estimatedTime: '8 min',
      content: (
        <div className="space-y-6">
          <div className="prose max-w-none">
            <h3>Dataset Overview</h3>
            <p>
              The Bangkok F&B dataset contains realistic sample data representing the diverse
              food and beverage industry in Bangkok, Thailand.
            </p>

            <h4>Data Tables</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 not-prose">
              <div className="p-4 border rounded-lg">
                <h5 className="font-semibold mb-2">Restaurants (200+)</h5>
                <ul className="text-sm space-y-1">
                  <li>• Name, cuisine type, district</li>
                  <li>• Rating, price range, capacity</li>
                  <li>• Opening hours, contact info</li>
                  <li>• Geographic coordinates</li>
                </ul>
              </div>
              <div className="p-4 border rounded-lg">
                <h5 className="font-semibold mb-2">Menu Items (3000+)</h5>
                <ul className="text-sm space-y-1">
                  <li>• Item name (Thai & English)</li>
                  <li>• Price, category, description</li>
                  <li>• Ingredients, allergen info</li>
                  <li>• Popularity metrics</li>
                </ul>
              </div>
              <div className="p-4 border rounded-lg">
                <h5 className="font-semibold mb-2">Transactions (10K+)</h5>
                <ul className="text-sm space-y-1">
                  <li>• Order details, timestamp</li>
                  <li>• Customer demographics</li>
                  <li>• Payment method, total amount</li>
                  <li>• Weather conditions</li>
                </ul>
              </div>
              <div className="p-4 border rounded-lg">
                <h5 className="font-semibold mb-2">Reviews (2000+)</h5>
                <ul className="text-sm space-y-1">
                  <li>• Rating, review text</li>
                  <li>• Customer ID, date</li>
                  <li>• Sentiment analysis</li>
                  <li>• Response from restaurant</li>
                </ul>
              </div>
            </div>

            <h4>Key Features</h4>
            <ul>
              <li><strong>Authentic Bangkok Data:</strong> Real districts, street names, and cultural context</li>
              <li><strong>Seasonal Patterns:</strong> Weather effects, festivals, and tourism cycles</li>
              <li><strong>Multi-language:</strong> Thai and English names and descriptions</li>
              <li><strong>Realistic Relationships:</strong> Proper foreign keys and data consistency</li>
            </ul>
          </div>
        </div>
      ),
      codeExamples: [
        {
          title: 'Data Structure Example',
          language: 'typescript',
          code: `interface Restaurant {
  id: string;
  name: string;
  nameEn: string;
  nameTh: string;
  cuisine: CuisineType;
  district: BangkokDistrict;
  rating: number;
  priceRange: 1 | 2 | 3 | 4;
  coordinates: [number, number];
  capacity: number;
  openingHours: string;
}

interface Transaction {
  id: string;
  restaurantId: string;
  customerId: string;
  items: OrderItem[];
  totalAmount: number;
  timestamp: Date;
  paymentMethod: PaymentMethod;
  weather: WeatherCondition;
}`
        }
      ],
      relatedSections: ['data-filtering', 'export-options']
    },
    {
      id: 'analytics-framework',
      title: '4Ps Analytics Framework',
      description: 'Marketing mix analysis for restaurant performance optimization',
      icon: <BarChart3 className="w-5 h-5" />,
      category: 'features',
      difficulty: 'intermediate',
      estimatedTime: '15 min',
      content: (
        <div className="space-y-6">
          <div className="prose max-w-none">
            <h3>The 4Ps Marketing Framework</h3>
            <p>
              The 4Ps framework analyzes the marketing mix through four key dimensions:
              Product, Place, Price, and Promotion.
            </p>

            <h4>Product Analysis</h4>
            <p>Evaluate menu performance, customer satisfaction, and product mix optimization:</p>
            <ul>
              <li>Menu item popularity and profitability</li>
              <li>Customer ratings and review sentiment</li>
              <li>Seasonal menu performance</li>
              <li>Cross-selling opportunities</li>
            </ul>

            <h4>Place Analysis</h4>
            <p>Understand location factors and geographic performance:</p>
            <ul>
              <li>District-wise revenue distribution</li>
              <li>Foot traffic and accessibility analysis</li>
              <li>Competitive landscape by location</li>
              <li>Tourism vs local customer patterns</li>
            </ul>

            <h4>Price Analysis</h4>
            <p>Optimize pricing strategy and revenue management:</p>
            <ul>
              <li>Price elasticity analysis</li>
              <li>Revenue per customer trends</li>
              <li>Competitive pricing insights</li>
              <li>Value perception metrics</li>
            </ul>

            <h4>Promotion Analysis</h4>
            <p>Measure marketing effectiveness and customer acquisition:</p>
            <ul>
              <li>Customer acquisition cost and lifetime value</li>
              <li>Seasonal promotion effectiveness</li>
              <li>Social media and review impact</li>
              <li>Loyalty program performance</li>
            </ul>
          </div>
        </div>
      ),
      relatedSections: ['dashboard-creation', 'kpi-tracking']
    },
    {
      id: 'workspace-builder',
      title: 'Interactive Workspace',
      description: 'Build custom dashboards with drag-and-drop components',
      icon: <Layout className="w-5 h-5" />,
      category: 'features',
      difficulty: 'intermediate',
      estimatedTime: '12 min',
      content: (
        <div className="space-y-6">
          <div className="prose max-w-none">
            <h3>Workspace Overview</h3>
            <p>
              The interactive workspace allows you to build custom dashboards by combining
              AI-generated visualizations with manual components.
            </p>

            <h4>Key Features</h4>
            <ul>
              <li><strong>Drag & Drop:</strong> Easily arrange components on your canvas</li>
              <li><strong>Real-time Sync:</strong> Changes sync across chat and workspace</li>
              <li><strong>Export Options:</strong> Save as PDF, PNG, or share links</li>
              <li><strong>Collaboration:</strong> Share workspaces with team members</li>
            </ul>

            <h4>Component Types</h4>
            <ul>
              <li><strong>Charts:</strong> Bar, line, pie, scatter, and more</li>
              <li><strong>KPI Cards:</strong> Key metrics with trend indicators</li>
              <li><strong>Tables:</strong> Sortable data tables with filtering</li>
              <li><strong>Maps:</strong> Geographic visualizations</li>
              <li><strong>Text:</strong> Notes, insights, and annotations</li>
            </ul>
          </div>
        </div>
      ),
      relatedSections: ['component-library', 'sharing-options']
    }
  ];

  const categories = [
    { id: 'all', label: 'All Sections', count: documentationSections.length },
    { id: 'getting-started', label: 'Getting Started', count: documentationSections.filter(s => s.category === 'getting-started').length },
    { id: 'features', label: 'Features', count: documentationSections.filter(s => s.category === 'features').length },
    { id: 'api', label: 'API Reference', count: documentationSections.filter(s => s.category === 'api').length },
    { id: 'tutorials', label: 'Tutorials', count: documentationSections.filter(s => s.category === 'tutorials').length },
    { id: 'troubleshooting', label: 'Troubleshooting', count: documentationSections.filter(s => s.category === 'troubleshooting').length }
  ];

  const filteredSections = documentationSections.filter(section => {
    const matchesSearch = searchQuery === '' ||
      section.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      section.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === 'all' || section.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const handleCopyCode = (code: string, title: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(title);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const getDifficultyColor = (difficulty: DocumentationSection['difficulty']) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold">Documentation & User Guides</h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Comprehensive guides, tutorials, and reference materials to help you master BiteBase Intelligence
        </p>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search documentation..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.id ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedCategory(category.id)}
                  className="flex items-center gap-2"
                >
                  {category.label}
                  <Badge variant="secondary" className="text-xs">
                    {category.count}
                  </Badge>
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Documentation Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Section List */}
        <div className="lg:col-span-1 space-y-4">
          <h3 className="text-lg font-semibold">Sections ({filteredSections.length})</h3>
          <div className="space-y-2">
            {filteredSections.map((section) => (
              <Card key={section.id} className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center text-primary-600">
                      {section.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium truncate">{section.title}</h4>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {section.description}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge className={getDifficultyColor(section.difficulty)}>
                          {section.difficulty}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          <Clock className="w-3 h-3 mr-1" />
                          {section.estimatedTime}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Content Area */}
        <div className="lg:col-span-2">
          {filteredSections.length > 0 ? (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center text-primary-600">
                      {filteredSections[0].icon}
                    </div>
                    <div>
                      <CardTitle>{filteredSections[0].title}</CardTitle>
                      <CardDescription>{filteredSections[0].description}</CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={getDifficultyColor(filteredSections[0].difficulty)}>
                      {filteredSections[0].difficulty}
                    </Badge>
                    <Badge variant="outline">
                      <Clock className="w-3 h-3 mr-1" />
                      {filteredSections[0].estimatedTime}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Main Content */}
                <div>
                  {filteredSections[0].content}
                </div>

                {/* Code Examples */}
                {filteredSections[0].codeExamples && filteredSections[0].codeExamples.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="text-lg font-semibold flex items-center gap-2">
                      <Code className="w-5 h-5" />
                      Code Examples
                    </h4>
                    {filteredSections[0].codeExamples.map((example, index) => (
                      <Card key={index}>
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-base">{example.title}</CardTitle>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleCopyCode(example.code, example.title)}
                            >
                              {copiedCode === example.title ? (
                                <CheckCircle className="w-4 h-4" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </Button>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                            <code>{example.code}</code>
                          </pre>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}

                {/* Related Sections */}
                {filteredSections[0].relatedSections && filteredSections[0].relatedSections.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="text-lg font-semibold flex items-center gap-2">
                      <ArrowRight className="w-5 h-5" />
                      Related Sections
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {filteredSections[0].relatedSections.map((relatedId) => {
                        const relatedSection = documentationSections.find(s => s.id === relatedId);
                        if (!relatedSection) return null;

                        return (
                          <Button
                            key={relatedId}
                            variant="outline"
                            className="justify-start h-auto p-3"
                          >
                            <div className="flex items-center gap-3">
                              {relatedSection.icon}
                              <div className="text-left">
                                <div className="font-medium">{relatedSection.title}</div>
                                <div className="text-xs text-muted-foreground">
                                  {relatedSection.estimatedTime} read
                                </div>
                              </div>
                            </div>
                          </Button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <HelpCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No documentation found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search terms or category filters
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5" />
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button variant="outline" className="h-auto p-4 justify-start">
              <div className="flex items-center gap-3">
                <Download className="w-5 h-5" />
                <div className="text-left">
                  <div className="font-medium">Download PDF Guide</div>
                  <div className="text-xs text-muted-foreground">Complete documentation</div>
                </div>
              </div>
            </Button>

            <Button variant="outline" className="h-auto p-4 justify-start">
              <div className="flex items-center gap-3">
                <ExternalLink className="w-5 h-5" />
                <div className="text-left">
                  <div className="font-medium">API Reference</div>
                  <div className="text-xs text-muted-foreground">Technical documentation</div>
                </div>
              </div>
            </Button>

            <Button variant="outline" className="h-auto p-4 justify-start">
              <div className="flex items-center gap-3">
                <MessageSquare className="w-5 h-5" />
                <div className="text-left">
                  <div className="font-medium">Get Support</div>
                  <div className="text-xs text-muted-foreground">Contact our team</div>
                </div>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}