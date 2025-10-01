import React, { forwardRef } from 'react';
import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { BaseChart, BaseChartProps, ChartRef } from './BaseChart';

interface BarChartProps extends BaseChartProps {
  orientation?: 'vertical' | 'horizontal';
  stacked?: boolean;
  groupBy?: string;
}

export const BarChart = forwardRef<ChartRef, BarChartProps>(({
  data,
  config,
  orientation = 'vertical',
  stacked = false,
  groupBy,
  onDataPointClick,
  ...props
}, ref) => {
  const handleBarClick = (data: any, index: number) => {
    if (onDataPointClick) {
      onDataPointClick(data, index);
    }
  };

  const renderBars = () => {
    if (groupBy && data.length > 0) {
      // Get unique values for groupBy field
      const groups = [...new Set(data.map(item => item[groupBy]))];
      return groups.map((group, index) => (
        <Bar
          key={group}
          dataKey={group}
          fill={config.colors[index % config.colors.length]}
          onClick={handleBarClick}
          stackId={stacked ? 'stack' : undefined}
        />
      ));
    } else {
      return (
        <Bar
          dataKey={config.yAxis.dataKey}
          fill={config.colors[0]}
          onClick={handleBarClick}
        />
      );
    }
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border border-border rounded-lg shadow-lg p-3">
          <p className="font-medium">{`${config.xAxis.label || 'Category'}: ${label}`}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              {`${entry.dataKey}: ${entry.value}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <BaseChart ref={ref} data={data} config={config} {...props}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsBarChart
          data={data}
          layout={orientation === 'horizontal' ? 'horizontal' : 'vertical'}
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          {config.showGrid && <CartesianGrid strokeDasharray="3 3" />}
          
          <XAxis
            dataKey={config.xAxis.dataKey}
            type={orientation === 'horizontal' ? 'number' : 'category'}
            label={config.xAxis.label ? { value: config.xAxis.label, position: 'insideBottom', offset: -5 } : undefined}
          />
          
          <YAxis
            type={orientation === 'horizontal' ? 'category' : 'number'}
            label={config.yAxis.label ? { value: config.yAxis.label, angle: -90, position: 'insideLeft' } : undefined}
          />
          
          {config.showTooltip && <Tooltip content={<CustomTooltip />} />}
          {config.showLegend && <Legend />}
          
          {renderBars()}
        </RechartsBarChart>
      </ResponsiveContainer>
    </BaseChart>
  );
});

BarChart.displayName = 'BarChart';