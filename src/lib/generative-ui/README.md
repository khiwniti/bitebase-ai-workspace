# Generative UI Pipeline

The Generative UI Pipeline is a comprehensive system that transforms natural language queries into interactive UI components and visualizations. It's specifically designed for Bangkok F&B market analysis but can be adapted for other domains.

## Architecture Overview

```
Natural Language Query
         ↓
    NLP Processing
         ↓
  Chart Recommendation
         ↓
 Specification Generation
         ↓
   Data Query Generation
         ↓
     Data Fetching
         ↓
  Component Rendering
         ↓
   Rendered Component
```

## Core Components

### 1. Pipeline Orchestrator (`pipeline.ts`)
The main coordinator that manages the entire flow from natural language to rendered components.

```typescript
import { GenerativeUIPipeline } from '@/lib/generative-ui';

const result = await GenerativeUIPipeline.processQuery({
  query: 'Show revenue by district',
  context: { userId: 'user123' },
  options: { theme: 'light', responsive: true }
});
```

### 2. Specification Generator (`spec-generator.ts`)
Converts parsed queries into detailed visualization specifications.

**Features:**
- Automatic chart type selection based on data characteristics
- Configuration generation for charts, tables, and metrics
- Data transformation specifications
- Layout and styling options

### 3. Component Renderer (`component-renderer.ts`)
Renders React components from visualization specifications.

**Supported Components:**
- Bar Charts
- Line Charts
- Pie Charts
- Scatter Plots
- Data Tables
- Metric Cards
- Text Displays

### 4. Query Generator (`query-generator.ts`)
Generates GraphQL queries from natural language specifications.

**Features:**
- Schema-aware query generation
- Variable extraction and validation
- Query optimization and caching
- Metadata generation for performance monitoring

### 5. Chart Selector (`chart-selector.ts`)
Intelligent chart type selection based on query intent and data characteristics.

**Selection Criteria:**
- Query intent (comparison, trend analysis, aggregation)
- Data characteristics (metric count, categories, time data)
- User preferences and context
- Visualization best practices

## Usage Examples

### Basic Usage with React Hook

```typescript
import { useGenerativeUI } from '@/lib/generative-ui';

function MyComponent() {
  const { result, loading, error, execute } = useGenerativeUI();

  const handleQuery = async () => {
    await execute('Show top 5 restaurants by revenue');
  };

  if (loading) return <div>Generating visualization...</div>;
  if (error) return <div>Error: {error}</div>;
  if (result?.success) {
    // Render the generated component
    return <result.component.component {...result.component.props} />;
  }

  return <button onClick={handleQuery}>Generate Chart</button>;
}
```

### Chat Integration

```typescript
import { ChatGenerativeUI } from '@/lib/generative-ui';

function ChatMessage({ message }) {
  return (
    <div>
      <p>{message.text}</p>
      {message.shouldGenerateViz && (
        <ChatGenerativeUI 
          query={message.text}
          workspaceState={currentWorkspaceState}
        />
      )}
    </div>
  );
}
```

### Batch Processing

```typescript
import { useGenerativeUIBatch } from '@/lib/generative-ui';

function Dashboard() {
  const { results, loading, execute } = useGenerativeUIBatch();

  const generateDashboard = async () => {
    await execute([
      { query: 'Show revenue by district' },
      { query: 'Top 10 restaurants by rating' },
      { query: 'Customer count trend over time' }
    ]);
  };

  return (
    <div>
      {results.map((result, index) => (
        <div key={index}>
          {result.success && (
            <result.component.component {...result.component.props} />
          )}
        </div>
      ))}
    </div>
  );
}
```

## Query Types and Examples

### Data Retrieval
- "Show all restaurants in Sukhumvit"
- "List Thai restaurants with ratings above 4.0"
- "Display menu items under 200 THB"

### Aggregation
- "Calculate total revenue for all restaurants"
- "Average customer rating by district"
- "Sum of orders for Japanese cuisine"

### Comparison
- "Compare revenue between districts"
- "Restaurant count by cuisine type"
- "Rating distribution across price ranges"

### Trend Analysis
- "Revenue trend over the last 6 months"
- "Customer growth by quarter"
- "Order volume changes during weekends"

### Ranking
- "Top 10 restaurants by revenue"
- "Lowest rated restaurants in Silom"
- "Most expensive menu items"

## Configuration Options

### Pipeline Options
```typescript
interface GenerativeUIOptions {
  theme?: 'light' | 'dark';
  responsive?: boolean;
  interactive?: boolean;
  showControls?: boolean;
  maxRetries?: number;
  timeout?: number;
}
```

### Context Information
```typescript
interface GenerativeUIContext {
  userId?: string;
  sessionId?: string;
  workspaceState?: any;
  previousQueries?: string[];
  currentData?: any[];
}
```

## Error Handling

The pipeline provides comprehensive error handling with actionable suggestions:

```typescript
if (!result.success) {
  console.log('Error type:', result.error.type);
  console.log('Message:', result.error.message);
  console.log('Suggestions:', result.error.suggestions);
}
```

**Error Types:**
- `parsing`: Natural language parsing failed
- `generation`: Specification generation failed
- `rendering`: Component rendering failed
- `data`: Data fetching failed
- `timeout`: Request timed out

## Performance Considerations

### Caching
- Query results are cached based on content hash
- Specifications are cached for repeated patterns
- Component instances are reused when possible

### Optimization
- Debounced query execution
- Lazy loading of heavy components
- Virtual scrolling for large datasets
- Progressive enhancement for complex visualizations

### Monitoring
```typescript
const health = GenerativeUIPipeline.getHealthStatus();
console.log('Pipeline healthy:', health.healthy);
console.log('Component status:', health.components);
```

## Extending the System

### Adding New Chart Types
1. Extend the `ChartType` union in `chart-selector.ts`
2. Add rendering logic in `component-renderer.ts`
3. Update selection criteria in `ChartTypeSelector`

### Custom Data Sources
1. Implement new query generators in `query-generator.ts`
2. Add data fetching logic in `pipeline.ts`
3. Update schema definitions for new entities

### New Visualization Types
1. Define new specification types in `spec-generator.ts`
2. Implement rendering components
3. Add selection logic for when to use new types

## Testing

Run the test suite:
```bash
npm test src/lib/generative-ui
```

The tests cover:
- Pipeline integration
- Error handling
- Chart selection logic
- Query generation
- Component rendering

## Bangkok F&B Specific Features

### Localization
- Thai Baht currency formatting
- Bangkok district recognition
- Thai language menu item support
- Local timezone handling

### Domain Knowledge
- F&B industry metrics (revenue, customer count, ratings)
- Bangkok geography (districts, areas)
- Cuisine type recognition
- Price range categorization

### Sample Queries
- "แสดงรายได้ร้านอาหารในสุขุมวิท" (Show restaurant revenue in Sukhumvit)
- "เปรียบเทียบจำนวนลูกค้าระหว่างอาหารไทยกับญี่ปุ่น"
- "ร้านอาหารที่มีเรตติ้งสูงสุดในสีลม"

## Future Enhancements

### Planned Features
- Real-time collaboration on generated visualizations
- Export to various formats (PDF, PNG, Excel)
- Advanced filtering and drill-down capabilities
- Machine learning-based query understanding
- Voice input support

### Integration Roadmap
- Workspace synchronization
- Advanced analytics templates
- Custom visualization builder
- API endpoint generation
- Mobile-responsive components

## Troubleshooting

### Common Issues

**Low Confidence Results**
- Make queries more specific
- Include relevant metrics and dimensions
- Use recognized Bangkok districts and cuisine types

**Rendering Errors**
- Check data format compatibility
- Verify chart type supports data structure
- Ensure all required fields are present

**Performance Issues**
- Reduce data size with filters
- Use pagination for large datasets
- Enable caching for repeated queries

### Debug Mode
Enable debug information in results:
```typescript
const result = await GenerativeUIPipeline.processQuery({
  query: 'your query',
  options: { debug: true }
});

console.log('Debug info:', result.metadata.debugInfo);
```