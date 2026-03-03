'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ThumbsUp, ThumbsDown, ExternalLink, Copy, Check } from 'lucide-react';
import { TabbedCodeBlock } from '@/components/docs/CodeBlock';

type FeedbackType = 'agent' | 'request';

export default function FeedbackPage() {
  const [feedbackType, setFeedbackType] = useState<FeedbackType>('request');
  const [copied, setCopied] = useState<string | null>(null);

  const handleCopy = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const agentFeedbackBody = `{
  "categories": [
    "Something worked well"
  ],
  "feedback_message": "this is fantastic!",
  "positive": true
}`;

  const requestFeedbackBody = `{
  "orig_request_id": "aa123456-789a-a1-2a34-a1a234a56789",
  "categories": [
    "Something worked well"
  ],
  "feedback_message": "this is fantastic!",
  "positive": true
}`;

  const negativeFeedbackBody = `{
  "orig_request_id": "aa123456-789a-a1-2a34-a1a234a56789",
  "thread_id": 12345,
  "categories": [
    "Incorrect information",
    "Missing context"
  ],
  "feedback_message": "The response didn't address my question about pricing.",
  "positive": false
}`;

  const responseBody = `{
  "status": "Feedback submitted successfully"
}`;

  return (
    <div className="max-w-4xl mx-auto">
      <Link 
        href="/api-reference/threads" 
        className="inline-flex items-center text-sm text-gray-600 dark:text-gray-400 hover:text-blue-500 mb-6"
      >
        <ChevronLeft className="w-4 h-4 mr-1" />
        Back to threads
      </Link>

      <div className="flex items-center gap-3 mb-4">
        <span className="px-3 py-1 text-sm font-mono font-semibold rounded bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
          POST
        </span>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          feedback
        </h1>
      </div>

      <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
        Collect feedback about Cortex Agent responses from end users.
      </p>

      <div className="flex items-center gap-2 mb-8">
        <a
          href="https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents-feedback-rest-api"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm text-blue-500 hover:text-blue-600"
        >
          <ExternalLink className="w-4 h-4" />
          Official Documentation
        </a>
      </div>

      {/* Endpoint */}
      <section className="mb-10">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Endpoint</h2>
        <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4 font-mono text-sm flex items-center justify-between">
          <code className="text-gray-800 dark:text-gray-200">
            <span className="text-green-600 dark:text-green-400">POST</span>{' '}
            /api/v2/databases/{'{database}'}/schemas/{'{schema}'}/agents/{'{name}'}:feedback
          </code>
          <button
            onClick={() => handleCopy('/api/v2/databases/{database}/schemas/{schema}/agents/{name}:feedback', 'endpoint')}
            className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
          >
            {copied === 'endpoint' ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </section>

      {/* Feedback Type Selector */}
      <section className="mb-10">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Feedback Type</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          You can submit feedback at two levels:
        </p>
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => setFeedbackType('agent')}
            className={`p-4 rounded-lg border-2 text-left transition-all ${
              feedbackType === 'agent'
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
            }`}
          >
            <div className="flex items-center gap-2 mb-2">
              <ThumbsUp className="w-5 h-5 text-blue-500" />
              <span className="font-semibold text-gray-900 dark:text-white">Agent-level</span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              General feedback about the agent itself, without referencing a specific response.
            </p>
          </button>
          <button
            onClick={() => setFeedbackType('request')}
            className={`p-4 rounded-lg border-2 text-left transition-all ${
              feedbackType === 'request'
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
            }`}
          >
            <div className="flex items-center gap-2 mb-2">
              <ThumbsDown className="w-5 h-5 text-purple-500" />
              <span className="font-semibold text-gray-900 dark:text-white">Request-level</span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Feedback tied to a specific agent response via <code className="text-xs bg-gray-200 dark:bg-gray-700 px-1 rounded">orig_request_id</code>.
            </p>
          </button>
        </div>
      </section>

      {/* Path Parameters */}
      <section className="mb-10">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Path Parameters</h2>
        <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Parameter</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Required</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Description</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
              <tr>
                <td className="px-4 py-3 text-sm font-mono text-gray-900 dark:text-white">database</td>
                <td className="px-4 py-3 text-sm"><span className="px-2 py-0.5 text-xs rounded bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">Required</span></td>
                <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">Database containing the agent</td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-sm font-mono text-gray-900 dark:text-white">schema</td>
                <td className="px-4 py-3 text-sm"><span className="px-2 py-0.5 text-xs rounded bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">Required</span></td>
                <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">Schema containing the agent</td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-sm font-mono text-gray-900 dark:text-white">name</td>
                <td className="px-4 py-3 text-sm"><span className="px-2 py-0.5 text-xs rounded bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">Required</span></td>
                <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">Identifier for the agent</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Request Body */}
      <section className="mb-10">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Request Body</h2>
        <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Field</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Type</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Description</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
              <tr className={feedbackType === 'request' ? 'bg-blue-50 dark:bg-blue-900/10' : ''}>
                <td className="px-4 py-3 text-sm font-mono text-gray-900 dark:text-white">orig_request_id</td>
                <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">string</td>
                <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                  Request ID for the message associated with the feedback. If not set, feedback is logged for the agent itself.
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-sm font-mono text-gray-900 dark:text-white">positive</td>
                <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">boolean</td>
                <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                  Whether the response was good (<code className="text-xs bg-green-100 dark:bg-green-900/30 px-1 rounded text-green-700 dark:text-green-400">true</code>) or bad (<code className="text-xs bg-red-100 dark:bg-red-900/30 px-1 rounded text-red-700 dark:text-red-400">false</code>)
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-sm font-mono text-gray-900 dark:text-white">feedback_message</td>
                <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">string</td>
                <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">Detailed feedback text from the user</td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-sm font-mono text-gray-900 dark:text-white">categories</td>
                <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">array of strings</td>
                <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">List of feedback categories (e.g., &quot;Something worked well&quot;, &quot;Incorrect information&quot;)</td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-sm font-mono text-gray-900 dark:text-white">thread_id</td>
                <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">integer</td>
                <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">The ID of the thread (if using threads API)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Example Request */}
      <section className="mb-10">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Example Request</h2>
        
        {feedbackType === 'agent' ? (
          <div>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Agent-level feedback (no <code className="text-xs bg-gray-200 dark:bg-gray-700 px-1 rounded">orig_request_id</code>):
            </p>
            <TabbedCodeBlock
              title="Agent-level Feedback"
              tabs={[
                { label: 'JSON', language: 'json', code: agentFeedbackBody },
              ]}
            />
          </div>
        ) : (
          <div>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Request-level feedback with <code className="text-xs bg-gray-200 dark:bg-gray-700 px-1 rounded">orig_request_id</code>:
            </p>
            <TabbedCodeBlock
              title="Positive Feedback"
              tabs={[
                { label: 'JSON', language: 'json', code: requestFeedbackBody },
              ]}
            />
            <TabbedCodeBlock
              title="Negative Feedback (with thread)"
              tabs={[
                { label: 'JSON', language: 'json', code: negativeFeedbackBody },
              ]}
            />
          </div>
        )}
      </section>

      {/* Response */}
      <section className="mb-10">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Response</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          A successful response returns a confirmation message:
        </p>
        <TabbedCodeBlock
          title="Success Response"
          tabs={[
            { label: 'JSON', language: 'json', code: responseBody },
          ]}
        />
      </section>

      {/* Response Headers */}
      <section className="mb-10">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Response Headers</h2>
        <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Header</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Description</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
              <tr>
                <td className="px-4 py-3 text-sm font-mono text-gray-900 dark:text-white">X-Snowflake-Request-ID</td>
                <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">Unique ID of the API request</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* View Feedback */}
      <section className="mb-10 p-6 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">Viewing Feedback</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          To query and analyze feedback events, see the official documentation on monitoring Cortex Agents:
        </p>
        <a
          href="https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents-monitor.html#label-cortex-agents-view-feedback"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-blue-600 dark:text-blue-400 hover:underline"
        >
          <ExternalLink className="w-4 h-4" />
          View feedback provided by users
        </a>
      </section>

      {/* Navigation */}
      <div className="flex justify-between items-center pt-8 border-t border-gray-200 dark:border-gray-700">
        <Link
          href="/api-reference/threads"
          className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-blue-500"
        >
          <ChevronLeft className="w-4 h-4" />
          Previous: threads
        </Link>
        <Link
          href="/sse-streaming"
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          Next: SSE Streaming
          <ChevronLeft className="w-4 h-4 rotate-180" />
        </Link>
      </div>
    </div>
  );
}
