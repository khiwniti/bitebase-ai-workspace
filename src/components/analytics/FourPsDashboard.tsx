/**
 * 4Ps Analytics Dashboard Component
 */

'use client';

import React, { useState } from 'react';
import { 
  use4PsAnalytics, 
  useProductAnalytics, 
  usePlaceAnalytics, 
  usePriceAnalytics, 
  usePromotionAnalytics,
  use4PsInsights
} from '@/lib/analytics/4ps-hooks';
import { Restaurant, MenuItem, Transaction, Review } from '@/lib/data/models';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  TrendingUp, 
  MapPin, 
  DollarSign, 
  Users, 
  Package, 
  BarChart3,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  Download,
  Lightbulb,
  Target,
  Star,
  Loader2
} from 'lucide-react';
import { BangkokDataUtils } from '@/lib/data/utils';

export interface FourPsDashboardProps {
  restaurants: Restaurant[];
  menuItems: MenuItem[];
  transactions: Transaction[];
  reviews: Review[];
  className?: string;
}

export function FourPsDashboard({
  restaurants,
  menuItems,
  transactions,
  reviews,
  className
}: FourPsDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');

  const { 
    analytics, 
    loading, 
    error, 
    refresh, 
    lastUpdated 
  } = use4PsAnalytics(restaurants, menuItems, transactions, reviews);

  const productAnalytics = useProductAnalytics(restaurants, menuItems, transactions, reviews);
  const placeAnalytics = usePlaceAnalytics(restaurants, transactions, reviews);
  const priceAnalytics = usePriceAnalytics(restaurants, menuItems, transactions);
  const promotionAnalytics = usePromotionAnalytics(restaurants, transactions, reviews);

  const insights = use4PsInsights(analytics);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Calculating 4Ps analytics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center p-8">
        <AlertTriangle className="w-16 h-16 mx-auto mb-4 text-destructive" />
        <h3 className="text-lg font-semibold mb-2">Analytics Error</h3>
        <p className="text-muted-foreground mb-4">{error}</p>
        <Button onClick={refresh}>Try Again</Button>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="text-center p-8">
        <BarChart3 className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
        <h3 className="text-lg font-semibold mb-2">No Analytics Available</h3>
        <p className="text-muted-foreground mb-4">Insufficient data to generate 4Ps analytics</p>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">4Ps Marketing Analytics</h1>
          <p className="text-muted-foreground">
            Product • Place • Price • Promotion analysis for Bangkok F&B
          </p>
        </div>
        <div className="flex items-center gap-2">
          {lastUpdated && (
            <span className="text-sm text-muted-foreground">
              Updated: {lastUpdated.toLocaleTimeString()}
            </span>
          )}
          <Button variant="outline" size="sm" onClick={refresh} disabled={loading}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Key Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {insights.keyInsights.map((insight, index) => (
          <Card key={index}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium">{insight.category}</CardTitle>
                <Badge variant={insight.impact === 'high' ? 'default' : 'secondary'}>
                  {insight.impact}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{insight.insight}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Alerts */}
      {insights.alerts.length > 0 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-800">
              <AlertTriangle className="w-5 h-5" />
              Alerts & Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {insights.alerts.map((alert, index) => (
                <div key={index} className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-orange-600 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-orange-800">{alert.message}</p>
                    <p className="text-xs text-orange-700">{alert.action}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Analytics Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="product">Product</TabsTrigger>
          <TabsTrigger value="place">Place</TabsTrigger>
          <TabsTrigger value="price">Price</TabsTrigger>
          <TabsTrigger value="promotion">Promotion</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 4Ps Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5" />
                  4Ps Performance Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">Product Performance</span>
                      <span className="text-sm text-muted-foreground">85%</span>
                    </div>
                    <Progress value={85} className="h-2" />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">Place Coverage</span>
                      <span className="text-sm text-muted-foreground">72%</span>
                    </div>
                    <Progress value={72} className="h-2" />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">Price Optimization</span>
                      <span className="text-sm text-muted-foreground">68%</span>
                    </div>
                    <Progress value={68} className="h-2" />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">Promotion Effectiveness</span>
                      <span className="text-sm text-muted-foreground">79%</span>
                    </div>
                    <Progress value={79} className="h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Key Recommendations */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="w-5 h-5" />
                  Top Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {insights.recommendations.slice(0, 3).map((rec, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <Badge variant="outline" className="text-xs">
                        {rec.category}
                      </Badge>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{rec.recommendation}</p>
                        <p className="text-xs text-muted-foreground">{rec.expectedImpact}</p>
                      </div>
                      <Badge variant={rec.priority === 'high' ? 'default' : 'secondary'}>
                        {rec.priority}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-blue-600" />
                  <div>
                    <p className="text-sm font-medium">Menu Items</p>
                    <p className="text-2xl font-bold">{menuItems.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-green-600" />
                  <div>
                    <p className="text-sm font-medium">Districts</p>
                    <p className="text-2xl font-bold">
                      {new Set(restaurants.map(r => r.district)).size}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-yellow-600" />
                  <div>
                    <p className="text-sm font-medium">Total Revenue</p>
                    <p className="text-2xl font-bold">
                      {BangkokDataUtils.Formatters.formatThaiBaht(
                        transactions.reduce((sum, t) => sum + t.total, 0)
                      )}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-purple-600" />
                  <div>
                    <p className="text-sm font-medium">Transactions</p>
                    <p className="text-2xl font-bold">{transactions.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Product Tab */}
        <TabsContent value="product" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Top Performing Menu Items</CardTitle>
                <CardDescription>By revenue and order volume</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {productAnalytics.topPerformingItems.slice(0, 5).map((item, index) => (
                    <div key={item.menuItem.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{item.menuItem.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {item.orderCount} orders • {BangkokDataUtils.Formatters.formatRating(item.rating)}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-sm">
                          {BangkokDataUtils.Formatters.formatThaiBaht(item.revenue)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {BangkokDataUtils.Formatters.formatPercentage(item.profitMargin)} margin
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Category Performance</CardTitle>
                <CardDescription>Revenue and profitability by category</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(productAnalytics.categoryPerformance)
                    .sort(([,a], [,b]) => (b as any).totalRevenue - (a as any).totalRevenue)
                    .slice(0, 5)
                    .map(([category, performance]: [string, any]) => (
                      <div key={category} className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium capitalize">{category}</span>
                          <span className="text-sm">
                            {BangkokDataUtils.Formatters.formatThaiBaht(performance.totalRevenue)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>{performance.orderCount} orders</span>
                          <span>{BangkokDataUtils.Formatters.formatRating(performance.averageRating)}</span>
                        </div>
                        <Progress 
                          value={(performance.totalRevenue / Math.max(...Object.values(productAnalytics.categoryPerformance).map((p: any) => p.totalRevenue))) * 100} 
                          className="h-1" 
                        />
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Profitability Insights */}
          {productAnalytics.profitabilityInsights && (
            <Card>
              <CardHeader>
                <CardTitle>Profitability Analysis</CardTitle>
                <CardDescription>Overall margins and category performance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-600">
                      {BangkokDataUtils.Formatters.formatPercentage(productAnalytics.profitabilityInsights.overallMargin)}
                    </p>
                    <p className="text-sm text-muted-foreground">Overall Profit Margin</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium mb-2">Best Performing Categories</p>
                    <div className="space-y-1">
                      {productAnalytics.profitabilityInsights.bestCategories.map(([category, margin]: [string, number]) => (
                        <div key={category} className="flex justify-between text-sm">
                          <span className="capitalize">{category}</span>
                          <span>{BangkokDataUtils.Formatters.formatPercentage(margin)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium mb-2">Trending Items</p>
                    <div className="space-y-1">
                      {productAnalytics.profitabilityInsights.trendingItems.map((item: any) => (
                        <div key={item.menuItem.id} className="flex justify-between text-sm">
                          <span>{item.menuItem.name}</span>
                          <span className="text-green-600">
                            +{BangkokDataUtils.Formatters.formatPercentage(item.growthRate)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Place Tab */}
        <TabsContent value="place" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>District Performance</CardTitle>
                <CardDescription>Revenue and market share by district</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {placeAnalytics.topDistricts.map((district, index) => (
                    <div key={district.district} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                            {index + 1}
                          </div>
                          <span className="font-medium text-sm">{district.district}</span>
                        </div>
                        <span className="text-sm">
                          {BangkokDataUtils.Formatters.formatThaiBaht(district.performance.totalRevenue)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>{district.performance.restaurantCount} restaurants</span>
                        <span>{BangkokDataUtils.Formatters.formatPercentage(district.performance.marketShare / 100)} market share</span>
                      </div>
                      <Progress 
                        value={district.performance.marketShare} 
                        className="h-1" 
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Expansion Opportunities</CardTitle>
                <CardDescription>High-potential areas for growth</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {placeAnalytics.expansionOpportunities.slice(0, 5).map((opportunity, index) => (
                    <div key={opportunity.district} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-sm">{opportunity.district}</span>
                        <Badge variant="outline">
                          {opportunity.potential.toFixed(0)}% potential
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{opportunity.reasoning}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Price Tab */}
        <TabsContent value="price" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Revenue Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <p className="text-2xl font-bold">
                    {BangkokDataUtils.Formatters.formatThaiBaht(priceAnalytics.pricingInsights?.averageOrderValue || 0)}
                  </p>
                  <p className="text-sm text-muted-foreground">Average Order Value</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Price Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {Object.entries(priceAnalytics.pricingInsights?.priceDistribution || {}).map(([range, data]: [string, any]) => (
                    <div key={range} className="flex justify-between text-sm">
                      <span className="capitalize">{range.replace('-', ' ')}</span>
                      <span>{data.restaurantCount} restaurants</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Optimization</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {priceAnalytics.optimizationOpportunities.slice(0, 3).map((opp: any, index: number) => (
                    <div key={index} className="text-sm">
                      <p className="font-medium">{opp.category}</p>
                      <p className="text-muted-foreground">
                        {BangkokDataUtils.Formatters.formatThaiBaht(opp.currentAverage)} → {BangkokDataUtils.Formatters.formatThaiBaht(opp.recommendedPrice)}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Promotion Tab */}
        <TabsContent value="promotion" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Customer Segments</CardTitle>
                <CardDescription>Key customer groups and their characteristics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {promotionAnalytics.customerSegments.slice(0, 4).map((segment, index) => (
                    <div key={segment.name} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-sm">{segment.name}</span>
                        <Badge variant="secondary">{segment.size} customers</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                        <span>Avg Age: {segment.characteristics.averageAge}</span>
                        <span>LTV: {BangkokDataUtils.Formatters.formatThaiBaht(segment.value.lifetimeValue)}</span>
                        <span>Visits: {segment.characteristics.visitFrequency}/month</span>
                        <span>Retention: {BangkokDataUtils.Formatters.formatPercentage(segment.value.retentionRate)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Channel Performance</CardTitle>
                <CardDescription>Order channel effectiveness</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(promotionAnalytics.channelPerformance).map(([channel, performance]: [string, any]) => (
                    <div key={channel} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-sm capitalize">{channel.replace('_', ' ')}</span>
                        <span className="text-sm">
                          {BangkokDataUtils.Formatters.formatThaiBaht(performance.revenue)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>{performance.volume} orders</span>
                        <span>AOV: {BangkokDataUtils.Formatters.formatThaiBaht(performance.averageOrderValue)}</span>
                      </div>
                      <Progress 
                        value={Math.min(performance.customerSatisfaction * 100, 100)} 
                        className="h-1" 
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Loyalty Metrics */}
          {promotionAnalytics.loyaltyMetrics && (
            <Card>
              <CardHeader>
                <CardTitle>Loyalty & Retention</CardTitle>
                <CardDescription>Customer loyalty program performance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-blue-600">
                      {BangkokDataUtils.Formatters.formatPercentage(promotionAnalytics.loyaltyMetrics.customerRetention.overallRetention)}
                    </p>
                    <p className="text-sm text-muted-foreground">Customer Retention</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-600">
                      {BangkokDataUtils.Formatters.formatPercentage(promotionAnalytics.loyaltyMetrics.repeatCustomers.percentage)}
                    </p>
                    <p className="text-sm text-muted-foreground">Repeat Customers</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-purple-600">
                      {promotionAnalytics.loyaltyMetrics.repeatCustomers.averageVisits.toFixed(1)}
                    </p>
                    <p className="text-sm text-muted-foreground">Avg Visits</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-orange-600">
                      {BangkokDataUtils.Formatters.formatPercentage(promotionAnalytics.loyaltyMetrics.repeatCustomers.revenueContribution)}
                    </p>
                    <p className="text-sm text-muted-foreground">Revenue from Repeats</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}