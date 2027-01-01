import { ThemeProvider as MuiThemeProvider } from "@mui/material/styles";
import React, { useEffect } from "react";
import { OCEAN_AZURE_THEME, theme } from "./theme";

const LEGACY_STORAGE_KEY = "ds-algo-theme-color";

export function ThemeContextProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      // Ignore localStorage access errors
    }
    document.documentElement.style.backgroundColor =
      OCEAN_AZURE_THEME.background.default;
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute(
        "content",
        OCEAN_AZURE_THEME.background.default,
      );
    }
  }, []);

  return <MuiThemeProvider theme={theme}>{children}</MuiThemeProvider>;
}
