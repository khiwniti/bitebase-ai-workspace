import React, { forwardRef } from 'react';
import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { BaseChart, BaseChartProps, ChartRef } from './BaseChart';

interface PieChartProps extends BaseChartProps {
  innerRadius?: number;
  outerRadius?: number;
  showLabels?: boolean;
  labelPosition?: 'inside' | 'outside';
  startAngle?: number;
  endAngle?: number;
}

export const PieChart = forwardRef<ChartRef, PieChartProps>(({
  data,
  config,
  innerRadius = 0,
  outerRadius = 80,
  showLabels = true,
  labelPosition = 'outside',
  startAngle = 0,
  endAngle = 360,
  onDataPointClick,
  ...props
}, ref) => {
  const handleCellClick = (data: any, index: number) => {
    if (onDataPointClick) {
      onDataPointClick(data, index);
    }
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div className="bg-background border border-border rounded-lg shadow-lg p-3">
          <p className="font-medium">{data.name}</p>
          <p style={{ color: data.color }}>
            {`${config.yAxis.label || 'Value'}: ${data.value}`}
          </p>
          <p className="text-sm text-muted-foreground">
            {`${((data.value / data.payload.total) * 100).toFixed(1)}%`}
          </p>
        </div>
      );
    }
    return null;
  };

  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }: any) => {
    if (!showLabels || percent < 0.05) return null; // Don't show labels for slices < 5%
    
    const RADIAN = Math.PI / 180;
    const radius = labelPosition === 'inside' 
      ? innerRadius + (outerRadius - innerRadius) * 0.5
      : outerRadius + 30;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text
        x={x}
        y={y}
        fill={labelPosition === 'inside' ? '#fff' : '#000'}
        textAnchor={x > cx ? 'start' : 'end'}
        dominantBaseline="central"
        fontSize={12}
        fontWeight={labelPosition === 'inside' ? 'bold' : 'normal'}
      >
        {labelPosition === 'inside' 
          ? `${(percent * 100).toFixed(0)}%`
          : `${name} (${(percent * 100).toFixed(1)}%)`
        }
      </text>
    );
  };

  // Calculate total for percentage calculations
  const dataWithTotal = data.map(item => ({
    ...item,
    total: data.reduce((sum, d) => sum + (d[config.yAxis.dataKey] || 0), 0)
  }));

  return (
    <BaseChart ref={ref} data={data} config={config} {...props}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsPieChart margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <Pie
            data={dataWithTotal}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={showLabels ? renderCustomLabel : false}
            outerRadius={outerRadius}
            innerRadius={innerRadius}
            fill="#8884d8"
            dataKey={config.yAxis.dataKey}
            nameKey={config.xAxis.dataKey}
            startAngle={startAngle}
            endAngle={endAngle}
            onClick={handleCellClick}
          >
            {dataWithTotal.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={config.colors[index % config.colors.length]}
                stroke={config.colors[index % config.colors.length]}
                strokeWidth={2}
              />
            ))}
          </Pie>
          
          {config.showTooltip && <Tooltip content={<CustomTooltip />} />}
          {config.showLegend && (
            <Legend
              verticalAlign="bottom"
              height={36}
              formatter={(value, entry) => (
                <span style={{ color: entry.color }}>
                  {value}
                </span>
              )}
            />
          )}
        </RechartsPieChart>
      </ResponsiveContainer>
    </BaseChart>
  );
});

PieChart.displayName = 'PieChart';