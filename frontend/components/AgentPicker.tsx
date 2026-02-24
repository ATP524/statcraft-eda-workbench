/**
 * Agent Picker Component
 * 
 * CONCEPT: Dynamic Agent Discovery
 * --------------------------------
 * Instead of hardcoding agent names, we fetch available agents
 * from the backend (which uses SHOW AGENTS via Snowpark).
 * 
 * The component accepts a connection parameter to fetch agents
 * from the selected Snowflake account.
 */

'use client';

import { useEffect, useState } from 'react';
import { AgentInfo } from '@/lib/types/agent';
import { ChevronDown, Bot } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

interface AgentPickerProps {
  selectedAgent: AgentInfo | null;
  onSelectAgent: (agent: AgentInfo) => void;
  connection: string | null;
}

export function AgentPicker({ selectedAgent, onSelectAgent, connection }: AgentPickerProps) {
  const [agents, setAgents] = useState<AgentInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!connection) {
      setAgents([]);
      return;
    }

    async function fetchAgents() {
      setLoading(true);
      setError(null);
      
      try {
        const url = new URL(`${API_URL}/api/agents`);
        if (connection) {
          url.searchParams.set('connection', connection);
        }
        
        const response = await fetch(url.toString());
        if (!response.ok) {
          const text = await response.text();
          throw new Error(text || 'Failed to fetch agents');
        }
        const data = await response.json();
        setAgents(data.agents);
        
        // Auto-select first agent if none selected
        if (data.agents.length > 0 && !selectedAgent) {
          onSelectAgent(data.agents[0]);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
        setAgents([]);
      } finally {
        setLoading(false);
      }
    }

    fetchAgents();
  }, [connection, onSelectAgent, selectedAgent]);

  if (!connection) {
    return (
      <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg text-gray-500 dark:text-gray-400 text-sm">
        <Bot className="w-4 h-4" />
        Select a connection first
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
        <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-sm text-gray-600 dark:text-gray-300">Loading agents...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-4 py-2 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg text-sm max-w-xs truncate" title={error}>
        Error: {error.slice(0, 50)}...
      </div>
    );
  }

  if (agents.length === 0) {
    return (
      <div className="px-4 py-2 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 rounded-lg text-sm">
        No agents found
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
      >
        <Bot className="w-4 h-4 text-blue-500" />
        <span className="text-sm font-medium">
          {selectedAgent ? (
            <>
              <span className="text-gray-500 dark:text-gray-400">
                {selectedAgent.database}.{selectedAgent.schema}.
              </span>
              <span className="text-gray-900 dark:text-gray-100">{selectedAgent.name}</span>
            </>
          ) : (
            'Select an agent'
          )}
        </span>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 w-80 max-h-60 overflow-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50">
          {agents.map((agent) => (
            <button
              key={`${agent.database}.${agent.schema}.${agent.name}`}
              onClick={() => {
                onSelectAgent(agent);
                setIsOpen(false);
              }}
              className={`w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 border-b border-gray-100 dark:border-gray-700 last:border-b-0 ${
                selectedAgent?.name === agent.name ? 'bg-blue-50 dark:bg-blue-900/30' : ''
              }`}
            >
              <div className="font-medium text-gray-900 dark:text-gray-100">{agent.name}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                {agent.database}.{agent.schema}
              </div>
              {agent.comment && (
                <div className="text-xs text-gray-400 dark:text-gray-500 mt-1 truncate">
                  {agent.comment}
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
