import {
  Box,
  Card,
  CardContent,
  Tab,
  Tabs,
  Typography,
  useTheme,
} from "@mui/material";
import React from "react";
import { useSearchParams } from "react-router-dom";
import { DataStructureId } from "../../data/dataStructures";
import DoublyLinkedListBasicVisualizer from "./visualizers/DoublyLinkedListBasicVisualizer";
import HeapBasicVisualizer from "./visualizers/HeapBasicVisualizer";
import HeapOrderBookVisualizer from "./visualizers/HeapOrderBookVisualizer";
import QueueBasicVisualizer from "./visualizers/QueueBasicVisualizer";
import SinglyLinkedListBasicVisualizer from "./visualizers/SinglyLinkedListBasicVisualizer";
import StackBasicVisualizer from "./visualizers/StackBasicVisualizer";

interface VisualizerTab {
  id: string;
  label: string;
}

const DEFAULT_TABS: VisualizerTab[] = [{ id: "basic", label: "Basic" }];

const VISUALIZER_TABS_BY_ID: Partial<Record<DataStructureId, VisualizerTab[]>> =
  {
    heap: [
      { id: "basic", label: "Basic" },
      { id: "order-book", label: "Order Book" },
    ],
  };

interface InteractiveVisualizerTabsProps {
  id: DataStructureId;
}

function renderTabContent(id: DataStructureId, tabId: string) {
  if (id === "heap" && tabId === "order-book") {
    return <HeapOrderBookVisualizer />;
  }

  switch (id) {
    case "doubly-linked-list":
      return <DoublyLinkedListBasicVisualizer />;
    case "heap":
      return <HeapBasicVisualizer />;
    case "queue":
      return <QueueBasicVisualizer />;
    case "singly-linked-list":
      return <SinglyLinkedListBasicVisualizer />;
    case "stack":
      return <StackBasicVisualizer />;
  }
}

export default function InteractiveVisualizerTabs({
  id,
}: InteractiveVisualizerTabsProps) {
  const theme = useTheme();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabs = VISUALIZER_TABS_BY_ID[id] ?? DEFAULT_TABS;
  const tabParam = searchParams.get("tab");
  const activeTab = tabs.some((t) => t.id === tabParam)
    ? (tabParam as string)
    : tabs[0].id;

  const handleTabChange = (_event: React.SyntheticEvent, nextTab: string) => {
    const next = new URLSearchParams(searchParams);
    next.set("tab", nextTab);
    setSearchParams(next, { replace: true });
  };

  return (
    <Card sx={{ maxWidth: 1120 }}>
      <Box
        sx={{
          px: { xs: 2, sm: 3 },
          pt: 2,
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Typography
          variant="caption"
          sx={{
            display: "block",
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "primary.light",
            mb: 0.5,
          }}
        >
          Interactive Visualization
        </Typography>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          aria-label="interactive visualization modes"
          sx={{
            minHeight: 42,
            "& .MuiTab-root": {
              minHeight: 42,
              textTransform: "none",
              fontWeight: 700,
              fontSize: "0.84rem",
              px: 2,
              color: "text.secondary",
              "&.Mui-selected": {
                color: theme.palette.primary.light,
              },
            },
          }}
        >
          {tabs.map((tab) => (
            <Tab
              key={tab.id}
              value={tab.id}
              label={tab.label}
              id={`viz-tab-${tab.id}`}
              aria-controls={`viz-tabpanel-${tab.id}`}
            />
          ))}
        </Tabs>
      </Box>

      <CardContent
        role="tabpanel"
        id={`viz-tabpanel-${activeTab}`}
        aria-labelledby={`viz-tab-${activeTab}`}
        sx={{ p: { xs: 2, sm: 3 } }}
      >
        {renderTabContent(id, activeTab)}
      </CardContent>
    </Card>
  );
}
