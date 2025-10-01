'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { useLabState } from '@/lib/state';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Play,
  Pause,
  Square,
  Plus,
  Settings,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  MoreHorizontal,
  Workflow,
  Zap,
  Database,
  Download,
  Upload
} from 'lucide-react';
import { Workflow as WorkflowType } from '@/lib/state/types';

export function WorkflowsView() {
  const { workflows } = useLabState();
  const [selectedWorkflow, setSelectedWorkflow] = useState<string | null>(null);

  // Sample workflows for demonstration
  const sampleWorkflows: WorkflowType[] = [
    {
      id: 'workflow-1',
      name: 'Bangkok Restaurant Data Collection',
      description: 'Automated scraping of restaurant data from multiple platforms',
      steps: [
        {
          id: 'step-1',
          type: 'scrape',
          config: {
            source: 'google_maps',
            query: 'restaurants bangkok',
            limit: 1000
          },
          status: 'completed',
          output: { records: 856 }
        },
        {
          id: 'step-2',
          type: 'transform',
          config: {
            operations: ['clean_names', 'normalize_addresses', 'extract_districts']
          },
          status: 'completed',
          output: { records: 834 }
        },
        {
          id: 'step-3',
          type: 'analyze',
          config: {
            metrics: ['rating_distribution', 'price_analysis', 'cuisine_types']
          },
          status: 'running'
        }
      ],
      status: 'running',
      lastRun: new Date('2024-01-15T10:30:00Z')
    },
    {
      id: 'workflow-2',
      name: 'Menu Item Price Analysis',
      description: 'Weekly analysis of menu item pricing trends',
      steps: [
        {
          id: 'step-1',
          type: 'scrape',
          config: {
            source: 'delivery_platforms',
            categories: ['thai', 'japanese', 'italian']
          },
          status: 'completed'
        },
        {
          id: 'step-2',
          type: 'analyze',
          config: {
            analysis_type: 'price_trends',
            period: '7d'
          },
          status: 'completed'
        },
        {
          id: 'step-3',
          type: 'export',
          config: {
            format: 'csv',
            destination: 'reports/menu_pricing'
          },
          status: 'completed'
        }
      ],
      status: 'completed',
      lastRun: new Date('2024-01-14T08:00:00Z'),
      results: {
        total_items: 2450,
        avg_price_change: '+2.3%',
        trending_items: 15
      }
    },
    {
      id: 'workflow-3',
      name: 'Customer Sentiment Monitoring',
      description: 'Real-time monitoring of customer reviews and ratings',
      steps: [
        {
          id: 'step-1',
          type: 'scrape',
          config: {
            source: 'review_platforms',
            interval: '1h'
          },
          status: 'failed'
        }
      ],
      status: 'failed',
      lastRun: new Date('2024-01-15T09:15:00Z')
    }
  ];

  const getStatusIcon = (status: WorkflowType['status']) => {
    switch (status) {
      case 'running':
        return <Play className="w-4 h-4 text-blue-500" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: WorkflowType['status']) => {
    const variants = {
      running: 'default',
      completed: 'secondary',
      failed: 'destructive',
      draft: 'outline'
    } as const;

    return (
      <Badge variant={variants[status] || 'outline'}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getStepIcon = (type: string) => {
    switch (type) {
      case 'scrape':
        return <Download className="w-4 h-4" />;
      case 'transform':
        return <Zap className="w-4 h-4" />;
      case 'analyze':
        return <Database className="w-4 h-4" />;
      case 'export':
        return <Upload className="w-4 h-4" />;
      default:
        return <Settings className="w-4 h-4" />;
    }
  };

  if (sampleWorkflows.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <Workflow className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">No Workflows</h3>
          <p className="text-muted-foreground mb-4">
            Create automated workflows to collect, transform, and analyze Bangkok F&B data.
          </p>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Create Workflow
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full">
      {/* Workflows List */}
      <div className="w-1/3 border-r">
        <div className="p-4 border-b">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Workflows</h3>
            <Button size="sm">
              <Plus className="w-4 h-4 mr-1" />
              New
            </Button>
          </div>
        </div>

        <ScrollArea className="h-[calc(100%-80px)]">
          <div className="p-2">
            {sampleWorkflows.map((workflow) => (
              <div
                key={workflow.id}
                onClick={() => setSelectedWorkflow(workflow.id)}
                className={cn(
                  "p-3 rounded-lg cursor-pointer transition-colors mb-2",
                  selectedWorkflow === workflow.id
                    ? "bg-primary/10 border border-primary/20"
                    : "hover:bg-muted/50"
                )}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(workflow.status)}
                    <h4 className="font-medium text-sm">{workflow.name}</h4>
                  </div>
                  {getStatusBadge(workflow.status)}
                </div>

                <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                  {workflow.description}
                </p>

                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{workflow.steps.length} steps</span>
                  <span>
                    {workflow.lastRun ? (
                      `Last run: ${workflow.lastRun.toLocaleDateString()}`
                    ) : (
                      'Never run'
                    )}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Workflow Details */}
      <div className="flex-1">
        {selectedWorkflow ? (
          <WorkflowDetails
            workflow={sampleWorkflows.find(w => w.id === selectedWorkflow)!}
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <Workflow className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                Select a workflow to view details
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function WorkflowDetails({ workflow }: { workflow: WorkflowType }) {
  const getStepStatusIcon = (status: string) => {
    switch (status) {
      case 'running':
        return <Play className="w-4 h-4 text-blue-500 animate-pulse" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStepIcon = (type: string) => {
    switch (type) {
      case 'scrape':
        return <Download className="w-4 h-4" />;
      case 'transform':
        return <Zap className="w-4 h-4" />;
      case 'analyze':
        return <Database className="w-4 h-4" />;
      case 'export':
        return <Upload className="w-4 h-4" />;
      default:
        return <Settings className="w-4 h-4" />;
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold mb-2">{workflow.name}</h2>
            <p className="text-muted-foreground">{workflow.description}</p>
          </div>

          <div className="flex items-center gap-2">
            {workflow.status === 'running' ? (
              <Button variant="outline" size="sm">
                <Pause className="w-4 h-4 mr-1" />
                Pause
              </Button>
            ) : (
              <Button size="sm">
                <Play className="w-4 h-4 mr-1" />
                Run
              </Button>
            )}

            <Button variant="ghost" size="sm">
              <Settings className="w-4 h-4" />
            </Button>

            <Button variant="ghost" size="sm">
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span>Status: {workflow.status}</span>
          <span>•</span>
          <span>{workflow.steps.length} steps</span>
          <span>•</span>
          <span>
            Last run: {workflow.lastRun ? workflow.lastRun.toLocaleString() : 'Never'}
          </span>
        </div>
      </div>

      {/* Steps */}
      <div className="flex-1 p-6">
        <h3 className="font-semibold mb-4">Workflow Steps</h3>

        <div className="space-y-4">
          {workflow.steps.map((step, index) => (
            <div key={step.id} className="flex items-start gap-4">
              {/* Step Number */}
              <div className="flex flex-col items-center">
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm font-medium">
                  {index + 1}
                </div>
                {index < workflow.steps.length - 1 && (
                  <div className="w-px h-8 bg-border mt-2" />
                )}
              </div>

              {/* Step Content */}
              <div className="flex-1 pb-4">
                <div className="flex items-center gap-2 mb-2">
                  {getStepIcon(step.type)}
                  <span className="font-medium capitalize">{step.type}</span>
                  {getStepStatusIcon(step.status)}
                </div>

                {/* Step Config */}
                <div className="bg-muted/50 rounded-lg p-3 mb-2">
                  <div className="text-sm">
                    {Object.entries(step.config).map(([key, value]) => (
                      <div key={key} className="flex justify-between py-1">
                        <span className="text-muted-foreground capitalize">
                          {key.replace('_', ' ')}:
                        </span>
                        <span className="font-mono text-xs">
                          {Array.isArray(value) ? value.join(', ') : String(value)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Step Output */}
                {step.output && (
                  <div className="text-sm text-muted-foreground">
                    Output: {JSON.stringify(step.output)}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Results */}
        {workflow.results && (
          <div className="mt-8">
            <h3 className="font-semibold mb-4">Results</h3>
            <div className="bg-muted/50 rounded-lg p-4">
              <div className="grid grid-cols-2 gap-4">
                {Object.entries(workflow.results).map(([key, value]) => (
                  <div key={key}>
                    <div className="text-sm text-muted-foreground capitalize">
                      {key.replace('_', ' ')}
                    </div>
                    <div className="font-semibold">{String(value)}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}