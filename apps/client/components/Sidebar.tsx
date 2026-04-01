'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const NAV_ITEMS = [
  { href: '/',              label: 'Dashboard',    icon: '⚡', color: 'text-yellow-400' },
  { href: '/deploy',        label: 'Deploy',       icon: '🚀', color: 'text-indigo-400' },
  { href: '/server-setup',  label: 'Server Setup', icon: '⚙️',  color: 'text-cyan-400'   },
  { href: '/cicd',          label: 'CI/CD',        icon: '🔄', color: 'text-green-400'  },
  { href: '/docker',        label: 'Docker',       icon: '🐳', color: 'text-blue-400'   },
  { href: '/monitoring',    label: 'Monitoring',   icon: '📊', color: 'text-orange-400' },
  { href: '/security',      label: 'Security',     icon: '🔐', color: 'text-red-400'    },
  { href: '/vps',           label: 'VPS Setup',    icon: '☁️',  color: 'text-purple-400' },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`
        flex flex-col bg-gray-900 border-r border-gray-800 transition-all duration-300
        ${collapsed ? 'w-16' : 'w-64'}
      `}
    >
      {/* Logo */}
      <div className="flex items-center justify-between px-4 py-5 border-b border-gray-800">
        {!collapsed && (
          <div className="animate-slide-in">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-base shadow-lg shadow-indigo-900/50">
                ⚙️
              </div>
              <div>
                <p className="text-sm font-bold text-white leading-tight">AIO DevOps</p>
                <p className="text-[10px] text-gray-500">Toolkit v1.0</p>
              </div>
            </div>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="btn-ghost btn-icon text-gray-500 hover:text-white ml-auto"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? '→' : '←'}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href ||
            (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={`nav-item group ${isActive ? 'active' : ''}`}
            >
              <span className={`text-lg nav-icon ${item.color} group-hover:scale-110`}>{item.icon}</span>
              {!collapsed && <span className="truncate">{item.label}</span>}
              {!collapsed && isActive && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse-glow" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      {!collapsed && (
        <div className="px-4 py-4 border-t border-gray-800">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs text-gray-500">API Connected</span>
          </div>
          <p className="text-[10px] text-gray-600 mt-1">localhost:3001</p>
        </div>
      )}
    </aside>
  );
}
