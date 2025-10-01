import React, { forwardRef } from 'react';
import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Brush,
  ReferenceLine
} from 'recharts';
import { BaseChart, BaseChartProps, ChartRef } from './BaseChart';

interface LineChartProps extends BaseChartProps {
  smooth?: boolean;
  showDots?: boolean;
  showBrush?: boolean;
  multiSeries?: string[];
  referenceLines?: Array<{
    x?: number | string;
    y?: number;
    label?: string;
    color?: string;
  }>;
}

export const LineChart = forwardRef<ChartRef, LineChartProps>(({
  data,
  config,
  smooth = false,
  showDots = true,
  showBrush = false,
  multiSeries,
  referenceLines = [],
  onDataPointClick,
  ...props
}, ref) => {
  const handlePointClick = (data: any, index: number) => {
    if (onDataPointClick) {
      onDataPointClick(data, index);
    }
  };

  const renderLines = () => {
    if (multiSeries && multiSeries.length > 0) {
      return multiSeries.map((series, index) => (
        <Line
          key={series}
          type={smooth ? 'monotone' : 'linear'}
          dataKey={series}
          stroke={config.colors[index % config.colors.length]}
          strokeWidth={2}
          dot={showDots ? { r: 4 } : false}
          onClick={handlePointClick}
          connectNulls={false}
        />
      ));
    } else {
      return (
        <Line
          type={smooth ? 'monotone' : 'linear'}
          dataKey={config.yAxis.dataKey}
          stroke={config.colors[0]}
          strokeWidth={2}
          dot={showDots ? { r: 4 } : false}
          onClick={handlePointClick}
          connectNulls={false}
        />
      );
    }
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border border-border rounded-lg shadow-lg p-3">
          <p className="font-medium">{`${config.xAxis.label || 'X'}: ${label}`}</p>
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

  const formatXAxisTick = (value: any) => {
    if (config.xAxis.type === 'time') {
      return new Date(value).toLocaleDateString();
    }
    return value;
  };

  return (
    <BaseChart ref={ref} data={data} config={config} {...props}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsLineChart
          data={data}
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          {config.showGrid && <CartesianGrid strokeDasharray="3 3" />}
          
          <XAxis
            dataKey={config.xAxis.dataKey}
            type={config.xAxis.type === 'number' ? 'number' : 'category'}
            tickFormatter={formatXAxisTick}
            label={config.xAxis.label ? { value: config.xAxis.label, position: 'insideBottom', offset: -5 } : undefined}
          />
          
          <YAxis
            type="number"
            label={config.yAxis.label ? { value: config.yAxis.label, angle: -90, position: 'insideLeft' } : undefined}
          />
          
          {config.showTooltip && <Tooltip content={<CustomTooltip />} />}
          {config.showLegend && <Legend />}
          
          {/* Reference Lines */}
          {referenceLines.map((refLine, index) => (
            <ReferenceLine
              key={index}
              x={refLine.x}
              y={refLine.y}
              stroke={refLine.color || '#666'}
              strokeDasharray="5 5"
              label={refLine.label}
            />
          ))}
          
          {renderLines()}
          
          {/* Brush for zooming */}
          {showBrush && (
            <Brush
              dataKey={config.xAxis.dataKey}
              height={30}
              stroke={config.colors[0]}
            />
          )}
        </RechartsLineChart>
      </ResponsiveContainer>
    </BaseChart>
  );
});

LineChart.displayName = 'LineChart';