import CheckIcon from "@mui/icons-material/Check";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import {
  Box,
  Chip,
  Divider,
  IconButton,
  Stack,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { useEffect, useRef, useState } from "react";

interface CodeBlockProps {
  title: string;
  language?: string;
  code: string;
}

export default function CodeBlock({
  title,
  language = "python",
  code,
}: CodeBlockProps) {
  const theme = useTheme();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <Box
      sx={{
        borderRadius: 2,
        border: "1px solid",
        borderColor: "divider",
        backgroundColor: alpha(theme.palette.background.default, 0.65),
        overflow: "hidden",
      }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{
          px: 2,
          py: 1.25,
          backgroundColor: alpha(theme.palette.background.paper, 0.55),
        }}
      >
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography
            variant="caption"
            sx={{
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "text.secondary",
            }}
          >
            {title}
          </Typography>
          <Chip
            label={language}
            size="small"
            sx={{
              height: 18,
              fontSize: "0.62rem",
              textTransform: "uppercase",
              backgroundColor: alpha(theme.palette.primary.main, 0.14),
              color: "primary.light",
              border: "1px solid",
              borderColor: alpha(theme.palette.primary.main, 0.3),
            }}
          />
        </Stack>

        <Tooltip title={copied ? "Copied!" : "Copy code"} arrow>
          <IconButton
            size="small"
            aria-label={`copy ${language} code`}
            onClick={handleCopy}
            sx={{
              color: copied ? theme.palette.success.light : "text.secondary",
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 1.5,
              "&:hover": {
                color: "primary.light",
                borderColor: alpha(theme.palette.primary.main, 0.45),
              },
            }}
          >
            {copied ? (
              <CheckIcon sx={{ fontSize: 15 }} />
            ) : (
              <ContentCopyIcon sx={{ fontSize: 15 }} />
            )}
          </IconButton>
        </Tooltip>
      </Stack>

      <Divider />

      <Box
        component="pre"
        sx={{
          m: 0,
          p: { xs: 2, sm: 2.5 },
          overflowX: "auto",
          fontSize: { xs: "0.72rem", sm: "0.78rem" },
          lineHeight: 1.65,
          color: theme.palette.text.primary,
          fontFamily: "inherit",
        }}
      >
        <Box component="code" sx={{ fontFamily: "inherit" }}>
          {code}
        </Box>
      </Box>
    </Box>
  );
}
