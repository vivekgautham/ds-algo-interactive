import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import RemoveIcon from "@mui/icons-material/Remove";
import ShuffleIcon from "@mui/icons-material/Shuffle";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import {
  Box,
  Button,
  Grid,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  useTheme,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import React, { useMemo, useRef, useState } from "react";
import OperationLog, { LogEntry } from "./OperationLog";

type HeapMode = "min" | "max";

const MAX_HEAP_SIZE = 15;
const INITIAL_VALUES = [10, 22, 18, 35, 29, 41, 27];

function shouldSwap(parent: number, child: number, mode: HeapMode): boolean {
  return mode === "min" ? child < parent : child > parent;
}

function siftUp(arr: number[], startIndex: number, mode: HeapMode) {
  const heap = [...arr];
  const touched: number[] = [startIndex];
  const swaps: string[] = [];
  let i = startIndex;

  while (i > 0) {
    const parent = Math.floor((i - 1) / 2);
    if (!shouldSwap(heap[parent], heap[i], mode)) break;
    swaps.push(`${heap[i]} ↔ ${heap[parent]} (idx ${i}↔${parent})`);
    [heap[parent], heap[i]] = [heap[i], heap[parent]];
    i = parent;
    touched.push(i);
  }

  return { heap, touched, swaps };
}

function siftDown(arr: number[], startIndex: number, mode: HeapMode) {
  const heap = [...arr];
  const touched: number[] = [startIndex];
  const swaps: string[] = [];
  let i = startIndex;

  while (i < heap.length) {
    const left = 2 * i + 1;
    const right = 2 * i + 2;
    let target = i;

    if (left < heap.length && shouldSwap(heap[target], heap[left], mode)) {
      target = left;
    }
    if (right < heap.length && shouldSwap(heap[target], heap[right], mode)) {
      target = right;
    }
    if (target === i) break;

    swaps.push(`${heap[i]} ↔ ${heap[target]} (idx ${i}↔${target})`);
    [heap[i], heap[target]] = [heap[target], heap[i]];
    i = target;
    touched.push(i);
  }

  return { heap, touched, swaps };
}

function buildHeap(values: number[], mode: HeapMode): number[] {
  let heap = [...values];
  for (let i = Math.floor(heap.length / 2) - 1; i >= 0; i--) {
    heap = siftDown(heap, i, mode).heap;
  }
  return heap;
}

interface NodePosition {
  x: number;
  y: number;
}

const SVG_WIDTH = 680;
const LEVEL_HEIGHT = 76;
const TOP_PADDING = 42;
const NODE_RADIUS = 22;

function computeNodePositions(count: number): NodePosition[] {
  const positions: NodePosition[] = [];
  for (let i = 0; i < count; i++) {
    const level = Math.floor(Math.log2(i + 1));
    const levelStart = Math.pow(2, level) - 1;
    const nodesInLevel = Math.pow(2, level);
    const indexInLevel = i - levelStart;
    const segmentWidth = SVG_WIDTH / nodesInLevel;
    positions.push({
      x: segmentWidth * indexInLevel + segmentWidth / 2,
      y: TOP_PADDING + level * LEVEL_HEIGHT,
    });
  }
  return positions;
}

export default function HeapBasicVisualizer() {
  const theme = useTheme();
  const [mode, setMode] = useState<HeapMode>("min");
  const [heap, setHeap] = useState<number[]>(() =>
    buildHeap(INITIAL_VALUES, "min"),
  );
  const [inputValue, setInputValue] = useState("");
  const [highlighted, setHighlighted] = useState<number[]>([0]);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: 0,
      message: `Initialized Min-Heap with [${buildHeap(INITIAL_VALUES, "min").join(", ")}]`,
      tone: "default",
    },
  ]);
  const nextLogId = useRef(1);

  const addLog = (message: string, tone: LogEntry["tone"] = "default") => {
    const id = nextLogId.current++;
    setLogs((prev) => [{ id, message, tone }, ...prev].slice(0, 12));
  };

  const positions = useMemo(
    () => computeNodePositions(heap.length),
    [heap.length],
  );
  const levels = heap.length > 0 ? Math.floor(Math.log2(heap.length)) + 1 : 1;
  const svgHeight = Math.max(
    180,
    TOP_PADDING * 2 + (levels - 1) * LEVEL_HEIGHT,
  );

  const handleModeChange = (
    _event: React.MouseEvent<HTMLElement>,
    nextMode: HeapMode | null,
  ) => {
    if (!nextMode || nextMode === mode) return;
    setMode(nextMode);
    const rebuilt = buildHeap(heap, nextMode);
    setHeap(rebuilt);
    setHighlighted(rebuilt.length > 0 ? [0] : []);
    addLog(
      `Converted to ${nextMode === "min" ? "Min-Heap" : "Max-Heap"} (${rebuilt.length} nodes).`,
      "accent",
    );
  };

  const handleInsert = (explicitValue?: number) => {
    if (heap.length >= MAX_HEAP_SIZE) {
      addLog(`Heap full: max capacity is ${MAX_HEAP_SIZE} nodes.`, "warning");
      return;
    }

    const parsed =
      explicitValue !== undefined ? explicitValue : Number(inputValue.trim());
    if (inputValue.trim() === "" && explicitValue === undefined) {
      addLog("Enter a number to insert.", "warning");
      return;
    }
    if (!Number.isFinite(parsed)) {
      addLog("Please enter a valid number.", "warning");
      return;
    }

    const appended = [...heap, parsed];
    const {
      heap: nextHeap,
      touched,
      swaps,
    } = siftUp(appended, appended.length - 1, mode);
    setHeap(nextHeap);
    setHighlighted(touched);
    setInputValue("");
    const swapNote = swaps.length > 0 ? ` | swaps: ${swaps.join(", ")}` : "";
    addLog(`insert(${parsed}) → size ${nextHeap.length}${swapNote}`, "accent");
  };

  const handleExtract = () => {
    if (heap.length === 0) {
      addLog("Heap is empty.", "warning");
      return;
    }
    const root = heap[0];
    if (heap.length === 1) {
      setHeap([]);
      setHighlighted([]);
      addLog(`extract${mode === "min" ? "Min" : "Max"}() → ${root}`, "accent");
      return;
    }

    const moved = [heap[heap.length - 1], ...heap.slice(1, -1)];
    const { heap: nextHeap, touched, swaps } = siftDown(moved, 0, mode);
    setHeap(nextHeap);
    setHighlighted(touched);
    const swapNote = swaps.length > 0 ? ` | swaps: ${swaps.join(", ")}` : "";
    addLog(
      `extract${mode === "min" ? "Min" : "Max"}() → ${root}${swapNote}`,
      "accent",
    );
  };

  const handlePeek = () => {
    if (heap.length === 0) {
      addLog("peek() → heap is empty.", "warning");
      return;
    }
    setHighlighted([0]);
    addLog(
      `peek() → ${mode === "min" ? "min" : "max"} root is ${heap[0]}`,
      "accent",
    );
  };

  const handleRandom = () => {
    handleInsert(Math.floor(Math.random() * 99) + 1);
  };

  const handleClear = () => {
    setHeap([]);
    setHighlighted([]);
    setHoveredIndex(null);
    addLog("clear() → heap emptied.", "default");
  };

  const isHighlighted = (idx: number) =>
    highlighted.includes(idx) || hoveredIndex === idx;

  const isRelatedToHover = (idx: number) => {
    if (hoveredIndex === null) return false;
    const parent = Math.floor((hoveredIndex - 1) / 2);
    const left = 2 * hoveredIndex + 1;
    const right = 2 * hoveredIndex + 2;
    return (
      (hoveredIndex > 0 && idx === parent) || idx === left || idx === right
    );
  };

  return (
    <Box>
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={1.5}
        justifyContent="space-between"
        alignItems={{ xs: "stretch", md: "center" }}
        sx={{ mb: 3 }}
      >
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1.25}
          alignItems={{ xs: "stretch", sm: "center" }}
          flexWrap="wrap"
          useFlexGap
        >
          <TextField
            size="small"
            type="number"
            label="Value"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleInsert();
            }}
            sx={{ width: { xs: "100%", sm: 120 } }}
          />
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleInsert()}
          >
            Insert
          </Button>
          <Button
            variant="outlined"
            startIcon={<RemoveIcon />}
            onClick={handleExtract}
          >
            Extract {mode === "min" ? "Min" : "Max"}
          </Button>
          <Button
            variant="outlined"
            startIcon={<VisibilityOutlinedIcon />}
            onClick={handlePeek}
          >
            Peek
          </Button>
          <Button
            variant="outlined"
            color="secondary"
            startIcon={<ShuffleIcon />}
            onClick={handleRandom}
          >
            Random
          </Button>
          <Button
            variant="text"
            color="inherit"
            startIcon={<DeleteOutlineIcon />}
            onClick={handleClear}
            sx={{ color: "text.secondary" }}
          >
            Clear
          </Button>
        </Stack>

        <ToggleButtonGroup
          size="small"
          color="primary"
          value={mode}
          exclusive
          onChange={handleModeChange}
          aria-label="heap ordering mode"
        >
          <ToggleButton value="min">Min</ToggleButton>
          <ToggleButton value="max">Max</ToggleButton>
        </ToggleButtonGroup>
      </Stack>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Stack spacing={2}>
            <Box
              sx={{
                p: { xs: 2, sm: 2.5 },
                borderRadius: 2,
                border: "1px solid",
                borderColor: "divider",
                backgroundColor: alpha(theme.palette.background.default, 0.45),
              }}
            >
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{ mb: 1 }}
              >
                <Typography variant="caption" color="text.secondary">
                  Size: {heap.length} / {MAX_HEAP_SIZE}
                </Typography>
                <Typography variant="caption" color="primary.light">
                  Root ({mode === "min" ? "Min" : "Max"}):{" "}
                  {heap.length > 0 ? heap[0] : "empty"}
                </Typography>
              </Stack>

              {heap.length === 0 ? (
                <Box
                  sx={{
                    py: 7,
                    px: 3,
                    textAlign: "center",
                    border: "1px dashed",
                    borderColor: "divider",
                    borderRadius: 2,
                  }}
                >
                  <Typography variant="body2" color="text.disabled">
                    Heap is empty. Insert a value to begin.
                  </Typography>
                </Box>
              ) : (
                <Box sx={{ width: "100%", overflowX: "auto" }}>
                  <Box
                    component="svg"
                    viewBox={`0 0 ${SVG_WIDTH} ${svgHeight}`}
                    sx={{
                      width: "100%",
                      minWidth: 440,
                      height: "auto",
                      display: "block",
                    }}
                  >
                    {heap.map((_val, idx) => {
                      if (idx === 0) return null;
                      const parentIdx = Math.floor((idx - 1) / 2);
                      const from = positions[parentIdx];
                      const to = positions[idx];
                      const edgeActive =
                        isHighlighted(idx) && isHighlighted(parentIdx);
                      const edgeHovered =
                        hoveredIndex === idx || hoveredIndex === parentIdx;

                      return (
                        <line
                          key={`edge-${parentIdx}-${idx}`}
                          x1={from.x}
                          y1={from.y}
                          x2={to.x}
                          y2={to.y}
                          stroke={
                            edgeHovered || edgeActive
                              ? theme.palette.primary.main
                              : alpha(theme.palette.text.secondary, 0.35)
                          }
                          strokeWidth={edgeHovered || edgeActive ? 2.5 : 1.5}
                        />
                      );
                    })}

                    {heap.map((value, idx) => {
                      const pos = positions[idx];
                      const active = isHighlighted(idx);
                      const related = isRelatedToHover(idx);

                      return (
                        <g
                          key={`node-${idx}`}
                          onMouseEnter={() => setHoveredIndex(idx)}
                          onMouseLeave={() => setHoveredIndex(null)}
                          style={{ cursor: "pointer" }}
                        >
                          <circle
                            cx={pos.x}
                            cy={pos.y}
                            r={NODE_RADIUS}
                            fill={
                              active
                                ? alpha(theme.palette.primary.main, 0.28)
                                : related
                                  ? alpha(theme.palette.secondary.main, 0.24)
                                  : theme.palette.background.paper
                            }
                            stroke={
                              active
                                ? theme.palette.primary.main
                                : related
                                  ? theme.palette.secondary.main
                                  : alpha(theme.palette.text.secondary, 0.4)
                            }
                            strokeWidth={active || related ? 2.5 : 1.5}
                          />
                          <text
                            x={pos.x}
                            y={pos.y + 5}
                            textAnchor="middle"
                            fill={theme.palette.text.primary}
                            fontSize="13"
                            fontWeight="700"
                            fontFamily="inherit"
                          >
                            {value}
                          </text>
                          <text
                            x={pos.x}
                            y={pos.y + NODE_RADIUS + 13}
                            textAnchor="middle"
                            fill={theme.palette.text.disabled}
                            fontSize="10"
                            fontFamily="inherit"
                          >
                            [{idx}]
                          </text>
                        </g>
                      );
                    })}
                  </Box>
                </Box>
              )}
            </Box>

            <Box
              sx={{
                p: 2,
                borderRadius: 2,
                border: "1px solid",
                borderColor: "divider",
                backgroundColor: alpha(theme.palette.background.default, 0.45),
              }}
            >
              <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "flex-start", sm: "center" }}
                spacing={0.5}
                sx={{ mb: 1.25 }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: "text.secondary",
                  }}
                >
                  Array Representation
                </Typography>
                <Typography
                  variant="caption"
                  sx={{ color: "text.disabled", fontSize: "0.68rem" }}
                >
                  parent = ⌊(i−1)/2⌋ · left = 2i+1 · right = 2i+2
                </Typography>
              </Stack>

              <Box sx={{ overflowX: "auto", pb: 0.5 }}>
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{ minWidth: "max-content" }}
                >
                  {heap.length === 0 ? (
                    <Typography variant="caption" color="text.disabled">
                      [ ]
                    </Typography>
                  ) : (
                    heap.map((value, idx) => {
                      const active = isHighlighted(idx);
                      const related = isRelatedToHover(idx);

                      return (
                        <Box
                          key={`cell-${idx}`}
                          onMouseEnter={() => setHoveredIndex(idx)}
                          onMouseLeave={() => setHoveredIndex(null)}
                          sx={{
                            minWidth: 46,
                            px: 1.2,
                            py: 0.85,
                            borderRadius: 1.5,
                            textAlign: "center",
                            cursor: "pointer",
                            border: "1px solid",
                            borderColor: active
                              ? theme.palette.primary.main
                              : related
                                ? theme.palette.secondary.main
                                : "divider",
                            backgroundColor: active
                              ? alpha(theme.palette.primary.main, 0.2)
                              : related
                                ? alpha(theme.palette.secondary.main, 0.16)
                                : alpha(theme.palette.background.paper, 0.5),
                            transition: "all 0.15s ease",
                          }}
                        >
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 700, color: "text.primary" }}
                          >
                            {value}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{
                              display: "block",
                              fontSize: "0.62rem",
                              color: "text.disabled",
                            }}
                          >
                            {idx}
                          </Typography>
                        </Box>
                      );
                    })
                  )}
                </Stack>
              </Box>
            </Box>
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <OperationLog entries={logs} />
        </Grid>
      </Grid>
    </Box>
  );
}
