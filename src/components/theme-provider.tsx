'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export type Theme = 'light' | 'dark' | 'sterling';

function isValidTheme(val: unknown): val is Theme {
  return val === 'light' || val === 'dark' || val === 'sterling';
}

interface ThemeContextType {
  theme: Theme;
  setTheme: (next: Theme) => void;
  toggleTheme: () => void;
  defaultTheme: Theme;
  setDefaultTheme: (next: Theme) => Promise<boolean>;
  brandName: string;
  setBrandName: (name: string) => Promise<boolean>;
  requireStudentLeadGate: boolean;
  setRequireStudentLeadGate: (enabled: boolean) => Promise<boolean>;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'sterling',
  setTheme: () => {},
  toggleTheme: () => {},
  defaultTheme: 'sterling',
  setDefaultTheme: async () => false,
  brandName: 'Orbis',
  setBrandName: async () => false,
  requireStudentLeadGate: false,
  setRequireStudentLeadGate: async () => false,
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('sterling');
  const [defaultTheme, setDefaultThemeState] = useState<Theme>('sterling');
  const [brandName, setBrandNameState] = useState<string>('Orbis');
  const [requireStudentLeadGate, setRequireStudentLeadGateState] = useState<boolean>(false);

  const syncBrandInTitle = (brand: string) => {
    if (typeof document === 'undefined' || !brand) return;
    const current = document.title || '';
    if (!current) {
      document.title = `${brand} — The Global Course Finder`;
      return;
    }
    if (current.includes('GlobalCourse AI') && brand !== 'GlobalCourse AI') {
      document.title = current.replace(/GlobalCourse AI/g, brand);
    } else if (current.includes('Course Engine') && brand !== 'Course Engine') {
      document.title = current.replace(/Course Engine/g, brand);
    } else if (current.includes('Orbis') && brand !== 'Orbis') {
      document.title = current.replace(/Orbis/g, brand);
    }
  };

  const applyThemeToDOM = (t: Theme) => {
    const root = document.documentElement;
    root.setAttribute('data-theme', t);
    root.classList.remove('light', 'dark', 'sterling');
    root.classList.add(t);
  };

  useEffect(() => {
    let urlTheme: Theme | null = null;
    try {
      const qs = new URLSearchParams(window.location.search);
      const qTheme = qs.get('theme')?.toLowerCase();
      if (isValidTheme(qTheme)) {
        urlTheme = qTheme;
      }
    } catch {
      // Ignore query errors
    }

    const savedThemeRaw = localStorage.getItem('study_abroad_theme_v2');
    const savedTheme: Theme | null = isValidTheme(savedThemeRaw) ? savedThemeRaw : null;
    const initial: Theme = urlTheme || savedTheme || 'sterling';

    setThemeState(initial);
    applyThemeToDOM(initial);
    if (urlTheme) {
      localStorage.setItem('study_abroad_theme_v2', urlTheme);
    }

    const savedBrand = localStorage.getItem('study_abroad_brand_name_v2');
    if (savedBrand) {
      setBrandNameState(savedBrand);
      syncBrandInTitle(savedBrand);
    }

    fetch('/api/site-settings', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (d?.success && typeof d.brandName === 'string' && d.brandName.trim()) {
          const globalBrand = d.brandName.trim();
          setBrandNameState(globalBrand);
          localStorage.setItem('study_abroad_brand_name_v2', globalBrand);
          syncBrandInTitle(globalBrand);
        }
        if (d?.success && typeof d.requireStudentLeadGate === 'boolean') {
          setRequireStudentLeadGateState(d.requireStudentLeadGate);
        }
        if (d?.success && isValidTheme(d.defaultTheme)) {
          setDefaultThemeState(d.defaultTheme);
          if (!urlTheme && !savedTheme) {
            setThemeState(d.defaultTheme);
            applyThemeToDOM(d.defaultTheme);
          }
        }
      })
      .catch(() => {});
  }, []);

  const setTheme = (next: Theme) => {
    setThemeState(next);
    if (typeof window !== 'undefined') {
      localStorage.setItem('study_abroad_theme_v2', next);
    }
    applyThemeToDOM(next);
  };

  const toggleTheme = () => {
    const order: Theme[] = ['light', 'dark', 'sterling'];
    const idx = order.indexOf(theme);
    const next = order[(idx + 1) % order.length];
    setTheme(next);
  };

  const setDefaultTheme = async (next: Theme): Promise<boolean> => {
    const prevDefault = defaultTheme;
    setDefaultThemeState(next);
    setTheme(next);
    try {
      const res = await fetch('/api/site-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ defaultTheme: next }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.success) {
        if (isValidTheme(data.defaultTheme)) {
          setDefaultThemeState(data.defaultTheme);
        }
        return true;
      }
      setDefaultThemeState(prevDefault);
      return false;
    } catch {
      setDefaultThemeState(prevDefault);
      return false;
    }
  };

  const setBrandName = async (name: string): Promise<boolean> => {
    const clean = name.trim();
    if (!clean) return false;
    setBrandNameState(clean);
    localStorage.setItem('study_abroad_brand_name_v2', clean);
    syncBrandInTitle(clean);
    try {
      const res = await fetch('/api/site-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brandName: clean }),
      });
      const data = await res.json().catch(() => ({}));
      return Boolean(res.ok && data?.success);
    } catch {
      return false;
    }
  };

  const setRequireStudentLeadGate = async (enabled: boolean): Promise<boolean> => {
    const prev = requireStudentLeadGate;
    setRequireStudentLeadGateState(enabled);
    try {
      const res = await fetch('/api/site-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requireStudentLeadGate: enabled }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.success) {
        if (typeof data.requireStudentLeadGate === 'boolean') {
          setRequireStudentLeadGateState(data.requireStudentLeadGate);
        }
        return true;
      }
      setRequireStudentLeadGateState(prev);
      return false;
    } catch {
      setRequireStudentLeadGateState(prev);
      return false;
    }
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        defaultTheme,
        setDefaultTheme,
        brandName,
        setBrandName,
        requireStudentLeadGate,
        setRequireStudentLeadGate,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
