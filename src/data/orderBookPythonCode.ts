export const ORDER_BOOK_PYTHON_CODE = `from dataclasses import dataclass
import heapq
from typing import Dict, List, Optional, Tuple

HeapEntry = Tuple[float, int, str]  # (priority_price, seq, order_id)


@dataclass
class Order:
    order_id: str
    side: str       # "bid" (buy) or "ask" (sell)
    price: float
    qty: int
    seq: int
    active: bool = True


@dataclass
class Trade:
    trade_id: int
    price: float
    qty: int
    bid_id: str
    ask_id: str
    aggressor: str  # "bid" or "ask"


class OrderBook:
    """Dual-heap matching engine with price-time (FIFO) priority."""

    def __init__(self) -> None:
        # Bids: max-heap via negated price (-price, seq, order_id)
        self.bids: List[HeapEntry] = []
        # Asks: min-heap via natural price (price, seq, order_id)
        self.asks: List[HeapEntry] = []
        self.orders: Dict[str, Order] = {}
        self.trades: List[Trade] = []
        self._next_seq = 1
        self._next_trade_id = 1

    def _clean_top(self, side: str) -> Optional[Order]:
        """Pop lazily cancelled or empty orders from the heap root."""
        heap = self.bids if side == "bid" else self.asks
        while heap:
            _, _, order_id = heap[0]
            order = self.orders.get(order_id)
            if order and order.active and order.qty > 0:
                return order
            heapq.heappop(heap)
        return None

    def best_bid(self) -> Optional[Order]:
        """Return the highest-priced active buy order in O(1) amortized."""
        return self._clean_top("bid")

    def best_ask(self) -> Optional[Order]:
        """Return the lowest-priced active sell order in O(1) amortized."""
        return self._clean_top("ask")

    def spread(self) -> Optional[float]:
        """Return best_ask - best_bid, or None if either side is empty."""
        bid, ask = self.best_bid(), self.best_ask()
        if not bid or not ask:
            return None
        return round(ask.price - bid.price, 2)

    def place_limit_order(
        self,
        side: str,
        price: float,
        qty: int,
        auto_match: bool = True,
    ) -> Tuple[Order, List[Trade]]:
        """Insert a limit order into its heap and optionally match crossing orders."""
        if side not in ("bid", "ask"):
            raise ValueError("side must be 'bid' or 'ask'")
        if price <= 0 or qty <= 0:
            raise ValueError("price and qty must be positive")

        seq = self._next_seq
        self._next_seq += 1
        prefix = "B" if side == "bid" else "A"
        order = Order(f"{prefix}{seq}", side, round(price, 2), qty, seq)
        self.orders[order.order_id] = order

        if side == "bid":
            heapq.heappush(self.bids, (-order.price, order.seq, order.order_id))
        else:
            heapq.heappush(self.asks, (order.price, order.seq, order.order_id))

        executed = self.match_orders() if auto_match else []
        return order, executed

    def place_market_order(self, side: str, qty: int) -> List[Trade]:
        """Consume liquidity from the opposite heap root until filled or empty."""
        if side not in ("bid", "ask"):
            raise ValueError("side must be 'bid' or 'ask'")
        if qty <= 0:
            raise ValueError("qty must be positive")

        seq = self._next_seq
        self._next_seq += 1
        incoming_id = f"{'B' if side == 'bid' else 'A'}{seq}"
        opposite_side = "ask" if side == "bid" else "bid"
        remaining = qty
        executed: List[Trade] = []

        while remaining > 0:
            resting = self._clean_top(opposite_side)
            if not resting:
                break

            fill_qty = min(remaining, resting.qty)
            trade = self._record_trade(
                price=resting.price,
                qty=fill_qty,
                bid_id=incoming_id if side == "bid" else resting.order_id,
                ask_id=incoming_id if side == "ask" else resting.order_id,
                aggressor=side,
            )
            executed.append(trade)
            remaining -= fill_qty
            resting.qty -= fill_qty

            if resting.qty == 0:
                resting.active = False
                heap = self.bids if opposite_side == "bid" else self.asks
                heapq.heappop(heap)

        return executed

    def fill_order(self) -> Optional[Trade]:
        """Match best bid against best ask once if prices cross (bid >= ask)."""
        bid, ask = self.best_bid(), self.best_ask()
        if not bid or not ask or bid.price < ask.price:
            return None

        fill_qty = min(bid.qty, ask.qty)
        # Resting order (earlier sequence) sets the execution price
        exec_price = bid.price if bid.seq < ask.seq else ask.price
        aggressor = "bid" if bid.seq > ask.seq else "ask"

        trade = self._record_trade(
            price=exec_price,
            qty=fill_qty,
            bid_id=bid.order_id,
            ask_id=ask.order_id,
            aggressor=aggressor,
        )

        bid.qty -= fill_qty
        ask.qty -= fill_qty

        if bid.qty == 0:
            bid.active = False
            heapq.heappop(self.bids)
        if ask.qty == 0:
            ask.active = False
            heapq.heappop(self.asks)

        return trade

    def match_orders(self) -> List[Trade]:
        """Repeatedly fill crossing heap roots until spread is positive."""
        executed: List[Trade] = []
        while True:
            trade = self.fill_order()
            if not trade:
                break
            executed.append(trade)
        return executed

    def cancel_order(self, order_id: str) -> Optional[Order]:
        """Lazily cancel an order in O(1); removed when it reaches the heap root."""
        order = self.orders.get(order_id)
        if not order or not order.active:
            return None
        order.active = False
        return order

    def _record_trade(
        self,
        price: float,
        qty: int,
        bid_id: str,
        ask_id: str,
        aggressor: str,
    ) -> Trade:
        trade = Trade(
            trade_id=self._next_trade_id,
            price=price,
            qty=qty,
            bid_id=bid_id,
            ask_id=ask_id,
            aggressor=aggressor,
        )
        self._next_trade_id += 1
        self.trades.append(trade)
        return trade`;
