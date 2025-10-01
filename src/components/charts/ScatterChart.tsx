import React, { forwardRef } from 'react';
import {
  ScatterChart as RechartsScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { BaseChart, BaseChartProps, ChartRef } from './BaseChart';

interface ScatterChartProps extends BaseChartProps {
  zAxis?: {
    dataKey: string;
    range?: [number, number];
  };
  showTrendLine?: boolean;
  groupBy?: string;
  referenceLines?: Array<{
    x?: number;
    y?: number;
    label?: string;
    color?: string;
  }>;
}

export const ScatterChart = forwardRef<ChartRef, ScatterChartProps>(({
  data,
  config,
  zAxis,
  showTrendLine = false,
  groupBy,
  referenceLines = [],
  onDataPointClick,
  ...props
}, ref) => {
  const handlePointClick = (data: any, index: number) => {
    if (onDataPointClick) {
      onDataPointClick(data, index);
    }
  };

  const renderScatters = () => {
    if (groupBy && data.length > 0) {
      // Group data by the groupBy field
      const groups = [...new Set(data.map(item => item[groupBy]))];
      return groups.map((group, index) => {
        const groupData = data.filter(item => item[groupBy] === group);
        return (
          <Scatter
            key={group}
            name={group}
            data={groupData}
            fill={config.colors[index % config.colors.length]}
            onClick={handlePointClick}
          />
        );
      });
    } else {
      return (
        <Scatter
          name="Data"
          data={data}
          fill={config.colors[0]}
          onClick={handlePointClick}
        />
      );
    }
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-background border border-border rounded-lg shadow-lg p-3">
          <p className="font-medium">{groupBy ? data[groupBy] : 'Data Point'}</p>
          <p>{`${config.xAxis.label || 'X'}: ${data[config.xAxis.dataKey]}`}</p>
          <p>{`${config.yAxis.label || 'Y'}: ${data[config.yAxis.dataKey]}`}</p>
          {zAxis && (
            <p>{`${zAxis.dataKey}: ${data[zAxis.dataKey]}`}</p>
          )}
        </div>
      );
    }
    return null;
  };

  // Calculate trend line if requested
  const calculateTrendLine = () => {
    if (!showTrendLine || data.length < 2) return null;

    const xValues = data.map(d => Number(d[config.xAxis.dataKey])).filter(x => !isNaN(x));
    const yValues = data.map(d => Number(d[config.yAxis.dataKey])).filter(y => !isNaN(y));
    
    if (xValues.length !== yValues.length || xValues.length < 2) return null;

    // Simple linear regression
    const n = xValues.length;
    const sumX = xValues.reduce((a, b) => a + b, 0);
    const sumY = yValues.reduce((a, b) => a + b, 0);
    const sumXY = xValues.reduce((sum, x, i) => sum + x * yValues[i], 0);
    const sumXX = xValues.reduce((sum, x) => sum + x * x, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    const minX = Math.min(...xValues);
    const maxX = Math.max(...xValues);

    return [
      { [config.xAxis.dataKey]: minX, trendY: slope * minX + intercept },
      { [config.xAxis.dataKey]: maxX, trendY: slope * maxX + intercept }
    ];
  };

  const trendLineData = calculateTrendLine();

  return (
    <BaseChart ref={ref} data={data} config={config} {...props}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsScatterChart
          data={data}
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          {config.showGrid && <CartesianGrid strokeDasharray="3 3" />}
          
          <XAxis
            type="number"
            dataKey={config.xAxis.dataKey}
            name={config.xAxis.label}
            label={config.xAxis.label ? { value: config.xAxis.label, position: 'insideBottom', offset: -5 } : undefined}
          />
          
          <YAxis
            type="number"
            dataKey={config.yAxis.dataKey}
            name={config.yAxis.label}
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
          
          {renderScatters()}
          
          {/* Trend Line */}
          {trendLineData && (
            <Scatter
              name="Trend"
              data={trendLineData}
              fill="none"
              line={{ stroke: '#ff7300', strokeWidth: 2, strokeDasharray: '5 5' }}
              shape={() => null}
            />
          )}
        </RechartsScatterChart>
      </ResponsiveContainer>
    </BaseChart>
  );
});

ScatterChart.displayName = 'ScatterChart';