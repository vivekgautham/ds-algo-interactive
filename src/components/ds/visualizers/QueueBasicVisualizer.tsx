import AddIcon from "@mui/icons-material/Add";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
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
  Typography,
  useTheme,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { useRef, useState } from "react";
import OperationLog, { LogEntry } from "./OperationLog";

const MAX_QUEUE_SIZE = 12;
const INITIAL_QUEUE = [14, 28, 35, 52];

export default function QueueBasicVisualizer() {
  const theme = useTheme();
  const [items, setItems] = useState<number[]>(INITIAL_QUEUE);
  const [inputValue, setInputValue] = useState("");
  const [highlightIndex, setHighlightIndex] = useState<number | null>(0);
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: 0,
      message: `Initialized queue with [${INITIAL_QUEUE.join(", ")}]`,
      tone: "default",
    },
  ]);
  const nextLogId = useRef(1);

  const addLog = (message: string, tone: LogEntry["tone"] = "default") => {
    const id = nextLogId.current++;
    setLogs((prev) => [{ id, message, tone }, ...prev].slice(0, 12));
  };

  const handleEnqueue = (explicitValue?: number) => {
    if (items.length >= MAX_QUEUE_SIZE) {
      addLog(`Queue full: max capacity is ${MAX_QUEUE_SIZE}.`, "warning");
      return;
    }

    const parsed =
      explicitValue !== undefined ? explicitValue : Number(inputValue.trim());
    if (inputValue.trim() === "" && explicitValue === undefined) {
      addLog("Enter a number to enqueue.", "warning");
      return;
    }
    if (!Number.isFinite(parsed)) {
      addLog("Please enter a valid number.", "warning");
      return;
    }

    const next = [...items, parsed];
    setItems(next);
    setHighlightIndex(next.length - 1);
    setInputValue("");
    addLog(
      `enqueue(${parsed}) → added at rear (size ${next.length})`,
      "accent",
    );
  };

  const handleDequeue = () => {
    if (items.length === 0) {
      addLog("Queue underflow: queue is empty.", "warning");
      return;
    }
    const removed = items[0];
    const next = items.slice(1);
    setItems(next);
    setHighlightIndex(next.length > 0 ? 0 : null);
    addLog(
      `dequeue() → removed ${removed} from front (size ${next.length})`,
      "accent",
    );
  };

  const handlePeek = () => {
    if (items.length === 0) {
      addLog("peek() → queue is empty.", "warning");
      return;
    }
    setHighlightIndex(0);
    addLog(`peek() → front is ${items[0]}`, "accent");
  };

  const handleRandom = () => {
    handleEnqueue(Math.floor(Math.random() * 99) + 1);
  };

  const handleClear = () => {
    setItems([]);
    setHighlightIndex(null);
    addLog("clear() → queue emptied.", "default");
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
            if (e.key === "Enter") handleEnqueue();
          }}
          sx={{ width: { xs: "100%", sm: 120 } }}
        />
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleEnqueue()}
        >
          Enqueue
        </Button>
        <Button
          variant="outlined"
          startIcon={<RemoveIcon />}
          onClick={handleDequeue}
        >
          Dequeue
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
                Size: {items.length} / {MAX_QUEUE_SIZE}
              </Typography>
              <Stack direction="row" spacing={2}>
                <Typography variant="caption" color="primary.light">
                  Front: {items.length > 0 ? items[0] : "empty"}
                </Typography>
                <Typography variant="caption" color="secondary.light">
                  Rear: {items.length > 0 ? items[items.length - 1] : "empty"}
                </Typography>
              </Stack>
            </Stack>

            {items.length === 0 ? (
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
                  Queue is empty. Enqueue a value to begin.
                </Typography>
              </Box>
            ) : (
              <Box sx={{ overflowX: "auto", pb: 1.5 }}>
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={1.25}
                  sx={{
                    minWidth: "max-content",
                    px: 2,
                    py: 3.5,
                    borderTop: "2px solid",
                    borderBottom: "2px solid",
                    borderColor: alpha(theme.palette.primary.main, 0.45),
                    backgroundColor: alpha(theme.palette.background.paper, 0.4),
                    borderRadius: 2,
                  }}
                >
                  <Typography
                    variant="caption"
                    sx={{ color: "text.disabled", fontSize: "0.66rem" }}
                  >
                    OUT ←
                  </Typography>
                  {items.map((value, idx) => {
                    const isFront = idx === 0;
                    const isRear = idx === items.length - 1;
                    const isHighlighted = idx === highlightIndex;

                    return (
                      <Stack
                        key={`${idx}-${value}`}
                        direction="row"
                        alignItems="center"
                        spacing={1.25}
                      >
                        <Box
                          sx={{
                            position: "relative",
                            minWidth: 70,
                            px: 1.75,
                            py: 1.75,
                            borderRadius: 2,
                            textAlign: "center",
                            border: "1px solid",
                            borderColor: isHighlighted
                              ? theme.palette.primary.main
                              : "divider",
                            backgroundColor: isHighlighted
                              ? alpha(theme.palette.primary.main, 0.22)
                              : alpha(theme.palette.background.paper, 0.9),
                            boxShadow: isHighlighted
                              ? `0 0 16px ${alpha(theme.palette.primary.main, 0.25)}`
                              : "none",
                            transition: "all 0.2s ease",
                          }}
                        >
                          {isFront && (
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
                              FRONT
                            </Typography>
                          )}
                          <Typography
                            variant="subtitle1"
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
                            [{idx}]
                          </Typography>
                          {isRear && (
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
                              REAR
                            </Typography>
                          )}
                        </Box>
                        {idx < items.length - 1 && (
                          <ArrowForwardIcon
                            sx={{
                              fontSize: 16,
                              color: alpha(theme.palette.text.secondary, 0.45),
                            }}
                          />
                        )}
                      </Stack>
                    );
                  })}
                  <Typography
                    variant="caption"
                    sx={{ color: "text.disabled", fontSize: "0.66rem" }}
                  >
                    ← IN
                  </Typography>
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
              FIFO: First In, First Out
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
