import type { Verdict } from './judge';
import type { Plan, RunName } from './model';
export interface Row { run: RunName; group: string; name: string; verdict: Verdict; seedScores: number[]; plan: Plan }
