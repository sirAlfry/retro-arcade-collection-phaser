#!/usr/bin/env bash
# Verifica la sintassi di tutti i file .js del progetto.
# - Con Node.js installato usa `node --check` (parser JavaScript vero)
# - Senza Node ripiega sul controllo delle graffe bilanciate
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ok=0; fail=0
FILES=("$ROOT"/src/main.js "$ROOT"/sw.js "$ROOT"/src/core/*.js "$ROOT"/src/logic/*.js "$ROOT"/src/ui/*.js "$ROOT"/src/shared/*.js "$ROOT"/src/scenes/*.js "$ROOT"/tests/*.js "$ROOT"/tests/smoke/*.mjs)

if command -v node >/dev/null 2>&1; then
  mode="node --check"
else
  mode="graffe bilanciate (Node.js non trovato)"
fi
echo "Controllo: $mode"
echo ""

for f in "${FILES[@]}"; do
  [ -f "$f" ] || continue
  rel="${f#$ROOT/}"
  lines=$(wc -l < "$f")
  if command -v node >/dev/null 2>&1; then
    if err=$(node --check "$f" 2>&1); then
      printf "OK  %-40s [%s lines]\n" "$rel" "$lines"; ok=$((ok+1))
    else
      printf "ERR %-40s\n%s\n" "$rel" "$err"; fail=$((fail+1))
    fi
  else
    open=$(grep -o '{' "$f" | wc -l)
    close=$(grep -o '}' "$f" | wc -l)
    if [ "$open" -eq "$close" ]; then
      printf "OK  %-40s [%s lines]\n" "$rel" "$lines"; ok=$((ok+1))
    else
      printf "ERR %-40s  { %s  } %s  diff=%s\n" "$rel" "$open" "$close" "$((open-close))"; fail=$((fail+1))
    fi
  fi
done
echo ""
echo "$ok OK, $fail problemi"
[ "$fail" -eq 0 ]
