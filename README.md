# BiteBase Intelligence

AI-powered market research and data analysis platform for Bangkok's café and restaurant industry.

## Features

- **BiteBase Lab**: AI research agent for web scraping and data preparation
- **BiteBase Notebook**: AI analysis agent for comprehensive market research reports
- **Custom Share State System**: Real-time collaboration between chat and workspace
- **Generative UI**: Dynamic visualizations from natural language queries

## Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS with custom BiteBase design system
- **Animation**: Framer Motion
- **Charts**: Recharts
- **Real-time**: Socket.io
- **GraphQL**: Apollo Client

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking

## Architecture

### Core Layout Components

- **AppLayout**: Main application container with responsive design
- **Sidebar**: Navigation between Lab and Notebook modes
- **ChatSidebar**: AI assistant interface (30% width when open)
- **WorkspaceArea**: Main workspace (70% width with chat, 100% without)

### Workspace Modes

1. **Lab Mode**: Clay-style data research workspace
   - Data table with AI-powered operations
   - Workflow builder for automation
   - Research agent for data collection

2. **Notebook Mode**: FormulaBot-style analytics interface
   - Interactive report builder
   - Chart generation from natural language
   - 4Ps analytics framework (Product, Place, Price, Promotion)

### View Modes

- **Chat Sidebar**: Split view with chat (30%) and workspace (70%)
- **Full Workspace**: Full-width workspace for focused work

## Project Structure

```
src/
├── app/                    # Next.js app router pages
├── components/
│   ├── layout/            # Layout components (AppLayout, Sidebar, etc.)
│   ├── workspace/         # Workspace components (Lab, Notebook)
│   └── ui/               # Reusable UI components
└── lib/                  # Utility functions
```

## Development

This project follows strict TypeScript configuration and uses ESLint + Prettier for code quality.

### Testing

- **Unit Tests**: Jest + React Testing Library
- **Type Checking**: TypeScript strict mode
- **Linting**: ESLint with Next.js configuration

Run tests with:
```bash
npm test
npm run type-check
```

## License

Private - BiteBase Intelligence Platform