/** Types for the two scoring functions the simulator shares with the studio's balance loop. The loop itself is a copy of the test-scene skill's master. */
interface Band { measure?: string; min?: number; max?: number; weight?: number }
export function miss(target: Band, value: number | null | undefined, shrink?: number): number;
export function score(targets: Band[], measures: Record<string, number>, shrink?: number): number;
