import { ThemeProvider as MuiThemeProvider } from "@mui/material/styles";
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  COLOR_THEMES,
  ColorThemeDefinition,
  getTheme,
  THEME_COLOR_LIST,
  ThemeColorId,
} from "./theme";

interface ThemeContextType {
  colorId: ThemeColorId;
  currentColorTheme: ColorThemeDefinition;
  availableThemes: ColorThemeDefinition[];
  setColorId: (colorId: ThemeColorId) => void;
}

const STORAGE_KEY = "ds-algo-theme-color";

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function useThemeContext() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error(
      "useThemeContext must be used within a ThemeContextProvider",
    );
  }
  return context;
}

export function ThemeContextProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [colorId, setColorIdState] = useState<ThemeColorId>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && saved in COLOR_THEMES) {
        return saved as ThemeColorId;
      }
    } catch {
      // Ignore localStorage access errors
    }
    return "ocean";
  });

  const setColorId = (newColorId: ThemeColorId) => {
    setColorIdState(newColorId);
    try {
      localStorage.setItem(STORAGE_KEY, newColorId);
    } catch {
      // Ignore localStorage access errors
    }
  };

  const currentColorTheme = COLOR_THEMES[colorId] || COLOR_THEMES.ocean;
  const theme = useMemo(() => getTheme(colorId), [colorId]);

  useEffect(() => {
    document.documentElement.style.backgroundColor =
      currentColorTheme.darkBg.default;
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute("content", currentColorTheme.darkBg.default);
    }
  }, [currentColorTheme]);

  return (
    <ThemeContext.Provider
      value={{
        colorId,
        currentColorTheme,
        availableThemes: THEME_COLOR_LIST,
        setColorId,
      }}
    >
      <MuiThemeProvider theme={theme}>{children}</MuiThemeProvider>
    </ThemeContext.Provider>
  );
}
