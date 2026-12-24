# Art mock-up: measured against its limits

Written by `npm run art:measure`. Limits: [src/art/limits.json](../../src/art/limits.json).

Graphics card used: ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 (0x00002487) Direct3D11 vs_5_0 ps_5_0, D3D11). Frames were allowed to come as fast as they could, so numbers above 60 show spare room. Other sessions were using this PC at the same time, so the numbers move a little between runs.

| Run | Calm, frames a second | Eruption, frames a second | Slowest 1 in 100 | Draws | Triangles | Wanted | Result |
|---|---|---|---|---|---|---|---|
| Laptop settings | 368 | 242 | 47 | 77 | 290k | 60 | inside |
| Laptop settings, 4 times the crowd | 358 | 413 | 172 | 77 | 573k | 60 | holds (past the triangle limit on purpose) |
| Phone settings, phone-sized screen | 374 | 490 | 114 | 68 | 122k | 30 | inside |
| Phone settings, this PC slowed 4 times | 323 | 220 | 34 | 68 | 122k | 30 | inside |

Script size: 152 KB zipped (limit 260).

**Not measured:** a real phone, or a laptop without its own graphics card (this PC has a desktop card). The phone rows are this PC drawing a phone-sized screen with the phone settings, the last one with its processor slowed four times. That does not slow the graphics card.
