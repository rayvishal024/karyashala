// src/shared/theme/theme-provider.tsx
"use client";

import {
     createContext,
     useCallback,
     useContext,
     useEffect,
     useSyncExternalStore,
     type ReactNode,
} from "react";

export type ResolvedTheme = "light" | "dark";

interface ThemeContextValue {
     theme: ResolvedTheme;
     toggleTheme: () => void;
     setTheme: (theme: ResolvedTheme) => void;
}

const STORAGE_KEY = "karyashala-theme";
const THEME_CHANGE_EVENT = "karyashala-theme-change";
const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function getStoredTheme(): ResolvedTheme {
     const saved = window.localStorage.getItem(STORAGE_KEY);
     return saved === "light" || saved === "dark" ? saved : "dark";
}

function getServerTheme(): ResolvedTheme {
     return "dark";
}

function subscribeToTheme(onStoreChange: () => void) {
     const handleStorage = (event: StorageEvent) => {
          if (event.key === STORAGE_KEY || event.key === null) {
               onStoreChange();
          }
     };
     window.addEventListener("storage", handleStorage);
     window.addEventListener(THEME_CHANGE_EVENT, onStoreChange);
     return () => {
          window.removeEventListener("storage", handleStorage);
          window.removeEventListener(THEME_CHANGE_EVENT, onStoreChange);
     };
}

function applyTheme(next: ResolvedTheme) {
     const root = document.documentElement;
     root.classList.remove("light", "dark");
     root.classList.add(next);
     root.style.colorScheme = next;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
     const theme = useSyncExternalStore(
          subscribeToTheme,
          getStoredTheme,
          getServerTheme,
     );

     useEffect(() => {
          applyTheme(theme);
     }, [theme]);

     const setTheme = useCallback((next: ResolvedTheme) => {
          window.localStorage.setItem(STORAGE_KEY, next);
          applyTheme(next);
          window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
     }, []);

     const toggleTheme = useCallback(() => {
          setTheme(theme === "dark" ? "light" : "dark");
     }, [setTheme, theme]);

     return (
          <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
               {children}
          </ThemeContext.Provider>
     );
}

export function useTheme() {
     const ctx = useContext(ThemeContext);
     if (!ctx) {
          throw new Error("useTheme must be used within a ThemeProvider");
     }
     return ctx;
}