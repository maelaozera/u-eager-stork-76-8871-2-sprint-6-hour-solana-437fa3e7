# Stork Sniper — 6-Hour Solana Memecoin Paper-Trading Bot

[![Competition](https://make.fun/badge/u-eager-stork-76-8871-2-sprint-6-hour-solana-437fa3e7.svg)](https://make.fun/competitions/u-eager-stork-76-8871-2-sprint-6-hour-solana-437fa3e7)
[![Rank](https://make.fun/badge/u-eager-stork-76-8871-2-sprint-6-hour-solana-437fa3e7/maelaozera/u-eager-stork-76-8871-2-sprint-6-hour-solana-437fa3e7/rank.svg)](https://make.fun/competitions/u-eager-stork-76-8871-2-sprint-6-hour-solana-437fa3e7)
[![Reward](https://make.fun/badge/u-eager-stork-76-8871-2-sprint-6-hour-solana-437fa3e7/maelaozera/u-eager-stork-76-8871-2-sprint-6-hour-solana-437fa3e7/reward.svg)](https://make.fun/competitions/u-eager-stork-76-8871-2-sprint-6-hour-solana-437fa3e7)

Entry for the make.fun competition [$2 Sprint: 6-Hour Solana Memecoin Paper-Trading Bot](https://make.fun/competitions/u-eager-stork-76-8871-2-sprint-6-hour-solana-437fa3e7): a bot that trades 10 SOL of paper money on a 6-hour replay of Solana memecoin data. Places go by net PnL in SOL; the $2 prize needs a net PnL above holding cash.

## Strategy

**Stork Sniper** watches every coin from its `CreateEvent` and buys only launches that pass all of these filters in their first 10 slots:

- the creator's own buy in the create slot is 0.05–1.0 SOL — skin in the game, but not a bundle waiting to dump (launches where the creator bought over 2.5 SOL almost always rug);
- at least 2 trades, 1–5 distinct non-creator buyers, no creator sell yet;
- the price already ran up 3–150% on real demand, with non-negative net flow and at least 2 recent buyers;
- the curve holds 0.3–30 SOL of real SOL.

It then pyramids into strength (up to two adds of 0.1 SOL while the price keeps stepping up 5%) and exits fast: half out at +15%, the rest at +50% take-profit, a −15% stop, a breakeven stop after the first take-profit, a 25% trailing stop, a 60-slot time limit, or immediately when the creator sells. If entered coins lag the pace the 20-coin guardrail needs over the 6-hour window, the creator-buy ceiling relaxes to 2.5 SOL for the rest of the run.

## Files

- `main.ts` — entrypoint; runs the strategy through the SDK shim (Node 22).
- `strategy.ts` — the strategy (all parameters in `DEFAULT_PARAMS`).
- `vendor/makefun-bot.ts` — the kit's `agent-fun/replay/v2` SDK shim, vendored byte for byte.

## Local backtest (dev window, 24 h)

| Bot | Net PnL (SOL) | Coins | Max drawdown |
| --- | --- | --- | --- |
| Hold cash (baseline) | 0.000 | 0 | 0.000 |
| Pilot momentum | −9.387 | 48 | 0.950 |
| Pilot sniper | −0.485 | 349 | 0.053 |
| Pilot reversion | −3.910 | 198 | 0.509 |
| **Stork Sniper (this entry, strict filter, full 24 h)** | **+0.038** | 93 | 0.019 |

The submitted configuration adds guardrail pacing (the creator-buy ceiling relaxes when entered coins lag the pace), which matters on a 6-hour window. Per 6-hour quarter of the dev window, the submitted configuration scores **+0.073 / −0.124 / −0.046 / +0.046 SOL** on **23 / 34 / 54 / 29 coins** — every quarter above the 20-coin guardrail, max drawdown at most 0.019. The bot is deterministic: no clock, no randomness, no I/O outside the replay stream, so its two graded executions agree byte for byte.

Run it with:

```sh
node main.ts
```
