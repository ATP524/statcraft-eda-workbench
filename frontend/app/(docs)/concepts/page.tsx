'use client';

import { CodeBlock, TabbedCodeBlock } from '@/components/docs/CodeBlock';
import { ArrowRight, ArrowDown, Layers, Brain, Wrench, Search, Database, Sparkles, MessageSquare, Lightbulb, Eye, RotateCcw, CheckCircle } from 'lucide-react';
import Link from 'next/link';

export default function ConceptsPage() {
  return (
    <div className="space-y-8 pb-16 md:pb-0">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
          Core Concepts
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Understanding the fundamental building blocks of Cortex Agents.
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          What is a Cortex Agent?
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          A Cortex Agent is an AI-powered orchestrator that combines multiple capabilities
          to answer complex questions. Unlike a simple LLM call, agents can:
        </p>
        
        <div className="grid md:grid-cols-2 gap-4 mt-4">
          <div className="flex gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <Wrench className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white">Orchestrate Tools</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Combine Cortex Search (RAG), Cortex Analyst (Text-to-SQL), and custom tools
              </p>
            </div>
          </div>
          <div className="flex gap-3 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
            <Brain className="w-5 h-5 text-purple-600 dark:text-purple-400 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white">Plan & Execute</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Decide which tools to use based on the user's query
              </p>
            </div>
          </div>
          <div className="flex gap-3 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
            <Layers className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white">Maintain Context</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Remember previous messages in multi-turn conversations
              </p>
            </div>
          </div>
          <div className="flex gap-3 p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
            <Sparkles className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white">Generate Responses</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Use LLMs to produce natural language answers
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Agent Architecture
        </h2>
        
        <div className="p-6 bg-gray-50 dark:bg-gray-800/50 rounded-xl border-2 border-gray-200 dark:border-gray-700">
          <div className="text-center mb-4">
            <span className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Cortex Agent</span>
          </div>
          
          <div className="p-4 bg-purple-100 dark:bg-purple-900/30 rounded-lg border border-purple-300 dark:border-purple-700">
            <div className="flex items-center justify-center gap-3">
              <Brain className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              <div className="text-center">
                <h4 className="font-semibold text-purple-900 dark:text-purple-100">Orchestration LLM</h4>
                <p className="text-sm text-purple-700 dark:text-purple-300">claude-4-sonnet, llama-4-maverick, mistral-large2</p>
              </div>
            </div>
          </div>
          
          <div className="flex justify-center py-3">
            <ArrowDown className="w-6 h-6 text-gray-400" />
          </div>
          
          <div className="grid md:grid-cols-3 gap-3">
            <div className="p-4 bg-blue-100 dark:bg-blue-900/30 rounded-lg border border-blue-300 dark:border-blue-700 text-center">
              <Search className="w-5 h-5 text-blue-600 dark:text-blue-400 mx-auto mb-2" />
              <h4 className="font-semibold text-blue-900 dark:text-blue-100">Cortex Search</h4>
              <p className="text-xs text-blue-700 dark:text-blue-300">RAG / Vector Search</p>
            </div>
            
            <div className="p-4 bg-green-100 dark:bg-green-900/30 rounded-lg border border-green-300 dark:border-green-700 text-center">
              <Database className="w-5 h-5 text-green-600 dark:text-green-400 mx-auto mb-2" />
              <h4 className="font-semibold text-green-900 dark:text-green-100">Cortex Analyst</h4>
              <p className="text-xs text-green-700 dark:text-green-300">Text-to-SQL</p>
            </div>
            
            <div className="p-4 bg-amber-100 dark:bg-amber-900/30 rounded-lg border border-amber-300 dark:border-amber-700 text-center">
              <Wrench className="w-5 h-5 text-amber-600 dark:text-amber-400 mx-auto mb-2" />
              <h4 className="font-semibold text-amber-900 dark:text-amber-100">Custom Tools</h4>
              <p className="text-xs text-amber-700 dark:text-amber-300">UDF / Stored Proc</p>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          How Agents Reason
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Agents don't just call tools once—they iterate. The agent plans, executes, observes results, and decides whether to continue or respond.
        </p>
        
        <div className="space-y-2">
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <div className="flex items-center gap-3">
              <MessageSquare className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-blue-900 dark:text-blue-100">1. Receive Query</h4>
                <p className="text-sm text-blue-700 dark:text-blue-300">"What were our top-selling products last quarter?"</p>
              </div>
            </div>
          </div>
          
          <div className="flex justify-center py-1">
            <ArrowDown className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
            <div className="flex items-center gap-3">
              <Lightbulb className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-amber-900 dark:text-amber-100">2. Plan</h4>
                <p className="text-sm text-amber-700 dark:text-amber-300">"This is a data question → I should use Cortex Analyst to query sales data"</p>
              </div>
            </div>
          </div>
          
          <div className="flex justify-center py-1">
            <ArrowDown className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
            <div className="flex items-center gap-3">
              <Wrench className="w-5 h-5 text-purple-600 dark:text-purple-400 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-purple-900 dark:text-purple-100">3. Execute Tool</h4>
                <p className="text-sm text-purple-700 dark:text-purple-300">Calls <code className="bg-purple-200 dark:bg-purple-800 px-1 rounded">cortex_analyst</code> → generates and runs SQL</p>
              </div>
            </div>
          </div>
          
          <div className="flex justify-center py-1">
            <ArrowDown className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="p-4 bg-cyan-50 dark:bg-cyan-900/20 rounded-lg border border-cyan-200 dark:border-cyan-800">
            <div className="flex items-center gap-3">
              <Eye className="w-5 h-5 text-cyan-600 dark:text-cyan-400 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-cyan-900 dark:text-cyan-100">4. Observe Result</h4>
                <p className="text-sm text-cyan-700 dark:text-cyan-300">Reviews tool output: "Got sales data for Q4. Do I need more info?"</p>
              </div>
            </div>
          </div>
          
          <div className="flex justify-center py-1">
            <ArrowDown className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="grid md:grid-cols-2 gap-3">
            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0" />
                <div>
                  <h4 className="font-semibold text-green-900 dark:text-green-100">5a. Respond</h4>
                  <p className="text-sm text-green-700 dark:text-green-300">"I have enough info → generate final answer"</p>
                </div>
              </div>
            </div>
            
            <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-200 dark:border-orange-800">
              <div className="flex items-center gap-3">
                <RotateCcw className="w-5 h-5 text-orange-600 dark:text-orange-400 flex-shrink-0" />
                <div>
                  <h4 className="font-semibold text-orange-900 dark:text-orange-100">5b. Loop Back</h4>
                  <p className="text-sm text-orange-700 dark:text-orange-300">"Need more data → call another tool"</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Creating an Agent
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Agents are created in Snowflake using SQL. Here's a complete example:
        </p>
        
        <CodeBlock
          language="bash"
          title="Create Agent SQL"
          showLineNumbers
          code={`CREATE OR REPLACE CORTEX AGENT my_database.my_schema.my_agent
  COMMENT = 'My helpful agent'
  FROM SPECIFICATION $$
{
  "models": {
    "orchestration": "claude-4-sonnet"
  },
  "instructions": {
    "system": "You are a helpful assistant.",
    "orchestration": "Use search for document questions, analyst for data queries."
  },
  "tools": [
    {
      "tool_spec": {
        "type": "cortex_search",
        "name": "doc_search",
        "description": "Search documentation"
      }
    },
    {
      "tool_spec": {
        "type": "cortex_analyst_text_to_sql",
        "name": "data_analyst",
        "description": "Query structured data"
      }
    }
  ],
  "tool_resources": {
    "doc_search": {
      "name": "my_db.my_schema.my_search_service",
      "max_results": 10
    },
    "data_analyst": {
      "semantic_view": "my_db.my_schema.my_semantic_view"
    }
  }
}
$$;`}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Tool Types
        </h2>
        
        <div className="space-y-4">
          <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3 bg-blue-50 dark:bg-blue-900/20 border-b border-gray-200 dark:border-gray-700">
              <Search className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <h3 className="font-semibold text-gray-900 dark:text-white">Cortex Search (RAG)</h3>
            </div>
            <div className="p-4 space-y-2">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Retrieves information from unstructured data using vector search.
              </p>
              <CodeBlock
                language="json"
                code={`{
  "tool_spec": {
    "type": "cortex_search",
    "name": "my_search",
    "description": "Search product documentation"
  }
}`}
              />
            </div>
          </div>

          <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3 bg-green-50 dark:bg-green-900/20 border-b border-gray-200 dark:border-gray-700">
              <Database className="w-5 h-5 text-green-600 dark:text-green-400" />
              <h3 className="font-semibold text-gray-900 dark:text-white">Cortex Analyst (Text-to-SQL)</h3>
            </div>
            <div className="p-4 space-y-2">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Converts natural language to SQL and executes queries.
              </p>
              <CodeBlock
                language="json"
                code={`{
  "tool_spec": {
    "type": "cortex_analyst_text_to_sql",
    "name": "my_analyst",
    "description": "Query sales data"
  }
}`}
              />
            </div>
          </div>

          <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3 bg-purple-50 dark:bg-purple-900/20 border-b border-gray-200 dark:border-gray-700">
              <Wrench className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              <h3 className="font-semibold text-gray-900 dark:text-white">Custom Tools (Generic)</h3>
            </div>
            <div className="p-4 space-y-2">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Calls user-defined functions or stored procedures.
              </p>
              <CodeBlock
                language="json"
                code={`{
  "tool_spec": {
    "type": "generic",
    "name": "web_search",
    "description": "Search the web",
    "input_schema": {
      "type": "object",
      "properties": {
        "query": {"type": "string"}
      },
      "required": ["query"]
    }
  }
}`}
              />
            </div>
          </div>
        </div>
      </section>

      <div className="flex justify-end pt-4">
        <Link
          href="/api-reference"
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          Next: API Reference
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
