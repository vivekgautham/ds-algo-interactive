import {
  Box,
  Card,
  CardContent,
  Chip,
  Divider,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { DataStructureMeta } from "../../data/dataStructures";
import { getDataStructureIcon } from "../layout/Sidebar";

interface DataStructureDefinitionProps {
  meta: DataStructureMeta;
}

export default function DataStructureDefinition({
  meta,
}: DataStructureDefinitionProps) {
  const theme = useTheme();

  const metrics = [
    { label: "Peek", value: meta.complexity.peek },
    { label: "Insert", value: meta.complexity.insert },
    { label: "Remove", value: meta.complexity.remove },
    { label: "Search", value: meta.complexity.search },
    { label: "Space", value: meta.complexity.space },
  ];

  return (
    <Box sx={{ maxWidth: 1120 }}>
      {/* Header */}
      <Stack
        direction="row"
        spacing={1.5}
        alignItems="center"
        sx={{ mb: 3 }}
        flexWrap="wrap"
        useFlexGap
      >
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: 2.5,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: alpha(theme.palette.primary.main, 0.14),
            border: "1px solid",
            borderColor: alpha(theme.palette.primary.main, 0.35),
            color: "primary.main",
          }}
        >
          {getDataStructureIcon(meta.id)}
        </Box>
        <Box>
          <Stack direction="row" spacing={1.25} alignItems="center">
            <Typography variant="h4" component="h1" sx={{ fontWeight: 800 }}>
              {meta.name}
            </Typography>
            <Chip
              label={meta.shortTag}
              size="small"
              sx={{
                backgroundColor: alpha(theme.palette.primary.main, 0.14),
                color: "primary.light",
                border: "1px solid",
                borderColor: alpha(theme.palette.primary.main, 0.35),
                fontSize: "0.7rem",
              }}
            />
          </Stack>
        </Box>
      </Stack>

      {/* Definition Card */}
      <Card sx={{ mb: 2.5 }}>
        <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
          <Typography
            variant="caption"
            sx={{
              display: "block",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "primary.light",
              mb: 1.25,
            }}
          >
            Definition
          </Typography>
          <Typography
            variant="body1"
            sx={{
              color: "text.primary",
              lineHeight: 1.8,
              fontSize: { xs: "0.9rem", sm: "0.95rem" },
            }}
          >
            {meta.definition}
          </Typography>

          <Divider sx={{ my: 2.5 }} />

          <Typography
            variant="caption"
            sx={{
              display: "block",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "text.secondary",
              mb: 1.25,
            }}
          >
            Key Properties
          </Typography>
          <Box
            component="ul"
            sx={{
              m: 0,
              pl: 2.5,
              display: "flex",
              flexDirection: "column",
              gap: 1,
            }}
          >
            {meta.keyProperties.map((prop) => (
              <Typography
                key={prop}
                component="li"
                variant="body2"
                color="text.secondary"
                sx={{ lineHeight: 1.65 }}
              >
                {prop}
              </Typography>
            ))}
          </Box>

          <Divider sx={{ my: 2.5 }} />

          <Typography
            variant="caption"
            sx={{
              display: "block",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "text.secondary",
              mb: 1.25,
            }}
          >
            Complexity
          </Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {metrics.map((m) => (
              <Box
                key={m.label}
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 0.75,
                  px: 1.25,
                  py: 0.5,
                  borderRadius: 1.5,
                  border: "1px solid",
                  borderColor: "divider",
                  backgroundColor: alpha(theme.palette.background.default, 0.5),
                  fontSize: "0.74rem",
                }}
              >
                <Typography
                  component="span"
                  sx={{ color: "text.secondary", fontSize: "inherit" }}
                >
                  {m.label}
                </Typography>
                <Typography
                  component="span"
                  sx={{
                    color: "primary.light",
                    fontWeight: 700,
                    fontSize: "inherit",
                  }}
                >
                  {m.value}
                </Typography>
              </Box>
            ))}
          </Stack>

          <Divider sx={{ my: 2.5 }} />

          <Typography
            variant="caption"
            sx={{
              display: "block",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "text.secondary",
              mb: 1.25,
            }}
          >
            Common Use Cases
          </Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {meta.commonUses.map((useCase) => (
              <Chip
                key={useCase}
                label={useCase}
                size="small"
                variant="outlined"
                sx={{
                  borderColor: "divider",
                  color: "text.secondary",
                  fontSize: "0.74rem",
                }}
              />
            ))}
          </Stack>

          <Divider sx={{ my: 2.5 }} />

          <Typography
            variant="caption"
            sx={{
              display: "block",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "text.secondary",
              mb: 1.5,
            }}
          >
            Real World Use Cases
          </Typography>
          <Stack spacing={1.25}>
            {meta.realWorldUses.map((item) => (
              <Box
                key={item.title}
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  border: "1px solid",
                  borderColor: "divider",
                  backgroundColor: alpha(
                    theme.palette.background.default,
                    0.45,
                  ),
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 700,
                    color: "primary.light",
                    mb: 0.35,
                  }}
                >
                  {item.title}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ fontSize: "0.82rem", lineHeight: 1.6 }}
                >
                  {item.description}
                </Typography>
              </Box>
            ))}
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}
