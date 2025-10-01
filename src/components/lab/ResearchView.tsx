'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Search,
  Plus,
  BookOpen,
  Globe,
  FileText,
  ExternalLink,
  Star,
  Clock,
  Tag,
  Filter,
  SortAsc,
  MoreHorizontal,
  Bookmark,
  Share,
  Download
} from 'lucide-react';

interface ResearchItem {
  id: string;
  title: string;
  description: string;
  source: 'web' | 'document' | 'api' | 'manual';
  url?: string;
  tags: string[];
  dateAdded: Date;
  lastAccessed?: Date;
  rating?: number;
  notes?: string;
  category: 'market-research' | 'competitor-analysis' | 'customer-insights' | 'industry-trends' | 'regulations';
}

export function ResearchView() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedItem, setSelectedItem] = useState<string | null>(null);

  // Sample research data for Bangkok F&B industry
  const sampleResearch: ResearchItem[] = [
    {
      id: 'research-1',
      title: 'Bangkok Food Delivery Market Report 2024',
      description: 'Comprehensive analysis of food delivery trends, market share, and consumer behavior in Bangkok metropolitan area.',
      source: 'web',
      url: 'https://example.com/bangkok-food-delivery-2024',
      tags: ['delivery', 'market-share', 'consumer-behavior', 'bangkok'],
      dateAdded: new Date('2024-01-10'),
      lastAccessed: new Date('2024-01-15'),
      rating: 5,
      category: 'market-research',
      notes: 'Key insights: GrabFood leads with 40% market share, average order value increased 15% YoY'
    },
    {
      id: 'research-2',
      title: 'Thai Restaurant Licensing Requirements',
      description: 'Official documentation on licensing, permits, and regulatory requirements for operating restaurants in Thailand.',
      source: 'document',
      tags: ['licensing', 'regulations', 'permits', 'thailand'],
      dateAdded: new Date('2024-01-08'),
      rating: 4,
      category: 'regulations'
    },
    {
      id: 'research-3',
      title: 'Competitor Analysis: Top Thai Restaurant Chains',
      description: 'Analysis of major Thai restaurant chains including MK, Fuji, and S&P - pricing strategies, menu offerings, and market positioning.',
      source: 'manual',
      tags: ['competitors', 'pricing', 'menu-analysis', 'chains'],
      dateAdded: new Date('2024-01-12'),
      lastAccessed: new Date('2024-01-14'),
      rating: 4,
      category: 'competitor-analysis',
      notes: 'MK focuses on premium positioning, Fuji targets families, S&P emphasizes convenience'
    },
    {
      id: 'research-4',
      title: 'Bangkok District Demographics and Dining Preferences',
      description: 'Demographic breakdown of Bangkok districts with analysis of dining preferences, spending patterns, and cuisine preferences.',
      source: 'api',
      tags: ['demographics', 'districts', 'preferences', 'spending'],
      dateAdded: new Date('2024-01-05'),
      lastAccessed: new Date('2024-01-13'),
      rating: 5,
      category: 'customer-insights'
    },
    {
      id: 'research-5',
      title: 'Plant-Based Food Trends in Southeast Asia',
      description: 'Emerging trends in plant-based and sustainable food options across Southeast Asian markets, with focus on Thailand.',
      source: 'web',
      url: 'https://example.com/plant-based-trends-sea',
      tags: ['plant-based', 'sustainability', 'trends', 'southeast-asia'],
      dateAdded: new Date('2024-01-07'),
      rating: 3,
      category: 'industry-trends'
    }
  ];

  const categories = [
    { id: 'all', name: 'All Research', count: sampleResearch.length },
    { id: 'market-research', name: 'Market Research', count: sampleResearch.filter(r => r.category === 'market-research').length },
    { id: 'competitor-analysis', name: 'Competitor Analysis', count: sampleResearch.filter(r => r.category === 'competitor-analysis').length },
    { id: 'customer-insights', name: 'Customer Insights', count: sampleResearch.filter(r => r.category === 'customer-insights').length },
    { id: 'industry-trends', name: 'Industry Trends', count: sampleResearch.filter(r => r.category === 'industry-trends').length },
    { id: 'regulations', name: 'Regulations', count: sampleResearch.filter(r => r.category === 'regulations').length }
  ];

  const filteredResearch = sampleResearch.filter(item => {
    const matchesSearch = searchQuery === '' ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const getSourceIcon = (source: ResearchItem['source']) => {
    switch (source) {
      case 'web':
        return <Globe className="w-4 h-4" />;
      case 'document':
        return <FileText className="w-4 h-4" />;
      case 'api':
        return <Search className="w-4 h-4" />;
      case 'manual':
        return <BookOpen className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  const getSourceColor = (source: ResearchItem['source']) => {
    switch (source) {
      case 'web':
        return 'text-blue-500';
      case 'document':
        return 'text-green-500';
      case 'api':
        return 'text-purple-500';
      case 'manual':
        return 'text-orange-500';
      default:
        return 'text-gray-500';
    }
  };

  const renderStars = (rating?: number) => {
    if (!rating) return null;

    return (
      <div className="flex items-center gap-1">
        {Array.from({ length: 5 }, (_, i) => (
          <Star
            key={i}
            className={cn(
              "w-3 h-3",
              i < rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
            )}
          />
        ))}
      </div>
    );
  };

  if (sampleResearch.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">No Research Items</h3>
          <p className="text-muted-foreground mb-4">
            Start building your Bangkok F&B research library by adding market reports, competitor analysis, and industry insights.
          </p>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Add Research
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full">
      {/* Sidebar */}
      <div className="w-64 border-r bg-muted/30">
        <div className="p-4">
          <Button className="w-full mb-4">
            <Plus className="w-4 h-4 mr-2" />
            Add Research
          </Button>

          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search research..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="px-4 pb-4">
          <h3 className="font-medium mb-3 text-sm text-muted-foreground uppercase tracking-wide">
            Categories
          </h3>
          <div className="space-y-1">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={cn(
                  "w-full flex items-center justify-between p-2 rounded-md text-sm transition-colors",
                  selectedCategory === category.id
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted"
                )}
              >
                <span>{category.name}</span>
                <Badge variant="secondary" className="text-xs">
                  {category.count}
                </Badge>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Research List */}
        <div className="w-1/2 border-r">
          <div className="p-4 border-b">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">
                Research Items ({filteredResearch.length})
              </h3>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm">
                  <Filter className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <SortAsc className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          <ScrollArea className="h-[calc(100%-80px)]">
            <div className="p-2">
              {filteredResearch.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setSelectedItem(item.id)}
                  className={cn(
                    "p-4 rounded-lg cursor-pointer transition-colors mb-2 border",
                    selectedItem === item.id
                      ? "bg-primary/10 border-primary/20"
                      : "hover:bg-muted/50 border-transparent"
                  )}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className={cn("p-1 rounded", getSourceColor(item.source))}>
                        {getSourceIcon(item.source)}
                      </div>
                      <Badge variant="outline" className="text-xs capitalize">
                        {item.category.replace('-', ' ')}
                      </Badge>
                    </div>
                    {renderStars(item.rating)}
                  </div>

                  <h4 className="font-medium mb-2 line-clamp-2">{item.title}</h4>

                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                    {item.description}
                  </p>

                  <div className="flex flex-wrap gap-1 mb-3">
                    {item.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                    {item.tags.length > 3 && (
                      <Badge variant="secondary" className="text-xs">
                        +{item.tags.length - 3}
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Added {item.dateAdded.toLocaleDateString()}</span>
                    {item.lastAccessed && (
                      <span>Accessed {item.lastAccessed.toLocaleDateString()}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* Research Details */}
        <div className="flex-1">
          {selectedItem ? (
            <ResearchDetails
              item={filteredResearch.find(r => r.id === selectedItem)!}
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  Select a research item to view details
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ResearchDetails({ item }: { item: ResearchItem }) {
  const getSourceIcon = (source: ResearchItem['source']) => {
    switch (source) {
      case 'web':
        return <Globe className="w-5 h-5" />;
      case 'document':
        return <FileText className="w-5 h-5" />;
      case 'api':
        return <Search className="w-5 h-5" />;
      case 'manual':
        return <BookOpen className="w-5 h-5" />;
      default:
        return <FileText className="w-5 h-5" />;
    }
  };

  const renderStars = (rating?: number) => {
    if (!rating) return null;

    return (
      <div className="flex items-center gap-1">
        {Array.from({ length: 5 }, (_, i) => (
          <Star
            key={i}
            className={cn(
              "w-4 h-4",
              i < rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
            )}
          />
        ))}
        <span className="ml-2 text-sm text-muted-foreground">({rating}/5)</span>
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-muted rounded-lg">
              {getSourceIcon(item.source)}
            </div>
            <div>
              <h2 className="text-xl font-semibold mb-2">{item.title}</h2>
              <Badge variant="outline" className="capitalize">
                {item.category.replace('-', ' ')}
              </Badge>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm">
              <Bookmark className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm">
              <Share className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm">
              <Download className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm">
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {renderStars(item.rating)}
      </div>

      {/* Content */}
      <ScrollArea className="flex-1 p-6">
        <div className="space-y-6">
          {/* Description */}
          <div>
            <h3 className="font-semibold mb-2">Description</h3>
            <p className="text-muted-foreground">{item.description}</p>
          </div>

          {/* URL */}
          {item.url && (
            <div>
              <h3 className="font-semibold mb-2">Source URL</h3>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-primary hover:underline"
              >
                {item.url}
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          )}

          {/* Tags */}
          <div>
            <h3 className="font-semibold mb-2">Tags</h3>
            <div className="flex flex-wrap gap-2">
              {item.tags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  <Tag className="w-3 h-3 mr-1" />
                  {tag}
                </Badge>
              ))}
            </div>
          </div>

          {/* Notes */}
          {item.notes && (
            <div>
              <h3 className="font-semibold mb-2">Notes</h3>
              <div className="bg-muted/50 rounded-lg p-4">
                <p className="text-sm">{item.notes}</p>
              </div>
            </div>
          )}

          {/* Metadata */}
          <div>
            <h3 className="font-semibold mb-2">Metadata</h3>
            <div className="bg-muted/50 rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Source Type:</span>
                <span className="capitalize">{item.source}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Date Added:</span>
                <span>{item.dateAdded.toLocaleDateString()}</span>
              </div>
              {item.lastAccessed && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Last Accessed:</span>
                  <span>{item.lastAccessed.toLocaleDateString()}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}