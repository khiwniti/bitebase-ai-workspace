import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function InteractiveTutorial() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Interactive Tutorial</CardTitle>
        <CardDescription>
          Learn how to use BiteBase Intelligence effectively
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p>Tutorial content will be available soon.</p>
      </CardContent>
    </Card>
  );
}