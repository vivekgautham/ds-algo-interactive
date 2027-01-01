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
  Typography,
  useTheme,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { useRef, useState } from "react";
import OperationLog, { LogEntry } from "./OperationLog";

const MAX_STACK_SIZE = 12;
const INITIAL_STACK = [12, 27, 45, 68];

export default function StackBasicVisualizer() {
  const theme = useTheme();
  const [items, setItems] = useState<number[]>(INITIAL_STACK);
  const [inputValue, setInputValue] = useState("");
  const [highlightIndex, setHighlightIndex] = useState<number | null>(
    INITIAL_STACK.length - 1,
  );
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: 0,
      message: `Initialized stack with [${INITIAL_STACK.join(", ")}]`,
      tone: "default",
    },
  ]);
  const nextLogId = useRef(1);

  const addLog = (message: string, tone: LogEntry["tone"] = "default") => {
    const id = nextLogId.current++;
    setLogs((prev) => [{ id, message, tone }, ...prev].slice(0, 12));
  };

  const handlePush = (explicitValue?: number) => {
    if (items.length >= MAX_STACK_SIZE) {
      addLog(`Stack overflow: max capacity is ${MAX_STACK_SIZE}.`, "warning");
      return;
    }

    const parsed =
      explicitValue !== undefined ? explicitValue : Number(inputValue.trim());
    if (inputValue.trim() === "" && explicitValue === undefined) {
      addLog("Enter a number to push.", "warning");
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
      `push(${parsed}) → top is now ${parsed} (size ${next.length})`,
      "accent",
    );
  };

  const handlePop = () => {
    if (items.length === 0) {
      addLog("Stack underflow: stack is empty.", "warning");
      return;
    }
    const popped = items[items.length - 1];
    const next = items.slice(0, -1);
    setItems(next);
    setHighlightIndex(next.length > 0 ? next.length - 1 : null);
    addLog(`pop() → removed ${popped} (size ${next.length})`, "accent");
  };

  const handlePeek = () => {
    if (items.length === 0) {
      addLog("peek() → stack is empty.", "warning");
      return;
    }
    const topIdx = items.length - 1;
    setHighlightIndex(topIdx);
    addLog(`peek() → ${items[topIdx]} at index ${topIdx}`, "accent");
  };

  const handleRandom = () => {
    handlePush(Math.floor(Math.random() * 99) + 1);
  };

  const handleClear = () => {
    setItems([]);
    setHighlightIndex(null);
    addLog("clear() → stack emptied.", "default");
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
            if (e.key === "Enter") handlePush();
          }}
          sx={{ width: { xs: "100%", sm: 120 } }}
        />
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handlePush()}
        >
          Push
        </Button>
        <Button
          variant="outlined"
          startIcon={<RemoveIcon />}
          onClick={handlePop}
        >
          Pop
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
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              minHeight: 300,
            }}
          >
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{ width: "100%", mb: 2.5 }}
            >
              <Typography variant="caption" color="text.secondary">
                Size: {items.length} / {MAX_STACK_SIZE}
              </Typography>
              <Typography variant="caption" color="primary.light">
                Top: {items.length > 0 ? items[items.length - 1] : "empty"}
              </Typography>
            </Stack>

            {items.length === 0 ? (
              <Box
                sx={{
                  py: 8,
                  px: 3,
                  textAlign: "center",
                  border: "1px dashed",
                  borderColor: "divider",
                  borderRadius: 2,
                  width: "100%",
                  maxWidth: 320,
                }}
              >
                <Typography variant="body2" color="text.disabled">
                  Stack is empty. Push a value to begin.
                </Typography>
              </Box>
            ) : (
              <Box
                sx={{
                  width: "100%",
                  maxWidth: 320,
                  display: "flex",
                  flexDirection: "column-reverse",
                  gap: 1,
                  p: 2,
                  pt: 2.5,
                  borderLeft: "2px solid",
                  borderRight: "2px solid",
                  borderBottom: "3px solid",
                  borderColor: alpha(theme.palette.primary.main, 0.45),
                  borderBottomLeftRadius: 12,
                  borderBottomRightRadius: 12,
                  backgroundColor: alpha(theme.palette.background.paper, 0.4),
                }}
              >
                {items.map((value, idx) => {
                  const isTop = idx === items.length - 1;
                  const isHighlighted = idx === highlightIndex;

                  return (
                    <Box
                      key={`${idx}-${value}`}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        px: 2,
                        py: 1.15,
                        borderRadius: 2,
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
                      <Typography
                        variant="caption"
                        sx={{ color: "text.disabled", minWidth: 28 }}
                      >
                        [{idx}]
                      </Typography>
                      <Typography
                        variant="subtitle1"
                        sx={{ fontWeight: 700, color: "text.primary" }}
                      >
                        {value}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{
                          minWidth: 34,
                          textAlign: "right",
                          fontWeight: 700,
                          color: isTop ? "primary.light" : "transparent",
                          fontSize: "0.65rem",
                          letterSpacing: "0.06em",
                        }}
                      >
                        TOP
                      </Typography>
                    </Box>
                  );
                })}
              </Box>
            )}

            <Typography
              variant="caption"
              sx={{ mt: 1.5, color: "text.disabled", fontSize: "0.68rem" }}
            >
              BASE (LIFO: Last In, First Out)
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
