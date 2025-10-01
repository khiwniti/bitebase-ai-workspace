/**
 * Bangkok F&B Insights Charts Component
 * Specialized visualization components for Bangkok restaurant market analysis
 */

'use client';

import React, { useState, useMemo } from 'react';
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell,
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ReferenceLine, ReferenceArea
} from 'recharts';
import { BangkokChartTemplates, BANGKOK_CHART_TEMPLATES, BangkokChartTemplate } from '@/lib/charts/bangkok-templates';
import { BangkokLocalizer } from '@/lib/localization/bangkok';
import { BangkokDistrict, CuisineType } from '@/lib/data/models';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { 
  TrendingUp, TrendingDown, MapPin, Users, DollarSign, 
  Calendar, Clock, BarChart3, PieChart as PieChartIcon,
  LineChart as LineChartIcon, Activity, Info
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface BangkokInsightsChartsProps {
  data: Record<string, any[]>;
  selectedTemplate?: string;
  showControls?: boolean;
  autoResize?: boolean;
  theme?: 'light' | 'dark';
  className?: string;
  onTemplateChange?: (templateId: string) => void;
  onDataPointClick?: (data: any, templateId: string) => void;
}

export function BangkokInsightsCharts({
  data,
  selectedTemplate,
  showControls = true,
  autoResize = true,
  theme = 'light',
  className,
  onTemplateChange,
  onDataPointClick
}: BangkokInsightsChartsProps) {
  const [currentTemplate, setCurrentTemplate] = useState(
    selectedTemplate || BANGKOK_CHART_TEMPLATES[0].id
  );
  const [showThai, setShowThai] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showAnnotations, setShowAnnotations] = useState(true);

  const template = useMemo(() => 
    BangkokChartTemplates.getTemplate(currentTemplate),
    [currentTemplate]
  );

  const chartConfig = useMemo(() => {
    if (!template) return null;
    return BangkokChartTemplates.createBangkokChartConfig(template, {
      showThai,
      theme,
      timeFormat: showThai ? 'thai' : 'english'
    });
  }, [template, showThai, theme]);

  const filteredTemplates = useMemo(() => {
    if (selectedCategory === 'all') return BANGKOK_CHART_TEMPLATES;
    return BangkokChartTemplates.getTemplatesByCategory(selectedCategory as any);
  }, [selectedCategory]);

  const chartData = useMemo(() => {
    if (!template) return [];
    const templateData = data[template.id] || data.default || [];
    return templateData;
  }, [data, template]);

  const annotations = useMemo(() => {
    if (!template || !showAnnotations) return [];
    return BangkokChartTemplates.getBangkokAnnotations(template.id, chartData);
  }, [template, chartData, showAnnotations]);

  const handleTemplateChange = (templateId: string) => {
    setCurrentTemplate(templateId);
    onTemplateChange?.(templateId);
  };

  const handleDataPointClick = (data: any) => {
    if (template) {
      onDataPointClick?.(data, template.id);
    }
  };

  const getChartIcon = (chartType: string) => {
    switch (chartType) {
      case 'bar': return <BarChart3 className="w-4 h-4" />;
      case 'line': return <LineChartIcon className="w-4 h-4" />;
      case 'pie': return <PieChartIcon className="w-4 h-4" />;
      case 'area': return <Activity className="w-4 h-4" />;
      case 'scatter': return <TrendingUp className="w-4 h-4" />;
      case 'map': return <MapPin className="w-4 h-4" />;
      default: return <BarChart3 className="w-4 h-4" />;
    }
  };

  const renderChart = () => {
    if (!template || !chartConfig || chartData.length === 0) {
      return (
        <div className="flex items-center justify-center h-64 text-muted-foreground">
          <div className="text-center">
            <Info className="w-8 h-8 mx-auto mb-2" />
            <p>No data available for this chart</p>
          </div>
        </div>
      );
    }

    const colors = BangkokChartTemplates.generateColorPalette(
      template.colorScheme.id,
      10,
      'primary'
    );

    const commonProps = {
      data: chartData,
      margin: chartConfig.margin,
      onClick: handleDataPointClick
    };

    switch (template.chartType) {
      case 'bar':
        return (
          <BarChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="district" 
              tickFormatter={chartConfig.formatters.district}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis tickFormatter={chartConfig.formatters.currency} />
            <Tooltip 
              formatter={(value: any, name: string) => [
                chartConfig.formatters.currency(value),
                name
              ]}
              labelFormatter={chartConfig.formatters.district}
            />
            <Legend />
            <Bar dataKey="revenue" fill={colors[0]} />
            {annotations.map((annotation, index) => (
              annotation.type === 'line' && (
                <ReferenceLine 
                  key={index}
                  y={annotation.value}
                  stroke={annotation.color}
                  strokeDasharray="5 5"
                  label={annotation.label}
                />
              )
            ))}
          </BarChart>
        );

      case 'line':
        return (
          <LineChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="date" 
              tickFormatter={chartConfig.formatters.date}
            />
            <YAxis tickFormatter={chartConfig.formatters.number} />
            <Tooltip 
              formatter={(value: any, name: string) => [
                chartConfig.formatters.number(value),
                name
              ]}
              labelFormatter={chartConfig.formatters.date}
            />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="value" 
              stroke={colors[0]} 
              strokeWidth={chartConfig.strokeWidth || 2}
              dot={{ r: chartConfig.dot?.r || 3 }}
            />
            {annotations.map((annotation, index) => (
              annotation.type === 'area' && (
                <ReferenceArea
                  key={index}
                  x1={annotation.value[0]}
                  x2={annotation.value[1]}
                  fill={annotation.color}
                  label={annotation.label}
                />
              )
            ))}
          </LineChart>
        );

      case 'area':
        return (
          <AreaChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="date" 
              tickFormatter={chartConfig.formatters.date}
            />
            <YAxis tickFormatter={chartConfig.formatters.currency} />
            <Tooltip 
              formatter={(value: any, name: string) => [
                chartConfig.formatters.currency(value),
                name
              ]}
              labelFormatter={chartConfig.formatters.date}
            />
            <Legend />
            <Area 
              type="monotone" 
              dataKey="revenue" 
              stackId="1" 
              stroke={colors[0]} 
              fill={colors[0]}
              fillOpacity={0.6}
            />
          </AreaChart>
        );

      case 'pie':
        return (
          <PieChart {...commonProps}>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={chartConfig.innerRadius || 0}
              outerRadius={chartConfig.outerRadius || 80}
              paddingAngle={5}
              dataKey="value"
              label={(entry) => chartConfig.formatters.cuisine(entry.cuisine)}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
              ))}
            </Pie>
            <Tooltip 
              formatter={(value: any) => [
                chartConfig.formatters.number(value),
                'Orders'
              ]}
            />
            <Legend />
          </PieChart>
        );

      case 'scatter':
        return (
          <ScatterChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              type="number" 
              dataKey="popularity_score" 
              name="Popularity"
              tickFormatter={chartConfig.formatters.number}
            />
            <YAxis 
              type="number" 
              dataKey="profit_margin" 
              name="Profit Margin"
              tickFormatter={chartConfig.formatters.percentage}
            />
            <Tooltip 
              formatter={(value: any, name: string) => [
                name === 'Profit Margin' 
                  ? chartConfig.formatters.percentage(value)
                  : chartConfig.formatters.number(value),
                name
              ]}
              labelFormatter={(label) => `Item: ${label}`}
            />
            <Scatter dataKey="profit_margin" fill={colors[0]} />
          </ScatterChart>
        );

      default:
        return (
          <div className="flex items-center justify-center h-64 text-muted-foreground">
            <p>Chart type not supported</p>
          </div>
        );
    }
  };

  const getInsightsSummary = () => {
    if (!template || chartData.length === 0) return null;

    // Calculate basic insights based on template type
    const insights: Array<{ 
      label: string; 
      value: string; 
      trend?: 'up' | 'down' | 'neutral';
      icon: React.ReactNode;
    }> = [];

    if (template.category === 'revenue') {
      const totalRevenue = chartData.reduce((sum, item) => sum + (item.revenue || 0), 0);
      const avgRevenue = totalRevenue / chartData.length;
      
      insights.push({
        label: 'Total Revenue',
        value: BangkokLocalizer.formatCurrency(totalRevenue),
        trend: 'up',
        icon: <DollarSign className="w-4 h-4" />
      });
      
      insights.push({
        label: 'Average Revenue',
        value: BangkokLocalizer.formatCurrency(avgRevenue),
        trend: 'neutral',
        icon: <BarChart3 className="w-4 h-4" />
      });
    }

    if (template.category === 'customers') {
      const totalCustomers = chartData.reduce((sum, item) => sum + (item.customers || item.density || 0), 0);
      
      insights.push({
        label: 'Total Customers',
        value: BangkokLocalizer.formatNumber(totalCustomers),
        trend: 'up',
        icon: <Users className="w-4 h-4" />
      });
    }

    if (template.category === 'location') {
      insights.push({
        label: 'Districts Analyzed',
        value: chartData.length.toString(),
        trend: 'neutral',
        icon: <MapPin className="w-4 h-4" />
      });
    }

    return insights;
  };

  if (!template) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-64 text-muted-foreground">
            <p>Template not found</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      {/* Controls */}
      {showControls && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {getChartIcon(template.chartType)}
                <CardTitle className="text-sm">Chart Configuration</CardTitle>
              </div>
              <Badge variant="outline" className="text-xs">
                {template.category}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="category" className="text-xs">Category</Label>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="revenue">Revenue</SelectItem>
                    <SelectItem value="customers">Customers</SelectItem>
                    <SelectItem value="menu">Menu</SelectItem>
                    <SelectItem value="location">Location</SelectItem>
                    <SelectItem value="time-series">Time Series</SelectItem>
                    <SelectItem value="comparison">Comparison</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="template" className="text-xs">Template</Label>
                <Select value={currentTemplate} onValueChange={handleTemplateChange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredTemplates.map(tmpl => (
                      <SelectItem key={tmpl.id} value={tmpl.id}>
                        {tmpl.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="thai-language"
                    checked={showThai}
                    onCheckedChange={setShowThai}
                  />
                  <Label htmlFor="thai-language" className="text-xs">Show Thai</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="annotations"
                    checked={showAnnotations}
                    onCheckedChange={setShowAnnotations}
                  />
                  <Label htmlFor="annotations" className="text-xs">Annotations</Label>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Insights Summary */}
      {getInsightsSummary() && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {getInsightsSummary()?.map((insight, index) => (
            <Card key={index}>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  {insight.icon}
                  <div>
                    <p className="text-xs text-muted-foreground">{insight.label}</p>
                    <div className="flex items-center gap-1">
                      <p className="text-lg font-semibold">{insight.value}</p>
                      {insight.trend === 'up' && (
                        <TrendingUp className="w-3 h-3 text-green-500" />
                      )}
                      {insight.trend === 'down' && (
                        <TrendingDown className="w-3 h-3 text-red-500" />
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Main Chart */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                {getChartIcon(template.chartType)}
                {template.name}
              </CardTitle>
              <CardDescription className="text-sm">
                {template.description}
              </CardDescription>
            </div>
            <Badge variant="secondary" className="text-xs">
              {chartData.length} data points
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-96">
            <ResponsiveContainer width="100%" height="100%">
              {renderChart()}
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Template Info */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Info className="w-4 h-4" />
            Template Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <p className="font-medium mb-1">Recommended Use Cases:</p>
              <div className="flex flex-wrap gap-1">
                {template.recommended.useCases.map(useCase => (
                  <Badge key={useCase} variant="outline" className="text-xs">
                    {useCase}
                  </Badge>
                ))}
              </div>
            </div>
            <div>
              <p className="font-medium mb-1">Recommended Datasets:</p>
              <div className="flex flex-wrap gap-1">
                {template.recommended.datasets.map(dataset => (
                  <Badge key={dataset} variant="outline" className="text-xs">
                    {dataset}
                  </Badge>
                ))}
              </div>
            </div>
            {template.recommended.districts && (
              <div>
                <p className="font-medium mb-1">Recommended Districts:</p>
                <div className="flex flex-wrap gap-1">
                  {template.recommended.districts.map(district => (
                    <Badge key={district} variant="outline" className="text-xs">
                      {BangkokLocalizer.formatDistrictName(district)}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {template.recommended.timeFrames && (
              <div>
                <p className="font-medium mb-1">Time Frames:</p>
                <div className="flex flex-wrap gap-1">
                  {template.recommended.timeFrames.map(timeFrame => (
                    <Badge key={timeFrame} variant="outline" className="text-xs">
                      {timeFrame}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default BangkokInsightsCharts;