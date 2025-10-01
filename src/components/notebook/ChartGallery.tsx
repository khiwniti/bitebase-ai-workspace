import React, { useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  BarChart3, 
  LineChart, 
  PieChart, 
  Plus,
  Copy,
  Trash2,
  Edit3,
  Eye,
  Settings,
  Download
} from 'lucide-react';
import { ChartContainer } from '@/components/visualizations/ChartContainer';

interface Chart {
  id: string;
  title: string;
  description: string;
  type: 'bar' | 'line' | 'pie' | 'scatter' | 'area' | 'heatmap';
  data: any[];
  createdAt: Date;
  lastModified: Date;
}

interface ChartGalleryProps {
  charts: Chart[];
  selectedChart?: Chart;
  onChartSelect: (chart: Chart) => void;
  onChartCreate: (type: Chart['type']) => void;
  onChartUpdate: (chart: Chart) => void;
  onChartDelete: (chartId: string) => void;
}

const CHART_TYPES = [
  {
    type: 'bar' as const,
    name: 'Bar Chart',
    description: 'Compare values across categories',
    icon: BarChart3,
    color: 'bg-blue-500'
  },
  {
    type: 'line' as const,
    name: 'Line Chart', 
    description: 'Show trends over time',
    icon: LineChart,
    color: 'bg-green-500'
  },
  {
    type: 'pie' as const,
    name: 'Pie Chart',
    description: 'Show proportions and percentages', 
    icon: PieChart,
    color: 'bg-purple-500'
  }
];

export function ChartGallery({
  charts,
  selectedChart,
  onChartSelect,
  onChartCreate,
  onChartUpdate,
  onChartDelete
}: ChartGalleryProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCharts = charts.filter(chart =>
    chart.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">Chart Gallery</h2>
          <p className="text-muted-foreground">
            Create interactive visualizations for Bangkok F&B data
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Input
            placeholder="Search charts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-64"
          />
          <Button onClick={() => onChartCreate('bar')}>
            <Plus className="w-4 h-4 mr-2" />
            New Chart
          </Button>
        </div>
      </div>

      {/* Chart Types */}
      <div className="mb-6">
        <h3 className="text-sm font-medium text-muted-foreground mb-3">Quick Create</h3>
        <div className="flex gap-2">
          {CHART_TYPES.map((type) => (
            <Button
              key={type.type}
              variant="outline"
              size="sm"
              onClick={() => onChartCreate(type.type)}
              className="flex items-center gap-2"
            >
              <type.icon className="w-4 h-4" />
              {type.name}
            </Button>
          ))}
        </div>
      </div>

      {/* Charts Grid */}
      <div className="flex-1">
        {filteredCharts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-border rounded-lg">
            <BarChart3 className="w-12 h-12 text-muted-foreground mb-4" />
            <h4 className="text-lg font-medium mb-2">No charts found</h4>
            <p className="text-muted-foreground text-center mb-4">
              Create your first chart to visualize Bangkok F&B data.
            </p>
            <Button onClick={() => onChartCreate('bar')}>
              <Plus className="w-4 h-4 mr-2" />
              Create Chart
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCharts.map((chart) => (
              <div
                key={chart.id}
                className="bg-card rounded-lg border border-border p-4 hover:shadow-md transition-shadow group"
              >
                <div className="aspect-video bg-muted/50 rounded-lg mb-3 overflow-hidden">
                  {chart.data && chart.data.length > 0 ? (
                    <ChartContainer
                      config={{
                        type: chart.type,
                        data: chart.data,
                        options: {
                          responsive: true,
                          maintainAspectRatio: false,
                          plugins: {
                            legend: { display: false },
                            title: { display: false }
                          },
                          scales: {
                            x: { display: false },
                            y: { display: false }
                          }
                        }
                      }}
                      options={{ height: 150 }}
                      className="w-full h-full"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <BarChart3 className="w-8 h-8 text-muted-foreground" />
                    </div>
                  )}
                </div>
                
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h4 className="font-semibold mb-1">{chart.title}</h4>
                    <p className="text-sm text-muted-foreground">
                      {chart.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="sm" onClick={() => onChartSelect(chart)}>
                      <Edit3 className="w-3 h-3" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => onChartDelete(chart.id)}>
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
                  <span className="bg-muted px-2 py-1 rounded capitalize">
                    {chart.type}
                  </span>
                  <span>{chart.lastModified.toLocaleDateString()}</span>
                </div>

                <Button variant="outline" size="sm" className="w-full" onClick={() => onChartSelect(chart)}>
                  <Eye className="w-3 h-3 mr-2" />
                  Edit Chart
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}