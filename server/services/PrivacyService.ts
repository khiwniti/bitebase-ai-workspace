/**
 * Privacy Service for GDPR Compliance
 */

import { Pool } from 'pg';
import { db } from '../database';
import { sanitizeForLogging } from '../../src/lib/security/sanitization';

export interface ConsentPreferences {
  analytics: boolean;
  marketing: boolean;
  preferences: boolean;
}

export interface PrivacySummary {
  userId: string;
  dataCategories: {
    category: string;
    count: number;
    lastUpdated: Date;
  }[];
  consentHistory: {
    timestamp: Date;
    analytics: boolean;
    marketing: boolean;
    preferences: boolean;
  }[];
  exportRequests: {
    timestamp: Date;
    format: string;
    status: string;
  }[];
  deletionRequest?: {
    requestedAt: Date;
    scheduledFor: Date;
    status: string;
  };
}

export class PrivacyService {
  /**
   * Export all user data in specified format
   */
  async exportUserData(userId: string, format: 'json' | 'csv'): Promise<string> {
    try {
      // Gather all user data
      const userData = await this.collectUserData(userId);

      // Log export request
      await this.logExportRequest(userId, format);

      // Format and return data
      if (format === 'json') {
        return JSON.stringify(userData, null, 2);
      } else {
        return this.convertToCSV(userData);
      }
    } catch (error) {
      console.error('Export error:', sanitizeForLogging(error));
      throw new Error('Failed to export user data');
    }
  }

  /**
   * Request data deletion (30-day grace period)
   */
  async requestDataDeletion(userId: string): Promise<void> {
    try {
      const scheduledFor = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

      await db.query(
        `INSERT INTO deletion_requests (user_id, requested_at, scheduled_for, status)
         VALUES ($1, NOW(), $2, 'pending')
         ON CONFLICT (user_id) 
         DO UPDATE SET requested_at = NOW(), scheduled_for = $2, status = 'pending'`,
        [userId, scheduledFor]
      );

      // Mark user account for deletion
      await db.query(
        'UPDATE users SET deletion_scheduled = true WHERE id = $1',
        [userId]
      );
    } catch (error) {
      console.error('Deletion request error:', sanitizeForLogging(error));
      throw new Error('Failed to process deletion request');
    }
  }

  /**
   * Get privacy summary for user
   */
  async getPrivacySummary(userId: string): Promise<PrivacySummary> {
    try {
      const [dataCategories, consentHistory, exportRequests, deletionRequest] =
        await Promise.all([
          this.getDataCategories(userId),
          this.getConsentHistory(userId),
          this.getExportRequests(userId),
          this.getDeletionRequest(userId)
        ]);

      return {
        userId,
        dataCategories,
        consentHistory,
        exportRequests,
        deletionRequest
      };
    } catch (error) {
      console.error('Privacy summary error:', sanitizeForLogging(error));
      throw new Error('Failed to retrieve privacy summary');
    }
  }

  /**
   * Update consent preferences
   */
  async updateConsent(
    userId: string,
    preferences: ConsentPreferences
  ): Promise<void> {
    try {
      await db.query(
        `INSERT INTO consent_history (user_id, analytics, marketing, preferences, timestamp)
         VALUES ($1, $2, $3, $4, NOW())`,
        [userId, preferences.analytics, preferences.marketing, preferences.preferences]
      );

      // Update user preferences
      await db.query(
        `UPDATE users 
         SET analytics_consent = $1, marketing_consent = $2, preferences_consent = $3
         WHERE id = $4`,
        [preferences.analytics, preferences.marketing, preferences.preferences, userId]
      );
    } catch (error) {
      console.error('Consent update error:', sanitizeForLogging(error));
      throw new Error('Failed to update consent preferences');
    }
  }

  // Private helper methods

  private async collectUserData(userId: string): Promise<any> {
    const user = await db.query('SELECT * FROM users WHERE id = $1', [userId]);

    const datasets = await db.query(
      'SELECT * FROM datasets WHERE user_id = $1',
      [userId]
    );

    const reports = await db.query(
      'SELECT * FROM reports WHERE user_id = $1',
      [userId]
    );

    const workflows = await db.query(
      'SELECT * FROM workflows WHERE user_id = $1',
      [userId]
    );

    return {
      user: user.rows[0],
      datasets: datasets.rows,
      reports: reports.rows,
      workflows: workflows.rows,
      exportedAt: new Date().toISOString(),
      version: '1.0.0'
    };
  }

  private async logExportRequest(userId: string, format: string): Promise<void> {
    await db.query(
      `INSERT INTO export_requests (user_id, format, timestamp, status)
       VALUES ($1, $2, NOW(), 'completed')`,
      [userId, format]
    );
  }

  private convertToCSV(data: any): string {
    const escapeCsvValue = (value: any): string => {
      if (value === null || value === undefined) {
        return '';
      }
      const str = String(value);
      // If contains comma, quote, or newline, wrap in quotes and escape quotes
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const rows: string[] = [];

    // User data
    rows.push('Category,Field,Value');
    rows.push(`User,ID,${escapeCsvValue(data.user.id)}`);
    rows.push(`User,Email,${escapeCsvValue(data.user.email)}`);
    rows.push(`User,Name,${escapeCsvValue(data.user.name)}`);
    rows.push('');

    // Datasets
    rows.push('Datasets');
    if (data.datasets.length > 0) {
      rows.push('ID,Name,CreatedAt');
      data.datasets.forEach((dataset: any) => {
        rows.push([escapeCsvValue(dataset.id), escapeCsvValue(dataset.name), escapeCsvValue(dataset.created_at)].join(','));
      });
    }
    rows.push('');

    // Reports
    rows.push('Reports');
    if (data.reports.length > 0) {
      rows.push('ID,Title,CreatedAt');
      data.reports.forEach((report: any) => {
        rows.push([escapeCsvValue(report.id), escapeCsvValue(report.title), escapeCsvValue(report.created_at)].join(','));
      });
    }

    return rows.join('\n');
  }

  private async getDataCategories(userId: string): Promise<any[]> {
    // Count data in each category with explicit queries to prevent SQL injection
    const queries = [
      { category: 'Datasets', query: 'SELECT COUNT(*) as count, MAX(updated_at) as last_updated FROM datasets WHERE user_id = $1' },
      { category: 'Reports', query: 'SELECT COUNT(*) as count, MAX(updated_at) as last_updated FROM reports WHERE user_id = $1' },
      { category: 'Workflows', query: 'SELECT COUNT(*) as count, MAX(updated_at) as last_updated FROM workflows WHERE user_id = $1' },
      { category: 'Charts', query: 'SELECT COUNT(*) as count, MAX(updated_at) as last_updated FROM charts WHERE user_id = $1' }
    ];

    const results = await Promise.all(
      queries.map(async ({ category, query }) => {
        const result = await db.query(query, [userId]);
        return {
          category,
          count: parseInt(result.rows[0].count),
          lastUpdated: result.rows[0].last_updated
        };
      })
    );

    return results;
  }

  private async getConsentHistory(userId: string): Promise<any[]> {
    const result = await db.query(
      'SELECT * FROM consent_history WHERE user_id = $1 ORDER BY timestamp DESC LIMIT 10',
      [userId]
    );
    return result.rows;
  }

  private async getExportRequests(userId: string): Promise<any[]> {
    const result = await db.query(
      'SELECT * FROM export_requests WHERE user_id = $1 ORDER BY timestamp DESC LIMIT 10',
      [userId]
    );
    return result.rows;
  }

  private async getDeletionRequest(userId: string): Promise<any | undefined> {
    const result = await db.query(
      'SELECT * FROM deletion_requests WHERE user_id = $1',
      [userId]
    );
    return result.rows[0];
  }
}
