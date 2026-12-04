'use client';

import { Suspense, useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  LayoutDashboard,
  Database,
  TableProperties,
  ShieldAlert,
  ShieldCheck,
  Users,
  BarChart3,
  Globe,
  LogOut,
  Sun,
  Moon,
  Edit3,
  Check,
  Star,
} from 'lucide-react';
import { useTheme } from './theme-provider';
import { OrbisSymbol } from './orbis-logo';

export interface AdminUserSummary {
  id: string;
  email: string;
  name: string;
  role: 'super_admin' | 'admin';
}

interface AdminSidebarProps {
  adminUser?: AdminUserSummary | null;
  onLogout?: () => void;
}

function SidebarNavLinks() {
  const searchParams = useSearchParams();
  const currentTab = searchParams.get('tab') || 'overview';

  const navItems = [
    {
      id: 'overview',
      label: 'Overview & Analytics',
      href: '/admin?tab=overview',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      id: 'leads',
      label: 'Student Leads (CRM)',
      href: '/admin?tab=leads',
      icon: <Users className="w-4 h-4" />,
    },
    {
      id: 'analytics',
      label: 'Market Intelligence',
      href: '/admin?tab=analytics',
      icon: <BarChart3 className="w-4 h-4" />,
    },
    {
      id: 'priority',
      label: 'Priority Universities',
      href: '/admin?tab=priority',
      icon: <Star className="w-4 h-4" />,
    },
    {
      id: 'rules',
      label: 'Country & Language Rules',
      href: '/admin?tab=rules',
      icon: <ShieldAlert className="w-4 h-4" />,
    },
    {
      id: 'ingestion',
      label: 'Excel, PDF & Web Sync',
      href: '/admin?tab=ingestion',
      icon: <Database className="w-4 h-4" />,
    },
    {
      id: 'courses',
      label: 'Course Manager',
      href: '/admin?tab=courses',
      icon: <TableProperties className="w-4 h-4" />,
    },
    {
      id: 'security',
      label: 'Security & Accounts',
      href: '/admin?tab=security',
      icon: <ShieldCheck className="w-4 h-4" />,
    },
  ];

  return (
    <div className="space-y-1">
      <span className="text-[11px] font-medium uppercase tracking-wider text-[#86868B] px-3 block mb-1.5">
        Workspace
      </span>
      {navItems.map((item) => {
        const isActive = currentTab === item.id;
        return (
          <Link
            key={item.id}
            href={item.href}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] transition-colors ${
              isActive
                ? 'font-semibold text-[#0071E3] dark:text-[#2997FF] bg-[#0071E3]/10 dark:bg-[#2997FF]/15'
                : 'font-normal text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-white hover:bg-[#F5F5F7] dark:hover:bg-[#2C2C2E]'
            }`}
          >
            <span className={isActive ? 'text-[#0071E3] dark:text-[#2997FF]' : 'text-[#86868B]'}>
              {item.icon}
            </span>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </div>
  );
}

export default function AdminSidebar({ adminUser, onLogout }: AdminSidebarProps) {
  const {
    theme,
    toggleTheme,
    brandName,
    setBrandName,
    requireStudentLeadGate,
    setRequireStudentLeadGate,
  } = useTheme();
  const [isEditingBrand, setIsEditingBrand] = useState<boolean>(false);
  const [tempBrand, setTempBrand] = useState<string>(brandName);
  const [togglingGate, setTogglingGate] = useState<boolean>(false);
  const [savedToast, setSavedToast] = useState<'idle' | 'saved' | 'error'>('idle');

  const handleToggleLeadGate = async () => {
    if (togglingGate) return;
    setTogglingGate(true);
    const ok = await setRequireStudentLeadGate(!requireStudentLeadGate);
    setSavedToast(ok ? 'saved' : 'error');
    setTimeout(() => setSavedToast('idle'), 3000);
    setTogglingGate(false);
  };

  const initials =
    (adminUser?.name || 'AD')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('') || 'AD';

  useEffect(() => {
    setTempBrand(brandName);
  }, [brandName]);

  const saveBrand = async () => {
    if (tempBrand.trim()) {
      const ok = await setBrandName(tempBrand.trim());
      setSavedToast(ok ? 'saved' : 'error');
      setTimeout(() => setSavedToast('idle'), 3000);
    }
    setIsEditingBrand(false);
  };

  return (
    <aside className="w-64 bg-white dark:bg-[#1C1C1E] border-r border-black/[0.06] dark:border-white/10 min-h-screen hidden lg:flex flex-col justify-between p-4 sticky top-0 transition-colors">
      <div className="space-y-6">
        {/* Brand Header */}
        <div className="flex items-center justify-between px-2 pt-1">
          <div className="min-w-0 flex-1">
            {isEditingBrand ? (
              <div className="flex items-center gap-1">
                <input
                  type="text"
                  value={tempBrand}
                  onChange={(e) => setTempBrand(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && saveBrand()}
                  className="w-full bg-[#F5F5F7] dark:bg-[#2C2C2E] rounded-lg px-2 py-1 text-xs text-[#1D1D1F] dark:text-white font-semibold focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30"
                  autoFocus
                />
                <button
                  onClick={saveBrand}
                  className="p-1 text-[#1D7A39] cursor-pointer"
                  title="Save name"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div
                className="flex items-center gap-1.5 group cursor-pointer"
                onClick={() => setIsEditingBrand(true)}
                title="Click to rename portal"
              >
                <OrbisSymbol size={22} variant="adaptive" />
                <span className="font-semibold text-[15px] tracking-[-0.02em] text-[#1D1D1F] dark:text-[#F5F5F7] truncate">
                  {brandName}
                </span>
                <Edit3 className="w-3 h-3 text-[#86868B] opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
              </div>
            )}
            <div className="flex items-center gap-2">
              <p className="text-[11px] text-[#6E6E73] dark:text-[#86868B]">
                Admin Control Center
              </p>
              {savedToast === 'saved' && (
                <span className="text-[10px] font-medium text-[#1D7A39] dark:text-[#34C759] inline-flex items-center gap-0.5">
                  <Check className="w-2.5 h-2.5" /> Saved
                </span>
              )}
              {savedToast === 'error' && (
                <span className="text-[10px] font-medium text-[#FF3B30]">
                  Save failed
                </span>
              )}
            </div>
          </div>

            <button
              onClick={toggleTheme}
              className="p-2 rounded-full text-[#6E6E73] dark:text-[#A1A1A6] hover:bg-[#F5F5F7] dark:hover:bg-[#2C2C2E] transition-colors cursor-pointer ml-1"
              title={`Theme: ${theme === 'sterling' ? 'Sterling' : theme === 'dark' ? 'Dark' : 'Light'} (click to switch)`}
              aria-label={`Current theme ${theme}. Click to switch theme`}
            >
              {theme === 'dark' ? (
                <Moon className="w-4 h-4" />
              ) : theme === 'sterling' ? (
                <span className="inline-flex w-4 h-4 rounded-full bg-[#FFCC00] ring-2 ring-[#111111]/25" />
              ) : (
                <Sun className="w-4 h-4" />
              )}
            </button>
        </div>

        {/* Workspace Navigation */}
        <Suspense fallback={<div className="text-xs text-[#86868B] px-3">Loading menu...</div>}>
          <SidebarNavLinks />
        </Suspense>

        {/* Student Lead Gate Quick Toggle */}
        <div className="pt-3 border-t border-black/[0.06] dark:border-white/10 space-y-2">
          <div className="p-2.5 rounded-2xl bg-[#F5F5F7] dark:bg-[#2C2C2E] flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[12px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] block">
                Student Lead Gate
              </span>
              <span
                className={`text-[10px] font-medium block ${
                  requireStudentLeadGate
                    ? 'text-[#0066CC] dark:text-[#2997FF]'
                    : 'text-[#1D7A39] dark:text-[#34C759]'
                }`}
              >
                {requireStudentLeadGate ? 'ON · Mobile No. Req.' : 'OFF · Open Access'}
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={requireStudentLeadGate}
              aria-label="Toggle student mobile lead gate"
              disabled={togglingGate}
              onClick={handleToggleLeadGate}
              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer disabled:opacity-50 ${
                requireStudentLeadGate
                  ? 'bg-[#0071E3]'
                  : 'bg-[#D2D2D7] dark:bg-[#48484A]'
              }`}
              title={
                requireStudentLeadGate
                  ? 'Click to turn OFF student login/mobile gate'
                  : 'Click to turn ON student login/mobile gate'
              }
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                  requireStudentLeadGate ? 'translate-x-4' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Public Website Direct Link */}
        <div className="pt-1">
          <Link
            href="/"
            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-[#0071E3] dark:text-[#2997FF] hover:bg-[#0071E3]/10 transition-colors"
          >
            <Globe className="w-4 h-4" />
            <span>Open Live Website</span>
          </Link>
        </div>
      </div>

      {/* Footer Controls */}
      <div className="pt-4 border-t border-black/[0.06] dark:border-white/10 space-y-2.5">
        <div className="p-2.5 rounded-2xl bg-[#F5F5F7] dark:bg-[#2C2C2E] flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#1D1D1F] dark:bg-[#F5F5F7] text-white dark:text-[#1D1D1F] flex items-center justify-center font-semibold text-[11px] shrink-0">
            {initials}
          </div>
          <div className="text-[11px] leading-tight min-w-0 flex-1">
            <span className="text-[#1D1D1F] dark:text-white font-semibold block truncate">
              {adminUser?.name || 'Admin'}
            </span>
            <span className="text-[#6E6E73] dark:text-[#A1A1A6] text-[10px] block truncate">
              {adminUser?.email || 'Verified Session'}
            </span>
            <span className="text-[#1D7A39] dark:text-[#34C759] text-[10px] font-medium inline-flex items-center gap-1 mt-0.5">
              {adminUser?.role === 'super_admin' ? 'Super Admin' : 'Admin'} · 2FA Active
            </span>
          </div>
        </div>
        {onLogout && (
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-full text-xs font-medium text-[#C41E1E] dark:text-[#FF3B30] bg-[#FFEBE9] hover:bg-[#FFDCD9] dark:bg-[#FF3B30]/15 dark:hover:bg-[#FF3B30]/25 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        )}
      </div>
    </aside>
  );
}
