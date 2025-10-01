'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { Bot, User, Copy, ThumbsUp, ThumbsDown, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface ChatMessage {
  id: string;
  type: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  metadata?: {
    model?: string;
    tokens?: number;
    processingTime?: number;
    confidence?: number;
  };
  components?: React.ReactNode[];
  isStreaming?: boolean;
  error?: string;
}

interface ChatMessageProps {
  message: ChatMessage;
  onCopy?: (content: string) => void;
  onRegenerate?: (messageId: string) => void;
  onFeedback?: (messageId: string, feedback: 'positive' | 'negative') => void;
  showActions?: boolean;
}

export function ChatMessage({ 
  message, 
  onCopy, 
  onRegenerate, 
  onFeedback, 
  showActions = true 
}: ChatMessageProps) {
  const isUser = message.type === 'user';
  const isSystem = message.type === 'system';
  const isAssistant = message.type === 'assistant';

  const handleCopy = () => {
    if (onCopy) {
      onCopy(message.content);
    } else {
      navigator.clipboard.writeText(message.content);
    }
  };

  const formatTimestamp = (timestamp: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).format(timestamp);
  };

  if (isSystem) {
    return (
      <div className="flex justify-center my-4">
        <div className="bg-gray-50 text-gray-600 text-xs px-3 py-1 rounded-full">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      "group flex gap-3 p-4 hover:bg-gray-50/50 transition-colors",
      isUser && "flex-row-reverse"
    )}>
      {/* Avatar */}
      <div className={cn(
        "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center",
        isUser 
          ? "bg-primary-600 text-white" 
          : "bg-gray-100 text-gray-600"
      )}>
        {isUser ? (
          <User className="w-4 h-4" />
        ) : (
          <Bot className="w-4 h-4" />
        )}
      </div>

      {/* Message Content */}
      <div className={cn(
        "flex-1 min-w-0",
        isUser && "flex flex-col items-end"
      )}>
        {/* Message Header */}
        <div className={cn(
          "flex items-center gap-2 mb-1",
          isUser && "flex-row-reverse"
        )}>
          <span className="text-sm font-medium text-gray-900">
            {isUser ? 'You' : 'BiteBase AI'}
          </span>
          <span className="text-xs text-gray-500">
            {formatTimestamp(message.timestamp)}
          </span>
          {message.metadata?.confidence && (
            <span className={cn(
              "text-xs px-1.5 py-0.5 rounded",
              message.metadata.confidence > 0.8 
                ? "bg-green-100 text-green-700"
                : message.metadata.confidence > 0.6
                ? "bg-yellow-100 text-yellow-700"
                : "bg-red-100 text-red-700"
            )}>
              {Math.round(message.metadata.confidence * 100)}%
            </span>
          )}
        </div>

        {/* Message Body */}
        <div className={cn(
          "relative",
          isUser && "text-right"
        )}>
          {message.error ? (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <div className="text-red-800 text-sm font-medium mb-1">Error</div>
              <div className="text-red-700 text-sm">{message.error}</div>
            </div>
          ) : (
            <>
              <div className={cn(
                "prose prose-sm max-w-none",
                isUser && "text-right"
              )}>
                <div className="whitespace-pre-wrap break-words">
                  {message.content}
                  {message.isStreaming && (
                    <span className="inline-block w-2 h-4 bg-primary-600 ml-1 animate-pulse" />
                  )}
                </div>
              </div>

              {/* Generated Components */}
              {message.components && message.components.length > 0 && (
                <div className="mt-3 space-y-2">
                  {message.components.map((component, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-3 bg-white">
                      {component}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* Message Actions */}
          {showActions && isAssistant && !message.isStreaming && (
            <div className={cn(
              "flex items-center gap-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity",
              isUser && "justify-end"
            )}>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 px-2 text-xs"
                onClick={handleCopy}
                title="Copy message"
              >
                <Copy className="w-3 h-3" />
              </Button>
              
              {onRegenerate && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2 text-xs"
                  onClick={() => onRegenerate(message.id)}
                  title="Regenerate response"
                >
                  <RotateCcw className="w-3 h-3" />
                </Button>
              )}
              
              {onFeedback && (
                <>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 px-2 text-xs hover:text-green-600"
                    onClick={() => onFeedback(message.id, 'positive')}
                    title="Good response"
                  >
                    <ThumbsUp className="w-3 h-3" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 px-2 text-xs hover:text-red-600"
                    onClick={() => onFeedback(message.id, 'negative')}
                    title="Poor response"
                  >
                    <ThumbsDown className="w-3 h-3" />
                  </Button>
                </>
              )}
            </div>
          )}

          {/* Metadata */}
          {message.metadata && (message.metadata.tokens || message.metadata.processingTime) && (
            <div className="mt-2 text-xs text-gray-400 space-x-2">
              {message.metadata.tokens && (
                <span>{message.metadata.tokens} tokens</span>
              )}
              {message.metadata.processingTime && (
                <span>{message.metadata.processingTime}ms</span>
              )}
              {message.metadata.model && (
                <span>{message.metadata.model}</span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}