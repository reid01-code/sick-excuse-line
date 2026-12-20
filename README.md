# sick-excuse-line

A tiny deterministic program that validates and emits one sick-day excuse in which the immune system files a complaint, the couch grants asylum, and the voice only speaks in coughs. It checks length, form, and topic words, writes the line to `entry.txt`, and verifies the file round-trips byte for byte.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
