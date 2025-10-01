import React, { useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ReportBuilder } from './ReportBuilder';
import { ChartGallery } from './ChartGallery';
import { AnalysisView } from './AnalysisView';
import { NotebookState, useNotebookState } from '@/lib/state/notebook';
import { 
  FileText, 
  BarChart3, 
  TrendingUp, 
  Save, 
  Share2, 
  Download,
  Settings,
  Plus,
  History
} from 'lucide-react';

interface NotebookContainerProps {
  className?: string;
  initialState?: Partial<NotebookState>;
  onStateChange?: (state: NotebookState) => void;
}

export function NotebookContainer({ 
  className, 
  initialState,
  onStateChange 
}: NotebookContainerProps) {
  const [activeTab, setActiveTab] = useState('reports');
  const { state, actions } = useNotebookState(initialState);

  // Handle state changes
  React.useEffect(() => {
    if (onStateChange) {
      onStateChange(state);
    }
  }, [state, onStateChange]);

  const handleSave = useCallback(() => {
    actions.saveNotebook();
  }, [actions]);

  const handleExport = useCallback(() => {
    actions.exportNotebook();
  }, [actions]);

  const handleShare = useCallback(() => {
    actions.shareNotebook();
  }, [actions]);

  return (
    <div className={cn("flex flex-col h-full bg-background", className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border bg-muted/30">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-xl font-semibold">BiteBase Notebook</h1>
            <p className="text-sm text-muted-foreground">
              AI-powered analytics and reporting for Bangkok F&B
            </p>
          </div>
          {state.currentNotebook && (
            <div className="text-sm text-muted-foreground">
              Last saved: {state.currentNotebook.lastModified.toLocaleTimeString()}
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => actions.createNewNotebook()}
          >
            <Plus className="w-4 h-4 mr-1" />
            New
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSave}
            disabled={!state.hasUnsavedChanges}
          >
            <Save className="w-4 h-4 mr-1" />
            Save
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleShare}
          >
            <Share2 className="w-4 h-4 mr-1" />
            Share
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleExport}
          >
            <Download className="w-4 h-4 mr-1" />
            Export
          </Button>
          <Button
            variant="ghost"
            size="sm"
          >
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
          <TabsList className="grid w-full grid-cols-3 mx-4 mt-4">
            <TabsTrigger value="reports" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Reports
            </TabsTrigger>
            <TabsTrigger value="charts" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Charts
            </TabsTrigger>
            <TabsTrigger value="analysis" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Analysis
            </TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-hidden">
            <TabsContent value="reports" className="h-full m-0 p-4">
              <ReportBuilder
                reports={state.reports}
                currentReport={state.currentReport}
                onReportChange={actions.updateCurrentReport}
                onCreateReport={actions.createReport}
                onDeleteReport={actions.deleteReport}
                onDuplicateReport={actions.duplicateReport}
              />
            </TabsContent>

            <TabsContent value="charts" className="h-full m-0 p-4">
              <ChartGallery
                charts={state.charts}
                selectedChart={state.selectedChart}
                onChartSelect={actions.selectChart}
                onChartCreate={actions.createChart}
                onChartUpdate={actions.updateChart}
                onChartDelete={actions.deleteChart}
              />
            </TabsContent>

            <TabsContent value="analysis" className="h-full m-0 p-4">
              <AnalysisView
                analyses={state.analyses}
                currentAnalysis={state.currentAnalysis}
                onAnalysisCreate={actions.createAnalysis}
                onAnalysisUpdate={actions.updateAnalysis}
                onAnalysisDelete={actions.deleteAnalysis}
              />
            </TabsContent>
          </div>
        </Tabs>
      </div>

      {/* Status Bar */}
      <div className="flex items-center justify-between px-4 py-2 border-t border-border bg-muted/20 text-xs text-muted-foreground">
        <div className="flex items-center gap-4">
          <span>
            {state.reports.length} report{state.reports.length !== 1 ? 's' : ''}
          </span>
          <span>
            {state.charts.length} chart{state.charts.length !== 1 ? 's' : ''}
          </span>
          <span>
            {state.analyses.length} analysis{state.analyses.length !== 1 ? 'es' : ''}
          </span>
        </div>
        
        <div className="flex items-center gap-4">
          {state.isLoading && (
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-current rounded-full animate-pulse" />
              <span>Processing...</span>
            </div>
          )}
          {state.hasUnsavedChanges && (
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-orange-500 rounded-full" />
              <span>Unsaved changes</span>
            </div>
          )}
          <button className="flex items-center gap-1 hover:text-foreground">
            <History className="w-3 h-3" />
            Version history
          </button>
        </div>
      </div>
    </div>
  );
}