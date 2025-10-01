/**
 * Bangkok F&B Industry Dashboard
 * Comprehensive dashboard showcasing all Bangkok-specific visualizations
 */

'use client';

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  BangkokFBCharts,
  type DistrictAnalysisData,
  type PeakHoursData,
  type CuisinePopularityData,
  type SeasonalTrendsData,
  type RestaurantPerformanceData
} from './BangkokFBChartTemplates';
import { BangkokDistrictMap } from '@/components/maps/BangkokDistrictMap';
import { BangkokLocalizer } from '@/lib/localization/bangkok';
import {
  MapPin,
  Clock,
  Utensils,
  TrendingUp,
  DollarSign,
  Users,
  BarChart3,
  Download,
  RefreshCw,
  Calendar,
  Star
} from 'lucide-react';

// Sample data generators for demonstration
const generateSampleDistrictData = (): DistrictAnalysisData[] => {
  const districts = Object.keys(BangkokLocalizer.BANGKOK_LOCALIZATION.districts);
  return districts.map(district => ({
    district: district as any,
    restaurants: Math.floor(Math.random() * 50) + 10,
    avgRating: 3.5 + Math.random() * 1.5,
    avgPrice: Math.floor(Math.random() * 500) + 100,
    revenue: Math.floor(Math.random() * 1000000) + 500000,
    zone: BangkokLocalizer.getDistrictInfo(district as any).zone
  }));
};

const generateSamplePeakHoursData = (): PeakHoursData[] => {
  const hours = Array.from({ length: 24 }, (_, i) =>
    String(i).padStart(2, '0') + ':00'
  );

  const data: PeakHoursData[] = [];
  hours.forEach(hour => {
    const hourNum = parseInt(hour);
    let baseOrders = 20;

    // Simulate meal time peaks
    if (hourNum >= 7 && hourNum <= 9) baseOrders = 80; // Breakfast
    if (hourNum >= 11 && hourNum <= 14) baseOrders = 120; // Lunch
    if (hourNum >= 18 && hourNum <= 21) baseOrders = 150; // Dinner

    data.push({
      hour,
      orders: baseOrders + Math.floor(Math.random() * 30),
      revenue: (baseOrders + Math.floor(Math.random() * 30)) * 180,
      day: 'weekday'
    });
  });

  return data;
};

const generateSampleCuisineData = (): CuisinePopularityData[] => {
  const cuisines = ['Thai', 'Chinese', 'Japanese', 'Korean', 'Italian', 'International', 'Street Food', 'Seafood'];
  return cuisines.map(cuisine => ({
    cuisine: cuisine as any,
    restaurants: Math.floor(Math.random() * 100) + 20,
    averageRating: 3.5 + Math.random() * 1.5,
    averagePrice: Math.floor(Math.random() * 400) + 150,
    revenue: Math.floor(Math.random() * 2000000) + 1000000
  }));
};

const generateSampleSeasonalData = (): SeasonalTrendsData[] => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months.map((month, index) => ({
    month,
    orders: 8000 + Math.floor(Math.random() * 4000),
    revenue: 1200000 + Math.floor(Math.random() * 800000),
    popularItems: ['Pad Thai', 'Tom Yum', 'Green Curry'],
    weatherFactor: 0.3 + Math.random() * 0.7
  }));
};

export interface BangkokFBDashboardProps {
  className?: string;
}

export function BangkokFBDashboard({ className }: BangkokFBDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(false);

  // Generate sample data
  const districtData = useMemo(() => generateSampleDistrictData(), []);
  const peakHoursData = useMemo(() => generateSamplePeakHoursData(), []);
  const cuisineData = useMemo(() => generateSampleCuisineData(), []);
  const seasonalData = useMemo(() => generateSampleSeasonalData(), []);

  // Calculate summary statistics
  const summaryStats = useMemo(() => {
    const totalRevenue = districtData.reduce((sum, d) => sum + d.revenue, 0);
    const totalRestaurants = districtData.reduce((sum, d) => sum + d.restaurants, 0);
    const avgRating = districtData.reduce((sum, d) => sum + d.avgRating, 0) / districtData.length;
    const topDistrict = districtData.reduce((max, d) => d.revenue > max.revenue ? d : max);

    return {
      totalRevenue,
      totalRestaurants,
      avgRating,
      topDistrict,
      currentTime: BangkokLocalizer.getCurrentBangkokTime(),
      mealPeriod: BangkokLocalizer.getMealTimePeriod(),
      isBusinessHours: BangkokLocalizer.isBusinessHours()
    };
  }, [districtData]);

  const handleRefresh = async () => {
    setIsLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsLoading(false);
  };

  const handleExport = () => {
    // Implement export functionality
    console.log('Exporting Bangkok F&B dashboard data...');
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Bangkok F&B Intelligence</h1>
          <p className="text-gray-600 mt-1">
            Comprehensive market analysis for Bangkok's restaurant industry
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleRefresh} disabled={isLoading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button variant="outline" onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold">
                  {BangkokLocalizer.formatBusinessCurrency(summaryStats.totalRevenue, {
                    precision: 'millions'
                  })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Utensils className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Restaurants</p>
                <p className="text-2xl font-bold">
                  {BangkokLocalizer.formatNumber(summaryStats.totalRestaurants)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Star className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Avg Rating</p>
                <p className="text-2xl font-bold">
                  {summaryStats.avgRating.toFixed(1)} ⭐
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Clock className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Bangkok Time</p>
                <p className="text-xl font-bold">
                  {BangkokLocalizer.formatTime(summaryStats.currentTime)}
                </p>
                <div className="flex items-center gap-1 mt-1">
                  <Badge variant="outline" className="text-xs capitalize">
                    {summaryStats.mealPeriod}
                  </Badge>
                  {summaryStats.isBusinessHours && (
                    <Badge variant="default" className="text-xs">
                      Open
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Dashboard */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">
            <BarChart3 className="w-4 h-4 mr-2" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="districts">
            <MapPin className="w-4 h-4 mr-2" />
            Districts
          </TabsTrigger>
          <TabsTrigger value="timing">
            <Clock className="w-4 h-4 mr-2" />
            Timing
          </TabsTrigger>
          <TabsTrigger value="cuisines">
            <Utensils className="w-4 h-4 mr-2" />
            Cuisines
          </TabsTrigger>
          <TabsTrigger value="trends">
            <TrendingUp className="w-4 h-4 mr-2" />
            Trends
          </TabsTrigger>
          <TabsTrigger value="map">
            <MapPin className="w-4 h-4 mr-2" />
            Map
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <BangkokFBCharts.DistrictPerformance data={districtData} />
            <BangkokFBCharts.PeakHours data={peakHoursData} />
          </div>
          <BangkokFBCharts.RevenueTimeline
            data={districtData.map(d => ({
              month: 'Jan',
              revenue: d.revenue / 12,
              customers: d.restaurants * 100,
              averageOrderValue: d.avgPrice,
              district: d.district
            }))}
          />
        </TabsContent>

        <TabsContent value="districts" className="space-y-6">
          <div className="grid grid-cols-1 gap-6">
            <BangkokFBCharts.DistrictPerformance data={districtData} />
            <BangkokFBCharts.ZoneComparison data={districtData} />
          </div>
        </TabsContent>

        <TabsContent value="timing" className="space-y-6">
          <div className="grid grid-cols-1 gap-6">
            <BangkokFBCharts.PeakHours data={peakHoursData} />

            {/* Business Hours Insights */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Bangkok Business Hours Analysis
                </CardTitle>
                <CardDescription>
                  Optimized timing recommendations for Bangkok restaurants
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {Object.entries(BangkokLocalizer.getPeakHours()).map(([meal, times]) => (
                    <div key={meal} className="p-4 border rounded-lg">
                      <h4 className="font-medium capitalize mb-2">{meal} Peak</h4>
                      <p className="text-lg font-bold">
                        {BangkokLocalizer.formatBusinessHours(times.start, times.end)}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">
                        Bangkok Time (ICT)
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="cuisines" className="space-y-6">
          <BangkokFBCharts.CuisineAnalysis data={cuisineData} />
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          <div className="grid grid-cols-1 gap-6">
            <BangkokFBCharts.SeasonalTrends data={seasonalData} />
            <BangkokFBCharts.RevenueTimeline
              data={seasonalData.map((d, i) => ({
                month: d.month,
                revenue: d.revenue,
                customers: d.orders,
                averageOrderValue: d.revenue / d.orders,
                district: districtData[i % districtData.length].district
              }))}
            />
          </div>
        </TabsContent>

        <TabsContent value="map" className="space-y-6">
          <BangkokDistrictMap
            data={districtData.map(d => ({
              district: d.district,
              value: d.revenue,
              label: BangkokLocalizer.formatBusinessCurrency(d.revenue, { precision: 'thousands' })
            }))}
            metric="revenue"
            showLabels={true}
            showLegend={true}
            interactive={true}
            onDistrictClick={(district) => {
              console.log('Clicked district:', district);
              // Implement district detail view
            }}
          />

          {/* Top Performing Districts */}
          <Card>
            <CardHeader>
              <CardTitle>Top Performing Districts</CardTitle>
              <CardDescription>
                Highest revenue districts in Bangkok
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {districtData
                  .sort((a, b) => b.revenue - a.revenue)
                  .slice(0, 6)
                  .map((district, index) => (
                    <div key={district.district} className="p-4 border rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline">#{index + 1}</Badge>
                        <h4 className="font-medium">
                          {BangkokLocalizer.formatDistrictName(district.district, { format: 'english' })}
                        </h4>
                      </div>
                      <div className="space-y-1 text-sm">
                        <div>
                          Revenue: {BangkokLocalizer.formatBusinessCurrency(district.revenue, { precision: 'thousands' })}
                        </div>
                        <div>
                          Restaurants: {district.restaurants}
                        </div>
                        <div>
                          Avg Rating: {district.avgRating.toFixed(1)} ⭐
                        </div>
                        <div className="capitalize">
                          Zone: {district.zone}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default BangkokFBDashboard;