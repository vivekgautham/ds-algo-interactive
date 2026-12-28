import GitHubIcon from "@mui/icons-material/GitHub";
import {
  Box,
  Container,
  Link,
  Stack,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  APP_NAME,
  APP_VERSION,
  BUILD_DATE,
  REPO_URL,
} from "../../constants/version";

export default function Footer() {
  const theme = useTheme();

  return (
    <Box
      component="footer"
      sx={{
        mt: "auto",
        borderTop: "1px solid",
        borderColor: "divider",
        backgroundColor: alpha(theme.palette.background.paper, 0.55),
        backdropFilter: "blur(12px)",
        py: 3,
        transition: "background-color 0.3s ease, border-color 0.3s ease",
      }}
    >
      <Container maxWidth="lg">
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", sm: "center" }}
          spacing={1.5}
        >
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Typography
              variant="caption"
              sx={{ color: "text.secondary", fontWeight: 600 }}
            >
              {APP_NAME}
            </Typography>
            <Link
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View source on GitHub"
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 0.5,
                color: "text.secondary",
                fontSize: "0.75rem",
                textDecoration: "none",
                "&:hover": { color: "primary.light" },
              }}
            >
              <GitHubIcon sx={{ fontSize: 15 }} />
              GitHub
            </Link>
          </Stack>

          <Tooltip
            title={
              <Box sx={{ p: 0.5 }}>
                <Box sx={{ fontWeight: 700, fontSize: "0.75rem" }}>
                  {APP_NAME} v{APP_VERSION}
                </Box>
                <Box
                  sx={{
                    color: "text.secondary",
                    fontSize: "0.68rem",
                    mt: 0.25,
                  }}
                >
                  Build Date: {BUILD_DATE.slice(0, 10)}
                </Box>
              </Box>
            }
            arrow
            placement="top"
          >
            <Stack
              direction="row"
              spacing={0.75}
              alignItems="center"
              sx={{
                cursor: "default",
                userSelect: "none",
                px: 1.2,
                py: 0.4,
                borderRadius: 1.5,
                border: "1px solid",
                borderColor: "divider",
                backgroundColor: "rgba(255, 255, 255, 0.03)",
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary",
                  fontSize: "0.74rem",
                  fontWeight: 600,
                }}
              >
                v{APP_VERSION}
              </Typography>
              <Box
                component="span"
                sx={{ color: "text.disabled", fontSize: "0.7rem" }}
              >
                •
              </Box>
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary",
                  fontSize: "0.74rem",
                  fontFamily: "monospace",
                }}
              >
                Build: {BUILD_DATE.slice(0, 10)}
              </Typography>
            </Stack>
          </Tooltip>
        </Stack>
      </Container>
    </Box>
  );
}
