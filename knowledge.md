# BiteBase Intelligence Knowledge Base

## Project Mission

AI-powered market research platform for Bangkok's café and restaurant industry with dual-mode architecture:
- **Lab Mode**: Clay-style data research workspace
- **Notebook Mode**: FormulaBot-style analytics with 4Ps framework

## Development Workflow

### Starting Development
- Always use `npm run dev:full` to start both frontend (3000) and backend (4000)
- Backend runs on port 4000, WebSocket on 4001
- Never start processes separately unless explicitly asked

### Testing Strategy
- Run `npm run type-check` after TypeScript changes
- Use `npm test` for component/unit tests
- GraphQL tests: `npm run test:graphql`
- Database tests: `npm run db:test`

### Database Operations
- PostgreSQL + Redis stack required
- Always seed Bangkok-specific data: `npm run db:seed`
- Use Thai Baht (THB) for all currency
- Bangkok timezone (GMT+7) for analytics

## Architecture Patterns

### Custom State Management
- **NOT Redux/Zustand** - custom system in `src/lib/state/`
- Real-time sync via WebSocket between Lab ↔ Notebook
- Type-safe serialization/deserialization required
- Conflict resolution for concurrent edits

### Real-time Collaboration
- Socket.io handlers in `server/websocket/`
- Presence tracking and cursor sync
- Session-based collaborative editing
- Always implement optimistic updates

### Component Organization
- Layout components: AppLayout, Sidebar, ChatSidebar, WorkspaceArea
- Workspace modes: LabContainer, NotebookContainer
- Generative UI: Dynamic chart generation from NLP
- Analytics: 4Ps framework (Product, Price, Place, Promotion)

## Code Style

### TypeScript
- Strict mode enforced
- Use path mapping: `@/` → `src/`
- Never use `any` - always type properly

### React Patterns
- Functional components with hooks
- Framer Motion for animations
- Recharts for data visualization
- Tailwind for styling (BiteBase brand colors)

### API Design
- GraphQL for complex queries
- REST endpoints for auth only
- WebSocket events for real-time updates
- JWT with refresh token rotation

## Bangkok-Specific Context

### Market Data
- Focus on Bangkok's 50 districts
- Thai restaurant categories and pricing
- Local seasonal patterns
- Thai cuisine classifications

### Localization
- District names in Thai and English
- Thai Baht formatting: ฿XXX.XX
- GMT+7 timezone for all dates
- Thai business hours (typically 10:00-22:00)

## Common Tasks

### Adding New Features
1. Create types in `src/lib/state/types.ts`
2. Add state logic in `src/lib/state/`
3. Build UI components in `src/components/`
4. Wire WebSocket events if real-time needed
5. Add GraphQL resolvers if data-driven

### Debugging Real-time Issues
- Check WebSocket connection status first
- Verify serialization in state management
- Test conflict resolution logic
- Confirm presence tracking updates

### Performance Optimization
- Use Redis caching for frequent queries
- Implement pagination for large datasets
- Debounce real-time updates
- Optimize chart rendering with memo

## Dependencies to Know

### Frontend
- Next.js 14 App Router (not Pages Router)
- Recharts for all data visualization
- Framer Motion for micro-interactions
- Tailwind CSS with custom BiteBase theme

### Backend
- Express with Apollo Server for GraphQL
- Socket.io for WebSocket layer
- PostgreSQL with node-postgres (pg)
- Redis for caching and pub/sub

## Testing Requirements

- All new components need React Testing Library tests
- GraphQL resolvers need integration tests
- WebSocket events need event verification tests
- Type safety must be maintained (no TypeScript errors)

## Never Do

- Don't use Redux or other state libraries
- Don't start dev server unless explicitly asked
- Don't modify database schema without migrations
- Don't use npm if project uses different package manager
- Don't ignore TypeScript errors
- Don't forget Thai Baht currency formatting
