/**
 * AI Workflow Demo Component
 */

'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Sparkles, 
  MessageSquare, 
  BarChart3, 
  Database,
  Play,
  Pause,
  RotateCcw,
  ArrowRight,
  CheckCircle,
  Clock,
  Zap,
  Brain,
  Target
} from 'lucide-react';
import { ChatGenerativeUI } from '@/components/generative-ui/ChatGenerativeUI';
import { GenerativeUIDemo } from '@/components/generative-ui/GenerativeUIDemo';

export function AIWorkflowDemo() {
  const [activeStep, setActiveStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());

  const workflowSteps = [
    {
      id: 'input',
      title: 'Natural Language Input',
      description: 'User asks a question in plain English',
      icon: <MessageSquare className="w-5 h-5" />,
      color: 'bg-blue-500',
      example: 'Show me revenue by district for Thai restaurants',
      duration: 2000
    },
    {
      id: 'processing',
      title: 'AI Processing',
      description: 'System analyzes intent and extracts entities',
      icon: <Brain className="w-5 h-5" />,
      color: 'bg-purple-500',
      example: 'Intent: visualization, Metric: revenue, Group: district, Filter: Thai cuisine',
      duration: 3000
    },
    {
      id: 'query',
      title: 'Data Query Generation',
      description: 'Generates optimized database queries',
      icon: <Database className="w-5 h-5" />,
      color: 'bg-green-500',
      example: 'SELECT district, SUM(revenue) FROM transactions WHERE cuisine = \"Thai\" GROUP BY district',
      duration: 1500
    },
    {
      id: 'chart',
      title: 'Chart Type Selection',
      description: 'AI recommends best visualization type',
      icon: <BarChart3 className="w-5 h-5" />,
      color: 'bg-orange-500',
      example: 'Recommended: Bar Chart (categorical data with numeric values)',
      duration: 1000
    },
    {
      id: 'render',
      title: 'Component Generation',
      description: 'Creates interactive React component',
      icon: <Zap className="w-5 h-5" />,
      color: 'bg-red-500',
      example: 'Generated: ResponsiveBarChart with district labels and revenue data',
      duration: 2000
    },
    {
      id: 'result',
      title: 'Interactive Result',
      description: 'User can interact with the visualization',
      icon: <Target className="w-5 h-5" />,
      color: 'bg-indigo-500',
      example: 'Interactive chart with hover effects, filtering, and export options',
      duration: 1000
    }
  ];

  const sampleQueries = [
    {
      category: 'Revenue Analysis',
      queries: [
        'Show me revenue by district',
        'Compare monthly revenue trends',
        'What are the top performing restaurants by revenue?'
      ]
    },
    {
      category: 'Customer Insights',
      queries: [
        'Customer count by cuisine type',
        'Average rating distribution',
        'Peak hours analysis'
      ]
    },
    {
      category: 'Menu Performance',
      queries: [
        'Most popular menu items',
        'Price vs popularity correlation',
        'Seasonal menu trends'
      ]
    },
    {
      category: 'Geographic Analysis',
      queries: [
        'Restaurant density by district',
        'Revenue per square kilometer',
        'Tourist vs local customer patterns'
      ]
    }
  ];

  const handlePlayWorkflow = () => {
    setIsPlaying(true);
    setActiveStep(0);
    setCompletedSteps(new Set());
    
    const runStep = (stepIndex: number) => {
      if (stepIndex >= workflowSteps.length) {
        setIsPlaying(false);
        return;
      }
      
      setActiveStep(stepIndex);
      
      setTimeout(() => {
        setCompletedSteps(prev => new Set([...prev, stepIndex]));
        runStep(stepIndex + 1);
      }, workflowSteps[stepIndex].duration);
    };
    
    runStep(0);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setActiveStep(0);
    setCompletedSteps(new Set());
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold">AI-Powered Workflow Demo</h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Experience how natural language queries are transformed into interactive visualizations 
          through our advanced AI pipeline.
        </p>
      </div>

      <Tabs defaultValue="workflow" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="workflow">Workflow Visualization</TabsTrigger>
          <TabsTrigger value="interactive">Interactive Demo</TabsTrigger>
          <TabsTrigger value="examples">Query Examples</TabsTrigger>
        </TabsList>

        {/* Workflow Visualization Tab */}
        <TabsContent value="workflow" className="space-y-6">
          {/* Controls */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold">Workflow Animation</h3>
                  <p className="text-sm text-muted-foreground">
                    Watch how the AI processes your query step by step
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button 
                    onClick={handlePlayWorkflow} 
                    disabled={isPlaying}
                    className="flex items-center gap-2"
                  >
                    {isPlaying ? (
                      <>
                        <Clock className="w-4 h-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4" />
                        Start Demo
                      </>
                    )}
                  </Button>
                  <Button variant="outline" onClick={handleReset}>
                    <RotateCcw className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Workflow Steps */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {workflowSteps.map((step, index) => (
              <Card 
                key={step.id} 
                className={`transition-all duration-500 ${
                  activeStep === index && isPlaying
                    ? 'ring-2 ring-primary-500 shadow-lg scale-105'
                    : completedSteps.has(index)
                    ? 'bg-green-50 border-green-200'
                    : ''
                }`}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className={`w-10 h-10 rounded-full ${step.color} flex items-center justify-center text-white`}>
                      {completedSteps.has(index) ? (
                        <CheckCircle className="w-5 h-5" />
                      ) : (
                        step.icon
                      )}
                    </div>
                    <Badge variant={activeStep === index && isPlaying ? 'default' : 'secondary'}>
                      Step {index + 1}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg">{step.title}</CardTitle>
                  <CardDescription>{step.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm font-mono text-gray-700">
                      {step.example}
                    </p>
                  </div>
                  {activeStep === index && isPlaying && (
                    <div className="mt-3">
                      <div className="flex items-center gap-2 text-sm text-primary-600">
                        <div className="w-2 h-2 bg-primary-600 rounded-full animate-pulse"></div>
                        Processing...
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Progress Indicator */}
          <Card>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Workflow Progress</span>
                  <span className="text-sm text-muted-foreground">
                    {completedSteps.size} of {workflowSteps.length} steps completed
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-primary-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${(completedSteps.size / workflowSteps.length) * 100}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-xs text-muted-foreground">
                  {workflowSteps.map((step, index) => (
                    <span key={step.id} className={completedSteps.has(index) ? 'text-green-600' : ''}>
                      {step.title.split(' ')[0]}
                    </span>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Interactive Demo Tab */}
        <TabsContent value="interactive">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Try the AI Workflow</CardTitle>
                <CardDescription>
                  Ask questions in natural language and see the AI generate visualizations in real-time
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[600px] border rounded-lg overflow-hidden">
                  <ChatGenerativeUI />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Query Examples Tab */}
        <TabsContent value="examples" className="space-y-6">
          <div className="text-center space-y-4">
            <h3 className="text-2xl font-bold">Sample Queries to Try</h3>
            <p className="text-muted-foreground">
              Get started with these example queries to explore different types of analysis
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {sampleQueries.map((category, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-sm font-bold">
                      {index + 1}
                    </div>
                    {category.category}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {category.queries.map((query, queryIndex) => (
                    <Button
                      key={queryIndex}
                      variant="outline"
                      className="w-full justify-start text-left h-auto p-3"
                      onClick={() => {
                        // This would trigger the query in the interactive demo
                        console.log('Query selected:', query);
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <MessageSquare className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">{query}</span>
                      </div>
                    </Button>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Tips */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                Pro Tips for Better Queries
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <h4 className="font-medium text-green-600">✓ Do This</h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <ArrowRight className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      Be specific about what you want to measure
                    </li>
                    <li className="flex items-start gap-2">
                      <ArrowRight className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      Include grouping criteria (by district, by cuisine, etc.)
                    </li>
                    <li className="flex items-start gap-2">
                      <ArrowRight className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      Add filters to focus on relevant data
                    </li>
                    <li className="flex items-start gap-2">
                      <ArrowRight className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      Use comparative language (top, best, vs, compared to)
                    </li>
                  </ul>
                </div>
                <div className="space-y-3">
                  <h4 className="font-medium text-red-600">✗ Avoid This</h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <ArrowRight className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      Vague requests like "show me data"
                    </li>
                    <li className="flex items-start gap-2">
                      <ArrowRight className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      Technical jargon or SQL syntax
                    </li>
                    <li className="flex items-start gap-2">
                      <ArrowRight className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      Overly complex multi-part questions
                    </li>
                    <li className="flex items-start gap-2">
                      <ArrowRight className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      Questions without clear metrics
                    </li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}