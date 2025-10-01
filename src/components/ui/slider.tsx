import React from 'react';
import { cn } from '@/lib/utils';

export interface SliderProps extends React.InputHTMLAttributes<HTMLInputElement> {
  value?: number[];
  onValueChange?: (value: number[]) => void;
  max?: number;
  min?: number;
  step?: number;
}

export function Slider({ 
  className, 
  value = [0], 
  onValueChange, 
  max = 100, 
  min = 0, 
  step = 1,
  ...props 
}: SliderProps) {
  return (
    <input
      type="range"
      className={cn(
        "w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700",
        className
      )}
      value={value[0]}
      min={min}
      max={max}
      step={step}
      onChange={(e) => onValueChange?.([parseInt(e.target.value)])}
      {...props}
    />
  );
}