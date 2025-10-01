'use client';

import React from 'react';
import { Bot } from 'lucide-react';

interface TypingIndicatorProps {
  message?: string;
  showAvatar?: boolean;
}

export function TypingIndicator({ 
  message = "BiteBase AI is thinking...", 
  showAvatar = true 
}: TypingIndicatorProps) {
  return (
    <div className="group flex gap-3 p-4">
      {/* Avatar */}
      {showAvatar && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center">
          <Bot className="w-4 h-4" />
        </div>
      )}

      {/* Typing Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-medium text-gray-900">BiteBase AI</span>
          <span className="text-xs text-gray-500">now</span>
        </div>

        <div className="bg-gray-100 rounded-lg px-3 py-2 inline-block">
          <div className="flex items-center gap-2">
            {/* Animated dots */}
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
              <div 
                className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" 
                style={{ animationDelay: '0.1s' }}
              ></div>
              <div 
                className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" 
                style={{ animationDelay: '0.2s' }}
              ></div>
            </div>
            
            {/* Optional message */}
            {message && (
              <span className="text-xs text-gray-500 ml-2">{message}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface StreamingIndicatorProps {
  content: string;
  showCursor?: boolean;
}

export function StreamingIndicator({ content, showCursor = true }: StreamingIndicatorProps) {
  return (
    <div className="group flex gap-3 p-4">
      {/* Avatar */}
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center">
        <Bot className="w-4 h-4" />
      </div>

      {/* Streaming Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-medium text-gray-900">BiteBase AI</span>
          <span className="text-xs text-gray-500">now</span>
          <div className="flex items-center gap-1">
            <div className="w-1 h-1 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-xs text-green-600">generating</span>
          </div>
        </div>

        <div className="prose prose-sm max-w-none">
          <div className="whitespace-pre-wrap break-words">
            {content}
            {showCursor && (
              <span className="inline-block w-2 h-4 bg-primary-600 ml-1 animate-pulse" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}