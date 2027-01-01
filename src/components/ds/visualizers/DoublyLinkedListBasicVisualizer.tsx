import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import RemoveIcon from "@mui/icons-material/Remove";
import SearchIcon from "@mui/icons-material/Search";
import ShuffleIcon from "@mui/icons-material/Shuffle";
import SyncAltIcon from "@mui/icons-material/SyncAlt";
import {
  Box,
  Button,
  Grid,
  Stack,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { useRef, useState } from "react";
import OperationLog, { LogEntry } from "./OperationLog";

const MAX_LIST_SIZE = 8;
const INITIAL_LIST = [15, 32, 48, 63];

export default function DoublyLinkedListBasicVisualizer() {
  const theme = useTheme();
  const [nodes, setNodes] = useState<number[]>(INITIAL_LIST);
  const [inputValue, setInputValue] = useState("");
  const [highlightIndex, setHighlightIndex] = useState<number | null>(0);
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: 0,
      message: `Initialized list: null ← ${INITIAL_LIST.join(" ⇄ ")} → null`,
      tone: "default",
    },
  ]);
  const nextLogId = useRef(1);

  const addLog = (message: string, tone: LogEntry["tone"] = "default") => {
    const id = nextLogId.current++;
    setLogs((prev) => [{ id, message, tone }, ...prev].slice(0, 12));
  };

  const parseInput = (): number | null => {
    if (inputValue.trim() === "") {
      addLog("Enter a number first.", "warning");
      return null;
    }
    const parsed = Number(inputValue.trim());
    if (!Number.isFinite(parsed)) {
      addLog("Please enter a valid number.", "warning");
      return null;
    }
    return parsed;
  };

  const handleInsertHead = () => {
    if (nodes.length >= MAX_LIST_SIZE) {
      addLog(`List full: max capacity is ${MAX_LIST_SIZE}.`, "warning");
      return;
    }
    const val = parseInput();
    if (val === null) return;
    setNodes([val, ...nodes]);
    setHighlightIndex(0);
    setInputValue("");
    addLog(
      `insertHead(${val}) → new head (size ${nodes.length + 1})`,
      "accent",
    );
  };

  const handleInsertTail = (explicitValue?: number) => {
    if (nodes.length >= MAX_LIST_SIZE) {
      addLog(`List full: max capacity is ${MAX_LIST_SIZE}.`, "warning");
      return;
    }
    const val = explicitValue !== undefined ? explicitValue : parseInput();
    if (val === null) return;
    const next = [...nodes, val];
    setNodes(next);
    setHighlightIndex(next.length - 1);
    setInputValue("");
    addLog(`insertTail(${val}) → new tail (size ${next.length})`, "accent");
  };

  const handleDeleteHead = () => {
    if (nodes.length === 0) {
      addLog("List is empty.", "warning");
      return;
    }
    const removed = nodes[0];
    const next = nodes.slice(1);
    setNodes(next);
    setHighlightIndex(next.length > 0 ? 0 : null);
    addLog(`deleteHead() → removed ${removed} (size ${next.length})`, "accent");
  };

  const handleDeleteTail = () => {
    if (nodes.length === 0) {
      addLog("List is empty.", "warning");
      return;
    }
    const removed = nodes[nodes.length - 1];
    const next = nodes.slice(0, -1);
    setNodes(next);
    setHighlightIndex(next.length > 0 ? next.length - 1 : null);
    addLog(`deleteTail() → removed ${removed} (size ${next.length})`, "accent");
  };

  const handleSearch = () => {
    const val = parseInput();
    if (val === null) return;
    const idx = nodes.indexOf(val);
    if (idx === -1) {
      setHighlightIndex(null);
      addLog(`search(${val}) → not found.`, "warning");
      return;
    }
    setHighlightIndex(idx);
    addLog(`search(${val}) → found at index ${idx}`, "accent");
  };

  const handleRandom = () => {
    handleInsertTail(Math.floor(Math.random() * 99) + 1);
  };

  const handleClear = () => {
    setNodes([]);
    setHighlightIndex(null);
    addLog("clear() → list emptied.", "default");
  };

  return (
    <Box>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1.25}
        alignItems={{ xs: "stretch", sm: "center" }}
        flexWrap="wrap"
        useFlexGap
        sx={{ mb: 3 }}
      >
        <TextField
          size="small"
          type="number"
          label="Value"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleInsertTail();
          }}
          sx={{ width: { xs: "100%", sm: 120 } }}
        />
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleInsertHead}
        >
          Head
        </Button>
        <Button
          variant="contained"
          color="secondary"
          startIcon={<AddIcon />}
          onClick={() => handleInsertTail()}
        >
          Tail
        </Button>
        <Button
          variant="outlined"
          startIcon={<RemoveIcon />}
          onClick={handleDeleteHead}
        >
          Del Head
        </Button>
        <Button
          variant="outlined"
          startIcon={<RemoveIcon />}
          onClick={handleDeleteTail}
        >
          Del Tail
        </Button>
        <Button
          variant="outlined"
          startIcon={<SearchIcon />}
          onClick={handleSearch}
        >
          Search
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

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Box
            sx={{
              p: { xs: 2, sm: 3 },
              borderRadius: 2,
              border: "1px solid",
              borderColor: "divider",
              backgroundColor: alpha(theme.palette.background.default, 0.45),
              minHeight: 240,
            }}
          >
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{ mb: 3 }}
              flexWrap="wrap"
              gap={1}
            >
              <Typography variant="caption" color="text.secondary">
                Length: {nodes.length} / {MAX_LIST_SIZE}
              </Typography>
              <Stack direction="row" spacing={2}>
                <Typography variant="caption" color="primary.light">
                  Head: {nodes.length > 0 ? nodes[0] : "null"}
                </Typography>
                <Typography variant="caption" color="secondary.light">
                  Tail: {nodes.length > 0 ? nodes[nodes.length - 1] : "null"}
                </Typography>
              </Stack>
            </Stack>

            {nodes.length === 0 ? (
              <Box
                sx={{
                  py: 6,
                  px: 3,
                  textAlign: "center",
                  border: "1px dashed",
                  borderColor: "divider",
                  borderRadius: 2,
                }}
              >
                <Typography variant="body2" color="text.disabled">
                  null ⇄ null (insert a node to begin)
                </Typography>
              </Box>
            ) : (
              <Box sx={{ overflowX: "auto", pb: 1.5 }}>
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={1}
                  sx={{ minWidth: "max-content", py: 3.5, px: 1 }}
                >
                  <Box
                    sx={{
                      px: 1.25,
                      py: 0.75,
                      borderRadius: 1.5,
                      border: "1px dashed",
                      borderColor: "divider",
                      fontSize: "0.74rem",
                      color: "text.disabled",
                    }}
                  >
                    null
                  </Box>

                  {nodes.map((value, idx) => {
                    const isHead = idx === 0;
                    const isTail = idx === nodes.length - 1;
                    const isHighlighted = idx === highlightIndex;

                    return (
                      <Stack
                        key={`${idx}-${value}`}
                        direction="row"
                        alignItems="center"
                        spacing={1}
                      >
                        <SyncAltIcon
                          sx={{
                            fontSize: 16,
                            color: alpha(theme.palette.primary.main, 0.7),
                          }}
                        />
                        <Box
                          sx={{
                            position: "relative",
                            display: "flex",
                            borderRadius: 2,
                            border: "1px solid",
                            borderColor: isHighlighted
                              ? theme.palette.primary.main
                              : "divider",
                            backgroundColor: isHighlighted
                              ? alpha(theme.palette.primary.main, 0.2)
                              : alpha(theme.palette.background.paper, 0.9),
                            boxShadow: isHighlighted
                              ? `0 0 16px ${alpha(theme.palette.primary.main, 0.25)}`
                              : "none",
                            transition: "all 0.2s ease",
                          }}
                        >
                          {isHead && (
                            <Typography
                              variant="caption"
                              sx={{
                                position: "absolute",
                                top: -20,
                                left: "50%",
                                transform: "translateX(-50%)",
                                fontSize: "0.62rem",
                                fontWeight: 700,
                                color: "primary.light",
                                letterSpacing: "0.06em",
                              }}
                            >
                              HEAD
                            </Typography>
                          )}
                          <Box
                            sx={{
                              px: 0.9,
                              py: 1.25,
                              display: "flex",
                              alignItems: "center",
                              borderRight: "1px solid",
                              borderColor: "divider",
                            }}
                          >
                            <Typography
                              variant="caption"
                              sx={{
                                fontSize: "0.58rem",
                                color: "text.secondary",
                              }}
                            >
                              prev
                            </Typography>
                          </Box>
                          <Box
                            sx={{
                              minWidth: 48,
                              px: 1.25,
                              py: 1.25,
                              textAlign: "center",
                              borderRight: "1px solid",
                              borderColor: "divider",
                            }}
                          >
                            <Typography
                              variant="subtitle2"
                              sx={{ fontWeight: 700, color: "text.primary" }}
                            >
                              {value}
                            </Typography>
                            <Typography
                              variant="caption"
                              sx={{
                                display: "block",
                                fontSize: "0.56rem",
                                color: "text.disabled",
                              }}
                            >
                              val
                            </Typography>
                          </Box>
                          <Box
                            sx={{
                              px: 0.9,
                              py: 1.25,
                              display: "flex",
                              alignItems: "center",
                            }}
                          >
                            <Typography
                              variant="caption"
                              sx={{
                                fontSize: "0.58rem",
                                color: "text.secondary",
                              }}
                            >
                              next
                            </Typography>
                          </Box>
                          {isTail && (
                            <Typography
                              variant="caption"
                              sx={{
                                position: "absolute",
                                bottom: -20,
                                left: "50%",
                                transform: "translateX(-50%)",
                                fontSize: "0.62rem",
                                fontWeight: 700,
                                color: "secondary.light",
                                letterSpacing: "0.06em",
                              }}
                            >
                              TAIL
                            </Typography>
                          )}
                        </Box>
                      </Stack>
                    );
                  })}

                  <SyncAltIcon
                    sx={{
                      fontSize: 16,
                      color: alpha(theme.palette.primary.main, 0.7),
                    }}
                  />

                  <Box
                    sx={{
                      px: 1.25,
                      py: 0.75,
                      borderRadius: 1.5,
                      border: "1px dashed",
                      borderColor: "divider",
                      fontSize: "0.74rem",
                      color: "text.disabled",
                    }}
                  >
                    null
                  </Box>
                </Stack>
              </Box>
            )}

            <Typography
              variant="caption"
              sx={{
                display: "block",
                mt: 1.5,
                color: "text.disabled",
                fontSize: "0.68rem",
              }}
            >
              Bidirectional links: each node points to both prev and next.
            </Typography>
          </Box>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <OperationLog entries={logs} />
        </Grid>
      </Grid>
    </Box>
  );
}
