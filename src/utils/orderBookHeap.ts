export type OrderSide = "bid" | "ask";
export type OrderType = "limit" | "market";

export interface Order {
  id: string;
  side: OrderSide;
  price: number;
  qty: number;
  seq: number;
}

export interface Trade {
  id: number;
  price: number;
  qty: number;
  bidId: string;
  askId: string;
  aggressor: OrderSide;
}

export interface OrderBookState {
  bids: Order[]; // Max-heap: highest price, then lowest seq
  asks: Order[]; // Min-heap: lowest price, then lowest seq
  trades: Trade[];
  nextSeq: number;
  nextTradeId: number;
}

export function roundPrice(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Returns true if `child` has higher priority than `parent` in the heap.
 * Bids: Max-heap on price, FIFO tie-breaker on seq.
 * Asks: Min-heap on price, FIFO tie-breaker on seq.
 */
function hasHigherPriority(
  child: Order,
  parent: Order,
  side: OrderSide,
): boolean {
  if (child.price !== parent.price) {
    return side === "bid"
      ? child.price > parent.price
      : child.price < parent.price;
  }
  return child.seq < parent.seq;
}

function siftUp(arr: Order[], startIndex: number, side: OrderSide) {
  const heap = [...arr];
  const touched: number[] = [startIndex];
  const swaps: string[] = [];
  let i = startIndex;

  while (i > 0) {
    const parent = Math.floor((i - 1) / 2);
    if (!hasHigherPriority(heap[i], heap[parent], side)) break;
    swaps.push(
      `$${heap[i].price.toFixed(2)} ↔ $${heap[parent].price.toFixed(2)} (${i}↔${parent})`,
    );
    [heap[parent], heap[i]] = [heap[i], heap[parent]];
    i = parent;
    touched.push(i);
  }

  return { heap, touched, swaps };
}

function siftDown(arr: Order[], startIndex: number, side: OrderSide) {
  const heap = [...arr];
  const touched: number[] = [startIndex];
  const swaps: string[] = [];
  let i = startIndex;

  while (i < heap.length) {
    const left = 2 * i + 1;
    const right = 2 * i + 2;
    let target = i;

    if (
      left < heap.length &&
      hasHigherPriority(heap[left], heap[target], side)
    ) {
      target = left;
    }
    if (
      right < heap.length &&
      hasHigherPriority(heap[right], heap[target], side)
    ) {
      target = right;
    }
    if (target === i) break;

    swaps.push(
      `$${heap[i].price.toFixed(2)} ↔ $${heap[target].price.toFixed(2)} (${i}↔${target})`,
    );
    [heap[i], heap[target]] = [heap[target], heap[i]];
    i = target;
    touched.push(i);
  }

  return { heap, touched, swaps };
}

export function heapInsert(heap: Order[], order: Order, side: OrderSide) {
  return siftUp([...heap, order], heap.length, side);
}

export function heapExtractTop(heap: Order[], side: OrderSide) {
  if (heap.length === 0) {
    return {
      top: undefined as Order | undefined,
      heap: [] as Order[],
      touched: [] as number[],
      swaps: [] as string[],
    };
  }
  const top = heap[0];
  if (heap.length === 1) {
    return { top, heap: [], touched: [], swaps: [] };
  }
  const moved = [heap[heap.length - 1], ...heap.slice(1, -1)];
  const { heap: nextHeap, touched, swaps } = siftDown(moved, 0, side);
  return { top, heap: nextHeap, touched, swaps };
}

export function heapRemoveById(
  heap: Order[],
  orderId: string,
  side: OrderSide,
) {
  const idx = heap.findIndex((o) => o.id === orderId);
  if (idx === -1) {
    return {
      removed: undefined as Order | undefined,
      heap,
      touched: [] as number[],
      swaps: [] as string[],
    };
  }
  const removed = heap[idx];
  if (idx === heap.length - 1) {
    return { removed, heap: heap.slice(0, -1), touched: [], swaps: [] };
  }
  const next = [...heap];
  next[idx] = next.pop() as Order;
  const up = siftUp(next, idx, side);
  const down = siftDown(up.heap, idx, side);
  const touched = Array.from(new Set([...up.touched, ...down.touched]));
  return {
    removed,
    heap: down.heap,
    touched,
    swaps: [...up.swaps, ...down.swaps],
  };
}

export function createInitialOrderBook(): OrderBookState {
  const sampleBids: Array<{ price: number; qty: number }> = [
    { price: 100.0, qty: 18 },
    { price: 99.5, qty: 24 },
    { price: 99.0, qty: 15 },
    { price: 98.5, qty: 30 },
    { price: 98.0, qty: 12 },
  ];
  const sampleAsks: Array<{ price: number; qty: number }> = [
    { price: 101.0, qty: 14 },
    { price: 101.5, qty: 20 },
    { price: 102.0, qty: 28 },
    { price: 102.5, qty: 16 },
    { price: 103.0, qty: 22 },
  ];

  let nextSeq = 1;
  let bids: Order[] = [];
  for (const item of sampleBids) {
    const seq = nextSeq++;
    bids = heapInsert(
      bids,
      { id: `B${seq}`, side: "bid", price: item.price, qty: item.qty, seq },
      "bid",
    ).heap;
  }

  let asks: Order[] = [];
  for (const item of sampleAsks) {
    const seq = nextSeq++;
    asks = heapInsert(
      asks,
      { id: `A${seq}`, side: "ask", price: item.price, qty: item.qty, seq },
      "ask",
    ).heap;
  }

  return {
    bids,
    asks,
    trades: [],
    nextSeq,
    nextTradeId: 1,
  };
}

export interface MatchStepResult {
  state: OrderBookState;
  trade: Trade | null;
  touchedBids: number[];
  touchedAsks: number[];
}

/**
 * Executes a single trade between best bid (max-heap root) and best ask (min-heap root)
 * when their prices cross (bid.price >= ask.price).
 */
export function matchOneStep(state: OrderBookState): MatchStepResult {
  const bestBid = state.bids[0];
  const bestAsk = state.asks[0];
  if (!bestBid || !bestAsk || bestBid.price < bestAsk.price) {
    return { state, trade: null, touchedBids: [], touchedAsks: [] };
  }

  const execQty = Math.min(bestBid.qty, bestAsk.qty);
  // Resting order (earlier seq) sets execution price
  const execPrice = bestBid.seq < bestAsk.seq ? bestBid.price : bestAsk.price;
  const aggressor: OrderSide = bestBid.seq > bestAsk.seq ? "bid" : "ask";

  const trade: Trade = {
    id: state.nextTradeId,
    price: execPrice,
    qty: execQty,
    bidId: bestBid.id,
    askId: bestAsk.id,
    aggressor,
  };

  let bids = [...state.bids];
  let asks = [...state.asks];
  let touchedBids: number[] = [0];
  let touchedAsks: number[] = [0];

  if (bestBid.qty === execQty) {
    const res = heapExtractTop(bids, "bid");
    bids = res.heap;
    touchedBids = res.touched;
  } else {
    bids[0] = { ...bestBid, qty: bestBid.qty - execQty };
  }

  if (bestAsk.qty === execQty) {
    const res = heapExtractTop(asks, "ask");
    asks = res.heap;
    touchedAsks = res.touched;
  } else {
    asks[0] = { ...bestAsk, qty: bestAsk.qty - execQty };
  }

  return {
    state: {
      ...state,
      bids,
      asks,
      trades: [trade, ...state.trades].slice(0, 20),
      nextTradeId: state.nextTradeId + 1,
    },
    trade,
    touchedBids,
    touchedAsks,
  };
}
