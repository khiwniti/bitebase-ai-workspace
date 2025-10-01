/**
 * Bangkok F&B Industry-Specific Chart Templates
 */

'use client';

import React from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  Area,
  AreaChart,
  ComposedChart
} from 'recharts';
import { BangkokLocalizer, BANGKOK_LOCALIZATION } from '@/lib/localization/bangkok';
import { BangkokDistrict, CuisineType } from '@/lib/data/models';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Clock,
  MapPin,
  DollarSign,
  Users,
  TrendingUp,
  Star,
  Utensils,
  Coffee
} from 'lucide-react';

// Chart data interfaces
export interface RestaurantPerformanceData {
  month: string;
  revenue: number;
  customers: number;
  averageOrderValue: number;
  district: BangkokDistrict;
}

export interface PeakHoursData {
  hour: string;
  orders: number;
  revenue: number;
  day: 'weekday' | 'weekend';
}

export interface CuisinePopularityData {
  cuisine: CuisineType;
  restaurants: number;
  averageRating: number;
  averagePrice: number;
  revenue: number;
}

export interface DistrictAnalysisData {
  district: BangkokDistrict;
  restaurants: number;
  avgRating: number;
  avgPrice: number;
  revenue: number;
  zone: string;
}

export interface SeasonalTrendsData {
  month: string;
  orders: number;
  revenue: number;
  popularItems: string[];
  weatherFactor: number;
}

// Bangkok F&B color schemes
const BANGKOK_COLORS = {
  primary: '#FF6B35', // Thai orange
  secondary: '#004225', // Thai green
  accent: '#FFD23F', // Thai gold
  zones: {
    central: '#FF6B35',
    north: '#4A90E2',
    south: '#7ED321',
    east: '#F5A623',
    west: '#9013FE'
  },
  cuisines: {
    Thai: '#FF6B35',
    Chinese: '#D0021B',
    Japanese: '#E94B3C',
    Korean: '#F5A623',
    Italian: '#7ED321',
    International: '#50E3C2',
    'Street Food': '#FFD23F',
    Seafood: '#4A90E2'
  },
  mealTimes: {
    breakfast: '#FFD23F',
    lunch: '#FF6B35',
    dinner: '#004225',
    'late-night': '#9013FE'
  }
};

// Custom tooltip for Bangkok data
const BangkokTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 border rounded-lg shadow-lg">
        <p className="font-medium">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-sm">
              {entry.name}: {
                entry.name.toLowerCase().includes('revenue') || entry.name.toLowerCase().includes('price')
                  ? BangkokLocalizer.formatBusinessCurrency(entry.value)
                  : entry.name.toLowerCase().includes('rating')
                  ? `${entry.value.toFixed(1)} ⭐`
                  : BangkokLocalizer.formatNumber(entry.value)
              }
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

// 1. Restaurant Performance by District
export function DistrictPerformanceChart({
  data,
  className
}: {
  data: DistrictAnalysisData[];
  className?: string;
}) {
  const chartData = data.map(item => ({
    ...item,
    districtName: BangkokLocalizer.formatDistrictName(item.district, { format: 'english' }),
    districtThai: BangkokLocalizer.formatDistrictName(item.district, { format: 'thai' }),
    formattedRevenue: BangkokLocalizer.formatBusinessCurrency(item.revenue, { precision: 'thousands' })
  }));

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="w-5 h-5" />
          Restaurant Performance by Bangkok District
        </CardTitle>
        <CardDescription>
          Revenue and rating analysis across Bangkok districts
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <ComposedChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="districtName"
              angle={-45}
              textAnchor="end"
              height={100}
              interval={0}
              fontSize={11}
            />
            <YAxis yAxisId="revenue" orientation="left" />
            <YAxis yAxisId="rating" orientation="right" domain={[0, 5]} />
            <Tooltip content={<BangkokTooltip />} />
            <Legend />
            <Bar
              yAxisId="revenue"
              dataKey="revenue"
              fill={BANGKOK_COLORS.primary}
              name="Revenue (THB)"
            />
            <Line
              yAxisId="rating"
              type="monotone"
              dataKey="avgRating"
              stroke={BANGKOK_COLORS.secondary}
              strokeWidth={3}
              name="Avg Rating"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

// 2. Peak Hours Analysis
export function BangkokPeakHoursChart({
  data,
  className
}: {
  data: PeakHoursData[];
  className?: string;
}) {
  const weekdayData = data.filter(d => d.day === 'weekday');
  const weekendData = data.filter(d => d.day === 'weekend');

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="w-5 h-5" />
          Bangkok Restaurant Peak Hours
        </CardTitle>
        <CardDescription>
          Order patterns throughout the day (Bangkok time)
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="hour" />
            <YAxis />
            <Tooltip content={<BangkokTooltip />} />
            <Legend />
            <Area
              type="monotone"
              dataKey="orders"
              stackId="1"
              stroke={BANGKOK_COLORS.primary}
              fill={BANGKOK_COLORS.primary}
              fillOpacity={0.6}
              name="Orders"
            />
          </AreaChart>
        </ResponsiveContainer>

        <div className="mt-4 grid grid-cols-3 gap-4 text-center">
          {Object.entries(BangkokLocalizer.getPeakHours()).map(([meal, times]) => (
            <div key={meal} className="p-2 bg-gray-50 rounded">
              <div className="font-medium capitalize text-sm">{meal}</div>
              <div className="text-xs text-gray-600">
                {BangkokLocalizer.formatBusinessHours(times.start, times.end)}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// 3. Cuisine Popularity & Revenue
export function CuisineAnalysisChart({
  data,
  className
}: {
  data: CuisinePopularityData[];
  className?: string;
}) {
  const chartData = data.map(item => ({
    ...item,
    cuisineName: BangkokLocalizer.formatCuisineName(item.cuisine, { format: 'english' }),
    cuisineThai: BangkokLocalizer.formatCuisineName(item.cuisine, { format: 'thai' })
  }));

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Utensils className="w-5 h-5" />
          Cuisine Analysis in Bangkok
        </CardTitle>
        <CardDescription>
          Popularity, pricing, and performance by cuisine type
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Revenue by Cuisine */}
          <div>
            <h4 className="text-sm font-medium mb-2">Revenue by Cuisine</h4>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="revenue"
                  label={({ cuisineName, percent }) =>
                    `${cuisineName} ${(percent * 100).toFixed(0)}%`
                  }
                >
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={BANGKOK_COLORS.cuisines[entry.cuisine as keyof typeof BANGKOK_COLORS.cuisines] || BANGKOK_COLORS.primary}
                    />
                  ))}
                </Pie>
                <Tooltip content={<BangkokTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Rating vs Price Scatter */}
          <div>
            <h4 className="text-sm font-medium mb-2">Rating vs Average Price</h4>
            <ResponsiveContainer width="100%" height={250}>
              <ScatterChart data={chartData}>
                <CartesianGrid />
                <XAxis dataKey="averagePrice" name="Avg Price" />
                <YAxis dataKey="averageRating" name="Rating" domain={[0, 5]} />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  content={<BangkokTooltip />}
                />
                <Scatter
                  name="Cuisines"
                  dataKey="restaurants"
                  fill={BANGKOK_COLORS.accent}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Popular Dishes */}
        <div className="mt-4">
          <h4 className="text-sm font-medium mb-2">Popular Dishes by Cuisine</h4>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
            {chartData.slice(0, 8).map(item => {
              const dishes = BangkokLocalizer.getPopularDishes(item.cuisine);
              return (
                <div key={item.cuisine} className="p-2 bg-gray-50 rounded text-xs">
                  <div className="font-medium">{item.cuisineName}</div>
                  <div className="space-y-1 mt-1">
                    {dishes.slice(0, 2).map(dish => (
                      <Badge key={dish} variant="outline" className="text-xs">
                        {dish}
                      </Badge>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// 4. Seasonal Trends
export function BangkokSeasonalTrendsChart({
  data,
  className
}: {
  data: SeasonalTrendsData[];
  className?: string;
}) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5" />
          Bangkok F&B Seasonal Trends
        </CardTitle>
        <CardDescription>
          Monthly patterns influenced by weather and local events
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <ComposedChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis yAxisId="orders" />
            <YAxis yAxisId="weather" orientation="right" domain={[0, 1]} />
            <Tooltip content={<BangkokTooltip />} />
            <Legend />
            <Bar
              yAxisId="orders"
              dataKey="orders"
              fill={BANGKOK_COLORS.primary}
              name="Orders"
            />
            <Line
              yAxisId="weather"
              type="monotone"
              dataKey="weatherFactor"
              stroke={BANGKOK_COLORS.secondary}
              strokeWidth={2}
              name="Weather Factor"
            />
          </ComposedChart>
        </ResponsiveContainer>

        {/* Weather impact notes */}
        <div className="mt-4 p-3 bg-blue-50 rounded text-sm">
          <h5 className="font-medium">Bangkok Weather Impact</h5>
          <ul className="text-xs mt-1 space-y-1">
            <li>• Hot season (Mar-May): Increased demand for cold drinks and ice cream</li>
            <li>• Rainy season (Jun-Oct): Higher delivery orders, indoor dining preference</li>
            <li>• Cool season (Nov-Feb): Peak tourist season, outdoor dining popular</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}

// 5. Revenue Performance Timeline
export function BangkokRevenueTimelineChart({
  data,
  className
}: {
  data: RestaurantPerformanceData[];
  className?: string;
}) {
  const timeSeriesData = BangkokLocalizer.createBangkokTimeSeries(
    data.map(item => ({
      timestamp: new Date(`${item.month} 1, 2024`),
      value: item.revenue
    })),
    { groupBy: 'month', aggregation: 'sum' }
  );

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="w-5 h-5" />
          Bangkok F&B Revenue Timeline
        </CardTitle>
        <CardDescription>
          Revenue trends adjusted for Bangkok timezone
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={timeSeriesData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 12 }}
            />
            <YAxis
              tickFormatter={(value) =>
                BangkokLocalizer.formatBusinessCurrency(value, { precision: 'thousands' })
              }
            />
            <Tooltip content={<BangkokTooltip />} />
            <Line
              type="monotone"
              dataKey="value"
              stroke={BANGKOK_COLORS.primary}
              strokeWidth={3}
              dot={{ fill: BANGKOK_COLORS.primary, strokeWidth: 2, r: 4 }}
              name="Revenue (THB)"
            />
          </LineChart>
        </ResponsiveContainer>

        {/* Quick stats */}
        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-2 bg-gray-50 rounded">
            <div className="text-lg font-bold text-green-600">
              {BangkokLocalizer.formatBusinessCurrency(
                timeSeriesData.reduce((sum, item) => sum + item.value, 0)
              )}
            </div>
            <div className="text-xs text-gray-600">Total Revenue</div>
          </div>
          <div className="text-center p-2 bg-gray-50 rounded">
            <div className="text-lg font-bold text-blue-600">
              {BangkokLocalizer.formatBusinessCurrency(
                timeSeriesData.reduce((sum, item) => sum + item.value, 0) / timeSeriesData.length
              )}
            </div>
            <div className="text-xs text-gray-600">Avg Monthly</div>
          </div>
          <div className="text-center p-2 bg-gray-50 rounded">
            <div className="text-lg font-bold text-orange-600">
              {BangkokLocalizer.formatTime(BangkokLocalizer.getCurrentBangkokTime())}
            </div>
            <div className="text-xs text-gray-600">Bangkok Time</div>
          </div>
          <div className="text-center p-2 bg-gray-50 rounded">
            <div className="text-lg font-bold text-purple-600 capitalize">
              {BangkokLocalizer.getMealTimePeriod()}
            </div>
            <div className="text-xs text-gray-600">Current Period</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// 6. Zone Comparison Chart
export function BangkokZoneComparisonChart({
  data,
  className
}: {
  data: DistrictAnalysisData[];
  className?: string;
}) {
  const zoneData = data.reduce((acc, item) => {
    if (!acc[item.zone]) {
      acc[item.zone] = {
        zone: item.zone,
        restaurants: 0,
        totalRevenue: 0,
        avgRating: 0,
        districts: []
      };
    }
    acc[item.zone].restaurants += item.restaurants;
    acc[item.zone].totalRevenue += item.revenue;
    acc[item.zone].avgRating += item.avgRating;
    acc[item.zone].districts.push(item.district);
    return acc;
  }, {} as Record<string, any>);

  const chartData = Object.values(zoneData).map((zone: any) => ({
    ...zone,
    avgRating: zone.avgRating / zone.districts.length,
    districtCount: zone.districts.length
  }));

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="w-5 h-5" />
          Bangkok Zone Comparison
        </CardTitle>
        <CardDescription>
          Performance comparison across Bangkok zones
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="zone"
              tick={{ textTransform: 'capitalize' }}
            />
            <YAxis />
            <Tooltip content={<BangkokTooltip />} />
            <Legend />
            <Bar
              dataKey="totalRevenue"
              name="Total Revenue"
              fill={BANGKOK_COLORS.primary}
            />
            <Bar
              dataKey="restaurants"
              name="Restaurant Count"
              fill={BANGKOK_COLORS.secondary}
            />
          </BarChart>
        </ResponsiveContainer>

        {/* Zone characteristics */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {chartData.map(zone => (
            <div key={zone.zone} className="p-3 border rounded">
              <div className="flex items-center gap-2 mb-2">
                <div
                  className="w-3 h-3 rounded"
                  style={{ backgroundColor: BANGKOK_COLORS.zones[zone.zone as keyof typeof BANGKOK_COLORS.zones] }}
                />
                <span className="font-medium capitalize">{zone.zone} Zone</span>
              </div>
              <div className="text-xs space-y-1">
                <div>{zone.restaurants} restaurants</div>
                <div>{zone.districtCount} districts</div>
                <div>Avg rating: {zone.avgRating.toFixed(1)} ⭐</div>
                <div>Revenue: {BangkokLocalizer.formatBusinessCurrency(zone.totalRevenue, { precision: 'thousands' })}</div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * District Heat Map Component
 * Shows real-time performance metrics across Bangkok districts
 */
interface DistrictHeatMapProps {
  data: Array<{
    district: BangkokDistrict;
    value: number;
    metric: 'revenue' | 'customers' | 'orders' | 'rating';
  }>;
  metric?: 'revenue' | 'customers' | 'orders' | 'rating';
  className?: string;
}

const DistrictHeatMapChart: React.FC<DistrictHeatMapProps> = ({
  data,
  metric = 'revenue',
  className
}) => {
  const maxValue = Math.max(...data.map(d => d.value));
  const minValue = Math.min(...data.map(d => d.value));

  const getHeatColor = (value: number): string => {
    const normalized = (value - minValue) / (maxValue - minValue);
    if (normalized > 0.8) return '#dc2626'; // Hot - Red
    if (normalized > 0.6) return '#f97316'; // Warm - Orange
    if (normalized > 0.4) return '#fbbf24'; // Medium - Yellow
    if (normalized > 0.2) return '#a3e635'; // Cool - Light Green
    return '#22c55e'; // Cold - Green
  };

  const getMetricLabel = (metric: string): string => {
    switch (metric) {
      case 'revenue': return 'Revenue';
      case 'customers': return 'Customers';
      case 'orders': return 'Orders';
      case 'rating': return 'Rating';
      default: return 'Value';
    }
  };

  const formatValue = (value: number, metric: string): string => {
    if (metric === 'revenue') {
      return BangkokLocalizer.formatBusinessCurrency(value, { precision: 'thousands' });
    }
    if (metric === 'rating') {
      return `${value.toFixed(1)} ⭐`;
    }
    return BangkokLocalizer.formatNumber(value);
  };

  // Group districts by zone
  const districtsByZone = data.reduce((acc, item) => {
    const districtInfo = BangkokLocalizer.getDistrictInfo(item.district);
    const zone = districtInfo.zone;
    if (!acc[zone]) acc[zone] = [];
    acc[zone].push(item);
    return acc;
  }, {} as Record<string, typeof data>);

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="w-5 h-5" />
          Bangkok District Heat Map - {getMetricLabel(metric)}
        </CardTitle>
        <CardDescription>
          Real-time performance across Bangkok districts
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {Object.entries(districtsByZone).map(([zone, districts]) => (
            <div key={zone} className="space-y-2">
              <h4 className="text-sm font-semibold capitalize text-gray-700">
                {zone} Bangkok
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                {districts.map((item) => {
                  const districtInfo = BangkokLocalizer.getDistrictInfo(item.district);
                  return (
                    <div
                      key={item.district}
                      className="relative group cursor-pointer rounded-lg p-3 transition-all hover:scale-105"
                      style={{
                        backgroundColor: getHeatColor(item.value),
                        color: item.value > (maxValue * 0.5) ? 'white' : 'black'
                      }}
                    >
                      <div className="text-xs font-medium truncate">
                        {districtInfo.english}
                      </div>
                      <div className="text-sm font-bold mt-1">
                        {formatValue(item.value, metric)}
                      </div>

                      {/* Tooltip */}
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block z-10">
                        <div className="bg-gray-900 text-white text-xs rounded-lg p-2 whitespace-nowrap shadow-lg">
                          <div className="font-semibold">{districtInfo.thai}</div>
                          <div>{districtInfo.english}</div>
                          <div className="mt-1 pt-1 border-t border-gray-700">
                            {getMetricLabel(metric)}: {formatValue(item.value, metric)}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="mt-6 flex items-center justify-center gap-4">
          <span className="text-xs text-gray-600">Low</span>
          <div className="flex gap-1">
            {['#22c55e', '#a3e635', '#fbbf24', '#f97316', '#dc2626'].map((color, i) => (
              <div
                key={i}
                className="w-8 h-4 rounded"
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
          <span className="text-xs text-gray-600">High</span>
        </div>
      </CardContent>
    </Card>
  );
};

/**
 * Peak Hours by District Component
 * Shows peak operating hours for different Bangkok districts
 */
interface PeakHoursByDistrictProps {
  data: Array<{
    district: BangkokDistrict;
    hour: number;
    revenue: number;
    orders: number;
  }>;
  selectedDistricts?: BangkokDistrict[];
  className?: string;
}

const PeakHoursByDistrictChart: React.FC<PeakHoursByDistrictProps> = ({
  data,
  selectedDistricts,
  className
}) => {
  // Aggregate data by hour for selected districts
  const aggregatedData = React.useMemo(() => {
    const filtered = selectedDistricts && selectedDistricts.length > 0
      ? data.filter(d => selectedDistricts.includes(d.district))
      : data;

    const hourlyData = new Map<number, { revenue: number; orders: number; count: number }>();

    filtered.forEach(item => {
      const existing = hourlyData.get(item.hour) || { revenue: 0, orders: 0, count: 0 };
      hourlyData.set(item.hour, {
        revenue: existing.revenue + item.revenue,
        orders: existing.orders + item.orders,
        count: existing.count + 1
      });
    });

    return Array.from(hourlyData.entries())
      .map(([hour, stats]) => ({
        hour,
        label: BangkokLocalizer.formatBusinessHours(hour, (hour + 1) % 24),
        revenue: stats.revenue,
        orders: stats.orders,
        avgRevenue: stats.revenue / stats.count,
        avgOrders: stats.orders / stats.count
      }))
      .sort((a, b) => a.hour - b.hour);
  }, [data, selectedDistricts]);

  const peakHour = aggregatedData.reduce((max, curr) =>
    curr.revenue > max.revenue ? curr : max
  , aggregatedData[0] || { label: '', revenue: 0 });

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="w-5 h-5" />
          Peak Hours by District
        </CardTitle>
        <CardDescription>
          {selectedDistricts && selectedDistricts.length > 0
            ? `Analysis for ${selectedDistricts.length} selected district(s)`
            : 'All Bangkok districts'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-4 p-3 bg-blue-50 rounded-lg">
          <div className="text-sm text-gray-600">Peak Hour</div>
          <div className="text-2xl font-bold text-blue-600">
            {peakHour.label}
          </div>
          <div className="text-sm text-gray-600 mt-1">
            {BangkokLocalizer.formatBusinessCurrency(peakHour.revenue)} revenue
          </div>
        </div>

        <ResponsiveContainer width="100%" height={300}>
          <ComposedChart data={aggregatedData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 10 }}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis
              yAxisId="left"
              tickFormatter={(value) =>
                BangkokLocalizer.formatBusinessCurrency(value, { precision: 'thousands' })
              }
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              tickFormatter={(value) => BangkokLocalizer.formatNumber(value)}
            />
            <Tooltip content={<BangkokTooltip />} />
            <Legend />
            <Area
              yAxisId="left"
              type="monotone"
              dataKey="revenue"
              name="Revenue"
              fill={BANGKOK_COLORS.primary}
              fillOpacity={0.3}
              stroke={BANGKOK_COLORS.primary}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="orders"
              name="Orders"
              stroke={BANGKOK_COLORS.accent}
              strokeWidth={2}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

/**
 * Thai Menu Item Performance Component
 * Specialized visualization for Thai cuisine menu items
 */
interface ThaiMenuPerformanceProps {
  data: Array<{
    menuItem: string;
    menuItemThai?: string;
    category: string;
    revenue: number;
    orders: number;
    avgPrice: number;
    rating: number;
  }>;
  className?: string;
}

const ThaiMenuPerformanceChart: React.FC<ThaiMenuPerformanceProps> = ({
  data,
  className
}) => {
  const topItems = data
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 10);

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Utensils className="w-5 h-5" />
          Thai Menu Item Performance
        </CardTitle>
        <CardDescription>
          Top performing Thai dishes and beverages
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={topItems} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              type="number"
              tickFormatter={(value) =>
                BangkokLocalizer.formatBusinessCurrency(value, { precision: 'thousands' })
              }
            />
            <YAxis
              type="category"
              dataKey="menuItem"
              width={150}
              tick={{ fontSize: 12 }}
            />
            <Tooltip content={<BangkokTooltip />} />
            <Legend />
            <Bar
              dataKey="revenue"
              name="Revenue"
              fill={BANGKOK_COLORS.primary}
            >
              {topItems.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={BANGKOK_COLORS.chartPalette[index % BANGKOK_COLORS.chartPalette.length]}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>

        {/* Menu item details */}
        <div className="mt-6 space-y-2">
          {topItems.slice(0, 5).map((item, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="flex-1">
                <div className="font-medium">{item.menuItem}</div>
                {item.menuItemThai && (
                  <div className="text-sm text-gray-600">{item.menuItemThai}</div>
                )}
                <div className="text-xs text-gray-500 mt-1">
                  {item.category} • {item.orders} orders
                </div>
              </div>
              <div className="text-right">
                <div className="font-bold text-green-600">
                  {BangkokLocalizer.formatBusinessCurrency(item.revenue)}
                </div>
                <div className="text-sm text-gray-600">
                  {BangkokLocalizer.formatBusinessCurrency(item.avgPrice)} avg
                </div>
                <div className="text-xs text-yellow-600">
                  {item.rating.toFixed(1)} ⭐
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

// Export all chart types for easy import
export const BangkokFBCharts = {
  DistrictPerformance: DistrictPerformanceChart,
  PeakHours: BangkokPeakHoursChart,
  CuisineAnalysis: CuisineAnalysisChart,
  SeasonalTrends: BangkokSeasonalTrendsChart,
  RevenueTimeline: BangkokRevenueTimelineChart,
  ZoneComparison: BangkokZoneComparisonChart,
  DistrictHeatMap: DistrictHeatMapChart,
  PeakHoursByDistrict: PeakHoursByDistrictChart,
  ThaiMenuPerformance: ThaiMenuPerformanceChart
};

export default BangkokFBCharts;