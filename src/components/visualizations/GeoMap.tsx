'use client';

import React, { useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import { GeoDataPoint } from './types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Map, MapPin, Layers, RotateCcw } from 'lucide-react';

interface GeoMapProps {
  data: GeoDataPoint[];
  title?: string;
  className?: string;
  height?: number;
  center?: { lat: number; lng: number };
  zoom?: number;
  colorBy?: 'value' | 'district';
  onPointClick?: (point: GeoDataPoint) => void;
}

export function GeoMap({
  data,
  title = 'Geographic Distribution',
  className,
  height = 400,
  center = { lat: 13.7563, lng: 100.5018 }, // Bangkok center
  zoom = 11,
  colorBy = 'value',
  onPointClick
}: GeoMapProps) {
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  const [mapView, setMapView] = useState<'markers' | 'heatmap'>('markers');

  // Bangkok districts for filtering
  const bangkokDistricts = [
    'all', 'Sukhumvit', 'Siam', 'Silom', 'Chatuchak', 'Thonglor',
    'Phrom Phong', 'Asok', 'Ratchathewi', 'Pathum Wan', 'Bang Rak'
  ];

  const filteredData = useMemo(() => {
    if (selectedDistrict === 'all') return data;
    return data.filter(point => point.district === selectedDistrict);
  }, [data, selectedDistrict]);

  const statistics = useMemo(() => {
    const totalPoints = filteredData.length;
    const totalValue = filteredData.reduce((sum, point) => sum + point.value, 0);
    const avgValue = totalPoints > 0 ? totalValue / totalPoints : 0;
    const maxValue = Math.max(...filteredData.map(p => p.value));
    const minValue = Math.min(...filteredData.map(p => p.value));

    const districts = [...new Set(filteredData.map(p => p.district).filter(Boolean))];

    return {
      totalPoints,
      totalValue,
      avgValue,
      maxValue,
      minValue,
      districts: districts.length
    };
  }, [filteredData]);

  const getPointColor = (point: GeoDataPoint): string => {
    if (colorBy === 'district') {
      // Color by district
      const districtColors = {
        'Sukhumvit': '#ef4444',
        'Siam': '#22c55e',
        'Silom': '#3b82f6',
        'Chatuchak': '#f59e0b',
        'Thonglor': '#a855f7',
        'Phrom Phong': '#06b6d4',
        'Asok': '#84cc16',
        'Ratchathewi': '#f97316',
        'Pathum Wan': '#ec4899',
        'Bang Rak': '#64748b'
      };
      return districtColors[point.district as keyof typeof districtColors] || '#6b7280';
    } else {
      // Color by value intensity
      const intensity = statistics.maxValue > 0 ? point.value / statistics.maxValue : 0;
      const red = Math.floor(255 * intensity);
      const blue = Math.floor(255 * (1 - intensity));
      return `rgb(${red}, 100, ${blue})`;
    }
  };

  const getPointSize = (point: GeoDataPoint): number => {
    if (statistics.maxValue === 0) return 8;
    const normalized = point.value / statistics.maxValue;
    return Math.max(4, Math.min(20, 4 + normalized * 16));
  };

  // Simulated map component (in real implementation, use Leaflet, Mapbox, or Google Maps)
  const MapVisualization = () => (
    <div
      className="relative bg-slate-100 rounded-lg overflow-hidden border"
      style={{ height }}
    >
      {/* Map background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-green-50">
        {/* Simulated map grid */}
        <svg className="w-full h-full opacity-20">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#cbd5e1" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>

        {/* Bangkok districts simulation */}
        <div className="absolute inset-4 flex flex-col items-center justify-center space-y-2">
          <div className="text-lg font-semibold text-slate-600">Bangkok F&B Map</div>
          <div className="text-sm text-slate-500">
            {filteredData.length} restaurants plotted
          </div>
        </div>
      </div>

      {/* Data points */}
      <div className="absolute inset-0">
        {filteredData.map((point, index) => {
          // Simulate positioning within the map bounds
          const x = 50 + (index % 8) * 40; // Spread points horizontally
          const y = 50 + Math.floor(index / 8) * 40; // Stack points vertically

          return (
            <div
              key={`${point.lat}-${point.lng}-${index}`}
              className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
              style={{
                left: `${Math.min(90, x)}%`,
                top: `${Math.min(85, y)}%`
              }}
              onClick={() => onPointClick?.(point)}
            >
              <div
                className="rounded-full border-2 border-white shadow-lg transition-transform group-hover:scale-125"
                style={{
                  backgroundColor: point.color || getPointColor(point),
                  width: getPointSize(point),
                  height: getPointSize(point)
                }}
              />

              {/* Tooltip */}
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-black text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity z-10 whitespace-nowrap">
                <div className="font-medium">{point.label}</div>
                <div>Value: {point.value.toLocaleString()}</div>
                {point.district && <div>District: {point.district}</div>}
              </div>
            </div>
          );
        })}
      </div>

      {/* Map controls */}
      <div className="absolute top-4 right-4 space-y-2">
        <div className="flex flex-col bg-white rounded-lg shadow-lg p-1">
          <Button
            variant={mapView === 'markers' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setMapView('markers')}
            className="w-8 h-8 p-0"
            title="Markers view"
          >
            <MapPin className="w-4 h-4" />
          </Button>
          <Button
            variant={mapView === 'heatmap' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setMapView('heatmap')}
            className="w-8 h-8 p-0"
            title="Heatmap view"
          >
            <Layers className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Scale indicator */}
      <div className="absolute bottom-4 left-4 bg-white rounded px-2 py-1 text-xs shadow-lg">
        Scale: 1km
      </div>
    </div>
  );

  return (
    <div className={cn("space-y-4", className)}>
      {/* Controls */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Map className="w-4 h-4" />
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">District:</label>
              <Select value={selectedDistrict} onValueChange={setSelectedDistrict}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {bangkokDistricts.map(district => (
                    <SelectItem key={district} value={district}>
                      {district === 'all' ? 'All Districts' : district}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">Color by:</label>
              <div className="flex rounded-md overflow-hidden border">
                <Button
                  variant={colorBy === 'value' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => {}}
                  className="rounded-none text-xs"
                >
                  Value
                </Button>
                <Button
                  variant={colorBy === 'district' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => {}}
                  className="rounded-none text-xs"
                >
                  District
                </Button>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedDistrict('all');
                setMapView('markers');
              }}
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Map */}
      <Card>
        <CardContent className="p-0">
          <MapVisualization />
        </CardContent>
      </Card>

      {/* Statistics */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Geographic Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold">{statistics.totalPoints}</div>
              <div className="text-sm text-muted-foreground">Total Points</div>
            </div>

            <div className="text-center">
              <div className="text-2xl font-bold">{statistics.districts}</div>
              <div className="text-sm text-muted-foreground">Districts</div>
            </div>

            <div className="text-center">
              <div className="text-2xl font-bold">{statistics.totalValue.toLocaleString()}</div>
              <div className="text-sm text-muted-foreground">Total Value</div>
            </div>

            <div className="text-center">
              <div className="text-2xl font-bold">{Math.round(statistics.avgValue)}</div>
              <div className="text-sm text-muted-foreground">Avg Value</div>
            </div>

            <div className="text-center">
              <div className="text-2xl font-bold">{statistics.maxValue}</div>
              <div className="text-sm text-muted-foreground">Max Value</div>
            </div>

            <div className="text-center">
              <div className="text-2xl font-bold">{statistics.minValue}</div>
              <div className="text-sm text-muted-foreground">Min Value</div>
            </div>
          </div>

          {/* District legend */}
          {colorBy === 'district' && (
            <div className="mt-4 pt-4 border-t">
              <div className="text-sm font-medium mb-2">District Legend:</div>
              <div className="flex flex-wrap gap-2">
                {bangkokDistricts.slice(1).map(district => {
                  const hasData = filteredData.some(p => p.district === district);
                  if (!hasData) return null;

                  return (
                    <Badge
                      key={district}
                      variant="outline"
                      className="flex items-center gap-1"
                    >
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{
                          backgroundColor: {
                            'Sukhumvit': '#ef4444',
                            'Siam': '#22c55e',
                            'Silom': '#3b82f6',
                            'Chatuchak': '#f59e0b',
                            'Thonglor': '#a855f7',
                            'Phrom Phong': '#06b6d4',
                            'Asok': '#84cc16',
                            'Ratchathewi': '#f97316',
                            'Pathum Wan': '#ec4899',
                            'Bang Rak': '#64748b'
                          }[district as keyof typeof Object] || '#6b7280'
                        }}
                      />
                      {district}
                    </Badge>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}