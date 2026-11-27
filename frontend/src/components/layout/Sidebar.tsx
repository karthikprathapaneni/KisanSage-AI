import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Stethoscope,
  ShieldAlert,
  CloudSun,
  Lightbulb,
  Mic,
  Trees,
  History,
  BookOpen,
  FileText,
  FlaskConical,
  Settings,
  X,
  Sprout
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { t, isDemoMode } = useApp();

  const navItems = [
    { to: '/', label: t('nav_dashboard'), icon: LayoutDashboard },
    { to: '/crop-doctor', label: t('nav_crop_doctor'), icon: Stethoscope, badge: 'AI' },
    { to: '/risk-intelligence', label: t('nav_risk_intel'), icon: ShieldAlert },
    { to: '/weather', label: t('nav_weather'), icon: CloudSun },
    { to: '/advisory', label: t('nav_advisory'), icon: Lightbulb },
    { to: '/assistant', label: t('nav_assistant'), icon: Mic, highlight: true },
    { to: '/my-farm', label: t('nav_my_farm'), icon: Trees },
    { to: '/monitoring', label: t('nav_monitoring'), icon: History },
    { to: '/knowledge', label: t('nav_knowledge'), icon: BookOpen },
    { to: '/reports', label: t('nav_reports'), icon: FileText },
    { to: '/examiner', label: t('nav_examiner'), icon: FlaskConical, badge: 'Eval' },
    { to: '/settings', label: t('nav_settings'), icon: Settings }
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-white border-r border-cream-200 transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-20 items-center justify-between px-6 border-b border-cream-200 bg-cream-50/50">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-800 text-white shadow-md shadow-forest-900/20">
              <Sprout className="h-6 w-6 text-forest-300" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-lg tracking-tight text-forest-950 font-serif">KisanSage AI</span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-forest-100 text-forest-800 uppercase tracking-wider">v1.0</span>
              </div>
              <p className="text-xs text-slate-500 font-medium truncate max-w-[140px]">Precision Agriculture</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Demo Mode Notice if Active */}
        {isDemoMode && (
          <div className="mx-4 mt-3 rounded-lg bg-amber-50 border border-amber-200 p-2.5 text-center">
            <span className="text-[11px] font-bold text-amber-800 tracking-wide">
              {t('demo_mode_active')}
            </span>
          </div>
        )}

        {/* Nav Links */}
        <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-forest-800 text-white font-semibold shadow-sm shadow-forest-900/10'
                      : 'text-slate-600 hover:bg-cream-100 hover:text-forest-900'
                  } ${item.highlight && !isActive ? 'border border-forest-200 bg-forest-50/50 text-forest-800' : ''}`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-forest-700/20 text-forest-900 group-hover:bg-forest-700/30">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Profile / Quick Info */}
        <div className="p-4 border-t border-cream-200 bg-cream-50/70">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>External Evaluation Ready</span>
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>
        </div>
      </aside>
    </>
  );
};
