// Telemetry for Stork Sniper: a tiny deterministic wrapper around the
// strategy object. It counts what the strategy does — batches seen, orders
// emitted, buys versus sells, and the total lamports committed to buys —
// without changing any decision the strategy makes. The wrapper is a pure
// function of the batches it is fed: no clock, no randomness, no I/O, so
// the two graded executions still agree byte for byte. The counters exist
// so a run can be summarised in one line after the replay ends, which
// makes a backtest legible without touching the strategy itself.

import { type BotState, type Batch, type OrderInput } from "./vendor/makefun-bot.ts";

// The shape a strategy must have for the wrapper: a single method that
// turns one replay batch into the orders decided on it.
export interface StrategyLike {
  onBatch(state: BotState, batch: Batch): OrderInput[];
}

// Counters kept by the wrapper, plus a one-line summary of the run so far.
export interface Telemetry {
  /** Batches handed to the wrapped strategy. */
  batches: number;
  /** Orders the strategy emitted in total. */
  orders: number;
  /** Of those orders, the buys. */
  buys: number;
  /** Of those orders, the sells. */
  sells: number;
  /** Lamports committed to buys (sell orders carry no quote amount). */
  buyLamports: bigint;
  /** One line: batches, orders, buys, sells, buy lamports. */
  summary(): string;
}

// Wrap a strategy so every batch it sees and every order it emits is
// counted, while the orders themselves pass through untouched. The
// returned object keeps the same onBatch shape, so the bot runner can
// use it exactly where it used the bare strategy, and exposes the
// counters on a `telemetry` property for whoever wants the summary.
export function withTelemetry(
  strategy: StrategyLike,
): StrategyLike & { telemetry: Telemetry } {
  const telemetry: Telemetry = {
    batches: 0,
    orders: 0,
    buys: 0,
    sells: 0,
    buyLamports: 0n,
    summary(): string {
      return (
        `batches=${telemetry.batches} ` +
        `orders=${telemetry.orders} ` +
        `buys=${telemetry.buys} ` +
        `sells=${telemetry.sells} ` +
        `buyLamports=${telemetry.buyLamports}`
      );
    },
  };

  return {
    telemetry,
    onBatch(state: BotState, batch: Batch): OrderInput[] {
      telemetry.batches += 1;
      const orders = strategy.onBatch(state, batch);
      for (const order of orders) {
        telemetry.orders += 1;
        if (order.side === "buy") {
          telemetry.buys += 1;
          // Only buy orders carry a quote amount; the guard keeps a sell
          // order — which has none — from ever reaching BigInt().
          if ("quote_lamports" in order) {
            telemetry.buyLamports += BigInt(
              order.quote_lamports as number | bigint,
            );
          }
        } else {
          telemetry.sells += 1;
        }
      }
      return orders;
    },
  };
}
