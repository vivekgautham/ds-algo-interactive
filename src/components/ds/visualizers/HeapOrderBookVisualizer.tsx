import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import CompareArrowsIcon from "@mui/icons-material/CompareArrows";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import ShuffleIcon from "@mui/icons-material/Shuffle";
import {
  Box,
  Button,
  Chip,
  Divider,
  FormControlLabel,
  Grid,
  IconButton,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { useMemo, useRef, useState } from "react";
import { ORDER_BOOK_PYTHON_CODE } from "../../../data/orderBookPythonCode";
import {
  createInitialOrderBook,
  heapExtractTop,
  heapInsert,
  heapRemoveById,
  matchOneStep,
  Order,
  OrderBookState,
  OrderSide,
  OrderType,
  roundPrice,
  Trade,
} from "../../../utils/orderBookHeap";
import CodeBlock from "../../common/CodeBlock";
import OperationLog, { LogEntry } from "./OperationLog";

const MAX_ORDERS_PER_SIDE = 15;
const SVG_WIDTH = 420;
const LEVEL_HEIGHT = 64;
const TOP_PADDING = 34;
const NODE_RADIUS = 22;

const BID_COLOR = "#22c55e";
const ASK_COLOR = "#f43f5e";

interface NodePosition {
  x: number;
  y: number;
}

function computePositions(count: number): NodePosition[] {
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

interface HeapBookPanelProps {
  title: string;
  subtitle: string;
  side: OrderSide;
  orders: Order[];
  highlighted: number[];
  onCancel: (orderId: string, side: OrderSide) => void;
}

function HeapBookPanel({
  title,
  subtitle,
  side,
  orders,
  highlighted,
  onCancel,
}: HeapBookPanelProps) {
  const theme = useTheme();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const accent = side === "bid" ? BID_COLOR : ASK_COLOR;

  const positions = useMemo(
    () => computePositions(orders.length),
    [orders.length],
  );
  const levels =
    orders.length > 0 ? Math.floor(Math.log2(orders.length)) + 1 : 1;
  const svgHeight = Math.max(
    150,
    TOP_PADDING * 2 + (levels - 1) * LEVEL_HEIGHT,
  );
  const maxQty = Math.max(1, ...orders.map((o) => o.qty));

  const isHighlighted = (idx: number) =>
    highlighted.includes(idx) || hoveredIdx === idx;

  return (
    <Box
      sx={{
        p: { xs: 1.75, sm: 2 },
        borderRadius: 2,
        border: "1px solid",
        borderColor: alpha(accent, 0.35),
        backgroundColor: alpha(theme.palette.background.default, 0.45),
        height: "100%",
        display: "flex",
        flexDirection: "column",
        gap: 1.75,
      }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        spacing={1}
      >
        <Box>
          <Typography
            variant="subtitle2"
            sx={{ fontWeight: 700, color: accent }}
          >
            {title}
          </Typography>
          <Typography
            variant="caption"
            sx={{ color: "text.disabled", fontSize: "0.66rem" }}
          >
            {subtitle}
          </Typography>
        </Box>
        <Chip
          size="small"
          label={`${orders.length} / ${MAX_ORDERS_PER_SIDE}`}
          sx={{
            height: 20,
            fontSize: "0.66rem",
            backgroundColor: alpha(accent, 0.14),
            color: accent,
            border: "1px solid",
            borderColor: alpha(accent, 0.3),
          }}
        />
      </Stack>

      {/* SVG Heap Tree */}
      {orders.length === 0 ? (
        <Box
          sx={{
            py: 5,
            px: 2,
            textAlign: "center",
            border: "1px dashed",
            borderColor: "divider",
            borderRadius: 2,
          }}
        >
          <Typography variant="caption" color="text.disabled">
            No {side === "bid" ? "buy bids" : "sell asks"} in heap.
          </Typography>
        </Box>
      ) : (
        <Box sx={{ width: "100%", overflowX: "auto" }}>
          <Box
            component="svg"
            viewBox={`0 0 ${SVG_WIDTH} ${svgHeight}`}
            sx={{
              width: "100%",
              minWidth: 240,
              height: "auto",
              display: "block",
            }}
          >
            {orders.map((_order, idx) => {
              if (idx === 0) return null;
              const parentIdx = Math.floor((idx - 1) / 2);
              const from = positions[parentIdx];
              const to = positions[idx];
              const active = isHighlighted(idx) && isHighlighted(parentIdx);
              const hovered = hoveredIdx === idx || hoveredIdx === parentIdx;

              return (
                <line
                  key={`edge-${parentIdx}-${idx}`}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={
                    hovered || active
                      ? accent
                      : alpha(theme.palette.text.secondary, 0.3)
                  }
                  strokeWidth={hovered || active ? 2.2 : 1.4}
                />
              );
            })}

            {orders.map((order, idx) => {
              const pos = positions[idx];
              const active = isHighlighted(idx);
              const isRoot = idx === 0;

              return (
                <g
                  key={order.id}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  style={{ cursor: "pointer" }}
                >
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={NODE_RADIUS}
                    fill={
                      active || isRoot
                        ? alpha(accent, isRoot ? 0.28 : 0.2)
                        : theme.palette.background.paper
                    }
                    stroke={
                      active || isRoot
                        ? accent
                        : alpha(theme.palette.text.secondary, 0.4)
                    }
                    strokeWidth={active || isRoot ? 2.4 : 1.4}
                  />
                  <text
                    x={pos.x}
                    y={pos.y - 1}
                    textAnchor="middle"
                    fill={theme.palette.text.primary}
                    fontSize="10"
                    fontWeight="700"
                    fontFamily="inherit"
                  >
                    {order.price.toFixed(1)}
                  </text>
                  <text
                    x={pos.x}
                    y={pos.y + 11}
                    textAnchor="middle"
                    fill={alpha(theme.palette.text.secondary, 0.9)}
                    fontSize="8.5"
                    fontFamily="inherit"
                  >
                    ×{order.qty}
                  </text>
                  <text
                    x={pos.x}
                    y={pos.y + NODE_RADIUS + 11}
                    textAnchor="middle"
                    fill={isRoot ? accent : theme.palette.text.disabled}
                    fontSize="8.5"
                    fontWeight={isRoot ? "700" : "400"}
                    fontFamily="inherit"
                  >
                    {isRoot ? "BEST" : `[${idx}]`}
                  </text>
                </g>
              );
            })}
          </Box>
        </Box>
      )}

      {/* Heap Array Order Ladder */}
      <Box>
        <Typography
          variant="caption"
          sx={{
            display: "block",
            fontSize: "0.64rem",
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            color: "text.disabled",
            mb: 0.75,
          }}
        >
          Heap Array (Index Order)
        </Typography>
        <Stack
          spacing={0.5}
          sx={{ maxHeight: 210, overflowY: "auto", pr: 0.5 }}
        >
          {orders.map((order, idx) => {
            const active = isHighlighted(idx);
            const widthPct = Math.round((order.qty / maxQty) * 100);

            return (
              <Box
                key={order.id}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                sx={{
                  position: "relative",
                  overflow: "hidden",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  px: 1.25,
                  py: 0.55,
                  borderRadius: 1.25,
                  border: "1px solid",
                  borderColor: active ? accent : "divider",
                  fontSize: "0.73rem",
                }}
              >
                <Box
                  sx={{
                    position: "absolute",
                    top: 0,
                    bottom: 0,
                    right: side === "bid" ? 0 : "auto",
                    left: side === "ask" ? 0 : "auto",
                    width: `${widthPct}%`,
                    backgroundColor: alpha(accent, idx === 0 ? 0.18 : 0.1),
                    pointerEvents: "none",
                  }}
                />
                <Stack
                  direction="row"
                  spacing={1.25}
                  alignItems="center"
                  sx={{ position: "relative", zIndex: 1 }}
                >
                  <Typography
                    variant="caption"
                    sx={{ color: "text.disabled", minWidth: 22 }}
                  >
                    [{idx}]
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ color: "text.secondary", minWidth: 28 }}
                  >
                    {order.id}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ fontWeight: 700, color: accent }}
                  >
                    ${order.price.toFixed(2)}
                  </Typography>
                </Stack>
                <Stack
                  direction="row"
                  spacing={0.75}
                  alignItems="center"
                  sx={{ position: "relative", zIndex: 1 }}
                >
                  <Typography variant="caption" color="text.primary">
                    qty {order.qty}
                  </Typography>
                  <Tooltip title={`Cancel ${order.id}`} arrow>
                    <IconButton
                      size="small"
                      aria-label={`cancel order ${order.id}`}
                      onClick={() => onCancel(order.id, side)}
                      sx={{
                        p: 0.25,
                        color: "text.disabled",
                        "&:hover": { color: theme.palette.error.light },
                      }}
                    >
                      <CloseIcon sx={{ fontSize: 13 }} />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </Box>
            );
          })}
        </Stack>
      </Box>
    </Box>
  );
}

export default function HeapOrderBookVisualizer() {
  const theme = useTheme();
  const [book, setBook] = useState<OrderBookState>(() =>
    createInitialOrderBook(),
  );
  const [side, setSide] = useState<OrderSide>("bid");
  const [orderType, setOrderType] = useState<OrderType>("limit");
  const [priceInput, setPriceInput] = useState("100.50");
  const [qtyInput, setQtyInput] = useState("10");
  const [autoMatch, setAutoMatch] = useState(true);
  const [highlightedBids, setHighlightedBids] = useState<number[]>([0]);
  const [highlightedAsks, setHighlightedAsks] = useState<number[]>([0]);
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: 0,
      message:
        "Initialized dual-heap order book (Bids: Max-Heap, Asks: Min-Heap).",
      tone: "default",
    },
  ]);
  const nextLogId = useRef(1);

  const addLog = (message: string, tone: LogEntry["tone"] = "default") => {
    const id = nextLogId.current++;
    setLogs((prev) => [{ id, message, tone }, ...prev].slice(0, 14));
  };

  const bestBid = book.bids[0];
  const bestAsk = book.asks[0];
  const isCrossed =
    bestBid !== undefined &&
    bestAsk !== undefined &&
    bestBid.price >= bestAsk.price;
  const spread =
    bestBid && bestAsk ? roundPrice(bestAsk.price - bestBid.price) : null;
  const lastTrade = book.trades[0] ?? null;

  const runAutoMatch = (
    startingState: OrderBookState,
    initialTouchedBids: number[],
    initialTouchedAsks: number[],
  ) => {
    let curr = startingState;
    let touchedB = initialTouchedBids;
    let touchedA = initialTouchedAsks;
    const executed: Trade[] = [];

    let iterations = 0;
    while (iterations < 30) {
      const res = matchOneStep(curr);
      if (!res.trade) break;
      curr = res.state;
      touchedB = res.touchedBids;
      touchedA = res.touchedAsks;
      executed.push(res.trade);
      iterations++;
    }

    return { state: curr, executed, touchedB, touchedA };
  };

  const handlePlaceOrder = (overrides?: {
    side?: OrderSide;
    orderType?: OrderType;
    price?: number;
    qty?: number;
  }) => {
    const activeSide = overrides?.side ?? side;
    const activeType = overrides?.orderType ?? orderType;
    const rawQty = overrides?.qty ?? Number(qtyInput.trim());

    if (!Number.isFinite(rawQty) || rawQty <= 0 || !Number.isInteger(rawQty)) {
      addLog("Enter a positive whole-number quantity.", "warning");
      return;
    }

    if (activeType === "market") {
      const oppositeSide: OrderSide = activeSide === "bid" ? "ask" : "bid";
      let oppositeHeap =
        oppositeSide === "bid" ? [...book.bids] : [...book.asks];
      if (oppositeHeap.length === 0) {
        addLog(
          `Market ${activeSide === "bid" ? "Buy" : "Sell"} rejected: no resting ${oppositeSide === "bid" ? "bids" : "asks"}.`,
          "warning",
        );
        return;
      }

      const seq = book.nextSeq;
      const incomingId = `${activeSide === "bid" ? "B" : "A"}${seq}`;
      let remaining = rawQty;
      let nextTradeId = book.nextTradeId;
      const newTrades: Trade[] = [];
      let touchedOpp: number[] = [];

      while (remaining > 0 && oppositeHeap.length > 0) {
        const resting = oppositeHeap[0];
        const fill = Math.min(remaining, resting.qty);
        const trade: Trade = {
          id: nextTradeId++,
          price: resting.price,
          qty: fill,
          bidId: activeSide === "bid" ? incomingId : resting.id,
          askId: activeSide === "ask" ? incomingId : resting.id,
          aggressor: activeSide,
        };
        newTrades.unshift(trade);
        remaining -= fill;

        if (fill === resting.qty) {
          const res = heapExtractTop(oppositeHeap, oppositeSide);
          oppositeHeap = res.heap;
          touchedOpp = res.touched;
        } else {
          oppositeHeap[0] = { ...resting, qty: resting.qty - fill };
          touchedOpp = [0];
        }
      }

      const nextState: OrderBookState = {
        ...book,
        bids: activeSide === "ask" ? oppositeHeap : book.bids,
        asks: activeSide === "bid" ? oppositeHeap : book.asks,
        trades: [...newTrades, ...book.trades].slice(0, 20),
        nextSeq: seq + 1,
        nextTradeId,
      };

      setBook(nextState);
      if (activeSide === "bid") {
        setHighlightedAsks(touchedOpp);
      } else {
        setHighlightedBids(touchedOpp);
      }

      const filledQty = rawQty - remaining;
      const partialNote =
        remaining > 0 ? ` (${remaining} unfilled — book exhausted)` : "";
      addLog(
        `Market ${activeSide === "bid" ? "Buy" : "Sell"} ${incomingId}: filled ${filledQty}/${rawQty} across ${newTrades.length} trade(s)${partialNote}.`,
        "accent",
      );
      return;
    }

    // Limit order
    const rawPrice = overrides?.price ?? Number(priceInput.trim());
    if (!Number.isFinite(rawPrice) || rawPrice <= 0) {
      addLog("Enter a valid positive limit price.", "warning");
      return;
    }
    const price = roundPrice(rawPrice);
    const targetHeap = activeSide === "bid" ? book.bids : book.asks;
    if (targetHeap.length >= MAX_ORDERS_PER_SIDE) {
      addLog(
        `${activeSide === "bid" ? "Bid" : "Ask"} heap full (max ${MAX_ORDERS_PER_SIDE}).`,
        "warning",
      );
      return;
    }

    const seq = book.nextSeq;
    const order: Order = {
      id: `${activeSide === "bid" ? "B" : "A"}${seq}`,
      side: activeSide,
      price,
      qty: rawQty,
      seq,
    };

    const insertRes = heapInsert(targetHeap, order, activeSide);
    let nextState: OrderBookState = {
      ...book,
      bids: activeSide === "bid" ? insertRes.heap : book.bids,
      asks: activeSide === "ask" ? insertRes.heap : book.asks,
      nextSeq: seq + 1,
    };
    let touchedB = activeSide === "bid" ? insertRes.touched : [];
    let touchedA = activeSide === "ask" ? insertRes.touched : [];

    const swapNote =
      insertRes.swaps.length > 0
        ? ` | sift-up: ${insertRes.swaps.join(", ")}`
        : "";

    if (autoMatch) {
      const matched = runAutoMatch(nextState, touchedB, touchedA);
      nextState = matched.state;
      touchedB = matched.touchedB;
      touchedA = matched.touchedA;

      if (matched.executed.length > 0) {
        const totalFilled = matched.executed.reduce((s, t) => s + t.qty, 0);
        addLog(
          `${activeSide === "bid" ? "Buy" : "Sell"} ${order.id} ($${price.toFixed(2)} × ${rawQty}) matched ${totalFilled} in ${matched.executed.length} trade(s).`,
          "accent",
        );
      } else {
        addLog(
          `Rested ${order.id} (${activeSide.toUpperCase()} $${price.toFixed(2)} × ${rawQty})${swapNote}`,
          "accent",
        );
      }
    } else {
      addLog(
        `Rested ${order.id} (${activeSide.toUpperCase()} $${price.toFixed(2)} × ${rawQty})${swapNote}`,
        "accent",
      );
    }

    setBook(nextState);
    setHighlightedBids(touchedB);
    setHighlightedAsks(touchedA);
  };

  const handleMatchStep = () => {
    const res = matchOneStep(book);
    if (!res.trade) {
      addLog(
        "No crossing orders: Best Bid must be ≥ Best Ask to match.",
        "warning",
      );
      return;
    }
    setBook(res.state);
    setHighlightedBids(res.touchedBids);
    setHighlightedAsks(res.touchedAsks);
    addLog(
      `Matched ${res.trade.bidId} ↔ ${res.trade.askId}: ${res.trade.qty} @ $${res.trade.price.toFixed(2)}`,
      "accent",
    );
  };

  const handleCancelOrder = (orderId: string, orderSide: OrderSide) => {
    const targetHeap = orderSide === "bid" ? book.bids : book.asks;
    const res = heapRemoveById(targetHeap, orderId, orderSide);
    if (!res.removed) return;

    setBook({
      ...book,
      bids: orderSide === "bid" ? res.heap : book.bids,
      asks: orderSide === "ask" ? res.heap : book.asks,
    });
    if (orderSide === "bid") {
      setHighlightedBids(res.touched);
    } else {
      setHighlightedAsks(res.touched);
    }
    const swapNote =
      res.swaps.length > 0 ? ` | re-heapify: ${res.swaps.join(", ")}` : "";
    addLog(
      `Cancelled ${orderId} ($${res.removed.price.toFixed(2)} × ${res.removed.qty})${swapNote}`,
      "default",
    );
  };

  const handleRandomOrder = () => {
    const mid =
      bestBid && bestAsk
        ? (bestBid.price + bestAsk.price) / 2
        : bestBid
          ? bestBid.price + 0.5
          : bestAsk
            ? bestAsk.price - 0.5
            : 100;
    const randSide: OrderSide = Math.random() < 0.5 ? "bid" : "ask";
    const offset =
      (Math.floor(Math.random() * 5) - 1) * 0.5 * (randSide === "bid" ? -1 : 1);
    const price = Math.max(1, roundPrice(mid + offset));
    const qty = Math.floor(Math.random() * 25) + 5;
    handlePlaceOrder({ side: randSide, orderType: "limit", price, qty });
  };

  const handleReset = () => {
    setBook(createInitialOrderBook());
    setHighlightedBids([0]);
    setHighlightedAsks([0]);
    addLog("Reset order book to sample data.", "default");
  };

  const handleClear = () => {
    setBook({
      bids: [],
      asks: [],
      trades: [],
      nextSeq: 1,
      nextTradeId: 1,
    });
    setHighlightedBids([]);
    setHighlightedAsks([]);
    addLog("Cleared both heaps and trade tape.", "default");
  };

  return (
    <Box>
      {/* Controls */}
      <Stack spacing={1.5} sx={{ mb: 2.5 }}>
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={1.25}
          alignItems={{ xs: "stretch", md: "center" }}
          flexWrap="wrap"
          useFlexGap
        >
          <ToggleButtonGroup
            size="small"
            value={side}
            exclusive
            onChange={(_e, next: OrderSide | null) => {
              if (next) setSide(next);
            }}
            aria-label="order side"
          >
            <ToggleButton
              value="bid"
              sx={{
                fontWeight: 700,
                "&.Mui-selected": {
                  color: BID_COLOR,
                  backgroundColor: alpha(BID_COLOR, 0.16),
                },
              }}
            >
              Buy (Bid)
            </ToggleButton>
            <ToggleButton
              value="ask"
              sx={{
                fontWeight: 700,
                "&.Mui-selected": {
                  color: ASK_COLOR,
                  backgroundColor: alpha(ASK_COLOR, 0.16),
                },
              }}
            >
              Sell (Ask)
            </ToggleButton>
          </ToggleButtonGroup>

          <ToggleButtonGroup
            size="small"
            color="primary"
            value={orderType}
            exclusive
            onChange={(_e, next: OrderType | null) => {
              if (next) setOrderType(next);
            }}
            aria-label="order type"
          >
            <ToggleButton value="limit">Limit</ToggleButton>
            <ToggleButton value="market">Market</ToggleButton>
          </ToggleButtonGroup>

          <TextField
            size="small"
            type="number"
            label="Price ($)"
            value={priceInput}
            disabled={orderType === "market"}
            onChange={(e) => setPriceInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handlePlaceOrder();
            }}
            slotProps={{ htmlInput: { step: "0.5", min: "0.01" } }}
            sx={{ width: { xs: "100%", sm: 112 } }}
          />
          <TextField
            size="small"
            type="number"
            label="Qty"
            value={qtyInput}
            onChange={(e) => setQtyInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handlePlaceOrder();
            }}
            slotProps={{ htmlInput: { step: "1", min: "1" } }}
            sx={{ width: { xs: "100%", sm: 90 } }}
          />
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handlePlaceOrder()}
            sx={{
              backgroundColor: side === "bid" ? BID_COLOR : ASK_COLOR,
              color: "#04110b",
              "&:hover": {
                backgroundColor: side === "bid" ? "#16a34a" : "#e11d48",
              },
            }}
          >
            Place {orderType === "market" ? "Market" : "Limit"}
          </Button>
        </Stack>

        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1.25}
          alignItems={{ xs: "flex-start", sm: "center" }}
          justifyContent="space-between"
          flexWrap="wrap"
          useFlexGap
        >
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Button
              size="small"
              variant="outlined"
              startIcon={<CompareArrowsIcon />}
              disabled={!isCrossed}
              onClick={handleMatchStep}
            >
              Match Top
            </Button>
            <Button
              size="small"
              variant="outlined"
              color="secondary"
              startIcon={<ShuffleIcon />}
              onClick={handleRandomOrder}
            >
              Random Order
            </Button>
            <Button
              size="small"
              variant="text"
              color="inherit"
              startIcon={<RestartAltIcon />}
              onClick={handleReset}
              sx={{ color: "text.secondary" }}
            >
              Reset
            </Button>
            <Button
              size="small"
              variant="text"
              color="inherit"
              startIcon={<DeleteOutlineIcon />}
              onClick={handleClear}
              sx={{ color: "text.secondary" }}
            >
              Clear
            </Button>
          </Stack>

          <FormControlLabel
            control={
              <Switch
                size="small"
                checked={autoMatch}
                onChange={(e) => setAutoMatch(e.target.checked)}
              />
            }
            label={
              <Typography variant="caption" color="text.secondary">
                Auto-match crossing orders
              </Typography>
            }
          />
        </Stack>
      </Stack>

      {/* KPI Strip */}
      <Stack
        direction="row"
        spacing={1.25}
        flexWrap="wrap"
        useFlexGap
        sx={{ mb: 2.5 }}
      >
        <Box
          sx={{
            px: 1.5,
            py: 0.75,
            borderRadius: 1.5,
            border: "1px solid",
            borderColor: alpha(BID_COLOR, 0.35),
            backgroundColor: alpha(BID_COLOR, 0.08),
          }}
        >
          <Typography
            variant="caption"
            sx={{
              display: "block",
              fontSize: "0.62rem",
              color: "text.disabled",
            }}
          >
            BEST BID (MAX ROOT)
          </Typography>
          <Typography
            variant="body2"
            sx={{ fontWeight: 700, color: BID_COLOR }}
          >
            {bestBid ? `$${bestBid.price.toFixed(2)} × ${bestBid.qty}` : "—"}
          </Typography>
        </Box>

        <Box
          sx={{
            px: 1.5,
            py: 0.75,
            borderRadius: 1.5,
            border: "1px solid",
            borderColor: alpha(ASK_COLOR, 0.35),
            backgroundColor: alpha(ASK_COLOR, 0.08),
          }}
        >
          <Typography
            variant="caption"
            sx={{
              display: "block",
              fontSize: "0.62rem",
              color: "text.disabled",
            }}
          >
            BEST ASK (MIN ROOT)
          </Typography>
          <Typography
            variant="body2"
            sx={{ fontWeight: 700, color: ASK_COLOR }}
          >
            {bestAsk ? `$${bestAsk.price.toFixed(2)} × ${bestAsk.qty}` : "—"}
          </Typography>
        </Box>

        <Box
          sx={{
            px: 1.5,
            py: 0.75,
            borderRadius: 1.5,
            border: "1px solid",
            borderColor: isCrossed
              ? alpha(theme.palette.warning.main, 0.5)
              : "divider",
            backgroundColor: isCrossed
              ? alpha(theme.palette.warning.main, 0.1)
              : alpha(theme.palette.background.default, 0.45),
          }}
        >
          <Typography
            variant="caption"
            sx={{
              display: "block",
              fontSize: "0.62rem",
              color: "text.disabled",
            }}
          >
            SPREAD
          </Typography>
          <Typography
            variant="body2"
            sx={{
              fontWeight: 700,
              color: isCrossed ? "warning.light" : "text.primary",
            }}
          >
            {spread === null
              ? "—"
              : isCrossed
                ? `$${spread.toFixed(2)} (CROSSED)`
                : `$${spread.toFixed(2)}`}
          </Typography>
        </Box>

        <Box
          sx={{
            px: 1.5,
            py: 0.75,
            borderRadius: 1.5,
            border: "1px solid",
            borderColor: "divider",
            backgroundColor: alpha(theme.palette.background.default, 0.45),
          }}
        >
          <Typography
            variant="caption"
            sx={{
              display: "block",
              fontSize: "0.62rem",
              color: "text.disabled",
            }}
          >
            LAST TRADE
          </Typography>
          <Typography
            variant="body2"
            sx={{ fontWeight: 700, color: "primary.light" }}
          >
            {lastTrade
              ? `$${lastTrade.price.toFixed(2)} × ${lastTrade.qty}`
              : "—"}
          </Typography>
        </Box>

        <Box
          sx={{
            px: 1.5,
            py: 0.75,
            borderRadius: 1.5,
            border: "1px solid",
            borderColor: "divider",
            backgroundColor: alpha(theme.palette.background.default, 0.45),
          }}
        >
          <Typography
            variant="caption"
            sx={{
              display: "block",
              fontSize: "0.62rem",
              color: "text.disabled",
            }}
          >
            TRADES
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 700 }}>
            {book.nextTradeId - 1}
          </Typography>
        </Box>
      </Stack>

      {/* Dual Heaps (side by side) */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, minmax(0, 1fr))",
          },
          gap: 2.5,
          mb: 2.5,
        }}
      >
        <HeapBookPanel
          title="Bids — Max-Heap"
          subtitle="Highest price at root (FIFO tie-break)"
          side="bid"
          orders={book.bids}
          highlighted={highlightedBids}
          onCancel={handleCancelOrder}
        />
        <HeapBookPanel
          title="Asks — Min-Heap"
          subtitle="Lowest price at root (FIFO tie-break)"
          side="ask"
          orders={book.asks}
          highlighted={highlightedAsks}
          onCancel={handleCancelOrder}
        />
      </Box>

      {/* Recent Trades + Operation Log */}
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 7 }}>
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
              Recent Trades
            </Typography>
            <Divider sx={{ mb: 1 }} />
            {book.trades.length === 0 ? (
              <Typography
                variant="caption"
                sx={{ color: "text.disabled", display: "block", py: 1.5 }}
              >
                No trades yet. Place a crossing limit order or a market order to
                match heap roots.
              </Typography>
            ) : (
              <TableContainer sx={{ maxHeight: 220 }}>
                <Table size="small" stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontSize: "0.68rem" }}>#</TableCell>
                      <TableCell sx={{ fontSize: "0.68rem" }}>Price</TableCell>
                      <TableCell sx={{ fontSize: "0.68rem" }}>Qty</TableCell>
                      <TableCell sx={{ fontSize: "0.68rem" }}>
                        Aggressor
                      </TableCell>
                      <TableCell sx={{ fontSize: "0.68rem" }}>Orders</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {book.trades.map((trade) => (
                      <TableRow key={trade.id}>
                        <TableCell
                          sx={{ fontSize: "0.72rem", color: "text.disabled" }}
                        >
                          {trade.id}
                        </TableCell>
                        <TableCell
                          sx={{
                            fontSize: "0.72rem",
                            fontWeight: 700,
                            color:
                              trade.aggressor === "bid" ? BID_COLOR : ASK_COLOR,
                          }}
                        >
                          ${trade.price.toFixed(2)}
                        </TableCell>
                        <TableCell sx={{ fontSize: "0.72rem" }}>
                          {trade.qty}
                        </TableCell>
                        <TableCell sx={{ fontSize: "0.72rem" }}>
                          {trade.aggressor === "bid" ? "BUY" : "SELL"}
                        </TableCell>
                        <TableCell
                          sx={{ fontSize: "0.72rem", color: "text.secondary" }}
                        >
                          {trade.bidId} ↔ {trade.askId}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Box>
        </Grid>

        <Grid size={{ xs: 12, lg: 5 }}>
          <OperationLog entries={logs} />
        </Grid>
      </Grid>

      {/* Python Reference Implementation */}
      <Box sx={{ mt: 2.5 }}>
        <CodeBlock
          title="Python Implementation — OrderBook Class"
          language="python"
          code={ORDER_BOOK_PYTHON_CODE}
        />
      </Box>
    </Box>
  );
}
