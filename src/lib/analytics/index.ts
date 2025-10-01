/**
 * 4Ps Analytics Framework - Main exports
 */

// Core framework types
export * from './4ps-framework';

// Analytics engine
export { FourPsAnalyticsEngine } from './4ps-engine';

// React hooks
export {
  use4PsAnalytics,
  useProductAnalytics,
  usePlaceAnalytics,
  usePriceAnalytics,
  usePromotionAnalytics,
  use4PsInsights
} from './4ps-hooks';

// Dashboard component
export { FourPsDashboard } from '@/components/analytics/FourPsDashboard';
export type { FourPsDashboardProps } from '@/components/analytics/FourPsDashboard';