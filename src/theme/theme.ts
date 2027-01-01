import { createTheme } from "@mui/material/styles";

export const OCEAN_AZURE_THEME = {
  id: "ocean",
  name: "Ocean Azure",
  primary: {
    main: "#0ea5e9",
    light: "#38bdf8",
    dark: "#0284c7",
    contrastText: "#ffffff",
  },
  secondary: {
    main: "#06b6d4",
    light: "#22d3ee",
    dark: "#0891b2",
    contrastText: "#ffffff",
  },
  background: {
    default: "#081d33",
    paper: "#0e2e50",
    card: "rgba(14, 46, 80, 0.65)",
    divider: "rgba(255, 255, 255, 0.09)",
  },
} as const;

export const theme = createTheme({
  palette: {
    mode: "dark",
    primary: OCEAN_AZURE_THEME.primary,
    secondary: OCEAN_AZURE_THEME.secondary,
    background: {
      default: OCEAN_AZURE_THEME.background.default,
      paper: OCEAN_AZURE_THEME.background.paper,
    },
    text: {
      primary: "#f8fafc",
      secondary: "#94a3b8",
    },
    divider: OCEAN_AZURE_THEME.background.divider,
  },
  typography: {
    fontFamily:
      '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
    h1: { fontWeight: 800 },
    h2: { fontWeight: 800 },
    h3: { fontWeight: 800 },
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 600 },
    button: {
      textTransform: "none",
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: OCEAN_AZURE_THEME.background.default,
          color: "#f8fafc",
          minHeight: "100vh",
          margin: 0,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          fontFamily: "inherit",
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontFamily: "inherit",
          fontWeight: 600,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
          backgroundColor: OCEAN_AZURE_THEME.background.card,
          backdropFilter: "blur(12px)",
          border: `1px solid ${OCEAN_AZURE_THEME.background.divider}`,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: OCEAN_AZURE_THEME.background.paper,
          color: "#f8fafc",
          border: `1px solid ${OCEAN_AZURE_THEME.background.divider}`,
          backdropFilter: "blur(12px)",
          borderRadius: 8,
        },
        arrow: {
          color: OCEAN_AZURE_THEME.background.paper,
        },
      },
    },
  },
});
