# Design Document

## Overview

BiteBase Intelligence is designed as a microservices-based platform with real-time collaborative capabilities, featuring two primary AI agents (Lab and Notebook) that work together to provide comprehensive market research for Bangkok's café and restaurant industry. The architecture emphasizes custom-built share state synchronization and generative UI components that seamlessly integrate between chat and workspace interfaces.

## Architecture

### High-Level System Architecture

```mermaid
graph TB
    subgraph "Frontend Layer"
        UI[React/Next.js UI]
        Chat[Chat Interface]
        Workspace[Workspace Interface]
        StateSync[Custom State Sync Engine]
    end
    
    subgraph "API Gateway"
        Gateway[GraphQL Gateway]
        REST[REST Endpoints]
        WS[WebSocket Server]
    end
    
    subgraph "AI Agent Layer"
        Lab[BiteBase Lab Agent]
        Notebook[BiteBase Notebook Agent]
        NLU[NL Understanding Service]
        VizGen[Visualization Generator]
    end
    
    subgraph "Data Layer"
        Scraper[Web Scraping Engine]
        ETL[ETL Pipeline]
        Analytics[Analytics Store]
        Vector[Vector Database]
    end
    
    subgraph "Storage Layer"
        Redis[(Redis - Session State)]
        Postgres[(PostgreSQL + TimescaleDB)]
        S3[(S3 - Snapshots)]
        Cache[(Cache Layer)]
    end
    
    UI --> Gateway
    Chat <--> StateSync
    Workspace <--> StateSync
    StateSync <--> WS
    Gateway --> Lab
    Gateway --> Notebook
    Lab --> Scraper
    Lab --> ETL
    Notebook --> Analytics
    Notebook --> Vector
    ETL --> Postgres
    Analytics --> Postgres
    WS --> Redis
    Gateway --> S3
```

### Custom Share State Architecture (Self-Built)

The share state system is built around a unified state model that synchronizes between chat interface and workspace (Lab/Notebook) similar to CopilotKit AGUI but completely custom-built:

```typescript
interface BiteBaseState {
  sessionId: string;
  version: number;
  timestamp: string;
  
  // Chat state
  chatHistory: ChatMessage[];
  chatContext: ConversationContext;
  
  // Lab workspace state (Clay-style)
  labWorkspace: {
    dataTable: TableState;
    workflows: WorkflowState[];
    enrichmentProgress: EnrichmentStatus;
    researchTasks: ResearchTask[];
  };
  
  // Notebook state (FormulaBot-style)
  notebookState: {
    reports: ReportState[];
    activeCharts: ChartState[];
    analysisHistory: AnalysisResult[];
    customizations: ReportCustomization;
  };
  
  // Shared state
  activeComponents: GeneratedComponent[];
  filters: FilterState;
  datasetVersions: Record<string, string>;
  collaborators: CollaboratorPresence[];
  metadata: StateMetadata;
}
```

**Custom State Synchronization Flow:**
1. User action in chat, Lab workspace, or Notebook triggers state change
2. Custom-built state engine creates operational transform patch
3. Patch validated and applied locally (optimistic update)
4. Patch broadcast via custom WebSocket implementation to all collaborators
5. Remote clients apply patch and update their interfaces seamlessly
6. Custom conflict resolution using vector clocks and last-writer-wins
7. State snapshots saved for sharing and version history

**Cross-Interface Synchronization:**
- **Chat ↔ Lab**: Research queries in chat appear as tasks in Lab workspace
- **Chat ↔ Notebook**: Analysis requests generate charts in both chat and Notebook
- **Lab ↔ Notebook**: Enriched data from Lab automatically flows to Notebook for analysis
- **All Interfaces**: Filters, selections, and focus areas sync across all views

### Generative UI System (FormulaBot-Inspired)

The generative UI system transforms natural language queries into stunning, interactive React components similar to FormulaBot's chart generation:

**Component Generation Pipeline:**
1. **NL Processing**: Intent extraction and slot filling with Bangkok F&B context
2. **Chart Specification**: Create FormulaBot-style visualization specifications
3. **Data Binding**: Connect to Bangkok restaurant data sources
4. **Stunning Rendering**: Generate professional-grade interactive charts
5. **State Integration**: Bind components to shared workspace state

**FormulaBot-Style Component Types:**
- **Interactive Time-Series**: Revenue trends with seasonal Bangkok patterns
- **Geographic Heatmaps**: Customer density across Bangkok districts with beautiful overlays
- **Correlation Matrices**: Menu item performance vs. location/time factors
- **KPI Dashboards**: Real-time metrics with trend indicators and alerts
- **Sentiment Visualizations**: Review sentiment analysis with word clouds
- **Flow Diagrams**: Customer journey and ordering pattern analysis
- **Comparative Charts**: Multi-restaurant performance benchmarking
- **Predictive Models**: Revenue forecasting with confidence intervals

**Chart Customization (FormulaBot-Style):**
```typescript
interface ChartCustomization {
  // Beautiful color schemes for Bangkok F&B industry
  colorSchemes: BangkokFBColorScheme[];
  // Interactive features
  interactions: {
    zoom: boolean;
    filter: boolean;
    drillDown: boolean;
    crossFilter: boolean;
  };
  // Professional styling
  styling: {
    theme: 'professional' | 'modern' | 'minimal';
    animations: boolean;
    responsiveBreakpoints: BreakpointConfig[];
  };
  // Export options
  export: {
    formats: ['PNG', 'PDF', 'SVG', 'Interactive'];
    quality: 'standard' | 'high' | 'print';
  };
}
```

## Components and Interfaces

### BiteBase Lab Agent (Clay.com-Style Workspace)

**Core Responsibilities:**
- Professional web scraping with anti-bot evasion through workflow automation
- Data enrichment and waterfall processing across multiple Bangkok F&B sources
- Spreadsheet-like interface for data manipulation and AI-powered research
- Workflow orchestration with conditional logic and automated triggers

**Workspace Interface Design:**

```typescript
interface LabWorkspace {
  // Clay-style table interface
  dataTable: DataTable;
  // AI research agent (like Claygent)
  researchAgent: ResearchAgent;
  // Workflow builder with visual nodes
  workflowBuilder: WorkflowBuilder;
  // Data enrichment waterfall
  enrichmentPipeline: EnrichmentPipeline;
}

interface DataTable {
  columns: Column[];
  rows: Row[];
  // AI-powered data operations
  aiOperations: {
    cleanData: (column: string) => Promise<void>;
    enrichData: (source: DataSource) => Promise<void>;
    normalizeEntities: (column: string) => Promise<void>;
    extractInsights: (query: string) => Promise<Insight[]>;
  };
}

interface ResearchAgent {
  // Like Clay's Claygent - AI research on Bangkok F&B
  research(query: string, sources: DataSource[]): Promise<ResearchResult>;
  // Navigate websites and extract structured data
  navigateAndExtract(url: string, schema: ExtractionSchema): Promise<StructuredData>;
  // Handle forms and gated content
  handleGatedContent(site: string, credentials?: Credentials): Promise<AccessResult>;
}
```

**Clay-Style Features:**
- **Spreadsheet Interface**: Familiar table view with AI-powered column operations
- **Waterfall Enrichment**: Multiple data sources with fallback logic (GrabFood → Foodpanda → LINE MAN)
- **AI Research Agent**: Automated research on Bangkok restaurants, menus, and market data
- **Workflow Automation**: Visual workflow builder with conditional logic and triggers
- **Data Validation**: Quality scoring and confidence indicators for each data point

**Anti-Bot Strategy:**
- Rotating proxy pools with health monitoring
- Browser fingerprint randomization
- Request timing variation with human-like patterns
- CAPTCHA solving integration
- User-agent rotation with realistic patterns
- Session management and cookie handling

### BiteBase Notebook Agent (FormulaBot-Style Reporting)

**Core Responsibilities:**
- Conversational data analysis with stunning chart generation
- Advanced analytics across 4Ps framework through natural language queries
- Interactive report building with drag-and-drop components
- Real-time data insights with AI-powered explanations

**FormulaBot-Style Interface:**

```typescript
interface NotebookInterface {
  // Conversational analysis like FormulaBot
  chatAnalyst: ConversationalAnalyst;
  // Stunning chart generation
  chartGenerator: ChartGenerator;
  // Interactive report builder
  reportBuilder: ReportBuilder;
  // AI-powered insights engine
  insightsEngine: InsightsEngine;
}

interface ConversationalAnalyst {
  // Natural language to insights (like FormulaBot)
  askQuestion(query: string, data: Dataset): Promise<AnalysisResult>;
  // Examples: "Show me top-selling dishes in Sukhumvit", "What's the profit trend?"
  generateVisualization(query: string): Promise<ChartSpec>;
  // Follow-up questions and drill-down analysis
  followUp(previousContext: AnalysisContext, newQuery: string): Promise<AnalysisResult>;
}

interface ChartGenerator {
  // Stunning chart types like FormulaBot
  createChart(type: ChartType, data: Dataset, config: ChartConfig): Promise<Chart>;
  // Interactive charts with drill-down capabilities
  makeInteractive(chart: Chart): Promise<InteractiveChart>;
  // Export in multiple formats
  export(chart: Chart, format: ExportFormat): Promise<ExportResult>;
}

interface ReportBuilder {
  // Multi-page report generation
  createReport(template: ReportTemplate): Promise<Report>;
  // Drag-and-drop component arrangement
  addComponent(component: ReportComponent, position: Position): Promise<void>;
  // Real-time collaboration on reports
  enableCollaboration(reportId: string): Promise<CollaborationSession>;
}
```

**FormulaBot-Style Features:**
- **Conversational Analysis**: "Show me best-selling appetizers in Thonglor district"
- **Instant Chart Generation**: Beautiful, interactive charts from natural language
- **Stunning Visualizations**: Professional-grade charts with Bangkok district overlays
- **AI-Powered Insights**: Automatic pattern detection and trend analysis
- **Interactive Reports**: Drag-and-drop report building with live data updates
- **Multi-Format Export**: PDF, PNG, CSV, and interactive web reports

**4Ps Analytics Framework:**

```typescript
interface FourPsAnalytics {
  product: {
    menuPerformance: (query: string) => Promise<MenuInsights>;
    profitabilityAnalysis: (query: string) => Promise<ProfitInsights>;
    seasonalTrends: (query: string) => Promise<TrendInsights>;
    dynamicPricing: (query: string) => Promise<PricingRecommendations>;
  };
  
  place: {
    customerHeatmaps: (query: string) => Promise<HeatmapVisualization>;
    competitorAnalysis: (query: string) => Promise<CompetitorInsights>;
    deliveryHotspots: (query: string) => Promise<LocationInsights>;
    realEstateImpact: (query: string) => Promise<RealEstateAnalysis>;
  };
  
  price: {
    revenueForecasting: (query: string) => Promise<ForecastResults>;
    peakAnalysis: (query: string) => Promise<PeakTimeInsights>;
    discountEffectiveness: (query: string) => Promise<PromotionAnalysis>;
    spendingBehavior: (query: string) => Promise<CustomerSpendingInsights>;
  };
  
  promotion: {
    customerSegmentation: (query: string) => Promise<SegmentationResults>;
    loyaltyTracking: (query: string) => Promise<LoyaltyInsights>;
    adROIAnalysis: (query: string) => Promise<MarketingROI>;
    sentimentAnalysis: (query: string) => Promise<SentimentInsights>;
  };
}
```

### Real-Time Collaboration Engine

**WebSocket Message Types:**

```typescript
type CollaborationMessage = 
  | { type: 'state_patch', patch: StatePatch }
  | { type: 'cursor_move', position: CursorPosition }
  | { type: 'user_join', user: UserInfo }
  | { type: 'user_leave', userId: string }
  | { type: 'component_select', componentId: string };

interface StatePatch {
  operation: 'insert' | 'update' | 'delete';
  path: string[];
  value?: any;
  vectorClock: VectorClock;
}
```

**Conflict Resolution:**
- Vector clocks for causal ordering
- Last-writer-wins for simple conflicts
- Operational transforms for text editing
- Component-level locking for complex operations

## Data Models

### Core Entity Schema

```sql
-- Restaurants
CREATE TABLE restaurants (
    id UUID PRIMARY KEY,
    name TEXT NOT NULL,
    cuisine_types TEXT[],
    address TEXT,
    district TEXT,
    coordinates POINT,
    phone TEXT,
    operating_hours JSONB,
    delivery_platforms TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Menu Items with Canonical Naming
CREATE TABLE menu_items (
    id UUID PRIMARY KEY,
    restaurant_id UUID REFERENCES restaurants(id),
    canonical_name TEXT NOT NULL,
    raw_names JSONB, -- Original names from different sources
    category TEXT,
    subcategory TEXT,
    base_price DECIMAL(10,2),
    cost DECIMAL(10,2),
    description TEXT,
    ingredients TEXT[],
    allergens TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Time-series Transaction Data
CREATE TABLE transactions (
    id UUID PRIMARY KEY,
    restaurant_id UUID REFERENCES restaurants(id),
    menu_item_id UUID REFERENCES menu_items(id),
    order_timestamp TIMESTAMPTZ NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price DECIMAL(10,2),
    total_amount DECIMAL(10,2),
    channel TEXT, -- 'delivery', 'dine-in', 'takeout'
    platform TEXT, -- 'grabfood', 'foodpanda', etc.
    customer_segment TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Reviews and Sentiment
CREATE TABLE reviews (
    id UUID PRIMARY KEY,
    restaurant_id UUID REFERENCES restaurants(id),
    platform TEXT NOT NULL,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT,
    sentiment_score FLOAT,
    sentiment_label TEXT,
    review_date TIMESTAMPTZ,
    reviewer_id TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Session State Storage
CREATE TABLE session_states (
    id UUID PRIMARY KEY,
    session_id UUID NOT NULL,
    version INTEGER NOT NULL,
    state_data JSONB NOT NULL,
    snapshot_url TEXT,
    created_by UUID,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ,
    UNIQUE(session_id, version)
);
```

### Vector Database Schema

For RAG functionality and semantic search:

```typescript
interface RestaurantEmbedding {
  id: string;
  restaurant_id: string;
  content_type: 'menu' | 'review' | 'description';
  text_content: string;
  embedding: number[];
  metadata: {
    district: string;
    cuisine_type: string;
    price_range: string;
    rating: number;
  };
}
```

## Error Handling

### Scraping Error Recovery

**Retry Strategy:**
- Exponential backoff with jitter
- Circuit breaker pattern for failing sources
- Graceful degradation to cached data
- Alternative source fallback

**Error Categories:**
- Rate limiting (429): Implement backoff and proxy rotation
- Bot detection (403/blocked): Switch proxy and user agent
- Content changes: Update selectors and parsing logic
- Network failures: Retry with different proxy

### AI Agent Error Handling

**Confidence Thresholds:**
- High confidence (>0.8): Auto-accept results
- Medium confidence (0.5-0.8): Flag for review
- Low confidence (<0.5): Request human validation

**Fallback Mechanisms:**
- Cached previous results for similar queries
- Simplified analysis when complex models fail
- Manual override capabilities for critical insights

### Real-Time Collaboration Errors

**Connection Management:**
- Automatic reconnection with exponential backoff
- State reconciliation after reconnection
- Offline mode with local state persistence
- Conflict resolution for concurrent edits

## Testing Strategy

### Unit Testing
- Component isolation testing for generative UI
- State synchronization logic validation
- Data transformation accuracy verification
- AI agent response quality assessment

### Integration Testing
- End-to-end scraping pipeline validation
- Chat-to-workspace state synchronization
- Multi-user collaboration scenarios
- Data consistency across services

### Performance Testing
- Load testing for 1,000+ concurrent users
- WebSocket connection scaling
- Database query optimization validation
- AI response time benchmarking

### Quality Assurance
- Data accuracy validation against known sources
- AI model precision/recall measurement
- User experience testing for collaboration features
- Security penetration testing

### Test Data Management
- Synthetic Bangkok restaurant data generation
- Anonymized real data for validation
- A/B testing framework for AI improvements
- Regression testing for scraping accuracy

## Security Considerations

### Data Protection
- End-to-end encryption for sensitive business data
- PII detection and automatic redaction
- Secure sharing with expiring links
- Role-based access control (RBAC)

### Scraping Compliance
- Respect robots.txt and rate limits
- Legal review of target site terms of service
- Data retention policies and cleanup
- Opt-out mechanisms for restaurant owners

### Infrastructure Security
- API authentication and authorization
- WebSocket connection validation
- Input sanitization for AI queries
- Audit logging for all data access

This design provides a robust foundation for building BiteBase Intelligence with custom share state functionality and generative UI capabilities, specifically tailored for the Bangkok café and restaurant market research domain.