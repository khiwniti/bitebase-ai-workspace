/**
 * GDPR Data Export Component
 * Allows users to download their personal data
 */

'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Download, FileJson, FileText, Trash2, AlertCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

export function DataExport() {
  const [isExporting, setIsExporting] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const handleExport = async (format: 'json' | 'csv') => {
    setIsExporting(true);
    try {
      // Call API to export user data
      const response = await fetch('/api/privacy/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ format })
      });

      if (!response.ok) {
        throw new Error('Export failed');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bitebase-data-export-${Date.now()}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export data. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you absolutely sure? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch('/api/privacy/delete', {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Deletion failed');
      }

      alert('Your data has been scheduled for deletion. You will be logged out.');
      // Redirect to logout
      window.location.href = '/api/auth/logout';
    } catch (error) {
      console.error('Deletion failed:', error);
      alert('Failed to delete data. Please contact support.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Export Data */}
      <Card>
        <CardHeader>
          <CardTitle>Export Your Data</CardTitle>
          <CardDescription>
            Download a copy of all your personal data stored in BiteBase Intelligence.
            This includes your profile, datasets, reports, and activity history.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border rounded-lg p-4">
                <div className="flex items-center gap-3 mb-2">
                  <FileJson className="w-6 h-6 text-blue-500" />
                  <div>
                    <h4 className="font-medium">JSON Format</h4>
                    <p className="text-xs text-muted-foreground">Machine-readable format</p>
                  </div>
                </div>
                <Button
                  onClick={() => handleExport('json')}
                  disabled={isExporting}
                  className="w-full mt-2"
                  variant="outline"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export as JSON
                </Button>
              </div>

              <div className="border rounded-lg p-4">
                <div className="flex items-center gap-3 mb-2">
                  <FileText className="w-6 h-6 text-green-500" />
                  <div>
                    <h4 className="font-medium">CSV Format</h4>
                    <p className="text-xs text-muted-foreground">Spreadsheet compatible</p>
                  </div>
                </div>
                <Button
                  onClick={() => handleExport('csv')}
                  disabled={isExporting}
                  className="w-full mt-2"
                  variant="outline"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export as CSV
                </Button>
              </div>
            </div>

            <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
              <div className="flex gap-2">
                <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-blue-900 dark:text-blue-100 mb-1">
                    What's Included?
                  </p>
                  <ul className="text-blue-800 dark:text-blue-200 space-y-1 text-xs">
                    <li>• Profile information and account settings</li>
                    <li>• All datasets and data tables you've created</li>
                    <li>• Reports, charts, and analysis results</li>
                    <li>• Workflow history and saved queries</li>
                    <li>• Activity logs and timestamps</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Delete Data */}
      <Card className="border-destructive/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trash2 className="w-5 h-5 text-destructive" />
            Delete Your Data
          </CardTitle>
          <CardDescription>
            Permanently delete all your data from BiteBase Intelligence. This action cannot be undone.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="bg-destructive/10 border border-destructive/50 rounded-lg p-4 mb-4">
            <p className="text-sm text-destructive font-medium mb-2">
              ⚠️ Warning: This will permanently delete:
            </p>
            <ul className="text-sm space-y-1 ml-4">
              <li>• Your account and profile</li>
              <li>• All datasets and uploaded data</li>
              <li>• All reports and visualizations</li>
              <li>• Workflow history and preferences</li>
              <li>• Collaboration sessions and shared data</li>
            </ul>
          </div>

          <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
            <DialogTrigger asChild>
              <Button variant="destructive" className="w-full">
                <Trash2 className="w-4 h-4 mr-2" />
                Request Data Deletion
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Confirm Data Deletion</DialogTitle>
                <DialogDescription>
                  This action is permanent and cannot be reversed. All your data will be deleted within 30 days.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div className="bg-muted p-4 rounded-lg">
                  <p className="text-sm">
                    Before proceeding, we recommend:
                  </p>
                  <ul className="text-sm mt-2 space-y-1 ml-4">
                    <li>• Export your data first (see above)</li>
                    <li>• Cancel any active subscriptions</li>
                    <li>• Download any reports you need</li>
                  </ul>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setShowDeleteDialog(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={handleDelete}
                    className="flex-1"
                  >
                    Yes, Delete My Data
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>

      {/* Privacy Rights */}
      <Card>
        <CardHeader>
          <CardTitle>Your Privacy Rights</CardTitle>
          <CardDescription>
            Under GDPR, you have the following rights regarding your personal data:
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="flex items-start gap-2 text-sm">
              <Badge variant="outline" className="mt-0.5">✓</Badge>
              <div>
                <p className="font-medium">Right to Access</p>
                <p className="text-xs text-muted-foreground">Request a copy of your data</p>
              </div>
            </div>
            <div className="flex items-start gap-2 text-sm">
              <Badge variant="outline" className="mt-0.5">✓</Badge>
              <div>
                <p className="font-medium">Right to Rectification</p>
                <p className="text-xs text-muted-foreground">Correct inaccurate data</p>
              </div>
            </div>
            <div className="flex items-start gap-2 text-sm">
              <Badge variant="outline" className="mt-0.5">✓</Badge>
              <div>
                <p className="font-medium">Right to Erasure</p>
                <p className="text-xs text-muted-foreground">Delete your data</p>
              </div>
            </div>
            <div className="flex items-start gap-2 text-sm">
              <Badge variant="outline" className="mt-0.5">✓</Badge>
              <div>
                <p className="font-medium">Right to Portability</p>
                <p className="text-xs text-muted-foreground">Transfer data to another service</p>
              </div>
            </div>
          </div>
          <div className="mt-4 text-sm text-muted-foreground">
            <p>
              For questions about your privacy rights or data processing, contact us at{' '}
              <a href="mailto:privacy@bitebase.com" className="text-primary hover:underline">
                privacy@bitebase.com
              </a>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
