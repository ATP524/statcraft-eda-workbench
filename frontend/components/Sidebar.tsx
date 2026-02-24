/**
 * Sidebar Component
 * 
 * Collapsible sidebar for conversation history.
 * Features smooth CSS transitions for open/close animation.
 */

'use client';

import { useState, useEffect, ReactNode } from 'react';
import { PanelLeftClose, PanelLeft } from 'lucide-react';

interface SidebarProps {
  children: ReactNode;
  isOpen: boolean;
  onToggle: () => void;
}

export function Sidebar({ children, isOpen, onToggle }: SidebarProps) {
  return (
    <>
      {/* Toggle button - always visible */}
      <button
        onClick={onToggle}
        className="fixed top-4 left-4 z-50 p-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        title={isOpen ? 'Close sidebar' : 'Open sidebar'}
      >
        {isOpen ? (
          <PanelLeftClose className="w-5 h-5 text-gray-600 dark:text-gray-300" />
        ) : (
          <PanelLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
        )}
      </button>

      {/* Sidebar container */}
      <aside
        className={`
          fixed top-0 left-0 h-full bg-gray-50 dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700
          transition-all duration-300 ease-in-out z-40 overflow-hidden
          ${isOpen ? 'w-72' : 'w-0'}
        `}
      >
        <div className="w-72 h-full flex flex-col pt-16">
          {children}
        </div>
      </aside>

      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-30 lg:hidden"
          onClick={onToggle}
        />
      )}
    </>
  );
}

interface SidebarHeaderProps {
  children: ReactNode;
}

export function SidebarHeader({ children }: SidebarHeaderProps) {
  return (
    <div className="flex-shrink-0 px-4 py-3 border-b border-gray-200 dark:border-gray-700">
      {children}
    </div>
  );
}

interface SidebarContentProps {
  children: ReactNode;
}

export function SidebarContent({ children }: SidebarContentProps) {
  return (
    <div className="flex-1 overflow-y-auto">
      {children}
    </div>
  );
}
