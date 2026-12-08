'use client';

import { Sun, Moon } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';

export default function ThemeToggle({ className = '', showLabel = false }) {
  const { isDark, mounted, toggleTheme } = useTheme();
  const actionLabel = mounted
    ? (isDark ? 'Switch to light theme' : 'Switch to dark theme')
    : 'Toggle color theme';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`theme-toggle ${className}`.trim()}
      aria-label={actionLabel}
      title={actionLabel}
    >
      <span className="theme-toggle-icon theme-toggle-sun" aria-hidden="true">
        <Sun size={18} />
      </span>
      <span className="theme-toggle-icon theme-toggle-moon" aria-hidden="true">
        <Moon size={18} />
      </span>
      {showLabel && (
        <span className="theme-toggle-label">
          {mounted ? (isDark ? 'Light Mode' : 'Dark Mode') : 'Theme'}
        </span>
      )}
    </button>
  );
}
