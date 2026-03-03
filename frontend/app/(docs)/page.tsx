'use client';

import Link from 'next/link';
import { BookOpen, Code, Zap, MessageSquare, Play, ArrowRight, CheckCircle, ExternalLink } from 'lucide-react';

const sections = [
  {
    title: 'Core Concepts',
    description: 'Understand what Cortex Agents are, how they orchestrate tools, and the architecture behind them.',
    href: '/concepts',
    icon: BookOpen,
    color: 'blue',
    external: false,
  },
  {
    title: 'API Reference',
    description: 'Complete reference for the agent:run endpoint including request structure and authentication.',
    href: '/api-reference',
    icon: Code,
    color: 'purple',
    external: false,
  },
  {
    title: 'SSE Streaming',
    description: 'Deep dive into Server-Sent Events, event types, and how to process streaming responses.',
    href: '/sse-streaming',
    icon: Zap,
    color: 'amber',
    external: false,
  },
  {
    title: 'Multi-Turn Conversations',
    description: 'Learn about threads, message IDs, and maintaining context across conversation turns.',
    href: '/multi-turn',
    icon: MessageSquare,
    color: 'green',
    external: false,
  },
  {
    title: 'Live Playground',
    description: 'Experiment with the API in real-time. Send messages and see raw SSE events as they stream.',
    href: '/playground',
    icon: Play,
    color: 'rose',
    external: false,
  },
  {
    title: 'Best Practices',
    description: 'Production-ready patterns for agent design, tool selection, instructions, and deployment.',
    href: 'https://www.snowflake.com/en/developers/guides/best-practices-to-building-cortex-agents',
    icon: CheckCircle,
    color: 'cyan',
    external: true,
  },
];

const colorClasses: Record<string, { bg: string; border: string; icon: string; hover: string }> = {
  blue: {
    bg: 'bg-blue-50 dark:bg-blue-900/20',
    border: 'border-blue-200 dark:border-blue-800',
    icon: 'text-blue-600 dark:text-blue-400',
    hover: 'hover:border-blue-400 dark:hover:border-blue-600',
  },
  purple: {
    bg: 'bg-purple-50 dark:bg-purple-900/20',
    border: 'border-purple-200 dark:border-purple-800',
    icon: 'text-purple-600 dark:text-purple-400',
    hover: 'hover:border-purple-400 dark:hover:border-purple-600',
  },
  amber: {
    bg: 'bg-amber-50 dark:bg-amber-900/20',
    border: 'border-amber-200 dark:border-amber-800',
    icon: 'text-amber-600 dark:text-amber-400',
    hover: 'hover:border-amber-400 dark:hover:border-amber-600',
  },
  green: {
    bg: 'bg-green-50 dark:bg-green-900/20',
    border: 'border-green-200 dark:border-green-800',
    icon: 'text-green-600 dark:text-green-400',
    hover: 'hover:border-green-400 dark:hover:border-green-600',
  },
  rose: {
    bg: 'bg-rose-50 dark:bg-rose-900/20',
    border: 'border-rose-200 dark:border-rose-800',
    icon: 'text-rose-600 dark:text-rose-400',
    hover: 'hover:border-rose-400 dark:hover:border-rose-600',
  },
  cyan: {
    bg: 'bg-cyan-50 dark:bg-cyan-900/20',
    border: 'border-cyan-200 dark:border-cyan-800',
    icon: 'text-cyan-600 dark:text-cyan-400',
    hover: 'hover:border-cyan-400 dark:hover:border-cyan-600',
  },
};

export default function HomePage() {
  return (
    <div className="space-y-8 pb-16 md:pb-0">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
          Cortex Agents API
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          Learn how to build AI-powered applications with Snowflake's Cortex Agents. 
          This guide covers SSE streaming, multi-turn conversations, and tool orchestration.
        </p>
      </div>

      <div className="bg-gradient-to-r from-blue-600 to-cyan-500 rounded-2xl p-8 text-white">
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="flex-1">
            <h2 className="text-2xl font-bold mb-2">Quick Start</h2>
            <p className="text-blue-100 mb-4">
              Jump right in and start chatting with a Cortex Agent. Select a connection, 
              pick an agent, and watch the SSE streaming in action.
            </p>
            <Link
              href="/chat"
              className="inline-flex items-center gap-2 px-4 py-2 bg-white text-blue-600 rounded-lg font-medium hover:bg-blue-50 transition-colors"
            >
              Open Chat Demo
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="w-48 h-48 bg-white/10 rounded-xl flex items-center justify-center">
            <div className="text-6xl">🤖</div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {sections.map((section) => {
          const Icon = section.icon;
          const colors = colorClasses[section.color];
          const LinkComponent = section.external ? 'a' : Link;
          const linkProps = section.external 
            ? { href: section.href, target: '_blank', rel: 'noopener noreferrer' }
            : { href: section.href };
          
          return (
            <LinkComponent
              key={section.href}
              {...linkProps}
              className={`group block p-6 rounded-xl border-2 transition-all ${colors.border} ${colors.hover} ${colors.bg}`}
            >
              <div className="flex items-start gap-4">
                <div className={`p-3 rounded-lg bg-white dark:bg-gray-800 shadow-sm`}>
                  <Icon className={`w-6 h-6 ${colors.icon}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors flex items-center gap-2">
                    {section.title}
                    {section.external && <ExternalLink className="w-4 h-4" />}
                  </h3>
                  <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                    {section.description}
                  </p>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300 group-hover:translate-x-1 transition-all" />
              </div>
            </LinkComponent>
          );
        })}
      </div>

      <div className="bg-gray-100 dark:bg-gray-800 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          The Cortex Agents API at a Glance
        </h3>
        <div className="grid md:grid-cols-3 gap-4 text-sm">
          <div className="bg-white dark:bg-gray-900 rounded-lg p-4">
            <div className="text-2xl mb-2">📡</div>
            <h4 className="font-medium text-gray-900 dark:text-white">SSE Streaming</h4>
            <p className="text-gray-600 dark:text-gray-400">
              Real-time token streaming via Server-Sent Events
            </p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-lg p-4">
            <div className="text-2xl mb-2">🧵</div>
            <h4 className="font-medium text-gray-900 dark:text-white">Thread Management</h4>
            <p className="text-gray-600 dark:text-gray-400">
              Server-side conversation history via thread IDs
            </p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-lg p-4">
            <div className="text-2xl mb-2">🔧</div>
            <h4 className="font-medium text-gray-900 dark:text-white">Tool Orchestration</h4>
            <p className="text-gray-600 dark:text-gray-400">
              Combine Search, Analyst, and custom tools
            </p>
          </div>
        </div>
      </div>

      <div className="text-center text-sm text-gray-500 dark:text-gray-400">
        <p>
          Built for the{' '}
          <a 
            href="#" 
            className="text-blue-600 dark:text-blue-400 hover:underline"
          >
            Understanding the Cortex Agents API
          </a>
          {' '}article series.
        </p>
      </div>
    </div>
  );
}
