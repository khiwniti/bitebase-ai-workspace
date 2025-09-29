import React, { useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ChartConfig } from './BaseChart';
import { 
  Palette, 
  Settings, 
  Type, 
  Grid3X3, 
  Eye,
  Save,
  RotateCcw
} from 'lucide-react';

interface ChartConfiguratorProps {
  config: ChartConfig;
  availableFields: string[];
  onConfigChange: (config: ChartConfig) => void;
  onSave?: () => void;
  onReset?: () => void;
  className?: string;
}

const DEFAULT_COLORS = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
  '#06b6d4', '#84cc16', '#f97316', '#ec4899', '#6366f1'
];

const CHART_TYPES = [
  { value: 'category', label: 'Category' },
  { value: 'number', label: 'Number' },
  { value: 'time', label: 'Time/Date' }
];

export function ChartConfigurator({
  config,
  availableFields,
  onConfigChange,
  onSave,
  onReset,
  className
}: ChartConfiguratorProps) {
  const [localConfig, setLocalConfig] = useState<ChartConfig>(config);

  const handleConfigUpdate = useCallback((updates: Partial<ChartConfig>) => {
    const newConfig = { ...localConfig, ...updates };
    setLocalConfig(newConfig);
    onConfigChange(newConfig);
  }, [localConfig, onConfigChange]);

  const handleXAxisUpdate = useCallback((updates: Partial<ChartConfig['xAxis']>) => {
    handleConfigUpdate({
      xAxis: { ...localConfig.xAxis, ...updates }
    });
  }, [localConfig.xAxis, handleConfigUpdate]);

  const handleYAxisUpdate = useCallback((updates: Partial<ChartConfig['yAxis']>) => {
    handleConfigUpdate({
      yAxis: { ...localConfig.yAxis, ...updates }
    });
  }, [localConfig.yAxis, handleConfigUpdate]);

  const handleColorChange = useCallback((index: number, color: string) => {
    const newColors = [...localConfig.colors];
    newColors[index] = color;
    handleConfigUpdate({ colors: newColors });
  }, [localConfig.colors, handleConfigUpdate]);

  const addColor = useCallback(() => {
    const newColors = [...localConfig.colors, DEFAULT_COLORS[localConfig.colors.length % DEFAULT_COLORS.length]];
    handleConfigUpdate({ colors: newColors });
  }, [localConfig.colors, handleConfigUpdate]);

  const removeColor = useCallback((index: number) => {
    if (localConfig.colors.length > 1) {
      const newColors = localConfig.colors.filter((_, i) => i !== index);
      handleConfigUpdate({ colors: newColors });
    }
  }, [localConfig.colors, handleConfigUpdate]);

  return (
    <div className={cn("bg-background border border-border rounded-lg", className)}>
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Settings className="w-4 h-4" />
          <h3 className="font-semibold">Chart Configuration</h3>
        </div>
        <div className="flex items-center gap-2">
          {onReset && (
            <Button variant="outline" size="sm" onClick={onReset}>
              <RotateCcw className="w-3 h-3 mr-1" />
              Reset
            </Button>
          )}
          {onSave && (
            <Button size="sm" onClick={onSave}>
              <Save className="w-3 h-3 mr-1" />
              Save
            </Button>
          )}
        </div>
      </div>

      <div className="p-4">
        <Tabs defaultValue="general" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="general">
              <Type className="w-3 h-3 mr-1" />
              General
            </TabsTrigger>
            <TabsTrigger value="axes">
              <Grid3X3 className="w-3 h-3 mr-1" />
              Axes
            </TabsTrigger>
            <TabsTrigger value="colors">
              <Palette className="w-3 h-3 mr-1" />
              Colors
            </TabsTrigger>
            <TabsTrigger value="display">
              <Eye className="w-3 h-3 mr-1" />
              Display
            </TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="title">Chart Title</Label>
              <Input
                id="title"
                value={localConfig.title || ''}
                onChange={(e) => handleConfigUpdate({ title: e.target.value })}
                placeholder="Enter chart title"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="subtitle">Subtitle</Label>
              <Input
                id="subtitle"
                value={localConfig.subtitle || ''}
                onChange={(e) => handleConfigUpdate({ subtitle: e.target.value })}
                placeholder="Enter chart subtitle"
              />
            </div>
          </TabsContent>

          <TabsContent value="axes" className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <h4 className="font-medium">X-Axis</h4>
                
                <div className="space-y-2">
                  <Label>Data Field</Label>
                  <Select
                    value={localConfig.xAxis.dataKey}
                    onValueChange={(value) => handleXAxisUpdate({ dataKey: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select field" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableFields.map(field => (
                        <SelectItem key={field} value={field}>
                          {field}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Label</Label>
                  <Input
                    value={localConfig.xAxis.label || ''}
                    onChange={(e) => handleXAxisUpdate({ label: e.target.value })}
                    placeholder="X-axis label"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select
                    value={localConfig.xAxis.type || 'category'}
                    onValueChange={(value: any) => handleXAxisUpdate({ type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CHART_TYPES.map(type => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-medium">Y-Axis</h4>
                
                <div className="space-y-2">
                  <Label>Data Field</Label>
                  <Select
                    value={localConfig.yAxis.dataKey}
                    onValueChange={(value) => handleYAxisUpdate({ dataKey: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select field" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableFields.map(field => (
                        <SelectItem key={field} value={field}>
                          {field}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Label</Label>
                  <Input
                    value={localConfig.yAxis.label || ''}
                    onChange={(e) => handleYAxisUpdate({ label: e.target.value })}
                    placeholder="Y-axis label"
                  />
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="colors" className="space-y-4 mt-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">Color Palette</h4>
              <Button variant="outline" size="sm" onClick={addColor}>
                Add Color
              </Button>
            </div>
            
            <div className="grid grid-cols-5 gap-2">
              {localConfig.colors.map((color, index) => (
                <div key={index} className="space-y-2">
                  <div className="relative">
                    <input
                      type="color"
                      value={color}
                      onChange={(e) => handleColorChange(index, e.target.value)}
                      className="w-full h-10 rounded border border-border cursor-pointer"
                    />
                    {localConfig.colors.length > 1 && (
                      <Button
                        variant="destructive"
                        size="sm"
                        className="absolute -top-2 -right-2 h-5 w-5 p-0 rounded-full"
                        onClick={() => removeColor(index)}
                      >
                        ×
                      </Button>
                    )}
                  </div>
                  <p className="text-xs text-center text-muted-foreground">
                    {color.toUpperCase()}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <Label>Quick Palettes</Label>
              <div className="flex gap-2 flex-wrap">
                {[
                  { name: 'Default', colors: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'] },
                  { name: 'Warm', colors: ['#f59e0b', '#ef4444', '#f97316', '#ec4899'] },
                  { name: 'Cool', colors: ['#3b82f6', '#06b6d4', '#10b981', '#8b5cf6'] },
                  { name: 'Monochrome', colors: ['#374151', '#6b7280', '#9ca3af', '#d1d5db'] }
                ].map(palette => (
                  <Button
                    key={palette.name}
                    variant="outline"
                    size="sm"
                    onClick={() => handleConfigUpdate({ colors: palette.colors })}
                    className="flex items-center gap-1"
                  >
                    <div className="flex gap-0.5">
                      {palette.colors.slice(0, 3).map((color, i) => (
                        <div
                          key={i}
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                    {palette.name}
                  </Button>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="display" className="space-y-4 mt-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="showLegend">Show Legend</Label>
                <Switch
                  id="showLegend"
                  checked={localConfig.showLegend}
                  onCheckedChange={(checked) => handleConfigUpdate({ showLegend: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="showGrid">Show Grid</Label>
                <Switch
                  id="showGrid"
                  checked={localConfig.showGrid}
                  onCheckedChange={(checked) => handleConfigUpdate({ showGrid: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="showTooltip">Show Tooltip</Label>
                <Switch
                  id="showTooltip"
                  checked={localConfig.showTooltip}
                  onCheckedChange={(checked) => handleConfigUpdate({ showTooltip: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="responsive">Responsive</Label>
                <Switch
                  id="responsive"
                  checked={localConfig.responsive}
                  onCheckedChange={(checked) => handleConfigUpdate({ responsive: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="animation">Animation</Label>
                <Switch
                  id="animation"
                  checked={localConfig.animation}
                  onCheckedChange={(checked) => handleConfigUpdate({ animation: checked })}
                />
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

// Create missing UI components
export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn(
        "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
        className
      )}
      {...props}
    />
  );
}

export function Switch({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      type="checkbox"
      className={cn(
        "peer h-6 w-11 rounded-full bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary",
        className
      )}
      {...props}
    />
  );
}

export function Select({ children, ...props }: { children: React.ReactNode; value?: string; onValueChange?: (value: string) => void }) {
  return <div className="relative">{children}</div>;
}

export function SelectTrigger({ children, className, ...props }: { children: React.ReactNode; className?: string }) {
  return (
    <button
      className={cn(
        "flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function SelectValue({ placeholder }: { placeholder?: string }) {
  return <span className="text-muted-foreground">{placeholder}</span>;
}

export function SelectContent({ children }: { children: React.ReactNode }) {
  return (
    <div className="absolute top-full left-0 right-0 z-50 mt-1 max-h-60 overflow-auto rounded-md border bg-popover text-popover-foreground shadow-md">
      {children}
    </div>
  );
}

export function SelectItem({ children, value }: { children: React.ReactNode; value: string }) {
  return (
    <div className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground">
      {children}
    </div>
  );
}