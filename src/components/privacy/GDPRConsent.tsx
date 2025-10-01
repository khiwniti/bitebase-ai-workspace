/**
 * GDPR Consent Management Component
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Shield, Check, X, Settings } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

export interface ConsentPreferences {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
  preferences: boolean;
  timestamp: Date;
  version: string;
}

const CONSENT_VERSION = '1.0.0';
const CONSENT_STORAGE_KEY = 'bitebase_gdpr_consent';

export function GDPRConsent() {
  const [showBanner, setShowBanner] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [consent, setConsent] = useState<ConsentPreferences>({
    necessary: true,
    analytics: false,
    marketing: false,
    preferences: false,
    timestamp: new Date(),
    version: CONSENT_VERSION
  });

  useEffect(() => {
    const stored = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed.version === CONSENT_VERSION) {
          setConsent(parsed);
          return;
        }
      } catch {}
    }
    setShowBanner(true);
  }, []);

  const saveConsent = (preferences: Partial<ConsentPreferences>) => {
    const updated = {
      ...consent,
      ...preferences,
      timestamp: new Date(),
      version: CONSENT_VERSION
    };
    setConsent(updated);
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(updated));
    setShowBanner(false);
    setShowSettings(false);
  };

  const acceptAll = () => {
    saveConsent({
      necessary: true,
      analytics: true,
      marketing: true,
      preferences: true
    });
  };

  const rejectAll = () => {
    saveConsent({
      necessary: true,
      analytics: false,
      marketing: false,
      preferences: false
    });
  };

  if (!showBanner) {
    return (
      <button
        onClick={() => setShowSettings(true)}
        className="fixed bottom-4 right-4 p-3 bg-primary text-primary-foreground rounded-full shadow-lg hover:shadow-xl transition-shadow z-50"
        aria-label="Cookie Settings"
      >
        <Settings className="w-5 h-5" />
      </button>
    );
  }

  return (
    <>
      {/* Consent Banner */}
      <div className="fixed bottom-0 left-0 right-0 bg-background border-t shadow-lg z-50 p-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-start gap-4">
            <Shield className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
            <div className="flex-1">
              <h3 className="font-semibold mb-1">Privacy & Cookie Consent</h3>
              <p className="text-sm text-muted-foreground mb-3">
                We use cookies and similar technologies to provide, protect, and improve our services.
                By clicking "Accept All", you consent to the use of all cookies. You can customize your
                preferences or learn more in our{' '}
                <a href="/privacy-policy" className="text-primary hover:underline">
                  Privacy Policy
                </a>.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button onClick={acceptAll} size="sm">
                  <Check className="w-4 h-4 mr-1" />
                  Accept All
                </Button>
                <Button onClick={rejectAll} variant="outline" size="sm">
                  <X className="w-4 h-4 mr-1" />
                  Reject All
                </Button>
                <Button onClick={() => setShowSettings(true)} variant="ghost" size="sm">
                  <Settings className="w-4 h-4 mr-1" />
                  Customize
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Settings Dialog */}
      <Dialog open={showSettings} onOpenChange={setShowSettings}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Cookie Preferences</DialogTitle>
            <DialogDescription>
              Manage your cookie preferences. Necessary cookies are always enabled.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            {/* Necessary Cookies */}
            <ConsentCategory
              title="Necessary Cookies"
              description="Essential for the website to function. Cannot be disabled."
              enabled={true}
              locked={true}
              onChange={() => {}}
            />

            {/* Analytics Cookies */}
            <ConsentCategory
              title="Analytics Cookies"
              description="Help us understand how visitors interact with our website."
              enabled={consent.analytics}
              onChange={(enabled) => setConsent({ ...consent, analytics: enabled })}
            />

            {/* Marketing Cookies */}
            <ConsentCategory
              title="Marketing Cookies"
              description="Used to deliver personalized advertisements."
              enabled={consent.marketing}
              onChange={(enabled) => setConsent({ ...consent, marketing: enabled })}
            />

            {/* Preference Cookies */}
            <ConsentCategory
              title="Preference Cookies"
              description="Remember your preferences and settings."
              enabled={consent.preferences}
              onChange={(enabled) => setConsent({ ...consent, preferences: enabled })}
            />
          </div>

          <div className="flex justify-end gap-2 mt-6">
            <Button variant="outline" onClick={() => setShowSettings(false)}>
              Cancel
            </Button>
            <Button onClick={() => saveConsent(consent)}>
              Save Preferences
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

function ConsentCategory({
  title,
  description,
  enabled,
  locked = false,
  onChange
}: {
  title: string;
  description: string;
  enabled: boolean;
  locked?: boolean;
  onChange: (enabled: boolean) => void;
}) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h4 className="font-medium">{title}</h4>
              {locked && <Badge variant="secondary" className="text-xs">Required</Badge>}
            </div>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
          <div className="flex items-center ml-4">
            <button
              onClick={() => !locked && onChange(!enabled)}
              disabled={locked}
              className={`
                relative inline-flex h-6 w-11 items-center rounded-full transition-colors
                ${enabled ? 'bg-primary' : 'bg-gray-300'}
                ${locked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
              `}
            >
              <span
                className={`
                  inline-block h-4 w-4 transform rounded-full bg-white transition-transform
                  ${enabled ? 'translate-x-6' : 'translate-x-1'}
                `}
              />
            </button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * Hook to check consent status
 */
export function useGDPRConsent() {
  const [consent, setConsent] = useState<ConsentPreferences | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (stored) {
      try {
        setConsent(JSON.parse(stored));
      } catch {}
    }
  }, []);

  return consent;
}
