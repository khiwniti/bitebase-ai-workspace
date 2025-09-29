'use client';

import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { useLabState } from '@/lib/state';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Search,
  Filter,
  SortAsc,
  SortDesc,
  MoreHorizontal,
  Edit,
  Check,
  X,
  ChevronDown,
  Settings,
  Download,
  Upload,
  Plus,
  Trash2,
  Copy
} from 'lucide-react';
import { DataColumn, DataRow, Filter as FilterType } from '@/lib/state/types';

interface InteractiveDataTableProps {
  className?: string;
}

interface EditingCell {
  rowId: string;
  columnId: string;
  value: any;
}

interface ColumnGroup {
  id: string;
  name: string;
  columns: string[];
}

export function InteractiveDataTable({ className }: InteractiveDataTableProps) {
  const {
    datasets,
    activeDataset,
    selectedRows,
    selectRows,
    filters,
    addFilter,
    removeFilter,
    sortConfig,
    setSort
  } = useLabState();

  // Table state
  const [searchQuery, setSearchQuery] = useState('');
  const [editingCell, setEditingCell] = useState<EditingCell | null>(null);
  const [columnGroups, setColumnGroups] = useState<ColumnGroup[]>([]);
  const [visibleColumns, setVisibleColumns] = useState<string[]>([]);
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>({});
  
  // Virtual scrolling state
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(600);
  const rowHeight = 40;
  const headerHeight = 60;
  const visibleRowCount = Math.ceil(containerHeight / rowHeight) + 5; // Buffer rows

  // Refs
  const tableContainerRef = useRef<HTMLDivElement>(null);
  const editInputRef = useRef<HTMLInputElement>(null);

  // Sample data (in