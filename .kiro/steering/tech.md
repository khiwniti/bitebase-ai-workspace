# Technology Stack & Development Guide

## Core Technologies

- **Framework**: Next.js 14 with App Router
- **Runtime**: React 18 with TypeScript (strict mode)
- **Styling**: Tailwind CSS with custom BiteBase design system
- **Animation**: Framer Motion for smooth transitions
- **Charts**: Recharts for data visualizations
- **Real-time**: Socket.io for live collaboration
- **GraphQL**: Apollo Client for API communication
- **Testing**: Jest + React Testing Library + jsdom

## Build System & Commands

```bash
# Development
npm run dev          # Start development server (localhost:3000)
npm run build        # Production build
npm start           # Start production server

# Code Quality
npm run lint        # ESLint with Next.js config
npm run type-check  # TypeScript strict checking
npm test           # Jest unit tests
npm test:watch     # Jest in watch mode

# Dependencies
npm install        # Install all dependencies
```

## Code Quality Standards

- **TypeScript**: Strict mode enabled with comprehensive type checking
- **ESLint**: Next.js core web vitals + TypeScript rules
- **Prettier**: Consistent formatting with Tailwind plugin
- **Testing**: Minimum test coverage for components and utilities

## Key Libraries

- `clsx` + `tailwind-merge`: Conditional CSS class handling
- `lucide-react`: Icon system
- `framer-motion`: Animations and transitions
- `recharts`: Chart components
- `socket.io-client`: Real-time features

## Development Patterns

- Use `@/` path aliases for clean imports
- Implement strict TypeScript with no implicit any
- Follow Next.js App Router conventions
- Utilize server/client component patterns appropriately