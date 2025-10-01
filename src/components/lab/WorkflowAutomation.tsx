'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { useLabState } from '@/lib/state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import {
  Workflow,
  Play,
  Pause,
  Square,
  Plus,
  Settings,
  Clock,
  Database,
  Filter,
  BarChart3,
  Brain,
  Download,
  Upload,
  Zap,
  GitBranch,
  Calendar,
  Users,
  Mail,
  Webhook,
  Timer,
  CheckCircle,
  AlertCircle,
  XCircle,
  Copy,
  Edit,
  Trash2
} from 'lucide-react';

interface WorkflowStep {
  id: string;
  type: 'data_import' | 'filter' | 'transform' | 'analyze' | 'visualize' | 'export' | 'notify' | 'wait';
  name: string;
  description: string;
  parameters: Record<string, any>;
  dependencies: string[];
  status: 'pending' | 'running' | 'completed' | 'failed';
  duration?: number;
  results?: any;
}

interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category: 'analysis' | 'reporting' | 'monitoring' | 'integration';
  steps: Omit<WorkflowStep, 'id' | 'status' | 'duration' | 'results'>[];
  icon: React.ReactNode;
  tags: string[];
}

interface WorkflowInstance {
  id: string;
  templateId: string;
  name: string;
  description: string;
  steps: WorkflowStep[];
  status: 'draft' | 'running' | 'completed' | 'failed' | 'paused';
  schedule?: {
    type: 'manual' | 'interval' | 'cron' | 'trigger';
    config: any;
  };
  lastRun?: Date;
  nextRun?: Date;
  createdAt: Date;
  updatedAt: Date;
  metadata: Record<string, any>;
}

interface WorkflowAutomationProps {
  className?: string;
}

export function WorkflowAutomation({ className }: WorkflowAutomationProps) {
  const { datasets, activeDataset } = useLabState();
  const [workflows, setWorkflows] = useState<WorkflowInstance[]>([]);
  const [selectedWorkflow, setSelectedWorkflow] = useState<WorkflowInstance | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newWorkflowName, setNewWorkflowName] = useState('');
  const [newWorkflowDescription, setNewWorkflowDescription] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<WorkflowTemplate | null>(null);
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);
  const [scheduleWorkflow, setScheduleWorkflow] = useState<WorkflowInstance | null>(null);
  const [scheduleType, setScheduleType] = useState<'manual' | 'interval' | 'cron'>('manual');
  const [scheduleInterval, setScheduleInterval] = useState(24);
  const [scheduleHour, setScheduleHour] = useState(9);

  // Predefined workflow templates for Bangkok F&B analysis
  const workflowTemplates: WorkflowTemplate[] = [
    {
      id: 'market-analysis',
      name: 'Daily Market Analysis',
      description: 'Automated daily analysis of restaurant performance and market trends',
      category: 'analysis',
      icon: <BarChart3 className="w-5 h-5" />,
      tags: ['daily', 'analysis', 'trends'],
      steps: [
        {
          type: 'data_import',
          name: 'Import Daily Data',
          description: 'Import latest restaurant and review data',
          parameters: { source: 'api', format: 'json' },
          dependencies: []
        },
        {
          type: 'filter',
          name: 'Filter Active Restaurants',
          description: 'Filter for currently active restaurants in Bangkok',
          parameters: { column: 'isActive', operator: 'equals', value: true },
          dependencies: ['Import Daily Data']
        },
        {
          type: 'analyze',
          name: 'Performance Analysis',
          description: 'Analyze rating trends and review patterns',
          parameters: { type: 'performance', metrics: ['rating', 'reviewCount', 'avgPrice'] },
          dependencies: ['Filter Active Restaurants']
        },
        {
          type: 'visualize',
          name: 'Create Charts',
          description: 'Generate performance visualization charts',
          parameters: { charts: ['trend', 'distribution', 'comparison'] },
          dependencies: ['Performance Analysis']
        },
        {
          type: 'export',
          name: 'Export Report',
          description: 'Export analysis results to PDF report',
          parameters: { format: 'pdf', template: 'daily_report' },
          dependencies: ['Create Charts']
        }
      ]
    },
    {
      id: 'competitive-monitoring',
      name: 'Competitive Intelligence',
      description: 'Monitor competitor pricing and performance changes',
      category: 'monitoring',
      icon: <Users className="w-5 h-5" />,
      tags: ['monitoring', 'competitors', 'pricing'],
      steps: [
        {
          type: 'data_import',
          name: 'Import Competitor Data',
          description: 'Import latest competitor information',
          parameters: { source: 'scraper', competitors: ['top_10'] },
          dependencies: []
        },
        {
          type: 'transform',
          name: 'Price Comparison',
          description: 'Compare pricing across similar restaurants',
          parameters: { groupBy: ['cuisine', 'district'], metric: 'avgPrice' },
          dependencies: ['Import Competitor Data']
        },
        {
          type: 'analyze',
          name: 'Detect Changes',
          description: 'Identify significant pricing or rating changes',
          parameters: { threshold: 0.1, timeframe: '7d' },
          dependencies: ['Price Comparison']
        },
        {
          type: 'notify',
          name: 'Alert on Changes',
          description: 'Send notifications for significant changes',
          parameters: { channel: 'email', threshold: 'medium' },
          dependencies: ['Detect Changes']
        }
      ]
    },
    {
      id: 'weekly-insights',
      name: 'Weekly Insights Report',
      description: 'Generate comprehensive weekly market insights and recommendations',
      category: 'reporting',
      icon: <Brain className="w-5 h-5" />,
      tags: ['weekly', 'insights', 'ai'],
      steps: [
        {
          type: 'data_import',
          name: 'Aggregate Weekly Data',
          description: 'Collect and aggregate all data from the past week',
          parameters: { timeframe: '7d', sources: ['restaurants', 'reviews', 'trends'] },
          dependencies: []
        },
        {
          type: 'analyze',
          name: 'AI Trend Analysis',
          description: 'Use AI to identify emerging trends and patterns',
          parameters: { model: 'trend_detection', confidence: 0.8 },
          dependencies: ['Aggregate Weekly Data']
        },
        {
          type: 'analyze',
          name: 'Market Opportunities',
          description: 'Identify potential market opportunities and gaps',
          parameters: { type: 'opportunity_analysis', focus: ['cuisine', 'location', 'price'] },
          dependencies: ['AI Trend Analysis']
        },
        {
          type: 'visualize',
          name: 'Insights Dashboard',
          description: 'Create comprehensive insights visualization',
          parameters: { template: 'executive_dashboard', charts: ['all'] },
          dependencies: ['Market Opportunities']
        },
        {
          type: 'export',
          name: 'Generate Report',
          description: 'Create executive summary report',
          parameters: { format: 'pdf', distribution: ['email', 'slack'] },
          dependencies: ['Insights Dashboard']
        }
      ]
    },
    {
      id: 'data-pipeline',
      name: 'Data Quality Pipeline',
      description: 'Automated data cleaning and validation workflow',
      category: 'integration',
      icon: <Database className="w-5 h-5" />,
      tags: ['etl', 'quality', 'validation'],
      steps: [
        {
          type: 'data_import',
          name: 'Import Raw Data',
          description: 'Import raw data from multiple sources',
          parameters: { sources: ['api', 'csv', 'database'] },
          dependencies: []
        },
        {
          type: 'transform',
          name: 'Data Cleaning',
          description: 'Clean and standardize data formats',
          parameters: { rules: ['remove_duplicates', 'validate_coordinates', 'normalize_names'] },
          dependencies: ['Import Raw Data']
        },
        {
          type: 'transform',
          name: 'Quality Validation',
          description: 'Validate data quality and completeness',
          parameters: { checks: ['completeness', 'consistency', 'accuracy'] },
          dependencies: ['Data Cleaning']
        },
        {
          type: 'export',
          name: 'Store Clean Data',
          description: 'Store validated data in production database',
          parameters: { destination: 'production_db', backup: true },
          dependencies: ['Quality Validation']
        }
      ]
    }
  ];

  const createWorkflowFromTemplate = useCallback((template: WorkflowTemplate) => {
    const workflowId = `workflow_${Date.now()}`;
    const steps: WorkflowStep[] = template.steps.map((step, index) => ({
      ...step,
      id: `${workflowId}_step_${index}`,
      status: 'pending',
      dependencies: step.dependencies // Template step names will be converted to step IDs
    }));

    // Convert dependency names to step IDs
    steps.forEach(step => {
      step.dependencies = step.dependencies.map(depName => {
        const depStep = steps.find(s => s.name === depName);
        return depStep ? depStep.id : depName;
      });
    });

    const newWorkflow: WorkflowInstance = {
      id: workflowId,
      templateId: template.id,
      name: newWorkflowName || template.name,
      description: newWorkflowDescription || template.description,
      steps,
      status: 'draft',
      schedule: { type: 'manual', config: {} },
      createdAt: new Date(),
      updatedAt: new Date(),
      metadata: { template: template.name, category: template.category }
    };

    setWorkflows(prev => [...prev, newWorkflow]);
    setSelectedWorkflow(newWorkflow);
    setIsCreateDialogOpen(false);
    setNewWorkflowName('');
    setNewWorkflowDescription('');
    setSelectedTemplate(null);
  }, [newWorkflowName, newWorkflowDescription]);

  const executeWorkflow = useCallback(async (workflow: WorkflowInstance) => {
    // Update workflow status to running
    setWorkflows(prev => prev.map(w =>
      w.id === workflow.id
        ? { ...w, status: 'running', lastRun: new Date() }
        : w
    ));

    try {
      // Execute steps based on dependencies
      const completedSteps = new Set<string>();
      const pendingSteps = new Set(workflow.steps.map(s => s.id));

      while (pendingSteps.size > 0) {
        // Find steps that can be executed (all dependencies completed)
        const executableSteps = workflow.steps.filter(step =>
          pendingSteps.has(step.id) &&
          step.dependencies.every(depId =>
            completedSteps.has(depId) ||
            !workflow.steps.find(s => s.id === depId || s.name === depId)
          )
        );

        if (executableSteps.length === 0) {
          throw new Error('Circular dependency detected or missing dependencies');
        }

        // Execute all ready steps in parallel
        await Promise.all(executableSteps.map(async (step) => {
          // Update step status to running
          setWorkflows(prev => prev.map(w =>
            w.id === workflow.id
              ? {
                  ...w,
                  steps: w.steps.map(s =>
                    s.id === step.id ? { ...s, status: 'running' } : s
                  )
                }
              : w
          ));

          // Simulate step execution with realistic timing
          const executionTime = getStepExecutionTime(step.type);
          await new Promise(resolve => setTimeout(resolve, executionTime));

          // Generate step results based on type
          const results = generateStepResults(step);

          // Update step status to completed
          setWorkflows(prev => prev.map(w =>
            w.id === workflow.id
              ? {
                  ...w,
                  steps: w.steps.map(s =>
                    s.id === step.id
                      ? {
                          ...s,
                          status: 'completed',
                          duration: executionTime,
                          results
                        }
                      : s
                  )
                }
              : w
          ));

          completedSteps.add(step.id);
          pendingSteps.delete(step.id);
        }));
      }

      // Update workflow status to completed
      setWorkflows(prev => prev.map(w =>
        w.id === workflow.id
          ? {
              ...w,
              status: 'completed',
              updatedAt: new Date(),
              nextRun: calculateNextRun(w.schedule)
            }
          : w
      ));

    } catch (error) {
      // Update workflow status to failed
      setWorkflows(prev => prev.map(w =>
        w.id === workflow.id
          ? {
              ...w,
              status: 'failed',
              updatedAt: new Date()
            }
          : w
      ));
      console.error('Workflow execution failed:', error);
    }
  }, []);

  const getStepExecutionTime = (stepType: string): number => {
    const baseTimes = {
      'data_import': 2000,
      'filter': 500,
      'transform': 1500,
      'analyze': 3000,
      'visualize': 1000,
      'export': 1500,
      'notify': 500,
      'wait': 1000
    };
    const baseTime = baseTimes[stepType as keyof typeof baseTimes] || 1000;
    return baseTime + Math.random() * 1000; // Add some variance
  };

  const generateStepResults = (step: WorkflowStep) => {
    switch (step.type) {
      case 'analyze':
        return {
          insights: [
            'Growth trend identified in Korean cuisine segment',
            'Price optimization opportunity in Chatuchak district',
            'Customer satisfaction correlation with social media presence'
          ],
          metrics: {
            dataPoints: Math.floor(Math.random() * 1000) + 500,
            confidence: Math.random() * 0.3 + 0.7,
            processingTime: step.duration
          }
        };
      case 'data_import':
        return {
          rowsImported: Math.floor(Math.random() * 5000) + 1000,
          columnsProcessed: Math.floor(Math.random() * 20) + 10,
          errors: Math.floor(Math.random() * 5),
          duplicatesRemoved: Math.floor(Math.random() * 100)
        };
      case 'visualize':
        return {
          chartsGenerated: Math.floor(Math.random() * 5) + 3,
          chartTypes: ['bar', 'line', 'pie', 'scatter'],
          exportFormats: ['png', 'svg', 'pdf']
        };
      case 'export':
        return {
          fileSize: `${(Math.random() * 10 + 1).toFixed(1)}MB`,
          format: step.parameters.format || 'pdf',
          recordsExported: Math.floor(Math.random() * 1000) + 100
        };
      default:
        return {
          status: 'completed',
          message: `${step.name} executed successfully`
        };
    }
  };

  const calculateNextRun = (schedule?: WorkflowInstance['schedule']): Date | undefined => {
    if (!schedule || schedule.type === 'manual') return undefined;

    const now = new Date();
    switch (schedule.type) {
      case 'interval':
        const intervalMs = (schedule.config.interval || 24) * 60 * 60 * 1000; // Default 24 hours
        return new Date(now.getTime() + intervalMs);
      case 'cron':
        // Simplified: assume daily at specified hour
        const targetHour = schedule.config.hour || 9;
        const nextRun = new Date(now);
        nextRun.setHours(targetHour, 0, 0, 0);
        if (nextRun <= now) {
          nextRun.setDate(nextRun.getDate() + 1);
        }
        return nextRun;
      default:
        return undefined;
    }
  };

  const updateWorkflowSchedule = useCallback((workflowId: string, schedule: WorkflowInstance['schedule']) => {
    setWorkflows(prev => prev.map(w =>
      w.id === workflowId
        ? {
            ...w,
            schedule,
            nextRun: calculateNextRun(schedule),
            updatedAt: new Date()
          }
        : w
    ));
  }, []);

  const pauseWorkflow = useCallback((workflowId: string) => {
    setWorkflows(prev => prev.map(w =>
      w.id === workflowId
        ? { ...w, status: w.status === 'paused' ? 'draft' : 'paused' }
        : w
    ));
  }, []);

  const duplicateWorkflow = useCallback((workflow: WorkflowInstance) => {
    const newWorkflow: WorkflowInstance = {
      ...workflow,
      id: `workflow_${Date.now()}`,
      name: `${workflow.name} (Copy)`,
      status: 'draft',
      steps: workflow.steps.map(step => ({
        ...step,
        id: `${workflow.id}_${Date.now()}_${step.id}`,
        status: 'pending',
        duration: undefined,
        results: undefined
      })),
      createdAt: new Date(),
      updatedAt: new Date(),
      lastRun: undefined,
      nextRun: undefined
    };

    setWorkflows(prev => [...prev, newWorkflow]);
  }, []);

  const deleteWorkflow = useCallback((workflowId: string) => {
    setWorkflows(prev => prev.filter(w => w.id !== workflowId));
    if (selectedWorkflow?.id === workflowId) {
      setSelectedWorkflow(null);
    }
  }, [selectedWorkflow]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'running': return <Timer className="w-4 h-4 text-blue-600 animate-pulse" />;
      case 'failed': return <XCircle className="w-4 h-4 text-red-600" />;
      case 'paused': return <Pause className="w-4 h-4 text-yellow-600" />;
      default: return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStepIcon = (type: string) => {
    switch (type) {
      case 'data_import': return <Upload className="w-4 h-4" />;
      case 'filter': return <Filter className="w-4 h-4" />;
      case 'transform': return <GitBranch className="w-4 h-4" />;
      case 'analyze': return <Brain className="w-4 h-4" />;
      case 'visualize': return <BarChart3 className="w-4 h-4" />;
      case 'export': return <Download className="w-4 h-4" />;
      case 'notify': return <Mail className="w-4 h-4" />;
      case 'wait': return <Timer className="w-4 h-4" />;
      default: return <Zap className="w-4 h-4" />;
    }
  };

  return (
    <div className={cn("flex flex-col h-full", className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
          <Workflow className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold">Workflow Automation</h2>
          <Badge variant="secondary">{workflows.length} workflows</Badge>
        </div>

        <div className="flex items-center gap-2">
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="w-4 h-4 mr-2" />
                New Workflow
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Workflow</DialogTitle>
              </DialogHeader>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Workflow Name</label>
                    <Input
                      placeholder="Enter workflow name"
                      value={newWorkflowName}
                      onChange={(e) => setNewWorkflowName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Description</label>
                    <Input
                      placeholder="Enter description"
                      value={newWorkflowDescription}
                      onChange={(e) => setNewWorkflowDescription(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Select Template</label>
                  <div className="grid grid-cols-1 gap-3">
                    {workflowTemplates.map((template) => (
                      <Card
                        key={template.id}
                        className={cn(
                          "cursor-pointer border-2 transition-colors",
                          selectedTemplate?.id === template.id
                            ? "border-primary bg-primary/5"
                            : "border-transparent hover:border-muted-foreground/20"
                        )}
                        onClick={() => setSelectedTemplate(template)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3">
                            <div className="flex-shrink-0 p-2 bg-primary/10 rounded-lg">
                              {template.icon}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-medium">{template.name}</h4>
                                <Badge variant="outline" className="text-xs">
                                  {template.category}
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground mb-2">
                                {template.description}
                              </p>
                              <div className="flex flex-wrap gap-1">
                                {template.tags.map(tag => (
                                  <Badge key={tag} variant="secondary" className="text-xs">
                                    {tag}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={() => selectedTemplate && createWorkflowFromTemplate(selectedTemplate)}
                  disabled={!selectedTemplate}
                >
                  Create Workflow
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Button variant="ghost" size="sm">
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Workflows List */}
        <div className="w-80 border-r flex flex-col">
          <div className="p-4 border-b">
            <h3 className="font-semibold mb-3">Your Workflows</h3>
            <ScrollArea className="h-96">
              <div className="space-y-2">
                {workflows.map((workflow) => (
                  <Card
                    key={workflow.id}
                    className={cn(
                      "cursor-pointer transition-colors",
                      selectedWorkflow?.id === workflow.id
                        ? "border-primary bg-primary/5"
                        : "hover:bg-muted/50"
                    )}
                    onClick={() => setSelectedWorkflow(workflow)}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(workflow.status)}
                          <h4 className="font-medium text-sm">{workflow.name}</h4>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={(e) => {
                              e.stopPropagation();
                              duplicateWorkflow(workflow);
                            }}
                          >
                            <Copy className="w-3 h-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteWorkflow(workflow.id);
                            }}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>

                      <p className="text-xs text-muted-foreground mb-2">
                        {workflow.description}
                      </p>

                      <div className="flex items-center justify-between">
                        <Badge variant="outline" className="text-xs">
                          {workflow.steps.length} steps
                        </Badge>
                        <div className="text-xs text-muted-foreground">
                          {workflow.lastRun ? workflow.lastRun.toLocaleDateString() : 'Never run'}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          </div>
        </div>

        {/* Workflow Details */}
        <div className="flex-1 flex flex-col">
          {selectedWorkflow ? (
            <>
              {/* Workflow Header */}
              <div className="p-4 border-b">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(selectedWorkflow.status)}
                    <div>
                      <h3 className="text-lg font-semibold">{selectedWorkflow.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {selectedWorkflow.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      onClick={() => executeWorkflow(selectedWorkflow)}
                      disabled={selectedWorkflow.status === 'running'}
                    >
                      <Play className="w-4 h-4 mr-2" />
                      {selectedWorkflow.status === 'running' ? 'Running...' : 'Run Now'}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setScheduleWorkflow(selectedWorkflow);
                        setScheduleType(selectedWorkflow.schedule?.type || 'manual');
                        setShowScheduleDialog(true);
                      }}
                    >
                      <Calendar className="w-4 h-4 mr-2" />
                      Schedule
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => pauseWorkflow(selectedWorkflow.id)}
                    >
                      {selectedWorkflow.status === 'paused' ? (
                        <>
                          <Play className="w-4 h-4 mr-2" />
                          Resume
                        </>
                      ) : (
                        <>
                          <Pause className="w-4 h-4 mr-2" />
                          Pause
                        </>
                      )}
                    </Button>
                    <Button variant="outline" size="sm">
                      <Edit className="w-4 h-4 mr-2" />
                      Edit
                    </Button>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span>Created: {selectedWorkflow.createdAt.toLocaleDateString()}</span>
                  {selectedWorkflow.lastRun && (
                    <span>Last run: {selectedWorkflow.lastRun.toLocaleDateString()}</span>
                  )}
                  {selectedWorkflow.nextRun && (
                    <span>Next run: {selectedWorkflow.nextRun.toLocaleDateString()}</span>
                  )}
                  <Badge variant="secondary">{selectedWorkflow.metadata.category}</Badge>
                  {selectedWorkflow.schedule?.type !== 'manual' && (
                    <Badge variant="outline" className="text-blue-600">
                      {selectedWorkflow.schedule?.type === 'interval' ? 'Recurring' : 'Scheduled'}
                    </Badge>
                  )}
                </div>
              </div>

              {/* Workflow Steps */}
              <div className="flex-1 p-4">
                <h4 className="font-semibold mb-3">Workflow Steps</h4>
                <div className="space-y-3">
                  {selectedWorkflow.steps.map((step, index) => (
                    <Card key={step.id}>
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="flex flex-col items-center">
                            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10">
                              {getStepIcon(step.type)}
                            </div>
                            {index < selectedWorkflow.steps.length - 1 && (
                              <div className="w-px h-8 bg-border mt-2"></div>
                            )}
                          </div>

                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <h5 className="font-medium">{step.name}</h5>
                                <Badge variant="outline" className="text-xs">
                                  {step.type.replace('_', ' ')}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-2">
                                {getStatusIcon(step.status)}
                                {step.duration && (
                                  <span className="text-xs text-muted-foreground">
                                    {Math.round(step.duration / 1000)}s
                                  </span>
                                )}
                              </div>
                            </div>

                            <p className="text-sm text-muted-foreground mb-2">
                              {step.description}
                            </p>

                            {Object.keys(step.parameters).length > 0 && (
                              <div className="text-xs mb-2">
                                <span className="font-medium">Parameters: </span>
                                <span className="text-muted-foreground">
                                  {Object.entries(step.parameters)
                                    .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
                                    .join(', ')}
                                </span>
                              </div>
                            )}

                            {/* Step Results */}
                            {step.results && step.status === 'completed' && (
                              <Card className="mt-3 bg-green-50 border-green-200">
                                <CardContent className="p-3">
                                  <div className="flex items-center gap-2 mb-2">
                                    <CheckCircle className="w-4 h-4 text-green-600" />
                                    <span className="text-sm font-medium text-green-800">Results</span>
                                  </div>
                                  <div className="space-y-1 text-xs text-green-700">
                                    {step.type === 'analyze' && step.results.insights && (
                                      <div>
                                        <span className="font-medium">Insights:</span>
                                        <ul className="mt-1 ml-4 space-y-1">
                                          {step.results.insights.map((insight: string, i: number) => (
                                            <li key={i} className="list-disc">{insight}</li>
                                          ))}
                                        </ul>
                                        <div className="mt-2 flex gap-4">
                                          <span>Data Points: {step.results.metrics?.dataPoints}</span>
                                          <span>Confidence: {Math.round((step.results.metrics?.confidence || 0) * 100)}%</span>
                                        </div>
                                      </div>
                                    )}
                                    {step.type === 'data_import' && (
                                      <div className="grid grid-cols-2 gap-2">
                                        <span>Rows: {step.results.rowsImported}</span>
                                        <span>Columns: {step.results.columnsProcessed}</span>
                                        <span>Errors: {step.results.errors}</span>
                                        <span>Duplicates Removed: {step.results.duplicatesRemoved}</span>
                                      </div>
                                    )}
                                    {step.type === 'visualize' && (
                                      <div>
                                        <span>Charts Generated: {step.results.chartsGenerated}</span>
                                        <div className="mt-1">
                                          Types: {step.results.chartTypes?.join(', ')}
                                        </div>
                                      </div>
                                    )}
                                    {step.type === 'export' && (
                                      <div className="grid grid-cols-2 gap-2">
                                        <span>File Size: {step.results.fileSize}</span>
                                        <span>Format: {step.results.format}</span>
                                        <span>Records: {step.results.recordsExported}</span>
                                      </div>
                                    )}
                                    {step.results.message && (
                                      <div>{step.results.message}</div>
                                    )}
                                  </div>
                                </CardContent>
                              </Card>
                            )}

                            {/* Progress indicator for running steps */}
                            {step.status === 'running' && (
                              <div className="mt-3">
                                <div className="flex items-center gap-2 mb-1">
                                  <Timer className="w-3 h-3 text-blue-600 animate-pulse" />
                                  <span className="text-xs text-blue-600">Executing...</span>
                                </div>
                                <div className="w-full bg-blue-100 rounded-full h-1">
                                  <div className="bg-blue-600 h-1 rounded-full animate-pulse" style={{ width: '60%' }}></div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <Workflow className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Workflow Selected</h3>
                <p className="text-muted-foreground mb-4">
                  Select a workflow from the list or create a new one to get started.
                </p>
                <Button onClick={() => setIsCreateDialogOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create New Workflow
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Schedule Dialog */}
      <Dialog open={showScheduleDialog} onOpenChange={setShowScheduleDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Schedule Workflow</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Schedule Type</label>
              <Select value={scheduleType} onValueChange={(value: any) => setScheduleType(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="manual">Manual Only</SelectItem>
                  <SelectItem value="interval">Recurring Interval</SelectItem>
                  <SelectItem value="cron">Daily at Specific Time</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {scheduleType === 'interval' && (
              <div>
                <label className="text-sm font-medium mb-2 block">Interval (hours)</label>
                <Input
                  type="number"
                  value={scheduleInterval}
                  onChange={(e) => setScheduleInterval(parseInt(e.target.value) || 24)}
                  min="1"
                  max="168"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Workflow will run every {scheduleInterval} hours
                </p>
              </div>
            )}

            {scheduleType === 'cron' && (
              <div>
                <label className="text-sm font-medium mb-2 block">Daily Run Time</label>
                <Select value={scheduleHour.toString()} onValueChange={(value) => setScheduleHour(parseInt(value))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 24 }, (_, i) => (
                      <SelectItem key={i} value={i.toString()}>
                        {i.toString().padStart(2, '0')}:00
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">
                  Workflow will run daily at {scheduleHour.toString().padStart(2, '0')}:00
                </p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowScheduleDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (scheduleWorkflow) {
                  const schedule: WorkflowInstance['schedule'] = {
                    type: scheduleType,
                    config: scheduleType === 'interval'
                      ? { interval: scheduleInterval }
                      : scheduleType === 'cron'
                      ? { hour: scheduleHour }
                      : {}
                  };
                  updateWorkflowSchedule(scheduleWorkflow.id, schedule);
                }
                setShowScheduleDialog(false);
              }}
            >
              Save Schedule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}