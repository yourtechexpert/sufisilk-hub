import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Theme = "light" | "dark";
export type Appearance = Theme | "system";
const Ctx = createContext<{
  theme: Theme;
  preference: Appearance;
  setPreference: (value: Appearance) => void;
  toggle: () => void;
}>({ theme: "light", preference: "system", setPreference: () => {}, toggle: () => {} });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setValue] = useState<Appearance>("system");
  const [systemDark, setSystemDark] = useState(false);
  useEffect(() => {
    try {
      const saved = localStorage.getItem("hub-theme");
      if (saved === "dark" || saved === "light" || saved === "system") setValue(saved);
    } catch {
      /* Restricted storage must not break the application. */
    }
    const media = matchMedia("(prefers-color-scheme: dark)");
    setSystemDark(media.matches);
    const change = () => setSystemDark(media.matches);
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);
  const theme: Theme = preference === "system" ? (systemDark ? "dark" : "light") : preference;
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);
  const setPreference = (value: Appearance) => {
    setValue(value);
    try {
      localStorage.setItem("hub-theme", value);
    } catch {
      /* Device preference only. */
    }
  };
  return (
    <Ctx.Provider
      value={{
        theme,
        preference,
        setPreference,
        toggle: () => setPreference(theme === "dark" ? "light" : "dark"),
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
export const useTheme = () => useContext(Ctx);
