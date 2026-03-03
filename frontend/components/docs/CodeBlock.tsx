'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CodeBlockProps {
  code: string;
  language?: 'typescript' | 'python' | 'json' | 'bash' | 'http';
  title?: string;
  showLineNumbers?: boolean;
}

const languageColors: Record<string, { bg: string; text: string; label: string }> = {
  typescript: { bg: 'bg-blue-500', text: 'text-white', label: 'TypeScript' },
  python: { bg: 'bg-yellow-500', text: 'text-black', label: 'Python' },
  json: { bg: 'bg-green-500', text: 'text-white', label: 'JSON' },
  bash: { bg: 'bg-gray-500', text: 'text-white', label: 'Bash' },
  http: { bg: 'bg-purple-500', text: 'text-white', label: 'HTTP' },
};

export function CodeBlock({ code, language = 'typescript', title, showLineNumbers = false }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code.trim());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lines = code.trim().split('\n');
  const langConfig = languageColors[language];

  return (
    <div className="rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 my-4">
      {(title || language) && (
        <div className="flex items-center justify-between px-4 py-2 bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            {language && (
              <span className={`px-2 py-0.5 text-xs font-medium rounded ${langConfig.bg} ${langConfig.text}`}>
                {langConfig.label}
              </span>
            )}
            {title && (
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {title}
              </span>
            )}
          </div>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-2 py-1 text-xs text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-green-500" />
                <span className="text-green-500">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      )}
      <div className="bg-gray-900 overflow-x-auto">
        <pre className="p-4 text-sm leading-relaxed">
          <code className="text-gray-100">
            {showLineNumbers ? (
              lines.map((line, i) => (
                <div key={i} className="flex">
                  <span className="select-none text-gray-500 w-8 flex-shrink-0 text-right pr-4">
                    {i + 1}
                  </span>
                  <span>{line}</span>
                </div>
              ))
            ) : (
              code.trim()
            )}
          </code>
        </pre>
      </div>
    </div>
  );
}

interface TabbedCodeBlockProps {
  tabs: {
    label: string;
    language: 'typescript' | 'python' | 'json' | 'bash' | 'http';
    code: string;
  }[];
  title?: string;
}

export function TabbedCodeBlock({ tabs, title }: TabbedCodeBlockProps) {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <div className="rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 my-4">
      <div className="flex items-center justify-between px-4 py-2 bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-1">
          {title && (
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 mr-4">
              {title}
            </span>
          )}
          {tabs.map((tab, i) => (
            <button
              key={i}
              onClick={() => setActiveTab(i)}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                activeTab === i
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <CopyButton code={tabs[activeTab].code} />
      </div>
      <div className="bg-gray-900 overflow-x-auto">
        <pre className="p-4 text-sm leading-relaxed">
          <code className="text-gray-100">{tabs[activeTab].code.trim()}</code>
        </pre>
      </div>
    </div>
  );
}

function CopyButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code.trim());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1.5 px-2 py-1 text-xs text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5 text-green-500" />
          <span className="text-green-500">Copied!</span>
        </>
      ) : (
        <>
          <Copy className="w-3.5 h-3.5" />
          <span>Copy</span>
        </>
      )}
    </button>
  );
}
