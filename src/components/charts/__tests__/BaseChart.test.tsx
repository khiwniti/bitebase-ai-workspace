import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { BaseChart, ChartConfig, ChartData } from '../BaseChart';

// Mock data
const mockData: ChartData[] = [
  { name: 'Restaurant A', revenue: 1000, customers: 50 },
  { name: 'Restaurant B', revenue: 1500, customers: 75 },
  { name: 'Restaurant C', revenue: 800, customers: 40 }
];

const mockConfig: ChartConfig = {
  title: 'Test Chart',
  subtitle: 'Test Subtitle',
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

describe('BaseChart', () => {
  it('renders chart with title and subtitle', () => {
    render(
      <BaseChart data={mockData} config={mockConfig}>
        <div data-testid="chart-content">Chart Content</div>
      </BaseChart>
    );

    expect(screen.getByText('Test Chart')).toBeInTheDocument();
    expect(screen.getByText('Test Subtitle')).toBeInTheDocument();
    expect(screen.getByTestId('chart-content')).toBeInTheDocument();
  });

  it('shows loading state', () => {
    render(
      <BaseChart data={mockData} config={mockConfig} loading={true}>
        <div>Chart Content</div>
      </BaseChart>
    );

    expect(screen.getByText('Loading chart...')).toBeInTheDocument();
  });

  it('shows error state', () => {
    render(
      <BaseChart data={mockData} config={mockConfig} error="Test error">
        <div>Chart Content</div>
      </BaseChart>
    );

    expect(screen.getByText('Chart Error')).toBeInTheDocument();
    expect(screen.getByText('Test error')).toBeInTheDocument();
  });

  it('shows empty state when no data', () => {
    render(
      <BaseChart data={[]} config={mockConfig}>
        <div>Chart Content</div>
      </BaseChart>
    );

    expect(screen.getByText('No data available')).toBeInTheDocument();
    expect(screen.getByText('Add data to display chart')).toBeInTheDocument();
  });

  it('displays data point count in footer', () => {
    render(
      <BaseChart data={mockData} config={mockConfig}>
        <div>Chart Content</div>
      </BaseChart>
    );

    expect(screen.getByText('3 data points')).toBeInTheDocument();
  });

  it('calls onExport when export button is clicked', () => {
    const mockOnExport = jest.fn();
    
    render(
      <BaseChart data={mockData} config={mockConfig} onExport={mockOnExport}>
        <div>Chart Content</div>
      </BaseChart>
    );

    // Hover to show actions
    const chartContainer = screen.getByText('Chart Content').closest('.group');
    fireEvent.mouseEnter(chartContainer!);

    // Click export button
    const exportButton = screen.getByRole('button');
    fireEvent.click(exportButton);

    expect(mockOnExport).toHaveBeenCalledWith('png');
  });

  it('applies custom width and height', () => {
    render(
      <BaseChart data={mockData} config={mockConfig} width={800} height={600}>
        <div>Chart Content</div>
      </BaseChart>
    );

    const chartContainer = screen.getByText('Chart Content').closest('div[style*="width"]');
    expect(chartContainer).toHaveStyle({ width: '800px', height: '600px' });
  });

  it('applies custom className', () => {
    render(
      <BaseChart data={mockData} config={mockConfig} className="custom-chart">
        <div>Chart Content</div>
      </BaseChart>
    );

    expect(screen.getByText('Chart Content').closest('.custom-chart')).toBeInTheDocument();
  });
});

describe('BaseChart with ref', () => {
  it('exposes chart methods through ref', () => {
    const chartRef = React.createRef<any>();
    
    render(
      <BaseChart ref={chartRef} data={mockData} config={mockConfig}>
        <div>Chart Content</div>
      </BaseChart>
    );

    expect(chartRef.current).toHaveProperty('exportChart');
    expect(chartRef.current).toHaveProperty('refreshData');
    expect(chartRef.current).toHaveProperty('getChartData');
    expect(chartRef.current.getChartData()).toEqual(mockData);
  });
});