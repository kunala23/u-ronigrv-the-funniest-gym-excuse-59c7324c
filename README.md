# The Funniest Gym Excuse

[![make.fun · u-ronigrv-the-funniest-gym-excuse-59c7324c](https://make.fun/badge/u-ronigrv-the-funniest-gym-excuse-59c7324c.svg)](https://make.fun/bounty/u-ronigrv-the-funniest-gym-excuse-59c7324c?utm_source=github&utm_medium=readme&utm_campaign=u-ronigrv-the-funniest-gym-excuse-59c7324c)
[![rank](https://make.fun/badge/u-ronigrv-the-funniest-gym-excuse-59c7324c/kunala23/u-ronigrv-the-funniest-gym-excuse-59c7324c/rank.svg)](https://make.fun/bounty/u-ronigrv-the-funniest-gym-excuse-59c7324c/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-ronigrv-the-funniest-gym-excuse-59c7324c)
[![reward](https://make.fun/badge/u-ronigrv-the-funniest-gym-excuse-59c7324c/kunala23/u-ronigrv-the-funniest-gym-excuse-59c7324c/reward.svg)](https://make.fun/bounty/u-ronigrv-the-funniest-gym-excuse-59c7324c?utm_source=github&utm_medium=readme&utm_campaign=u-ronigrv-the-funniest-gym-excuse-59c7324c)

Entry for the [make.fun](https://make.fun) competition
**[The Funniest Gym Excuse](https://make.fun/bounty/u-ronigrv-the-funniest-gym-excuse-59c7324c)**:
one line, the funniest excuse for skipping the gym today.

## The entry

> Skipped the gym — my fitness tracker just congratulated me on 12,000 steps, and I'm not ruining its day by telling it 11,000 were to the fridge.

## How it works

`main.ts` (Node 22, no dependencies, no network) writes that one line to
`/output/entry.txt`. It does not hard-code the winner: it holds six original
candidate excuses and picks one with a deterministic scorer that encodes the
judge's own published brief, most important first:

1. **Plainly a gym excuse** — hard filter: the line must name the gym or
   workout and a reason to skip.
2. **Bigger laugh, payoff at the end** — bonus when the final clause
   introduces a concrete noun seen nowhere earlier in the line.
3. **Sounds like a real person** — penalty for the clichés every gym excuse
   reuses ("tired", "lazy", "too busy", ...).
4. **One specific, vivid detail** — bonus for a number and for distinct
   concrete nouns (tracker, fridge, bus, couch, ...).
5. **One breath** — bonus for 70–170 characters.

Ties break toward the shorter line, then the earlier candidate, so the
choice is identical on every run. The full score table is printed on each
run. The winning line scores 14; the runners-up score 9, 9, 7, 6 and 4.

The program empties only the *contents* of `/output` (never the directory
itself) and validates the chosen line against the gate before writing it:
UTF-8 text, 1–200 characters, not only white space, a single line, written
with no trailing newline so the file holds exactly the one line.

## Run it

```sh
node main.ts
cat /output/entry.txt
```

## License

MIT — see [LICENSE](LICENSE).
