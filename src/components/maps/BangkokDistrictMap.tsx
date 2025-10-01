/**
 * Bangkok District Map Component with Geographic Overlays
 */

'use client';

import React, { useState, useMemo } from 'react';
import { BangkokLocalizer, BANGKOK_LOCALIZATION } from '@/lib/localization/bangkok';
import { BangkokDistrict } from '@/lib/data/models';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  MapPin, 
  Layers, 
  Filter, 
  Info,
  Navigation,
  Zap,
  Users,
  DollarSign
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface BangkokDistrictMapProps {
  data?: Array<{
    district: BangkokDistrict;
    value: number;
    label: string;
    color?: string;
  }>;
  metric?: 'revenue' | 'restaurants' | 'customers' | 'rating';
  showLabels?: boolean;
  showLegend?: boolean;
  interactive?: boolean;
  className?: string;
  onDistrictClick?: (district: BangkokDistrict) => void;
  onDistrictHover?: (district: BangkokDistrict | null) => void;
}

export function BangkokDistrictMap({
  data = [],
  metric = 'revenue',
  showLabels = true,
  showLegend = true,
  interactive = true,
  className,
  onDistrictClick,
  onDistrictHover
}: BangkokDistrictMapProps) {
  const [selectedZone, setSelectedZone] = useState<string>('all');
  const [hoveredDistrict, setHoveredDistrict] = useState<BangkokDistrict | null>(null);
  const [viewMode, setViewMode] = useState<'districts' | 'zones' | 'heatmap'>('districts');

  // Process data for visualization
  const processedData = useMemo(() => {
    const dataMap = new Map(data.map(item => [item.district, item]));
    const maxValue = Math.max(...data.map(item => item.value), 1);
    
    return Object.entries(BANGKOK_LOCALIZATION.districts).map(([district, info]) => {
      const districtData = dataMap.get(district as BangkokDistrict);
      const intensity = districtData ? districtData.value / maxValue : 0;
      
      return {
        district: district as BangkokDistrict,
        info,
        data: districtData,
        intensity,
        color: districtData?.color || getIntensityColor(intensity)
      };
    });
  }, [data]);

  // Filter districts by zone
  const filteredDistricts = useMemo(() => {
    if (selectedZone === 'all') return processedData;
    return processedData.filter(item => item.info.zone === selectedZone);
  }, [processedData, selectedZone]);

  const handleDistrictClick = (district: BangkokDistrict) => {
    if (interactive && onDistrictClick) {
      onDistrictClick(district);
    }
  };

  const handleDistrictHover = (district: BangkokDistrict | null) => {
    setHoveredDistrict(district);
    if (onDistrictHover) {
      onDistrictHover(district);
    }
  };

  const getMetricIcon = () => {
    switch (metric) {
      case 'revenue': return <DollarSign className="w-4 h-4" />;
      case 'restaurants': return <MapPin className="w-4 h-4" />;
      case 'customers': return <Users className="w-4 h-4" />;
      case 'rating': return <Zap className="w-4 h-4" />;
      default: return <MapPin className="w-4 h-4" />;
    }
  };

  return (
    <div className={cn("space-y-4", className)}>
      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {getMetricIcon()}
          <h3 className="text-lg font-semibold">Bangkok District Map</h3>
          <Badge variant="outline" className="text-xs">
            {data.length} districts
          </Badge>
        </div>
        
        <div className="flex items-center gap-2">
          <Select value={selectedZone} onValueChange={setSelectedZone}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Zones</SelectItem>
              <SelectItem value="central">Central</SelectItem>
              <SelectItem value="north">North</SelectItem>
              <SelectItem value="south">South</SelectItem>
              <SelectItem value="east">East</SelectItem>
              <SelectItem value="west">West</SelectItem>
            </SelectContent>
          </Select>
          
          <div className="flex border rounded-md">
            <Button
              variant={viewMode === 'districts' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('districts')}
            >
              Districts
            </Button>
            <Button
              variant={viewMode === 'zones' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('zones')}
            >
              Zones
            </Button>
            <Button
              variant={viewMode === 'heatmap' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('heatmap')}
            >
              Heatmap
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Map Visualization */}
        <div className="lg:col-span-3">
          <Card>
            <CardContent className="p-6">
              {viewMode === 'districts' && (
                <DistrictGridView
                  districts={filteredDistricts}
                  hoveredDistrict={hoveredDistrict}
                  onDistrictClick={handleDistrictClick}
                  onDistrictHover={handleDistrictHover}
                  showLabels={showLabels}
                  interactive={interactive}
                />
              )}
              
              {viewMode === 'zones' && (
                <ZoneView
                  districts={filteredDistricts}
                  onDistrictClick={handleDistrictClick}
                />
              )}
              
              {viewMode === 'heatmap' && (
                <HeatmapView
                  districts={filteredDistricts}
                  onDistrictClick={handleDistrictClick}
                />
              )}
            </CardContent>
          </Card>
        </div>

        {/* Legend and Info */}
        <div className="space-y-4">
          {/* Legend */}
          {showLegend && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Layers className="w-4 h-4" />
                  Legend
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-red-500 rounded"></div>
                    <span className="text-xs">High</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-orange-400 rounded"></div>
                    <span className="text-xs">Medium-High</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-yellow-400 rounded"></div>
                    <span className="text-xs">Medium</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-green-400 rounded"></div>
                    <span className="text-xs">Low-Medium</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-blue-400 rounded"></div>
                    <span className="text-xs">Low</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-gray-300 rounded"></div>
                    <span className="text-xs">No Data</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* District Info */}
          {hoveredDistrict && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Info className="w-4 h-4" />
                  District Info
                </CardTitle>
              </CardHeader>
              <CardContent>
                <DistrictInfoPanel district={hoveredDistrict} data={data} />
              </CardContent>
            </Card>
          )}

          {/* Zone Statistics */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Zone Statistics</CardTitle>
            </CardHeader>
            <CardContent>
              <ZoneStatistics districts={processedData} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

// Helper Components

function DistrictGridView({
  districts,
  hoveredDistrict,
  onDistrictClick,
  onDistrictHover,
  showLabels,
  interactive
}: {
  districts: any[];
  hoveredDistrict: BangkokDistrict | null;
  onDistrictClick: (district: BangkokDistrict) => void;
  onDistrictHover: (district: BangkokDistrict | null) => void;
  showLabels: boolean;
  interactive: boolean;
}) {
  return (
    <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
      {districts.map(({ district, info, data, intensity, color }) => (
        <div
          key={district}
          className={cn(
            "relative aspect-square rounded-lg border-2 transition-all duration-200 cursor-pointer",
            hoveredDistrict === district ? "border-primary scale-105 shadow-lg" : "border-gray-200",
            interactive && "hover:border-primary hover:scale-105 hover:shadow-md"
          )}
          style={{ backgroundColor: color }}
          onClick={() => onDistrictClick(district)}
          onMouseEnter={() => onDistrictHover(district)}
          onMouseLeave={() => onDistrictHover(null)}
        >
          {showLabels && (
            <div className="absolute inset-0 flex items-center justify-center p-1">
              <div className="text-center">
                <div className="text-xs font-medium text-white drop-shadow-md">
                  {BangkokLocalizer.formatDistrictName(district, { format: 'english' })}
                </div>
                {data && (
                  <div className="text-xs text-white drop-shadow-md">
                    {data.label}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function ZoneView({
  districts,
  onDistrictClick
}: {
  districts: any[];
  onDistrictClick: (district: BangkokDistrict) => void;
}) {
  const zoneData = useMemo(() => {
    const zones = districts.reduce((acc, { info, data }) => {
      if (!acc[info.zone]) {
        acc[info.zone] = { districts: [], totalValue: 0, count: 0 };
      }
      acc[info.zone].districts.push({ info, data });
      if (data) {
        acc[info.zone].totalValue += data.value;
        acc[info.zone].count++;
      }
      return acc;
    }, {} as Record<string, any>);

    return Object.entries(zones).map(([zone, zoneInfo]) => ({
      zone,
      ...zoneInfo,
      averageValue: zoneInfo.count > 0 ? zoneInfo.totalValue / zoneInfo.count : 0
    }));
  }, [districts]);

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {zoneData.map(({ zone, districts: zoneDistricts, totalValue, averageValue }) => (
        <Card key={zone} className="hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm capitalize">{zone} Zone</CardTitle>
            <CardDescription className="text-xs">
              {zoneDistricts.length} districts
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="text-lg font-bold">
                {BangkokLocalizer.formatCurrency(totalValue)}
              </div>
              <div className="text-xs text-muted-foreground">
                Avg: {BangkokLocalizer.formatCurrency(averageValue)}
              </div>
              <div className="flex flex-wrap gap-1">
                {zoneDistricts.slice(0, 3).map(({ info }: any) => (
                  <Badge key={info.english} variant="outline" className="text-xs">
                    {info.english}
                  </Badge>
                ))}
                {zoneDistricts.length > 3 && (
                  <Badge variant="outline" className="text-xs">
                    +{zoneDistricts.length - 3}
                  </Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function HeatmapView({
  districts,
  onDistrictClick
}: {
  districts: any[];
  onDistrictClick: (district: BangkokDistrict) => void;
}) {
  return (
    <div className="relative">
      <div className="grid grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-1">
        {districts.map(({ district, intensity, color }) => (
          <div
            key={district}
            className="aspect-square rounded cursor-pointer hover:scale-110 transition-transform"
            style={{ 
              backgroundColor: color,
              opacity: 0.3 + (intensity * 0.7)
            }}
            onClick={() => onDistrictClick(district)}
            title={BangkokLocalizer.formatDistrictName(district)}
          />
        ))}
      </div>
    </div>
  );
}

function DistrictInfoPanel({
  district,
  data
}: {
  district: BangkokDistrict;
  data: Array<{ district: BangkokDistrict; value: number; label: string }>;
}) {
  const info = BangkokLocalizer.getDistrictInfo(district);
  const districtData = data.find(item => item.district === district);

  return (
    <div className="space-y-3">
      <div>
        <h4 className="font-medium">
          {BangkokLocalizer.formatDistrictName(district, { format: 'both' })}
        </h4>
        <p className="text-xs text-muted-foreground capitalize">
          {info.zone} zone
        </p>
      </div>

      {districtData && (
        <div>
          <p className="text-sm font-medium">{districtData.label}</p>
        </div>
      )}

      <div>
        <p className="text-xs font-medium mb-1">Characteristics</p>
        <div className="flex flex-wrap gap-1">
          {info.characteristics.map(char => (
            <Badge key={char} variant="outline" className="text-xs">
              {char}
            </Badge>
          ))}
        </div>
      </div>

      <div className="text-xs text-muted-foreground">
        <p>Lat: {info.coordinates.lat.toFixed(4)}</p>
        <p>Lng: {info.coordinates.lng.toFixed(4)}</p>
      </div>
    </div>
  );
}

function ZoneStatistics({ districts }: { districts: any[] }) {
  const zoneStats = useMemo(() => {
    const stats = districts.reduce((acc, { info, data }) => {
      if (!acc[info.zone]) {
        acc[info.zone] = { count: 0, totalValue: 0 };
      }
      acc[info.zone].count++;
      if (data) {
        acc[info.zone].totalValue += data.value;
      }
      return acc;
    }, {} as Record<string, any>);

    return Object.entries(stats).map(([zone, stat]) => ({
      zone,
      count: stat.count,
      totalValue: stat.totalValue,
      averageValue: stat.count > 0 ? stat.totalValue / stat.count : 0
    }));
  }, [districts]);

  return (
    <div className="space-y-2">
      {zoneStats.map(({ zone, count, totalValue }) => (
        <div key={zone} className="flex justify-between text-xs">
          <span className="capitalize">{zone}</span>
          <div className="text-right">
            <div>{count} districts</div>
            <div className="text-muted-foreground">
              {BangkokLocalizer.formatCurrency(totalValue)}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// Helper function to get color based on intensity
function getIntensityColor(intensity: number): string {
  if (intensity === 0) return '#e5e7eb'; // gray-300
  if (intensity < 0.2) return '#60a5fa'; // blue-400
  if (intensity < 0.4) return '#34d399'; // green-400
  if (intensity < 0.6) return '#fbbf24'; // yellow-400
  if (intensity < 0.8) return '#fb923c'; // orange-400
  return '#ef4444'; // red-500
}