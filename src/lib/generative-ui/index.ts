/**
 * Generative UI Pipeline - Main exports
 */

// Core pipeline
export { GenerativeUIPipeline } from './pipeline';
export type {
  GenerativeUIRequest,
  GenerativeUIResult,
  GenerativeUIContext,
  GenerativeUIOptions,
  GenerativeUIError,
  GenerativeUIMetadata
} from './pipeline';

// Specification generator
export { VisualizationSpecGenerator } from './spec-generator';
export type {
  VisualizationSpec,
  DataSpec,
  DataTransformation,
  LayoutSpec
} from './spec-generator';

// Component renderer
export { ComponentRenderer } from './component-renderer';
export type {
  RenderedComponent,
  RenderOptions
} from './component-renderer';

// Query generator
export { QueryGenerator } from './query-generator';
export type {
  GeneratedQuery,
  QueryMetadata,
  GraphQLField
} from './query-generator';

// Chart selector
export { ChartTypeSelector } from './chart-selector';
export type {
  ChartRecommendation,
  ChartAlternative,
  ChartType
} from './chart-selector';

// React hooks
export {
  useGenerativeUI,
  useGenerativeUIBatch,
  useGenerativeUIContext,
  useGenerativeUIHealth,
  useGenerativeUICache
} from './hooks';
export type {
  UseGenerativeUIOptions,
  UseGenerativeUIReturn
} from './hooks';

// React components
export { GenerativeUIDemo } from '@/components/generative-ui/GenerativeUIDemo';
export { 
  ChatGenerativeUI, 
  ChatVisualization, 
  useChatGenerativeUI 
} from '@/components/generative-ui/ChatGenerativeUI';
export type {
  ChatGenerativeUIProps,
  ChatVisualizationProps
} from '@/components/generative-ui/ChatGenerativeUI';