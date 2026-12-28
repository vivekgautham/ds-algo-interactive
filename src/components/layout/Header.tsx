import AccountTreeOutlinedIcon from "@mui/icons-material/AccountTreeOutlined";
import {
  AppBar,
  Box,
  Container,
  Stack,
  Toolbar,
  Typography,
  useTheme,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { Link as RouterLink } from "react-router-dom";
import { APP_NAME } from "../../constants/version";
import AppVersionBadge from "./AppVersionBadge";

export default function Header() {
  const theme = useTheme();

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        top: 0,
        zIndex: 1100,
        backdropFilter: "blur(14px)",
        backgroundColor: alpha(theme.palette.background.default, 0.8),
        borderBottom: "1px solid",
        borderColor: "divider",
        color: "text.primary",
        transition: "background-color 0.3s ease, border-color 0.3s ease",
      }}
    >
      <Container maxWidth="lg">
        <Toolbar
          disableGutters
          sx={{
            minHeight: { xs: 56, sm: 62 },
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 2,
          }}
        >
          <Box
            component={RouterLink}
            to="/"
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.25,
              textDecoration: "none",
              color: "inherit",
            }}
          >
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: 2,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: `linear-gradient(135deg, ${theme.palette.primary.main}22, ${theme.palette.secondary.main}22)`,
                border: "1px solid",
                borderColor: `${theme.palette.primary.main}55`,
                color: "primary.main",
              }}
            >
              <AccountTreeOutlinedIcon fontSize="small" />
            </Box>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 800,
                fontSize: { xs: "0.95rem", sm: "1.1rem" },
                letterSpacing: "-0.02em",
                background: `linear-gradient(135deg, ${theme.palette.primary.light} 0%, ${theme.palette.secondary.light} 100%)`,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              {APP_NAME}
            </Typography>
          </Box>

          <Stack direction="row" spacing={1.5} alignItems="center">
            <AppVersionBadge showVersion />
          </Stack>
        </Toolbar>
      </Container>
    </AppBar>
  );
}
