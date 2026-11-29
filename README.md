[![Make.fun](https://make.fun/badge/rubiks-cube-solver-01-run-20261129.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)
[![Rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/itslanaa/rubiks-cube-solver-01/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)
[![Reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/itslanaa/rubiks-cube-solver-01/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)

# Rubik's Cube Solver

Entry for the Make.fun bounty **rubiks-cube-solver-01-run-20261129**
("solve 10 scrambled 3x3 cubes in 60 seconds").

## What it is

`main.ts` (Node 22, plain JavaScript in erasable TypeScript syntax) solves a
set of 10 scrambled cubes. It is a Kociemba two-phase solver run in
multi-view mode: for each cube it searches all 24 whole-cube rotations,
each in its original and inverse form, enumerating phase-1 states up to
three moves past the minimal depth (up to 30 G1 states per depth) and
solving phase 2 by IDA*, keeping the shortest solution found. All pruning
tables (slice/flip, slice/twist, slice-perm/corner-perm,
slice-perm/edge-perm) are built at runtime by BFS, so the repo ships only
this code — no tables, no network, no clock, no randomness. The output is
fully deterministic: the same input always produces byte-identical
solutions.

## How it runs

```
node /bot/main.ts
```

It reads `/input/<id>/cube.txt` (54-letter facelet string, Kociemba order
U,R,F,D,L,B) and writes `/output/<id>/solution.txt` (moves separated by
spaces, e.g. `U R2 F'`). Outside the container, `MAKEFUN_INPUT_DIR` and
`MAKEFUN_OUTPUT_DIR` stand in for `/input` and `/output`.

## Practice-set result (kit scorer, verified)

Score **740,829** (passed=1, 10/10 answered, every solution replays to
solved). Per instance: i001 16 moves, i002 17, i003 16, i004 20, i005 17,
i006 19, i007 20, i008 19, i009 20, i010 17. Single-CPU wall time about
41–45 seconds for the whole set of 10 (limit 60 s); two runs produce
byte-identical outputs.
