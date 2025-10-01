/**
 * Privacy and GDPR Compliance Routes
 */

import express, { Request, Response } from 'express';
import { authenticateToken } from '../middleware/auth';
import { sanitizeAll, rateLimit } from '../middleware/sanitization';
import { PrivacyService } from '../services/PrivacyService';

const router = express.Router();
const privacyService = new PrivacyService();

// Apply authentication and sanitization to all routes
router.use(authenticateToken);
router.use(sanitizeAll);

/**
 * Export user data (GDPR Article 15 & 20)
 */
router.post(
  '/export',
  rateLimit({ maxRequests: 5, windowMs: 3600000 }), // 5 per hour
  async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      const format = req.body.format || 'json';

      if (!['json', 'csv'].includes(format)) {
        return res.status(400).json({
          error: 'Invalid format',
          message: 'Format must be either "json" or "csv"'
        });
      }

      const data = await privacyService.exportUserData(userId, format);

      const contentType = format === 'json' ? 'application/json' : 'text/csv';
      const filename = `bitebase-data-export-${userId}-${Date.now()}.${format}`;

      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.send(data);
    } catch (error) {
      console.error('Data export error:', error);
      res.status(500).json({
        error: 'Export failed',
        message: 'Failed to export user data'
      });
    }
  }
);

/**
 * Request data deletion (GDPR Article 17)
 */
router.delete(
  '/delete',
  rateLimit({ maxRequests: 3, windowMs: 86400000 }), // 3 per day
  async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;

      await privacyService.requestDataDeletion(userId);

      res.json({
        message: 'Data deletion request submitted',
        scheduledFor: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
      });
    } catch (error) {
      console.error('Data deletion error:', error);
      res.status(500).json({
        error: 'Deletion failed',
        message: 'Failed to process deletion request'
      });
    }
  }
);

/**
 * Get privacy summary
 */
router.get('/summary', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const summary = await privacyService.getPrivacySummary(userId);
    res.json(summary);
  } catch (error) {
    console.error('Privacy summary error:', error);
    res.status(500).json({
      error: 'Summary failed',
      message: 'Failed to retrieve privacy summary'
    });
  }
});

/**
 * Update consent preferences
 */
router.put('/consent', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const { analytics, marketing, preferences } = req.body;

    await privacyService.updateConsent(userId, {
      analytics: Boolean(analytics),
      marketing: Boolean(marketing),
      preferences: Boolean(preferences)
    });

    res.json({
      message: 'Consent preferences updated'
    });
  } catch (error) {
    console.error('Consent update error:', error);
    res.status(500).json({
      error: 'Update failed',
      message: 'Failed to update consent preferences'
    });
  }
});

export default router;
