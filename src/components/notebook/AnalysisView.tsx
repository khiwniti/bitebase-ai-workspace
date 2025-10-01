import React, { useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  TrendingUp, 
  Brain, 
  Zap, 
  Target,
  Plus,
  Play,
  Pause,
  RotateCcw,
  Download,
  Share2,
  Eye,
  Trash2
} from 'lucide-react';

interface Analysis {
  id: string;
  title: string;
  description: string;
  type: 'trend' | 'correlation' | 'prediction' | 'anomaly' | 'segmentation';
  status: 'draft' | 'running' | 'completed' | 'failed';
  results?: AnalysisResult[];
  createdAt: Date;
  lastModified: Date;
  progress?: number;
}

interface AnalysisResult {
  id: string;
  type: 'insight' | 'recommendation' | 'warning' | 'opportunity';
  title: string;
  description: string;
  confidence: number;
  impact: 'low' | 'medium' | 'high';
  data?: any;
}

interface AnalysisViewProps {
  analyses: Analysis[];
  currentAnalysis?: Analysis;
  onAnalysisCreate: (type: Analysis['type']) => void;
  onAnalysisUpdate: (analysis: Analysis) => void;
  onAnalysisDelete: (analysisId: string) => void;
}

const ANALYSIS_TYPES = [
  {
    type: 'trend' as const,
    name: 'Trend Analysis',
    description: 'Identify patterns and trends in your data over time',
    icon: TrendingUp,
    color: 'bg-blue-500',
    examples: ['Revenue trends', 'Customer growth', 'Seasonal patterns']
  },
  {
    type: 'correlation' as const,
    name: 'Correlation Analysis',
    description: 'Find relationships between different variables',
    icon: Target,
    color: 'bg-green-500',
    examples: ['Price vs demand', 'Rating vs revenue', 'Location vs performance']
  },
  {
    type: 'prediction' as const,
    name: 'Predictive Analysis',
    description: 'Forecast future outcomes based on historical data',
    icon: Brain,
    color: 'bg-purple-500',
    examples: ['Revenue forecasting', 'Demand prediction', 'Customer churn']
  },
  {
    type: 'anomaly' as const,
    name: 'Anomaly Detection',
    description: 'Detect unusual patterns or outliers in your data',
    icon: Zap,
    color: 'bg-orange-500',
    examples: ['Unusual sales spikes', 'Performance outliers', 'Data quality issues']
  }
];

export function AnalysisView({
  analyses,
  currentAnalysis,
  onAnalysisCreate,
  onAnalysisUpdate,
  onAnalysisDelete
}: AnalysisViewProps) {
  const [view, setView] = useState<'gallery' | 'types' | 'results'>('gallery');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredAnalyses = analyses.filter(analysis =>
    analysis.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    analysis.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateAnalysis = useCallback((type: Analysis['type']) => {
    onAnalysisCreate(type);
  }, [onAnalysisCreate]);

  const handleRunAnalysis = useCallback((analysis: Analysis) => {
    const updatedAnalysis = {
      ...analysis,
      status: 'running' as const,
      progress: 0,
      lastModified: new Date()
    };
    onAnalysisUpdate(updatedAnalysis);
    
    // Simulate analysis progress
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 20;
      if (progress >= 100) {
        clearInterval(interval);
        onAnalysisUpdate({
          ...updatedAnalysis,
          status: 'completed',
          progress: 100,
          results: generateMockResults(analysis.type)
        });
      } else {
        onAnalysisUpdate({
          ...updatedAnalysis,
          progress
        });
      }
    }, 500);
  }, [onAnalysisUpdate]);

  if (view === 'types') {
    return (
      <AnalysisTypeSelector
        onSelectType={handleCreateAnalysis}
        onBack={() => setView('gallery')}
      />
    );
  }

  if (view === 'results' && currentAnalysis) {
    return (
      <AnalysisResults
        analysis={currentAnalysis}
        onBack={() => setView('gallery')}
      />
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">AI Analysis</h2>
          <p className="text-muted-foreground">
            Discover insights and patterns in your Bangkok F&B data
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Input
            placeholder="Search analyses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-64"
          />
          <Button onClick={() => setView('types')}>
            <Plus className="w-4 h-4 mr-2" />
            New Analysis
          </Button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mb-6">
        <h3 className="text-sm font-medium text-muted-foreground mb-3">Quick Start</h3>
        <div className="flex gap-2 flex-wrap">
          {ANALYSIS_TYPES.slice(0, 3).map((type) => (
            <Button
              key={type.type}
              variant="outline"
              size="sm"
              onClick={() => handleCreateAnalysis(type.type)}
              className="flex items-center gap-2"
            >
              <type.icon className="w-4 h-4" />
              {type.name}
            </Button>
          ))}
        </div>
      </div>

      {/* Analyses Grid */}
      <div className="flex-1">
        {filteredAnalyses.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-border rounded-lg">
            <Brain className="w-12 h-12 text-muted-foreground mb-4" />
            <h4 className="text-lg font-medium mb-2">No analyses found</h4>
            <p className="text-muted-foreground text-center mb-4">
              {searchTerm 
                ? 'No analyses match your search.' 
                : 'Create your first AI analysis to discover insights.'
              }
            </p>
            <Button onClick={() => setView('types')}>
              <Plus className="w-4 h-4 mr-2" />
              Create Analysis
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAnalyses.map((analysis) => (
              <AnalysisCard
                key={analysis.id}
                analysis={analysis}
                onRun={() => handleRunAnalysis(analysis)}
                onView={() => {
                  setView('results');
                }}
                onDelete={() => onAnalysisDelete(analysis.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function AnalysisCard({ 
  analysis, 
  onRun, 
  onView, 
  onDelete 
}: { 
  analysis: Analysis; 
  onRun: () => void; 
  onView: () => void; 
  onDelete: () => void; 
}) {
  const analysisType = ANALYSIS_TYPES.find(t => t.type === analysis.type);
  const Icon = analysisType?.icon || Brain;

  const getStatusColor = (status: Analysis['status']) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100';
      case 'running': return 'text-blue-600 bg-blue-100';
      case 'failed': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="bg-card rounded-lg border border-border p-4 hover:shadow-md transition-shadow group">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className={cn(
          "w-10 h-10 rounded-lg flex items-center justify-center",
          analysisType?.color || 'bg-gray-500'
        )}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {analysis.status === 'completed' && (
            <Button variant="ghost" size="sm" onClick={onView}>
              <Eye className="w-3 h-3" />
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={onDelete}>
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="mb-4">
        <h4 className="font-semibold mb-1">{analysis.title}</h4>
        <p className="text-sm text-muted-foreground line-clamp-2">
          {analysis.description}
        </p>
      </div>

      {/* Status */}
      <div className="flex items-center justify-between mb-4">
        <span className={cn(
          "px-2 py-1 rounded-full text-xs font-medium",
          getStatusColor(analysis.status)
        )}>
          {analysis.status.charAt(0).toUpperCase() + analysis.status.slice(1)}
        </span>
        <span className="text-xs text-muted-foreground">
          {analysis.lastModified.toLocaleDateString()}
        </span>
      </div>

      {/* Progress */}
      {analysis.status === 'running' && analysis.progress !== undefined && (
        <div className="mb-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
            <span>Progress</span>
            <span>{Math.round(analysis.progress)}%</span>
          </div>
          <div className="w-full bg-muted rounded-full h-2">
            <div 
              className="bg-primary h-2 rounded-full transition-all duration-300"
              style={{ width: `${analysis.progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Results Summary */}
      {analysis.results && analysis.results.length > 0 && (
        <div className="mb-4 text-xs text-muted-foreground">
          {analysis.results.length} insight{analysis.results.length !== 1 ? 's' : ''} found
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2">
        {analysis.status === 'draft' || analysis.status === 'failed' ? (
          <Button variant="outline" size="sm" className="flex-1" onClick={onRun}>
            <Play className="w-3 h-3 mr-1" />
            Run Analysis
          </Button>
        ) : analysis.status === 'completed' ? (
          <Button variant="outline" size="sm" className="flex-1" onClick={onView}>
            <Eye className="w-3 h-3 mr-1" />
            View Results
          </Button>
        ) : (
          <Button variant="outline" size="sm" className="flex-1" disabled>
            <Pause className="w-3 h-3 mr-1" />
            Running...
          </Button>
        )}
      </div>
    </div>
  );
}

function AnalysisTypeSelector({ 
  onSelectType, 
  onBack 
}: { 
  onSelectType: (type: Analysis['type']) => void; 
  onBack: () => void; 
}) {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" onClick={onBack}>
          ← Back to Analyses
        </Button>
        <div>
          <h2 className="text-xl font-bold">Choose Analysis Type</h2>
          <p className="text-muted-foreground">
            Select the type of AI analysis for your Bangkok F&B data
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {ANALYSIS_TYPES.map((type) => (
          <div
            key={type.type}
            className="bg-card rounded-lg border border-border p-6 hover:shadow-md transition-shadow cursor-pointer group"
            onClick={() => onSelectType(type.type)}
          >
            <div className={cn(
              "w-16 h-16 rounded-lg flex items-center justify-center mb-4",
              type.color
            )}>
              <type.icon className="w-8 h-8 text-white" />
            </div>
            
            <h3 className="text-lg font-semibold mb-2 group-hover:text-primary transition-colors">
              {type.name}
            </h3>
            
            <p className="text-muted-foreground mb-4">
              {type.description}
            </p>
            
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">Examples:</p>
              {type.examples.map((example, index) => (
                <p key={index} className="text-xs text-muted-foreground">
                  • {example}
                </p>
              ))}
            </div>
            
            <Button 
              variant="outline" 
              className="w-full mt-4 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              Create {type.name}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

function AnalysisResults({ 
  analysis, 
  onBack 
}: { 
  analysis: Analysis; 
  onBack: () => void; 
}) {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={onBack}>
            ← Back to Analyses
          </Button>
          <div>
            <h2 className="text-xl font-bold">{analysis.title}</h2>
            <p className="text-sm text-muted-foreground">{analysis.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button variant="outline">
            <Share2 className="w-4 h-4 mr-2" />
            Share
          </Button>
        </div>
      </div>

      <div className="flex-1 bg-muted/20 rounded-lg border-2 border-dashed border-border flex items-center justify-center">
        <div className="text-center">
          <Brain className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">Analysis Results</h3>
          <p className="text-muted-foreground mb-4">
            {analysis.results?.length || 0} insights discovered from your Bangkok F&B data
          </p>
          <Button>
            View Detailed Results
          </Button>
        </div>
      </div>
    </div>
  );
}

function generateMockResults(type: Analysis['type']): AnalysisResult[] {
  const results: AnalysisResult[] = [];
  
  switch (type) {
    case 'trend':
      results.push({
        id: '1',
        type: 'insight',
        title: 'Revenue Growth Trend',
        description: 'Revenue has increased by 15% over the last quarter, with strongest growth in delivery orders.',
        confidence: 0.92,
        impact: 'high'
      });
      break;
    case 'correlation':
      results.push({
        id: '1',
        type: 'insight',
        title: 'Price-Rating Correlation',
        description: 'Strong positive correlation (0.78) between menu prices and customer ratings in Bangkok restaurants.',
        confidence: 0.85,
        impact: 'medium'
      });
      break;
    default:
      results.push({
        id: '1',
        type: 'insight',
        title: 'Analysis Complete',
        description: 'Analysis has been completed successfully.',
        confidence: 0.8,
        impact: 'medium'
      });
  }
  
  return results;
}