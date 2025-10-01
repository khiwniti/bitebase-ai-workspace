/**
 * Comprehensive BiteBase Intelligence Demo Application
 */

'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Sparkles, 
  Database, 
  BarChart3, 
  MessageSquare, 
  Layout, 
  Target,
  Play,
  BookOpen,
  Zap,
  Globe,
  Users,
  TrendingUp,
  ArrowRight,
  CheckCircle,
  Star,
  FileText
} from 'lucide-react';
import { AIWorkflowDemo } from '@/components/demo/AIWorkflowDemo';
import { SampleDataDemo } from '@/components/demo/SampleDataDemo';
import { GenerativeUIDemo } from '@/components/generative-ui/GenerativeUIDemo';
import { IntegratedAIWorkspace } from '@/components/workspace/IntegratedAIWorkspace';
import { FourPsDashboard } from '@/components/analytics/FourPsDashboard';
import { DocumentationSystem } from '@/components/demo/DocumentationSystem';
import { TutorialManager } from '@/components/demo/InteractiveTutorial';
import { useSampleData } from '@/lib/data/hooks';
import { tutorials } from '@/lib/tutorials/tutorial-content';

export default function DemoPage() {
  const [activeDemo, setActiveDemo] = useState('overview');
  const [tutorialStep, setTutorialStep] = useState(0);
  
  const { data: sampleData, loading: dataLoading } = useSampleData({
    preset: 'medium',
    autoGenerate: true
  });

  const features = [
    {
      id: 'ai-workflow',
      title: 'AI-Powered Workflow',
      description: 'Natural language to visualization pipeline with intelligent chart recommendations',
      icon: <Sparkles className="w-6 h-6" />,
      color: 'bg-gradient-to-br from-purple-500 to-pink-500',
      status: 'completed',
      capabilities: [
        'Natural language query processing',
        'Intelligent chart type selection',
        'Real-time component generation',
        'Context-aware recommendations'
      ]
    },
    {
      id: 'sample-data',
      title: 'Bangkok F&B Dataset',
      description: 'Comprehensive sample data with restaurants, menus, transactions, and reviews',
      icon: <Database className="w-6 h-6" />,
      color: 'bg-gradient-to-br from-blue-500 to-cyan-500',
      status: 'completed',
      capabilities: [
        'Realistic Bangkok restaurant data',
        'Seasonal and weather patterns',
        'Multi-language support (Thai/English)',
        'Cultural authenticity'
      ]
    },
    {
      id: 'analytics',
      title: '4Ps Analytics Framework',
      description: 'Product, Place, Price, Promotion analysis for Bangkok F&B industry',
      icon: <BarChart3 className="w-6 h-6" />,
      color: 'bg-gradient-to-br from-green-500 to-emerald-500',
      status: 'completed',
      capabilities: [
        'Menu performance analysis',
        'Geographic distribution insights',
        'Revenue optimization',
        'Customer segmentation'
      ]
    },
    {
      id: 'chat-interface',
      title: 'AI Chat Interface',
      description: 'Conversational interface with automatic visualization generation',
      icon: <MessageSquare className="w-6 h-6" />,
      color: 'bg-gradient-to-br from-orange-500 to-red-500',
      status: 'completed',
      capabilities: [
        'Natural language understanding',
        'Context-aware responses',
        'Automatic chart generation',
        'Multi-turn conversations'
      ]
    },
    {
      id: 'workspace',
      title: 'Interactive Workspace',
      description: 'Collaborative workspace with drag-and-drop component management',
      icon: <Layout className="w-6 h-6" />,
      color: 'bg-gradient-to-br from-indigo-500 to-purple-500',
      status: 'completed',
      capabilities: [
        'Drag-and-drop interface',
        'Real-time synchronization',
        'Component management',
        'Export capabilities'
      ]
    },
    {
      id: 'generative-ui',
      title: 'Generative UI Pipeline',
      description: 'Advanced pipeline for generating interactive UI components from text',
      icon: <Zap className="w-6 h-6" />,
      color: 'bg-gradient-to-br from-yellow-500 to-orange-500',
      status: 'completed',
      capabilities: [
        'Component specification generation',
        'Chart type recommendation',
        'Data query generation',
        'React component rendering'
      ]
    }
  ];

  const stats = {
    totalFeatures: features.length,
    completedFeatures: features.filter(f => f.status === 'completed').length,
    totalCapabilities: features.reduce((sum, f) => sum + f.capabilities.length, 0),
    demoComponents: 6
  };

  const handleTutorialComplete = (tutorialId: string) => {
    console.log('Tutorial completed:', tutorialId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary-600 to-secondary-600 text-white">
        <div className="max-w-7xl mx-auto px-6 py-16">
          <div className="text-center space-y-6">
            <div className="flex items-center justify-center gap-3">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <h1 className="text-4xl md:text-6xl font-bold">
                BiteBase Intelligence
              </h1>
            </div>
            <p className="text-xl md:text-2xl text-white/90 max-w-3xl mx-auto">
              AI-Powered Bangkok F&B Analytics Platform
            </p>
            <p className="text-lg text-white/80 max-w-2xl mx-auto">
              Experience the future of restaurant analytics with natural language processing, 
              intelligent visualizations, and comprehensive 4Ps marketing framework.
            </p>
            
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto mt-8">
              <div className="text-center">
                <div className="text-3xl font-bold">{stats.completedFeatures}</div>
                <div className="text-sm text-white/80">Features</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold">{stats.totalCapabilities}</div>
                <div className="text-sm text-white/80">Capabilities</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold">{stats.demoComponents}</div>
                <div className="text-sm text-white/80">Components</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold">100%</div>
                <div className="text-sm text-white/80">Complete</div>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-4 mt-8">
              <Button 
                size="lg" 
                className="bg-white text-primary-600 hover:bg-white/90"
                onClick={() => setActiveDemo('ai-workflow')}
              >
                <Play className="w-5 h-5 mr-2" />
                Try Live Demo
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="border-white text-white hover:bg-white/10"
                onClick={() => setActiveDemo('tutorials')}
              >
                <BookOpen className="w-5 h-5 mr-2" />
                View Tutorials
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <Tabs value={activeDemo} onValueChange={setActiveDemo}>
          <TabsList className="grid w-full grid-cols-4 lg:grid-cols-7 mb-8">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="ai-workflow">AI Workflow</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="data">Sample Data</TabsTrigger>
            <TabsTrigger value="workspace">Workspace</TabsTrigger>
            <TabsTrigger value="tutorials">Tutorials</TabsTrigger>
            <TabsTrigger value="docs">Documentation</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-8">
            {/* Feature Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature) => (
                <Card key={feature.id} className="hover:shadow-lg transition-shadow cursor-pointer group"
                      onClick={() => setActiveDemo(feature.id)}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className={`w-12 h-12 rounded-lg ${feature.color} flex items-center justify-center text-white`}>
                        {feature.icon}
                      </div>
                      <Badge variant={feature.status === 'completed' ? 'default' : 'secondary'}>
                        {feature.status === 'completed' ? (
                          <><CheckCircle className="w-3 h-3 mr-1" /> Complete</>
                        ) : (
                          'In Progress'
                        )}
                      </Badge>
                    </div>
                    <CardTitle className="group-hover:text-primary-600 transition-colors">
                      {feature.title}
                    </CardTitle>
                    <CardDescription>{feature.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {feature.capabilities.map((capability, index) => (
                        <div key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
                          <CheckCircle className="w-3 h-3 text-green-500" />
                          {capability}
                        </div>
                      ))}
                    </div>
                    <Button variant="ghost" className="w-full mt-4 group-hover:bg-primary-50">
                      Explore Feature
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Quick Start Guide */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5" />
                  Quick Start Guide
                </CardTitle>
                <CardDescription>
                  Get up and running with BiteBase Intelligence in minutes
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="text-center p-4 border rounded-lg">
                    <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-2">
                      1
                    </div>
                    <h4 className="font-medium mb-1">Load Sample Data</h4>
                    <p className="text-sm text-muted-foreground">Start with Bangkok F&B dataset</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="w-8 h-8 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-2">
                      2
                    </div>
                    <h4 className="font-medium mb-1">Try AI Chat</h4>
                    <p className="text-sm text-muted-foreground">Ask questions in natural language</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="w-8 h-8 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mx-auto mb-2">
                      3
                    </div>
                    <h4 className="font-medium mb-1">Explore Analytics</h4>
                    <p className="text-sm text-muted-foreground">Dive into 4Ps framework</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="w-8 h-8 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-2">
                      4
                    </div>
                    <h4 className="font-medium mb-1">Build Workspace</h4>
                    <p className="text-sm text-muted-foreground">Create interactive dashboards</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Technology Stack */}
            <Card>
              <CardHeader>
                <CardTitle>Technology Stack</CardTitle>
                <CardDescription>Built with modern technologies for performance and scalability</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                      <Globe className="w-6 h-6 text-blue-600" />
                    </div>
                    <h4 className="font-medium">Next.js 14</h4>
                    <p className="text-sm text-muted-foreground">React Framework</p>
                  </div>
                  <div className="text-center">
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                      <Zap className="w-6 h-6 text-purple-600" />
                    </div>
                    <h4 className="font-medium">TypeScript</h4>
                    <p className="text-sm text-muted-foreground">Type Safety</p>
                  </div>
                  <div className="text-center">
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                      <BarChart3 className="w-6 h-6 text-green-600" />
                    </div>
                    <h4 className="font-medium">Recharts</h4>
                    <p className="text-sm text-muted-foreground">Visualizations</p>
                  </div>
                  <div className="text-center">
                    <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                      <Users className="w-6 h-6 text-orange-600" />
                    </div>
                    <h4 className="font-medium">Tailwind CSS</h4>
                    <p className="text-sm text-muted-foreground">Styling</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* AI Workflow Tab */}
          <TabsContent value="ai-workflow">
            <AIWorkflowDemo />
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics">
            {sampleData && !dataLoading ? (
              <FourPsDashboard
                restaurants={sampleData.restaurants}
                menuItems={sampleData.menuItems}
                transactions={sampleData.transactions}
                reviews={sampleData.reviews}
              />
            ) : (
              <div className="text-center py-12">
                <div className="animate-spin w-8 h-8 border-2 border-primary-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading analytics data...</p>
              </div>
            )}
          </TabsContent>

          {/* Sample Data Tab */}
          <TabsContent value="data">
            <SampleDataDemo />
          </TabsContent>

          {/* Workspace Tab */}
          <TabsContent value="workspace">
            <div className="h-[800px] border rounded-lg overflow-hidden">
              <IntegratedAIWorkspace />
            </div>
          </TabsContent>

          {/* Tutorials Tab */}
          <TabsContent value="tutorials">
            <TutorialManager 
              tutorials={tutorials}
              onTutorialComplete={handleTutorialComplete}
            />
          </TabsContent>

          {/* Documentation Tab */}
          <TabsContent value="docs">
            <DocumentationSystem />
          </TabsContent>
        </Tabs>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-6 h-6" />
                <span className="text-xl font-bold">BiteBase Intelligence</span>
              </div>
              <p className="text-gray-400 text-sm">
                AI-powered analytics platform for Bangkok's F&B industry. 
                Transform your restaurant data into actionable insights.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Features</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>AI Workflow</li>
                <li>4Ps Analytics</li>
                <li>Sample Data</li>
                <li>Interactive Workspace</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Resources</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>Documentation</li>
                <li>Tutorials</li>
                <li>API Reference</li>
                <li>Support</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Technology</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>Next.js 14</li>
                <li>TypeScript</li>
                <li>Tailwind CSS</li>
                <li>Recharts</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2024 BiteBase Intelligence. Built for Bangkok F&B industry analysis.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}