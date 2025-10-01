# Project Structure & Architecture

## Directory Organization

```
src/
├── app/                    # Next.js App Router pages
│   ├── layout.tsx         # Root layout with metadata
│   ├── page.tsx           # Home page
│   ├── globals.css        # Global styles and Tailwind imports
│   ├── lab/               # BiteBase Lab workspace pages
│   └── notebook/          # BiteBase Notebook workspace pages
├── components/
│   ├── layout/            # Layout components (AppLayout, Sidebar, etc.)
│   ├── workspace/         # Workspace components (Lab, Notebook)
│   └── ui/               # Reusable UI components
└── lib/                  # Utility functions and shared logic
```

## Architecture Patterns

### Layout System
- **AppLayout**: Main container with responsive design and mode switching
- **Sidebar**: Navigation between Lab/Notebook modes with view controls
- **ChatSidebar**: AI assistant interface (30% width when open)
- **WorkspaceArea**: Main content area (70% with chat, 100% without)

### Workspace Modes
- **Lab Mode**: Data research workspace with tables and automation
- **Notebook Mode**: Analytics interface with report building

### View Modes
- **Chat Sidebar**: Split view (30% chat + 70% workspace)
- **Full Workspace**: 100% workspace width for focused work

## Component Conventions

### File Naming
- PascalCase for React components: `AppLayout.tsx`
- kebab-case for utilities: `error-boundary.tsx`
- Descriptive names reflecting component purpose

### Import Patterns
```typescript
// External libraries first
import React from 'react';
import { cn } from 'clsx';

// Internal imports with @ alias
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';
```

### TypeScript Patterns
- Export interfaces alongside components
- Use strict typing with no implicit any
- Leverage Next.js and React built-in types

## Design System

### Colors
- **Primary**: Blue scale (50-900) for main actions
- **Secondary**: Purple scale for secondary actions  
- **Bangkok Theme**: Gold, green, red, orange for F&B context
- **Semantic**: Standard gray scale for UI elements

### Typography
- **Sans**: Inter font family for UI text
- **Mono**: JetBrains Mono for code/data display

### Animations
- Framer Motion for component transitions
- Custom Tailwind animations: fade-in, slide-up, pulse-slow