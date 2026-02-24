/**
 * Status Indicator Component
 * 
 * CONCEPT: Agent Status Display
 * -----------------------------
 * Shows the current status of agent execution.
 * The agent sends response.status events like:
 * - "Planning the next steps"
 * - "Executing tool"
 * - "Forming the answer"
 * 
 * This provides transparency into what the agent is doing.
 */

'use client';

import { Loader2 } from 'lucide-react';

interface StatusIndicatorProps {
  status: string | null;
  isStreaming: boolean;
}

export function StatusIndicator({ status, isStreaming }: StatusIndicatorProps) {
  if (!isStreaming && !status) {
    return null;
  }

  return (
    <div className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 dark:text-gray-400">
      <Loader2 className="w-4 h-4 animate-spin" />
      <span>{status || 'Thinking...'}</span>
    </div>
  );
}
