import { Box, Divider, Stack, Typography, useTheme } from "@mui/material";
import { alpha } from "@mui/material/styles";

export interface LogEntry {
  id: number;
  message: string;
  tone?: "default" | "accent" | "warning";
}

interface OperationLogProps {
  entries: LogEntry[];
}

export default function OperationLog({ entries }: OperationLogProps) {
  const theme = useTheme();

  return (
    <Box
      sx={{
        p: 2,
        borderRadius: 2,
        border: "1px solid",
        borderColor: "divider",
        backgroundColor: alpha(theme.palette.background.default, 0.45),
        height: "100%",
      }}
    >
      <Typography
        variant="caption"
        sx={{
          display: "block",
          fontWeight: 700,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: "text.secondary",
          mb: 1,
        }}
      >
        Operation Log
      </Typography>
      <Divider sx={{ mb: 1.25 }} />
      {entries.length === 0 ? (
        <Typography
          variant="caption"
          sx={{ color: "text.disabled", display: "block", py: 1 }}
        >
          Perform an operation to see step details.
        </Typography>
      ) : (
        <Stack
          spacing={0.75}
          sx={{ maxHeight: 220, overflowY: "auto", pr: 0.5 }}
        >
          {entries.map((entry, idx) => {
            const color =
              entry.tone === "accent"
                ? theme.palette.primary.light
                : entry.tone === "warning"
                  ? theme.palette.warning.light
                  : theme.palette.text.secondary;

            return (
              <Box
                key={entry.id}
                sx={{
                  px: 1.25,
                  py: 0.65,
                  borderRadius: 1.5,
                  fontSize: "0.73rem",
                  color,
                  border: "1px solid",
                  borderColor:
                    idx === 0
                      ? alpha(theme.palette.primary.main, 0.35)
                      : "divider",
                  backgroundColor:
                    idx === 0
                      ? alpha(theme.palette.primary.main, 0.08)
                      : "transparent",
                }}
              >
                {entry.message}
              </Box>
            );
          })}
        </Stack>
      )}
    </Box>
  );
}
