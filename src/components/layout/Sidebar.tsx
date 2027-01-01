import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import LayersOutlinedIcon from "@mui/icons-material/LayersOutlined";
import LinkOutlinedIcon from "@mui/icons-material/LinkOutlined";
import MediationOutlinedIcon from "@mui/icons-material/MediationOutlined";
import SyncAltOutlinedIcon from "@mui/icons-material/SyncAltOutlined";
import ViewStreamOutlinedIcon from "@mui/icons-material/ViewStreamOutlined";
import {
  Box,
  Chip,
  Divider,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  useTheme,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import React from "react";
import { Link as RouterLink, useLocation } from "react-router-dom";
import { DATA_STRUCTURES, DataStructureId } from "../../data/dataStructures";

export const SIDEBAR_WIDTH = 252;

export function getDataStructureIcon(id: DataStructureId): React.ReactElement {
  switch (id) {
    case "doubly-linked-list":
      return <SyncAltOutlinedIcon fontSize="small" />;
    case "heap":
      return <MediationOutlinedIcon fontSize="small" />;
    case "queue":
      return <ViewStreamOutlinedIcon fontSize="small" />;
    case "singly-linked-list":
      return <LinkOutlinedIcon fontSize="small" />;
    case "stack":
      return <LayersOutlinedIcon fontSize="small" />;
  }
}

interface SidebarContentProps {
  onNavigate?: () => void;
}

function SidebarContent({ onNavigate }: SidebarContentProps) {
  const theme = useTheme();
  const location = useLocation();
  const isHome = location.pathname === "/" || location.pathname === "";

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        py: 2,
        px: 1.5,
      }}
    >
      <List disablePadding sx={{ mb: 1.5 }}>
        <ListItemButton
          component={RouterLink}
          to="/"
          selected={isHome}
          onClick={onNavigate}
          sx={{
            borderRadius: 2,
            px: 1.5,
            py: 0.9,
            border: "1px solid",
            borderColor: isHome
              ? alpha(theme.palette.primary.main, 0.45)
              : "transparent",
            "&.Mui-selected": {
              backgroundColor: alpha(theme.palette.primary.main, 0.14),
              "&:hover": {
                backgroundColor: alpha(theme.palette.primary.main, 0.2),
              },
            },
          }}
        >
          <ListItemIcon
            sx={{
              minWidth: 34,
              color: isHome ? "primary.main" : "text.secondary",
            }}
          >
            <HomeOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText
            primary="Overview"
            primaryTypographyProps={{
              fontSize: "0.86rem",
              fontWeight: isHome ? 700 : 600,
              color: isHome ? "text.primary" : "text.secondary",
            }}
          />
        </ListItemButton>
      </List>

      <Divider sx={{ mb: 2 }} />

      <Box
        sx={{
          px: 1.25,
          mb: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Typography
          variant="caption"
          sx={{
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "text.secondary",
            fontSize: "0.68rem",
          }}
        >
          Data Structures
        </Typography>
        <Chip
          label={DATA_STRUCTURES.length}
          size="small"
          sx={{
            height: 18,
            fontSize: "0.65rem",
            backgroundColor: alpha(theme.palette.primary.main, 0.14),
            color: "primary.light",
          }}
        />
      </Box>

      <List
        disablePadding
        sx={{ display: "flex", flexDirection: "column", gap: 0.75 }}
      >
        {DATA_STRUCTURES.map((ds) => {
          const active = location.pathname.startsWith(ds.route);
          return (
            <ListItemButton
              key={ds.id}
              component={RouterLink}
              to={ds.route}
              selected={active}
              onClick={onNavigate}
              sx={{
                position: "relative",
                borderRadius: 2,
                px: 1.5,
                py: 1.1,
                border: "1px solid",
                borderColor: active
                  ? alpha(theme.palette.primary.main, 0.5)
                  : "transparent",
                transition: "all 0.18s ease",
                "&::before": active
                  ? {
                      content: '""',
                      position: "absolute",
                      left: -1,
                      top: "20%",
                      bottom: "20%",
                      width: 3,
                      borderRadius: 2,
                      backgroundColor: theme.palette.primary.main,
                    }
                  : {},
                "&.Mui-selected": {
                  backgroundColor: alpha(theme.palette.primary.main, 0.14),
                  "&:hover": {
                    backgroundColor: alpha(theme.palette.primary.main, 0.2),
                  },
                },
                "&:hover": {
                  backgroundColor: alpha(theme.palette.primary.main, 0.08),
                },
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 34,
                  color: active ? "primary.main" : "text.secondary",
                }}
              >
                {getDataStructureIcon(ds.id)}
              </ListItemIcon>
              <ListItemText
                primary={ds.name}
                secondary={ds.shortTag}
                primaryTypographyProps={{
                  fontSize: "0.88rem",
                  fontWeight: active ? 700 : 600,
                  color: active ? "text.primary" : "text.secondary",
                }}
                secondaryTypographyProps={{
                  fontSize: "0.68rem",
                  color: active ? "primary.light" : "text.disabled",
                  mt: 0.15,
                }}
              />
            </ListItemButton>
          );
        })}
      </List>

      <Box
        sx={{
          mt: "auto",
          pt: 2,
          px: 1.25,
          borderTop: "1px solid",
          borderColor: "divider",
        }}
      >
        <Typography
          variant="caption"
          sx={{
            color: "text.disabled",
            fontSize: "0.68rem",
            display: "block",
            lineHeight: 1.5,
          }}
        >
          More structures &amp; algorithms coming soon.
        </Typography>
      </Box>
    </Box>
  );
}

interface SidebarProps {
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export default function Sidebar({ mobileOpen, onMobileClose }: SidebarProps) {
  const theme = useTheme();

  return (
    <>
      {/* Mobile / Tablet temporary drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onMobileClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": {
            width: SIDEBAR_WIDTH,
            boxSizing: "border-box",
            backgroundColor: theme.palette.background.default,
            borderRight: "1px solid",
            borderColor: "divider",
          },
        }}
      >
        <SidebarContent onNavigate={onMobileClose} />
      </Drawer>

      {/* Desktop sticky left panel */}
      <Box
        component="aside"
        aria-label="Data structures navigation"
        sx={{
          display: { xs: "none", md: "block" },
          width: SIDEBAR_WIDTH,
          flexShrink: 0,
          borderRight: "1px solid",
          borderColor: "divider",
          backgroundColor: alpha(theme.palette.background.paper, 0.4),
          backdropFilter: "blur(10px)",
          position: "sticky",
          top: 62,
          height: "calc(100vh - 62px)",
          overflowY: "auto",
          transition: "background-color 0.3s ease, border-color 0.3s ease",
        }}
      >
        <SidebarContent />
      </Box>
    </>
  );
}
