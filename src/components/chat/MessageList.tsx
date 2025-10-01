'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ChatMessage } from './ChatMessage';
import { TypingIndicator, StreamingIndicator } from './TypingIndicator';
import type { ChatMessage as ChatMessageType } from './ChatMessage';

interface MessageListProps {
  messages: ChatMessageType[];
  isTyping?: boolean;
  streamingMessage?: {
    content: string;
    isComplete: boolean;
  };
  onCopyMessage?: (content: string) => void;
  onRegenerateMessage?: (messageId: string) => void;
  onMessageFeedback?: (messageId: string, feedback: 'positive' | 'negative') => void;
  className?: string;
}

export function MessageList({
  messages,
  isTyping = false,
  streamingMessage,
  onCopyMessage,
  onRegenerateMessage,
  onMessageFeedback,
  className
}: MessageListProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [shouldAutoScroll, setShouldAutoScroll] = useState(true);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (shouldAutoScroll && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ 
        behavior: 'smooth',
        block: 'end'
      });
    }
  }, [messages, isTyping, streamingMessage, shouldAutoScroll]);

  // Handle scroll to detect if user has scrolled up
  const handleScroll = () => {
    if (!containerRef.current) return;
    
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
    
    setShouldAutoScroll(isNearBottom);
  };

  // Scroll to bottom manually
  const scrollToBottom = () => {
    setShouldAutoScroll(true);
    messagesEndRef.current?.scrollIntoView({ 
      behavior: 'smooth',
      block: 'end'
    });
  };

  return (
    <div className="relative flex-1 overflow-hidden">
      {/* Messages Container */}
      <div 
        ref={containerRef}
        className={cn(
          "h-full overflow-y-auto scroll-smooth",
          className
        )}
        onScroll={handleScroll}
      >
        {/* Welcome Message */}
        {messages.length === 0 && !isTyping && (
          <div className="flex items-center justify-center h-full p-8">
            <div className="text-center max-w-md">
              <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Bot className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Welcome to BiteBase Intelligence
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                I'm your Bangkok F&B intelligence assistant. I can help you analyze restaurant data, 
                create visualizations, and generate insights for the Bangkok food and beverage industry.
              </p>
              <div className="mt-4 text-xs text-gray-500">
                Try asking: "Show me top restaurants in Sukhumvit" or "Analyze revenue trends"
              </div>
            </div>
          </div>
        )}

        {/* Message List */}
        <div className="space-y-0">
          {messages.map((message, index) => (
            <ChatMessage
              key={message.id}
              message={message}
              onCopy={onCopyMessage}
              onRegenerate={onRegenerateMessage}
              onFeedback={onMessageFeedback}
              showActions={index === messages.length - 1 || message.type === 'assistant'}
            />
          ))}

          {/* Streaming Message */}
          {streamingMessage && (
            <StreamingIndicator 
              content={streamingMessage.content}
              showCursor={!streamingMessage.isComplete}
            />
          )}

          {/* Typing Indicator */}
          {isTyping && !streamingMessage && (
            <TypingIndicator />
          )}

          {/* Scroll anchor */}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Scroll to Bottom Button */}
      {!shouldAutoScroll && (
        <div className="absolute bottom-4 right-4">
          <Button
            variant="secondary"
            size="sm"
            className="rounded-full shadow-lg"
            onClick={scrollToBottom}
            title="Scroll to bottom"
          >
            <svg 
              className="w-4 h-4" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M19 14l-7 7m0 0l-7-7m7 7V3" 
              />
            </svg>
          </Button>
        </div>
      )}
    </div>
  );
}

// Message list with virtualization for large message histories
interface VirtualizedMessageListProps extends MessageListProps {
  itemHeight?: number;
  overscan?: number;
}

export function VirtualizedMessageList({
  messages,
  itemHeight = 100,
  overscan = 5,
  ...props
}: VirtualizedMessageListProps) {
  const [containerHeight, setContainerHeight] = useState(0);
  const [scrollTop, setScrollTop] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateHeight = () => {
      if (containerRef.current) {
        setContainerHeight(containerRef.current.clientHeight);
      }
    };

    updateHeight();
    window.addEventListener('resize', updateHeight);
    return () => window.removeEventListener('resize', updateHeight);
  }, []);

  // Calculate visible range
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const endIndex = Math.min(
    messages.length - 1,
    Math.ceil((scrollTop + containerHeight) / itemHeight) + overscan
  );

  const visibleMessages = messages.slice(startIndex, endIndex + 1);
  const totalHeight = messages.length * itemHeight;
  const offsetY = startIndex * itemHeight;

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
    props.onCopyMessage && handleScroll(); // Call parent scroll handler if provided
  };

  // For small message lists, use regular MessageList
  if (messages.length < 50) {
    return <MessageList {...props} messages={messages} />;
  }

  return (
    <div 
      ref={containerRef}
      className="flex-1 overflow-auto"
      onScroll={handleScroll}
    >
      <div style={{ height: totalHeight, position: 'relative' }}>
        <div style={{ transform: `translateY(${offsetY}px)` }}>
          {visibleMessages.map((message, index) => (
            <div key={message.id} style={{ height: itemHeight }}>
              <ChatMessage
                message={message}
                onCopy={props.onCopyMessage}
                onRegenerate={props.onRegenerateMessage}
                onFeedback={props.onMessageFeedback}
                showActions={startIndex + index === messages.length - 1}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}