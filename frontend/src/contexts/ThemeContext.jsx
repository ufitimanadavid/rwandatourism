import { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext(null);
export const useTheme = () => useContext(ThemeContext);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem("atr_theme") || "light");
  const [primary, setPrimary] = useState(() => localStorage.getItem("atr_primary") || "");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("atr_theme", theme);
  }, [theme]);

  useEffect(() => {
    if (primary) {
      document.documentElement.style.setProperty("--primary", primary);
      localStorage.setItem("atr_primary", primary);
    }
  }, [primary]);

  const toggle = () => setTheme((t) => (t === "light" ? "dark" : "light"));
  return <ThemeContext.Provider value={{ theme, toggle, primary, setPrimary }}>{children}</ThemeContext.Provider>;
}
