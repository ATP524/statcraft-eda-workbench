/**
 * Documentation Page
 * 
 * Fetches and displays API documentation from markdown files.
 */

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, BookOpen, Zap, MessageSquare, ChevronRight, Loader2 } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

interface DocInfo {
  slug: string;
  filename: string;
}

interface DocContent {
  slug: string;
  title: string;
  content: string;
}

const iconMap: Record<string, typeof BookOpen> = {
  '01-concepts': BookOpen,
  '02-sse-streaming': Zap,
  '03-multi-turn': MessageSquare,
};

export default function DocsPage() {
  const [docList, setDocList] = useState<DocInfo[]>([]);
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [activeDoc, setActiveDoc] = useState<DocContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchDocs() {
      try {
        const res = await fetch(`${API_URL}/api/docs`);
        if (!res.ok) throw new Error('Failed to fetch docs list');
        const docs: DocInfo[] = await res.json();
        setDocList(docs);
        if (docs.length > 0) {
          setActiveSlug(docs[0].slug);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load docs');
      } finally {
        setLoading(false);
      }
    }
    fetchDocs();
  }, []);

  useEffect(() => {
    if (!activeSlug) return;
    
    async function fetchDoc() {
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/api/docs/${activeSlug}`);
        if (!res.ok) throw new Error(`Failed to fetch doc: ${activeSlug}`);
        const doc: DocContent = await res.json();
        setActiveDoc(doc);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load doc');
      } finally {
        setLoading(false);
      }
    }
    fetchDoc();
  }, [activeSlug]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Back to Chat</span>
              </Link>
            </div>
            <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
              Cortex Agents API Documentation
            </h1>
            <div className="w-32" />
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && !activeDoc ? (
          <div className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 p-4 rounded-lg">
            {error}
          </div>
        ) : (
          <div className="flex gap-8">
            {/* Sidebar Navigation */}
            <nav className="w-64 flex-shrink-0">
              <div className="sticky top-24 space-y-2">
                {docList.map((doc) => {
                  const Icon = iconMap[doc.slug] || BookOpen;
                  const isActive = activeSlug === doc.slug;
                  
                  return (
                    <button
                      key={doc.slug}
                      onClick={() => setActiveSlug(doc.slug)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left ${
                        isActive
                          ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                          : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${isActive ? 'text-blue-600 dark:text-blue-400' : ''}`} />
                      <span className="font-medium text-sm">{doc.slug.replace(/-/g, ' ')}</span>
                      {isActive && <ChevronRight className="w-4 h-4 ml-auto" />}
                    </button>
                  );
                })}
              </div>
            </nav>

            {/* Content */}
            <main className="flex-1 min-w-0">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-8">
                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                  </div>
                ) : activeDoc ? (
                  <div className="prose prose-lg dark:prose-invert max-w-none prose-pre:bg-gray-900 prose-pre:text-gray-100 prose-code:text-blue-600 dark:prose-code:text-blue-400">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        code({ className, children, ...props }) {
                          const isInline = !className;
                          return isInline ? (
                            <code
                              className="bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded text-sm font-mono"
                              {...props}
                            >
                              {children}
                            </code>
                          ) : (
                            <code
                              className="block bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm font-mono"
                              {...props}
                            >
                              {children}
                            </code>
                          );
                        },
                        table({ children }) {
                          return (
                            <div className="max-h-96 overflow-auto rounded-lg border border-gray-200 dark:border-gray-700">
                              <table className="w-full min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                {children}
                              </table>
                            </div>
                          );
                        },
                        thead({ children }) {
                          return (
                            <thead className="sticky top-0 z-10">
                              {children}
                            </thead>
                          );
                        },
                        th({ children }) {
                          return (
                            <th className="px-4 py-2 text-left text-sm font-semibold text-gray-900 dark:text-white bg-gray-100 dark:bg-gray-800">
                              {children}
                            </th>
                          );
                        },
                        td({ children }) {
                          return (
                            <td className="px-4 py-2 text-sm text-gray-700 dark:text-gray-300 border-t border-gray-100 dark:border-gray-700">
                              {children}
                            </td>
                          );
                        },
                      }}
                    >
                      {activeDoc.content}
                    </ReactMarkdown>
                  </div>
                ) : null}
              </div>
            </main>
          </div>
        )}
      </div>
    </div>
  );
}
