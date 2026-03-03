'use client';

import { Database, GitBranch, ArrowRight, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const pages = [
  {
    href: '/multi-turn/postgres',
    icon: Database,
    color: 'blue',
    title: 'PostgreSQL Storage',
    description: 'Client-side persistence layer using asyncpg. Schema design, connection pooling, queries, and API endpoints for conversation history.',
  },
  {
    href: '/multi-turn/threads',
    icon: GitBranch,
    color: 'purple',
    title: 'Thread Management',
    description: 'Snowflake\'s server-side thread API. Creating threads, tracking message IDs, conversation branching, and persistence patterns.',
  },
];

const colorMap: Record<string, string> = {
  blue: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 group-hover:bg-blue-200 dark:group-hover:bg-blue-900/50',
  purple: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 group-hover:bg-purple-200 dark:group-hover:bg-purple-900/50',
};

export default function MultiTurnPage() {
  return (
    <div className="space-y-8 pb-16 md:pb-0">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
          Multi-Turn Conversations
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Building persistent, multi-turn chat experiences with Cortex Agents requires two layers: 
          a client-side database for your app's UI state and Snowflake's thread API for the agent's memory.
        </p>
      </div>

      <div className="grid gap-4">
        {pages.map((page) => {
          const Icon = page.icon;
          return (
            <Link
              key={page.href}
              href={page.href}
              className="group flex items-start gap-4 p-5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-gray-300 dark:hover:border-gray-600 hover:shadow-md transition-all"
            >
              <div className={`p-3 rounded-lg transition-colors ${colorMap[page.color]}`}>
                <Icon className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {page.title}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {page.description}
                </p>
              </div>
              <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-blue-500 transition-colors flex-shrink-0 mt-1" />
            </Link>
          );
        })}
      </div>

      <div className="flex justify-between pt-4">
        <Link
          href="/sse-streaming"
          className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Previous: SSE Streaming</span>
        </Link>
        <Link
          href="/multi-turn/postgres"
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          <span>Get Started</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
