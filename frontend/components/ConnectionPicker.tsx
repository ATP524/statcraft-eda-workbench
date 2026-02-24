/**
 * Connection Picker Component
 * 
 * CONCEPT: Dynamic Connection Selection
 * ------------------------------------
 * Users can switch between Snow CLI connections at runtime,
 * allowing them to use different Snowflake accounts without restarting.
 */

'use client';

import { useEffect, useState } from 'react';
import { ConnectionInfo } from '@/lib/types/agent';
import { Database, ChevronDown } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

interface ConnectionPickerProps {
  selectedConnection: string | null;
  onSelectConnection: (connectionName: string) => void;
}

export function ConnectionPicker({ selectedConnection, onSelectConnection }: ConnectionPickerProps) {
  const [connections, setConnections] = useState<ConnectionInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    async function fetchConnections() {
      try {
        const response = await fetch(`${API_URL}/api/connections`);
        if (!response.ok) {
          throw new Error('Failed to fetch connections');
        }
        const data = await response.json();
        setConnections(data.connections);
        
        // Auto-select default connection if none selected
        if (!selectedConnection && data.default_connection) {
          onSelectConnection(data.default_connection);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    }

    fetchConnections();
  }, [onSelectConnection, selectedConnection]);

  const selectedConn = connections.find(c => c.name === selectedConnection);

  if (loading) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
        <div className="w-4 h-4 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs text-gray-600 dark:text-gray-300">Loading...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-3 py-2 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg text-xs">
        {error}
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 bg-green-100 dark:bg-green-900/30 hover:bg-green-200 dark:hover:bg-green-900/50 rounded-lg transition-colors"
        title="Snowflake Connection"
      >
        <Database className="w-4 h-4 text-green-600 dark:text-green-400" />
        <span className="text-xs font-medium text-green-700 dark:text-green-300 max-w-32 truncate">
          {selectedConn?.name || 'Select connection'}
        </span>
        <ChevronDown className={`w-3 h-3 text-green-600 dark:text-green-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-1 w-80 max-h-60 overflow-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50">
          {connections.map((conn) => (
            <button
              key={conn.name}
              onClick={() => {
                onSelectConnection(conn.name);
                setIsOpen(false);
              }}
              className={`w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 border-b border-gray-100 dark:border-gray-700 last:border-b-0 ${
                selectedConnection === conn.name ? 'bg-green-50 dark:bg-green-900/30' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-medium text-gray-900 dark:text-gray-100">{conn.name}</span>
                {conn.is_default && (
                  <span className="text-xs bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded">
                    default
                  </span>
                )}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {conn.account}
              </div>
              <div className="text-xs text-gray-400 dark:text-gray-500">
                {conn.user} • {conn.authenticator}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
