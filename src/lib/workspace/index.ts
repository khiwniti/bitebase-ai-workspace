/**
 * Workspace synchronization and management - Main exports
 */

// Core synchronization
export { WorkspaceSync } from './sync';
export type {
  WorkspaceComponent,
  WorkspaceState,
  WorkspaceSyncEvent
} from './sync';

// React hooks
export {
  useWorkspaceSync,
  useWorkspaceEvents,
  useWorkspaceSelection,
  useWorkspaceLayout,
  useWorkspacePersistence
} from './hooks';

// Workspace components
export { AIWorkspaceCanvas } from '@/components/workspace/AIWorkspaceCanvas';
export { IntegratedAIWorkspace } from '@/components/workspace/IntegratedAIWorkspace';
export type {
  AIWorkspaceCanvasProps
} from '@/components/workspace/AIWorkspaceCanvas';
export type {
  IntegratedAIWorkspaceProps
} from '@/components/workspace/IntegratedAIWorkspace';

// Chat integration
export { AIEnhancedChatInterface } from '@/components/chat/AIEnhancedChatInterface';
export type {
  AIEnhancedChatInterfaceProps
} from '@/components/chat/AIEnhancedChatInterface';