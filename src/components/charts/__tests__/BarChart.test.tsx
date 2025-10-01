import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { BarChart } from '../BarChart';
import { ChartConfig, ChartData } from '../BaseChart';

// Mock Recharts components
jest.mock('recharts', () => ({
  BarChart: ({ children, ...props }: any) => (
    <div data-testid="recharts-bar-chart" {...props}>
      {children}
    </div>
  ),
  Bar: ({ dataKey, fill }: any) => (
    <div data-testid="recharts-bar" data-datakey={dataKey} data-fill={fill} />
  ),
  XAxis: ({ dataKey, label }: any) => (
    <div data-testid="recharts-x-axis" data-datakey={dataKey} data-label={label?.value} />
  ),
  YAxis: ({ label }: any) => (
    <div data-testid="recharts-y-axis" data-label={label?.value} />
  ),
  CartesianGrid: () => <div data-testid="recharts-grid" />,
  Tooltip: () => <div data-testid="recharts-tooltip" />,
  Legend: () => <div data-testid="recharts-legend" />,
  ResponsiveContainer: ({ children }: any) => (
    <div data-testid="recharts-responsive-container">{children}</div>
  )
}));

const mockData: ChartData[] = [
  { name: 'Restaurant A', revenue: 1000, category: 'Thai' },
  { name: 'Restaurant B', revenue: 1500, category: 'Japanese' },
  { name: 'Restaurant C', revenue: 800, category: 'Thai' }
];

const mockConfig: ChartConfig = {
  title: 'Revenue by Restaurant',
  xAxis: {
    dataKey: 'name',
    label: 'Restaurant',
    type: 'category'
  },
  yAxis: {
    dataKey: 'revenue',
    label: 'Revenue (THB)',
    type: 'number'
  },
  colors: ['#3b82f6', '#10b981', '#f59e0b'],
  showLegend: true,
  showGrid: true,
  showTooltip: true,
  responsive: true,
  animation: true
};

describe('BarChart', () => {
  it('renders bar chart with correct structure', () => {
    render(<BarChart data={mockData} config={mockConfig} />);

    expect(screen.getByTestId('recharts-responsive-container')).toBeInTheDocument();
    expect(screen.getByTestId('recharts-bar-chart')).toBeInTheDocument();
    expect(screen.getByTestId('recharts-bar')).toBeInTheDocument();
  });

  it('renders with correct data key and color', () => {
    render(<BarChart data={mockData} config={mockConfig} />);

    const bar = screen.getByTestId('recharts-bar');
    expect(bar).toHaveAttribute('data-datakey', 'revenue');
    expect(bar).toHaveAttribute('data-fill', '#3b82f6');
  });

  it('renders axes with correct configuration', () => {
    render(<BarChart data={mockData} config={mockConfig} />);

    const xAxis = screen.getByTestId('recharts-x-axis');
    const yAxis = screen.getByTestId('recharts-y-axis');

    expect(xAxis).toHaveAttribute('data-datakey', 'name');
    expect(xAxis).toHaveAttribute('data-label', 'Restaurant');
    expect(yAxis).toHaveAttribute('data-label', 'Revenue (THB)');
  });

  it('renders grid when showGrid is true', () => {
    render(<BarChart data={mockData} config={mockConfig} />);
    expect(screen.getByTestId('recharts-grid')).toBeInTheDocument();
  });

  it('does not render grid when showGrid is false', () => {
    const configWithoutGrid = { ...mockConfig, showGrid: false };
    render(<BarChart data={mockData} config={configWithoutGrid} />);
    expect(screen.queryByTestId('recharts-grid')).not.toBeInTheDocument();
  });

  it('renders tooltip when showTooltip is true', () => {
    render(<BarChart data={mockData} config={mockConfig} />);
    expect(screen.getByTestId('recharts-tooltip')).toBeInTheDocument();
  });

  it('renders legend when showLegend is true', () => {
    render(<BarChart data={mockData} config={mockConfig} />);
    expect(screen.getByTestId('recharts-legend')).toBeInTheDocument();
  });

  it('handles horizontal orientation', () => {
    render(<BarChart data={mockData} config={mockConfig} orientation="horizontal" />);

    const barChart = screen.getByTestId('recharts-bar-chart');
    expect(barChart).toHaveAttribute('layout', 'horizontal');
  });

  it('handles vertical orientation (default)', () => {
    render(<BarChart data={mockData} config={mockConfig} />);

    const barChart = screen.getByTestId('recharts-bar-chart');
    expect(barChart).toHaveAttribute('layout', 'vertical');
  });

  it('renders multiple bars when groupBy is specified', () => {
    render(<BarChart data={mockData} config={mockConfig} groupBy="category" />);

    // Should render bars for each unique category
    const bars = screen.getAllByTestId('recharts-bar');
    expect(bars.length).toBeGreaterThan(1);
  });

  it('renders chart title from config', () => {
    render(<BarChart data={mockData} config={mockConfig} />);
    expect(screen.getByText('Revenue by Restaurant')).toBeInTheDocument();
  });
});