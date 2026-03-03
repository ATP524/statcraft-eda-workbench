'use client';

import { useState, useRef, useEffect } from 'react';
import { Play, Trash2, ArrowLeft, Clock, Zap, Brain, Wrench, CheckCircle, Table, BarChart3, Info, AlertCircle, X, ChevronDown, ChevronRight } from 'lucide-react';
import Link from 'next/link';

interface SSEEvent {
  id: number;
  timestamp: Date;
  eventType: string;
  data: string;
}

const eventConfig: Record<string, { icon: typeof Zap; color: string; label: string }> = {
  'response.text.delta': { icon: Zap, color: 'blue', label: 'Text' },
  'response.thinking.delta': { icon: Brain, color: 'purple', label: 'Thinking' },
  'response.status': { icon: Info, color: 'gray', label: 'Status' },
  'response.tool_use': { icon: Wrench, color: 'amber', label: 'Tool Use' },
  'response.tool_result': { icon: CheckCircle, color: 'green', label: 'Tool Result' },
  'response.table': { icon: Table, color: 'cyan', label: 'Table' },
  'response.chart': { icon: BarChart3, color: 'indigo', label: 'Chart' },
  'metadata': { icon: Info, color: 'rose', label: 'Metadata' },
  'error': { icon: AlertCircle, color: 'red', label: 'Error' },
};

const colorClasses: Record<string, { bg: string; border: string; text: string; badge: string }> = {
  blue: { bg: 'bg-blue-50 dark:bg-blue-900/30', border: 'border-blue-200 dark:border-blue-800', text: 'text-blue-600 dark:text-blue-400', badge: 'bg-blue-500' },
  purple: { bg: 'bg-purple-50 dark:bg-purple-900/30', border: 'border-purple-200 dark:border-purple-800', text: 'text-purple-600 dark:text-purple-400', badge: 'bg-purple-500' },
  gray: { bg: 'bg-gray-50 dark:bg-gray-800', border: 'border-gray-200 dark:border-gray-700', text: 'text-gray-600 dark:text-gray-400', badge: 'bg-gray-500' },
  amber: { bg: 'bg-amber-50 dark:bg-amber-900/30', border: 'border-amber-200 dark:border-amber-800', text: 'text-amber-600 dark:text-amber-400', badge: 'bg-amber-500' },
  green: { bg: 'bg-green-50 dark:bg-green-900/30', border: 'border-green-200 dark:border-green-800', text: 'text-green-600 dark:text-green-400', badge: 'bg-green-500' },
  cyan: { bg: 'bg-cyan-50 dark:bg-cyan-900/30', border: 'border-cyan-200 dark:border-cyan-800', text: 'text-cyan-600 dark:text-cyan-400', badge: 'bg-cyan-500' },
  indigo: { bg: 'bg-indigo-50 dark:bg-indigo-900/30', border: 'border-indigo-200 dark:border-indigo-800', text: 'text-indigo-600 dark:text-indigo-400', badge: 'bg-indigo-500' },
  rose: { bg: 'bg-rose-50 dark:bg-rose-900/30', border: 'border-rose-200 dark:border-rose-800', text: 'text-rose-600 dark:text-rose-400', badge: 'bg-rose-500' },
  red: { bg: 'bg-red-50 dark:bg-red-900/30', border: 'border-red-200 dark:border-red-800', text: 'text-red-600 dark:text-red-400', badge: 'bg-red-500' },
};

const sampleEvents: Omit<SSEEvent, 'id' | 'timestamp'>[] = [
  { eventType: 'response.status', data: '{"status":"planning","message":"Planning the next steps"}' },
  { eventType: 'response.thinking.delta', data: '{"content_index":0,"text":"I need to query the sales data..."}' },
  { eventType: 'response.tool_use', data: '{"content_index":0,"tool_use_id":"toolu_abc","type":"cortex_analyst_text_to_sql","name":"sales_analyst","input":{"query":"What were total sales last quarter?"}}' },
  { eventType: 'response.status', data: '{"status":"executing_tool","message":"Running sales_analyst"}' },
  { eventType: 'response.tool_result', data: '{"content_index":0,"tool_use_id":"toolu_abc","status":"success","content":[{"type":"json","json":{"sql":"SELECT SUM(amount) FROM sales WHERE quarter=\'Q4\'","result_set":{"data":[[1250000]]}}}]}' },
  { eventType: 'response.table', data: '{"content_index":0,"tool_use_id":"toolu_abc","result_set":{"resultSetMetaData":{"numRows":1,"rowType":[{"name":"TOTAL_SALES","type":"NUMBER"}]},"data":[[1250000]]}}' },
  { eventType: 'response.status', data: '{"status":"proceeding_to_answer","message":"Generating response"}' },
  { eventType: 'response.text.delta', data: '{"content_index":0,"text":"Based on "}' },
  { eventType: 'response.text.delta', data: '{"content_index":0,"text":"the data, "}' },
  { eventType: 'response.text.delta', data: '{"content_index":0,"text":"total sales "}' },
  { eventType: 'response.text.delta', data: '{"content_index":0,"text":"last quarter "}' },
  { eventType: 'response.text.delta', data: '{"content_index":0,"text":"were **$1,250,000**."}' },
  { eventType: 'metadata', data: '{"metadata":{"role":"assistant","message_id":42,"run_id":"run_xyz"}}' },
];

export default function PlaygroundPage() {
  const [events, setEvents] = useState<SSEEvent[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [expandedEvents, setExpandedEvents] = useState<Set<number>>(new Set());
  const [filterTypes, setFilterTypes] = useState<Set<string>>(new Set());
  const containerRef = useRef<HTMLDivElement>(null);
  const eventIdRef = useRef(0);

  const simulateStream = async () => {
    setIsStreaming(true);
    setEvents([]);
    setExpandedEvents(new Set());
    eventIdRef.current = 0;

    for (const event of sampleEvents) {
      await new Promise((resolve) => setTimeout(resolve, 200 + Math.random() * 300));
      
      const newEvent: SSEEvent = {
        id: eventIdRef.current++,
        timestamp: new Date(),
        eventType: event.eventType,
        data: event.data,
      };
      
      setEvents((prev) => [...prev, newEvent]);
    }
    
    setIsStreaming(false);
  };

  const clearEvents = () => {
    setEvents([]);
    setExpandedEvents(new Set());
    eventIdRef.current = 0;
  };

  const toggleExpand = (id: number) => {
    setExpandedEvents((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleFilter = (type: string) => {
    setFilterTypes((prev) => {
      const next = new Set(prev);
      if (next.has(type)) {
        next.delete(type);
      } else {
        next.add(type);
      }
      return next;
    });
  };

  const filteredEvents = filterTypes.size === 0 
    ? events 
    : events.filter((e) => filterTypes.has(e.eventType));

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [events]);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour12: false, 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit',
      fractionalSecondDigits: 3,
    });
  };

  const formatJson = (data: string) => {
    try {
      return JSON.stringify(JSON.parse(data), null, 2);
    } catch {
      return data;
    }
  };

  return (
    <div className="space-y-6 pb-16 md:pb-0">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Live Playground
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Watch SSE events stream in real-time. This simulates what you'd see from the agent:run API.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={simulateStream}
          disabled={isStreaming}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
            isStreaming
              ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 cursor-not-allowed'
              : 'bg-blue-500 text-white hover:bg-blue-600'
          }`}
        >
          {isStreaming ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Streaming...
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              Simulate Stream
            </>
          )}
        </button>
        
        <button
          onClick={clearEvents}
          className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          Clear
        </button>
        
        <div className="flex-1" />
        
        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
          <Clock className="w-4 h-4" />
          {events.length} events
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <span className="text-sm text-gray-600 dark:text-gray-400 py-1">Filter:</span>
        {Object.entries(eventConfig).map(([type, config]) => {
          const colors = colorClasses[config.color];
          const isActive = filterTypes.has(type);
          
          return (
            <button
              key={type}
              onClick={() => toggleFilter(type)}
              className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium transition-all ${
                isActive
                  ? `${colors.bg} ${colors.border} ${colors.text} border`
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {isActive && <X className="w-3 h-3" />}
              {config.label}
            </button>
          );
        })}
      </div>

      <div
        ref={containerRef}
        className="h-[500px] overflow-y-auto bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-4 space-y-2"
      >
        {filteredEvents.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
            <Play className="w-12 h-12 mb-4 opacity-50" />
            <p className="text-lg font-medium">No events yet</p>
            <p className="text-sm">Click "Simulate Stream" to see SSE events in action</p>
          </div>
        ) : (
          filteredEvents.map((event) => {
            const config = eventConfig[event.eventType] || { icon: Info, color: 'gray', label: event.eventType };
            const Icon = config.icon;
            const colors = colorClasses[config.color];
            const isExpanded = expandedEvents.has(event.id);
            
            return (
              <div
                key={event.id}
                className={`rounded-lg border transition-all ${colors.border} overflow-hidden`}
              >
                <button
                  onClick={() => toggleExpand(event.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-left ${colors.bg} hover:opacity-90`}
                >
                  <div className={`w-2 h-2 rounded-full ${colors.badge}`} />
                  <Icon className={`w-4 h-4 ${colors.text}`} />
                  <code className={`text-xs font-medium ${colors.text}`}>
                    {event.eventType}
                  </code>
                  <span className="text-xs text-gray-500 dark:text-gray-400 ml-auto font-mono">
                    {formatTime(event.timestamp)}
                  </span>
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  )}
                </button>
                
                {isExpanded && (
                  <div className="px-3 py-2 bg-gray-900 overflow-x-auto">
                    <pre className="text-xs text-gray-100 font-mono whitespace-pre-wrap">
                      {formatJson(event.data)}
                    </pre>
                  </div>
                )}
              </div>
            );
          })
        )}
        
        {isStreaming && (
          <div className="flex items-center gap-2 px-3 py-2 text-sm text-gray-500 dark:text-gray-400 animate-pulse">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-ping" />
            Receiving events...
          </div>
        )}
      </div>

      <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
          What You're Seeing
        </h3>
        <div className="grid md:grid-cols-2 gap-4 text-sm">
          <div>
            <h4 className="font-medium text-gray-700 dark:text-gray-300 mb-1">Event Flow</h4>
            <p className="text-gray-600 dark:text-gray-400">
              This simulation shows a typical agent response: planning → tool execution → streaming text response → metadata.
            </p>
          </div>
          <div>
            <h4 className="font-medium text-gray-700 dark:text-gray-300 mb-1">Real Integration</h4>
            <p className="text-gray-600 dark:text-gray-400">
              Connect to your actual backend to see real events. Check the <Link href="/api-reference" className="text-blue-600 dark:text-blue-400 hover:underline">API Reference</Link> for setup.
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-start pt-4">
        <Link
          href="/multi-turn"
          className="flex items-center gap-2 px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Previous: Multi-Turn
        </Link>
      </div>
    </div>
  );
}
