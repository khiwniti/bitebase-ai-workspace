import { Router } from 'express';
import { body, validationResult } from 'express-validator';

const router = Router();

interface ErrorReport {
  message: string;
  stack?: string;
  componentStack?: string;
  context?: string;
  timestamp: string;
  userAgent: string;
  url: string;
  userId?: string;
  sessionId?: string;
}

// Validation middleware for error reports
const validateErrorReport = [
  body('message').isString().isLength({ min: 1, max: 1000 }),
  body('stack').optional().isString().isLength({ max: 10000 }),
  body('componentStack').optional().isString().isLength({ max: 5000 }),
  body('context').optional().isString().isLength({ max: 200 }),
  body('timestamp').isISO8601(),
  body('userAgent').isString().isLength({ max: 500 }),
  body('url').isString().isLength({ max: 500 }),
];

// POST /api/errors - Log client-side errors
router.post('/', validateErrorReport, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Invalid error report format',
        details: errors.array()
      });
    }

    const errorReport: ErrorReport = {
      message: req.body.message,
      stack: req.body.stack,
      componentStack: req.body.componentStack,
      context: req.body.context,
      timestamp: req.body.timestamp,
      userAgent: req.body.userAgent,
      url: req.body.url,
      userId: req.user?.id, // If authenticated
      sessionId: req.sessionID || 'anonymous'
    };

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.group('🚨 Client Error Report');
      console.error('Message:', errorReport.message);
      console.error('Context:', errorReport.context);
      console.error('URL:', errorReport.url);
      console.error('User Agent:', errorReport.userAgent);
      console.error('User ID:', errorReport.userId);
      if (errorReport.stack) {
        console.error('Stack:', errorReport.stack);
      }
      console.groupEnd();
    }

    // In production, you would typically:
    // 1. Store in database for analysis
    // 2. Send to error tracking service (Sentry, LogRocket, etc.)
    // 3. Alert for critical errors
    // 4. Aggregate for dashboard reporting

    // Example: Store in database (uncomment when database is available)
    /*
    await db.errorReports.create({
      data: {
        ...errorReport,
        severity: classifyErrorSeverity(errorReport.message),
        resolved: false,
        createdAt: new Date(errorReport.timestamp)
      }
    });
    */

    // Example: Send to external service
    /*
    if (process.env.SENTRY_DSN) {
      Sentry.captureException(new Error(errorReport.message), {
        user: { id: errorReport.userId },
        extra: {
          context: errorReport.context,
          componentStack: errorReport.componentStack,
          url: errorReport.url,
          userAgent: errorReport.userAgent
        }
      });
    }
    */

    // Rate limiting check - prevent spam
    const clientIP = req.ip || req.connection.remoteAddress;
    // Implement rate limiting logic here if needed

    res.status(200).json({
      success: true,
      message: 'Error report received',
      reportId: `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    });

  } catch (error) {
    console.error('Failed to process error report:', error);
    res.status(500).json({
      error: 'Failed to process error report'
    });
  }
});

// GET /api/errors/health - Health check for error reporting
router.get('/health', (req, res) => {
  res.status(200).json({
    service: 'error-reporting',
    status: 'healthy',
    timestamp: new Date().toISOString()
  });
});

// Helper function to classify error severity
function classifyErrorSeverity(message: string): 'low' | 'medium' | 'high' | 'critical' {
  const lowerMessage = message.toLowerCase();

  if (lowerMessage.includes('chunk') || lowerMessage.includes('loading')) {
    return 'medium';
  }
  if (lowerMessage.includes('network') || lowerMessage.includes('fetch')) {
    return 'medium';
  }
  if (lowerMessage.includes('auth') || lowerMessage.includes('permission')) {
    return 'high';
  }
  if (lowerMessage.includes('crash') || lowerMessage.includes('fatal')) {
    return 'critical';
  }

  return 'low';
}

export default router;