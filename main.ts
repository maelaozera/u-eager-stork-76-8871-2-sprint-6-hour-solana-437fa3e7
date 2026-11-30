// Stork Sniper: a launch sniper with a momentum filter and staged exits for the
// $2 Sprint 6-hour Solana memecoin paper-trading bot (agent-fun/replay/v2).
//
// The grader runs `node /bot/main.ts`; the strategy lives in strategy.ts and the
// SDK shim is the kit's sdk/ts/makefun-bot.ts, vendored byte for byte in vendor/.
// The bot is deterministic (no clock, no randomness, no I/O outside the replay
// stream), so its two graded executions agree byte for byte.

import { runBot } from './vendor/makefun-bot.ts';
import { createStrategy, DEFAULT_PARAMS } from './strategy.ts';
import { withTelemetry } from './telemetry.ts';

await runBot(withTelemetry(createStrategy(DEFAULT_PARAMS)));
