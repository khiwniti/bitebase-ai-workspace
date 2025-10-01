/**
 * AI-Enhanced Chat Interface with Generative UI Integration
 */

'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { MessageList } from './MessageList';
import { TypingIndicator } from './TypingIndicator';
import { ChatMessage as ChatMessageType } from './ChatMessage';
import { useGenerativeUI, useGenerativeUIContext } from '@/lib/generative-ui/hooks';
import { GenerativeUIResult } from '@/lib/generative-ui/pipeline';
import { ChatVisualization } from '@/components/generative-ui/ChatGenerativeUI';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Send, 
  Loader2, 
  Sparkles, 
  BarChart3, 
  Table, 
  TrendingUp,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface AIEnhancedChatInterfaceProps {
  onComponentGenerated?: (component: GenerativeUIResult) => void;
  onWorkspaceSync?: (data: any) => void;
  workspaceState?: any;
  className?: string;
}

export function AIEnhancedChatInterface({
  onComponentGenerated,
  onWorkspaceSync,
  workspaceState,
  className
}: AIEnhancedChatInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessageType[]>([]);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const { context, updateContext, addQuery } = useGenerativeUIContext({
    userId: 'chat-user',
    sessionId: `session-${Date.now()}`,
    workspaceState
  });

  const {
    result: generativeResult,
    loading: generativeLoading,
    error: generativeError,
    execute: executeGenerative,
    clear: clearGenerative
  } = useGenerativeUI('', {
    theme: 'light',
    responsive: true,
    interactive: true,
    showControls: true
  });

  // Update context when workspace state changes
  useEffect(() => {
    if (workspaceState) {
      updateContext({ workspaceState });
    }
  }, [workspaceState, updateContext]);

  // Handle generative UI results
  useEffect(() => {
    if (generativeResult && onComponentGenerated) {
      onComponentGenerated(generativeResult);
    }
  }, [generativeResult, onComponentGenerated]);

  const detectVisualizationIntent = (message: string): boolean => {
    const visualizationKeywords = [
      'show', 'display', 'chart', 'graph', 'plot', 'visualize', 'compare',
      'trend', 'analysis', 'data', 'table', 'list', 'top', 'bottom',
      'revenue', 'customers', 'rating', 'district', 'cuisine'
    ];
    
    const lowerMessage = message.toLowerCase();
    return visualizationKeywords.some(keyword => lowerMessage.includes(keyword));
  };

  const simulateAIResponse = async (userMessage: string): Promise<string> => {
    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
    
    // Generate contextual response based on the query
    const responses = [
      `I'll analyze the Bangkok F&B data for "${userMessage}". Let me generate a visualization for you.`,
      `Based on your query about "${userMessage}", I can provide insights from our Bangkok restaurant database.`,
      `I understand you want to explore "${userMessage}". I'll create a data visualization to help you understand the patterns.`,
      `Great question about "${userMessage}"! Let me pull the relevant data and create a chart for you.`
    ];
    
    return responses[Math.floor(Math.random() * responses.length)];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isProcessing) return;

    const userMessage = input.trim();
    setInput('');
    setIsProcessing(true);

    // Add user message
    const userMessageObj: ChatMessageType = {
      id: `user-${Date.now()}`,
      type: 'user',
      content: userMessage,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMessageObj]);

    // Add to query history
    addQuery(userMessage);

    try {
      // Check if this should generate a visualization
      const shouldGenerateViz = detectVisualizationIntent(userMessage);

      // Simulate AI response with streaming
      setStreamingContent('');
      const aiResponse = await simulateAIResponse(userMessage);
      
      // Simulate streaming effect
      for (let i = 0; i <= aiResponse.length; i++) {
        setStreamingContent(aiResponse.slice(0, i));
        await new Promise(resolve => setTimeout(resolve, 20));
      }

      // Create AI message
      const aiMessageObj: ChatMessageType = {
        id: `ai-${Date.now()}`,
        type: 'assistant',
        content: aiResponse,
        timestamp: new Date(),
        metadata: {
          confidence: 0.85,
          processingTime: Math.floor(Math.random() * 2000) + 500,
          tokens: Math.floor(aiResponse.length / 4)
        },
        components: []
      };

      // Generate visualization if needed
      if (shouldGenerateViz) {
        try {
          await executeGenerative(userMessage, context);
          
          if (generativeResult?.success) {
            // Add visualization component to the message
            aiMessageObj.components = [
              <ChatVisualization 
                key="viz"
                query={userMessage}
                workspaceState={workspaceState}
                compact={true}
              />
            ];
          }
        } catch (error) {
          console.error('Visualization generation failed:', error);
          // Add error component
          aiMessageObj.components = [
            <Card key="error" className="border-destructive/20">
              <CardContent className="p-3">
                <div className="flex items-center gap-2 text-destructive">
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-sm">Unable to generate visualization</span>
                </div>
              </CardContent>
            </Card>
          ];
        }
      }

      setMessages(prev => [...prev, aiMessageObj]);
      setStreamingContent('');

    } catch (error) {
      console.error('Chat error:', error);
      
      const errorMessage: ChatMessageType = {
        id: `error-${Date.now()}`,
        type: 'assistant',
        content: 'I apologize, but I encountered an error processing your request. Please try again.',
        timestamp: new Date(),
        error: error instanceof Error ? error.message : 'Unknown error'
      };
      
      setMessages(prev => [...prev, errorMessage]);
      setStreamingContent('');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopyMessage = useCallback((content: string) => {
    navigator.clipboard.writeText(content);
  }, []);

  const handleRegenerateMessage = useCallback(async (messageId: string) => {
    const messageIndex = messages.findIndex(m => m.id === messageId);
    if (messageIndex === -1) return;

    const message = messages[messageIndex];
    const previousUserMessage = messages[messageIndex - 1];
    
    if (previousUserMessage?.type === 'user') {
      // Remove the old AI message and regenerate
      setMessages(prev => prev.slice(0, messageIndex));
      
      // Regenerate response
      setIsProcessing(true);
      try {
        const aiResponse = await simulateAIResponse(previousUserMessage.content);
        const shouldGenerateViz = detectVisualizationIntent(previousUserMessage.content);

        const newAiMessage: ChatMessageType = {
          id: `ai-regen-${Date.now()}`,
          type: 'assistant',
          content: aiResponse,
          timestamp: new Date(),
          metadata: {
            confidence: 0.85,
            processingTime: Math.floor(Math.random() * 2000) + 500,
            tokens: Math.floor(aiResponse.length / 4)
          },
          components: shouldGenerateViz ? [
            <ChatVisualization 
              key="viz-regen"
              query={previousUserMessage.content}
              workspaceState={workspaceState}
              compact={true}
            />
          ] : []
        };

        setMessages(prev => [...prev, newAiMessage]);
      } catch (error) {
        console.error('Regeneration failed:', error);
      } finally {
        setIsProcessing(false);
      }
    }
  }, [messages, workspaceState, context, executeGenerative]);

  const handleMessageFeedback = useCallback((messageId: string, feedback: 'positive' | 'negative') => {
    console.log(`Feedback for message ${messageId}: ${feedback}`);
    // Here you would typically send feedback to your analytics system
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as any);
    }
  };

  const clearChat = () => {
    setMessages([]);
    clearGenerative();
    setStreamingContent('');
  };

  return (
    <div className={cn("flex flex-col h-full bg-white", className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">BiteBase AI</h2>
            <p className="text-xs text-gray-500">Bangkok F&B Intelligence Assistant</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {generativeLoading && (
            <Badge variant="secondary" className="text-xs">
              <Loader2 className="w-3 h-3 mr-1 animate-spin" />
              Generating
            </Badge>
          )}
          
          <Button
            variant="ghost"
            size="sm"
            onClick={clearChat}
            disabled={isProcessing}
          >
            Clear
          </Button>
        </div>
      </div>

      {/* Messages */}
      <MessageList
        messages={messages}
        isTyping={isProcessing && !streamingContent}
        streamingMessage={streamingContent ? {
          content: streamingContent,
          isComplete: false
        } : undefined}
        onCopyMessage={handleCopyMessage}
        onRegenerateMessage={handleRegenerateMessage}
        onMessageFeedback={handleMessageFeedback}
        className="flex-1"
      />

      {/* Input */}
      <div className="p-4 border-t border-gray-200">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <div className="flex-1 relative">
            <Input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about Bangkok restaurant data..."
              disabled={isProcessing}
              className="pr-12"
            />
            
            {/* Visualization hint */}
            {input && detectVisualizationIntent(input) && (
              <div className="absolute right-10 top-1/2 -translate-y-1/2">
                <div className="flex items-center gap-1 text-xs text-primary-600">
                  <BarChart3 className="w-3 h-3" />
                  <span>Will generate chart</span>
                </div>
              </div>
            )}
          </div>
          
          <Button
            type="submit"
            disabled={!input.trim() || isProcessing}
            size="sm"
          >
            {isProcessing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </form>

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-1 mt-2">
          {[
            'Show revenue by district',
            'Top 5 restaurants by rating',
            'Customer trends this month',
            'Compare Thai vs Japanese cuisine'
          ].map((suggestion, index) => (
            <Button
              key={index}
              variant="ghost"
              size="sm"
              className="text-xs h-6 px-2"
              onClick={() => setInput(suggestion)}
              disabled={isProcessing}
            >
              {suggestion}
            </Button>
          ))}
        </div>
      </div>

      {/* Status Bar */}
      {(generativeResult || generativeError) && (
        <div className="px-4 py-2 bg-gray-50 border-t text-xs text-gray-600">
          {generativeResult?.success && (
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>
                Generated {generativeResult.spec?.type} 
                {generativeResult.spec?.chartType && ` (${generativeResult.spec.chartType})`}
                • {Math.round((generativeResult.metadata?.confidence || 0) * 100)}% confidence
                • {generativeResult.metadata?.processingTime}ms
              </span>
            </div>
          )}
          
          {generativeError && (
            <div className="flex items-center gap-2 text-red-600">
              <AlertCircle className="w-3 h-3" />
              <span>Visualization generation failed: {generativeError}</span>
              <Button
                variant="ghost"
                size="sm"
                className="h-4 px-1 ml-2"
                onClick={() => clearGenerative()}
              >
                <RefreshCw className="w-3 h-3" />
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}