/**
 * Sample Data Demo Component - Showcases Bangkok F&B dataset
 */

'use client';

import React, { useState } from 'react';
import { useSampleData, useFilteredRestaurants, useTransactionAnalytics, useDataExport } from '@/lib/data/hooks';
import { BangkokDataUtils } from '@/lib/data/utils';
import { BangkokDistrict, CuisineType, PriceRange } from '@/lib/data/models';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Database, 
  Loader2, 
  RefreshCw, 
  Download, 
  Search,
  MapPin,
  Utensils,
  DollarSign,
  Star,
  TrendingUp,
  Users,
  Calendar,
  BarChart3
} from 'lucide-react';

export function SampleDataDemo() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState<BangkokDistrict | 'all'>('all');
  const [selectedCuisine, setSelectedCuisine] = useState<CuisineType | 'all'>('all');
  const [selectedPriceRange, setSelectedPriceRange] = useState<PriceRange | 'all'>('all');
  const [minRating, setMinRating] = useState<number>(0);

  const {
    data,
    loading,
    error,
    statistics,
    generateData,
    clearData,
    refreshData
  } = useSampleData({
    preset: 'medium',
    autoGenerate: true
  });

  const { exporting, exportToJSON, exportToCSV } = useDataExport();

  const filteredRestaurants = useFilteredRestaurants(
    data?.restaurants || [],
    {
      districts: selectedDistrict !== 'all' ? [selectedDistrict] : undefined,
      cuisines: selectedCuisine !== 'all' ? [selectedCuisine] : undefined,
      priceRanges: selectedPriceRange !== 'all' ? [selectedPriceRange] : undefined,
      minRating: minRating > 0 ? minRating : undefined,
      searchQuery: searchQuery || undefined
    }
  );

  const analytics = useTransactionAnalytics(
    data?.transactions || [],
    data?.restaurants || [],
    'day'
  );

  const handleExportData = async (format: 'json' | 'csv') => {
    if (!data) return;
    
    try {
      if (format === 'json') {
        await exportToJSON(data, 'bangkok-fb-data.json');
      } else {
        await exportToCSV(data.restaurants, 'bangkok-restaurants.csv');
      }
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const districts: BangkokDistrict[] = [
    'Sukhumvit', 'Silom', 'Siam', 'Chatuchak', 'Thonglor', 'Ekkamai',
    'Phrom Phong', 'Asok', 'Ari', 'Chinatown'
  ];

  const cuisines: CuisineType[] = [
    'Thai', 'Chinese', 'Japanese', 'Korean', 'Italian', 'French',
    'American', 'Indian', 'Vietnamese', 'Street Food'
  ];

  const priceRanges: PriceRange[] = ['budget', 'mid-range', 'upscale', 'fine-dining'];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Generating Bangkok F&B sample data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center p-8">
        <div className="text-red-600 mb-4">Error: {error}</div>
        <Button onClick={refreshData}>Try Again</Button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center p-8">
        <Database className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
        <h3 className="text-lg font-semibold mb-2">No Data Available</h3>
        <p className="text-muted-foreground mb-4">Generate sample Bangkok F&B data to get started</p>
        <Button onClick={() => generateData()}>Generate Sample Data</Button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-2">
          <Database className="w-8 h-8 text-primary" />
          <h1 className="text-3xl font-bold">Bangkok F&B Sample Dataset</h1>
        </div>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Comprehensive sample dataset with restaurants, menu items, transactions, and reviews 
          from Bangkok's food and beverage industry.
        </p>
      </div>

      {/* Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="w-5 h-5" />
            Dataset Controls
          </CardTitle>
          <CardDescription>
            Manage and export your Bangkok F&B sample data
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button onClick={refreshData} disabled={loading}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh Data
            </Button>
            <Button 
              variant="outline" 
              onClick={() => handleExportData('json')}
              disabled={exporting}
            >
              <Download className="w-4 h-4 mr-2" />
              Export JSON
            </Button>
            <Button 
              variant="outline" 
              onClick={() => handleExportData('csv')}
              disabled={exporting}
            >
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
            <Button variant="outline" onClick={clearData}>
              Clear Data
            </Button>
          </div>

          {/* Dataset Statistics */}
          {statistics && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{statistics.totalRestaurants}</div>
                <div className="text-sm text-muted-foreground">Restaurants</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{statistics.totalMenuItems}</div>
                <div className="text-sm text-muted-foreground">Menu Items</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{statistics.totalTransactions}</div>
                <div className="text-sm text-muted-foreground">Transactions</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{statistics.totalReviews}</div>
                <div className="text-sm text-muted-foreground">Reviews</div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Data Explorer */}
      <Tabs defaultValue="restaurants" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="restaurants">Restaurants</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="reviews">Reviews</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        {/* Restaurants Tab */}
        <TabsContent value="restaurants" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="w-5 h-5" />
                Restaurant Filters
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Search</label>
                  <Input
                    placeholder="Search restaurants..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">District</label>
                  <Select value={selectedDistrict} onValueChange={(value) => setSelectedDistrict(value as any)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Districts</SelectItem>
                      {districts.map(district => (
                        <SelectItem key={district} value={district}>{district}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Cuisine</label>
                  <Select value={selectedCuisine} onValueChange={(value) => setSelectedCuisine(value as any)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Cuisines</SelectItem>
                      {cuisines.map(cuisine => (
                        <SelectItem key={cuisine} value={cuisine}>{cuisine}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Price Range</label>
                  <Select value={selectedPriceRange} onValueChange={(value) => setSelectedPriceRange(value as any)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Ranges</SelectItem>
                      {priceRanges.map(range => (
                        <SelectItem key={range} value={range}>
                          {range.charAt(0).toUpperCase() + range.slice(1).replace('-', ' ')}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Min Rating</label>
                  <Select value={minRating.toString()} onValueChange={(value) => setMinRating(Number(value))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">Any Rating</SelectItem>
                      <SelectItem value="3">3+ Stars</SelectItem>
                      <SelectItem value="4">4+ Stars</SelectItem>
                      <SelectItem value="4.5">4.5+ Stars</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="text-sm text-muted-foreground">
                Showing {filteredRestaurants.length} of {data.restaurants.length} restaurants
              </div>
            </CardContent>
          </Card>

          {/* Restaurant List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredRestaurants.slice(0, 12).map(restaurant => (
              <Card key={restaurant.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{restaurant.name}</CardTitle>
                      <CardDescription className="flex items-center gap-1 mt-1">
                        <MapPin className="w-3 h-3" />
                        {restaurant.district}
                      </CardDescription>
                    </div>
                    <Badge variant="outline">
                      {restaurant.priceRange.replace('-', ' ')}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <Utensils className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm">{restaurant.cuisine}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-500" />
                      <span className="text-sm font-medium">{restaurant.rating.toFixed(1)}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-1">
                      <DollarSign className="w-4 h-4 text-muted-foreground" />
                      <span>{BangkokDataUtils.Formatters.formatThaiBaht(restaurant.averageOrderValue)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4 text-muted-foreground" />
                      <span>{restaurant.seatingCapacity} seats</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {restaurant.popularDishes.slice(0, 2).map(dish => (
                      <Badge key={dish} variant="secondary" className="text-xs">
                        {dish}
                      </Badge>
                    ))}
                  </div>

                  <div className="flex gap-1 text-xs">
                    {restaurant.hasDelivery && <Badge variant="outline">Delivery</Badge>}
                    {restaurant.isOpen24Hours && <Badge variant="outline">24/7</Badge>}
                    {restaurant.isHalal && <Badge variant="outline">Halal</Badge>}
                    {restaurant.isVegetarianFriendly && <Badge variant="outline">Vegetarian</Badge>}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredRestaurants.length > 12 && (
            <div className="text-center">
              <p className="text-muted-foreground">
                Showing first 12 of {filteredRestaurants.length} restaurants
              </p>
            </div>
          )}
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  Total Revenue
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {BangkokDataUtils.Formatters.formatThaiBaht(
                    analytics.trends.reduce((sum, trend) => sum + trend.revenue, 0)
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  From {analytics.trends.length} days of data
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <BarChart3 className="w-4 h-4" />
                  Avg Order Value
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {BangkokDataUtils.Formatters.formatThaiBaht(
                    analytics.trends.reduce((sum, trend) => sum + trend.averageOrderValue, 0) / 
                    (analytics.trends.length || 1)
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  Average across all transactions
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Customer Demographics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {Math.round((analytics.customerDemographics?.firstTimeCustomerRate || 0) * 100)}%
                </div>
                <p className="text-xs text-muted-foreground">
                  First-time customers
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Peak Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {analytics.trends.length > 0 ? 
                    Math.max(...analytics.trends.map(t => t.count)) : 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  Max daily transactions
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Top Performers */}
          <Card>
            <CardHeader>
              <CardTitle>Top Performing Restaurants</CardTitle>
              <CardDescription>By total revenue</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {analytics.topPerformers.slice(0, 5).map((performer, index) => (
                  <div key={performer.restaurant.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                        {index + 1}
                      </div>
                      <div>
                        <div className="font-medium">{performer.restaurant.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {performer.restaurant.district} • {performer.restaurant.cuisine}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">
                        {BangkokDataUtils.Formatters.formatThaiBaht(performer.value)}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {BangkokDataUtils.Formatters.formatRating(performer.restaurant.rating)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reviews Tab */}
        <TabsContent value="reviews" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Average Rating</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {(data.reviews.reduce((sum, review) => sum + review.rating, 0) / data.reviews.length).toFixed(1)}
                </div>
                <p className="text-xs text-muted-foreground">
                  From {data.reviews.length} reviews
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Sentiment Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {['positive', 'neutral', 'negative'].map(sentiment => {
                    const count = data.reviews.filter(r => r.sentimentLabel === sentiment).length;
                    const percentage = (count / data.reviews.length) * 100;
                    return (
                      <div key={sentiment} className="flex items-center justify-between text-sm">
                        <span className="capitalize">{sentiment}</span>
                        <span>{percentage.toFixed(1)}%</span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Review Platforms</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {Object.entries(
                    data.reviews.reduce((acc, review) => {
                      acc[review.platform] = (acc[review.platform] || 0) + 1;
                      return acc;
                    }, {} as Record<string, number>)
                  ).slice(0, 3).map(([platform, count]) => (
                    <div key={platform} className="flex items-center justify-between text-sm">
                      <span className="capitalize">{platform}</span>
                      <span>{count}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Reviews */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Reviews</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.reviews.slice(0, 5).map(review => {
                  const restaurant = data.restaurants.find(r => r.id === review.restaurantId);
                  return (
                    <div key={review.id} className="border-b pb-4 last:border-b-0">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <div className="font-medium">{restaurant?.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {review.customerName || 'Anonymous'} • {review.platform}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-yellow-500" />
                            <span className="text-sm">{review.rating}</span>
                          </div>
                          <Badge 
                            variant={
                              review.sentimentLabel === 'positive' ? 'default' :
                              review.sentimentLabel === 'negative' ? 'destructive' : 'secondary'
                            }
                            className="text-xs"
                          >
                            {review.sentimentLabel}
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {review.content.length > 150 
                          ? `${review.content.substring(0, 150)}...` 
                          : review.content
                        }
                      </p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Insights Tab */}
        <TabsContent value="insights" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>District Performance</CardTitle>
                <CardDescription>Revenue by Bangkok district</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(analytics.revenueByDistrict)
                    .sort(([,a], [,b]) => b - a)
                    .slice(0, 5)
                    .map(([district, revenue]) => (
                      <div key={district} className="flex items-center justify-between">
                        <span className="text-sm">{district}</span>
                        <span className="font-medium">
                          {BangkokDataUtils.Formatters.formatThaiBaht(revenue)}
                        </span>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Cuisine Popularity</CardTitle>
                <CardDescription>Average ratings by cuisine type</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(statistics?.averageRatingsByCuisine || {})
                    .sort(([,a], [,b]) => b - a)
                    .slice(0, 5)
                    .map(([cuisine, rating]) => (
                      <div key={cuisine} className="flex items-center justify-between">
                        <span className="text-sm">{cuisine}</span>
                        <div className="flex items-center gap-1">
                          <Star className="w-3 h-3 text-yellow-500" />
                          <span className="font-medium">{rating.toFixed(1)}</span>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Key Insights</CardTitle>
              <CardDescription>Automated insights from the dataset</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <div className="font-medium text-blue-900">Most Popular District</div>
                  <div className="text-sm text-blue-700">
                    {Object.entries(statistics?.restaurantsByDistrict || {})
                      .sort(([,a], [,b]) => Object.keys(b).length - Object.keys(a).length)[0]?.[0]} 
                    has the highest concentration of restaurants
                  </div>
                </div>
                
                <div className="p-3 bg-green-50 rounded-lg">
                  <div className="font-medium text-green-900">Top Cuisine</div>
                  <div className="text-sm text-green-700">
                    {Object.entries(statistics?.averageRatingsByCuisine || {})
                      .sort(([,a], [,b]) => b - a)[0]?.[0]} 
                    cuisine has the highest average rating
                  </div>
                </div>
                
                <div className="p-3 bg-purple-50 rounded-lg">
                  <div className="font-medium text-purple-900">Revenue Leader</div>
                  <div className="text-sm text-purple-700">
                    {analytics.topPerformers[0]?.restaurant.name} generates the highest revenue
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}