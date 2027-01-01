import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Grid,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { Link as RouterLink } from "react-router-dom";
import { getDataStructureIcon } from "../components/layout/Sidebar";
import { APP_NAME } from "../constants/version";
import { DATA_STRUCTURES } from "../data/dataStructures";

export default function HomePage() {
  const theme = useTheme();

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography
          variant="h4"
          component="h1"
          gutterBottom
          sx={{ fontWeight: 800 }}
        >
          {APP_NAME}
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ maxWidth: 680, lineHeight: 1.7 }}
        >
          Select a data structure from the left panel or choose one below to
          view its definition, key properties, and complexity.
        </Typography>
      </Box>

      <Grid container spacing={2.5}>
        {DATA_STRUCTURES.map((ds) => (
          <Grid key={ds.id} size={{ xs: 12, sm: 6, lg: 4 }}>
            <Card
              sx={{
                height: "100%",
                transition: "transform 0.18s ease, border-color 0.18s ease",
                "&:hover": {
                  transform: "translateY(-2px)",
                  borderColor: alpha(theme.palette.primary.main, 0.55),
                },
              }}
            >
              <CardActionArea
                component={RouterLink}
                to={ds.route}
                sx={{ height: "100%", display: "flex", alignItems: "stretch" }}
              >
                <CardContent
                  sx={{
                    p: 2.5,
                    display: "flex",
                    flexDirection: "column",
                    width: "100%",
                  }}
                >
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    sx={{ mb: 2 }}
                  >
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: 2,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: alpha(
                          theme.palette.primary.main,
                          0.14,
                        ),
                        border: "1px solid",
                        borderColor: alpha(theme.palette.primary.main, 0.35),
                        color: "primary.main",
                      }}
                    >
                      {getDataStructureIcon(ds.id)}
                    </Box>
                    <Chip
                      label={ds.shortTag}
                      size="small"
                      sx={{
                        fontSize: "0.68rem",
                        backgroundColor: alpha(
                          theme.palette.secondary.main,
                          0.14,
                        ),
                        color: "secondary.light",
                      }}
                    />
                  </Stack>

                  <Typography
                    variant="h6"
                    gutterBottom
                    sx={{ fontWeight: 700 }}
                  >
                    {ds.name}
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 2.5, fontSize: "0.8rem", lineHeight: 1.6 }}
                  >
                    {ds.summary}
                  </Typography>

                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={0.5}
                    sx={{
                      mt: "auto",
                      color: "primary.light",
                      fontSize: "0.78rem",
                      fontWeight: 700,
                    }}
                  >
                    <span>View Definition</span>
                    <ArrowForwardIcon sx={{ fontSize: 15 }} />
                  </Stack>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
