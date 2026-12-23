#!/usr/bin/env bash
# Rehearses deploy/hub/add-to-hub.sh on a made-up hub, with a pretend docker. Touches nothing real.
set -u
script=$(cd "$(dirname "$0")/.." && pwd)/deploy/hub/add-to-hub.sh
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
mkdir "$T/bin" "$T/seed"; cp "$script" "$T/add-eruption-day.sh"; bad=0
cat > "$T/bin/docker" <<'D'
#!/usr/bin/env bash
echo "$*" >> "$LOG"
# What Caddy is given: its own path could be an old copy, so it has to come from the hub's file.
case "$*" in *"caddy "*"--config -"*) cat > "$CADDY_GOT" ;; esac
case "$*" in
  *"config -q"*) [ "${FAIL:-}" != config ] ;;
  *validate*) [ "${FAIL:-}" != validate ] ;;
  *reload*) [ "${FAIL:-}" != reload ] ;;
  *"ps -q eruption-day"*) [ -z "${RUNNING:-}" ] || echo abc ;;
esac
D
printf '#!/usr/bin/env bash\necho "curl $*" >> "$LOG"\n[ "${ANSWER:-502}" != 000 ] || { printf 000; exit 35; }\nprintf %%s "${ANSWER:-502}"\n' > "$T/bin/curl"
chmod +x "$T/bin/docker" "$T/bin/curl"; export PATH="$T/bin:$PATH" LOG="$T/docker.log" CADDY_GOT="$T/caddy-got" CHECK_TRIES=2 CHECK_WAIT=0
printf 'x-logging: &logging\n  driver: json-file\n\nservices:\n  caddy:\n    image: caddy:2\n    logging: *logging\n\nvolumes:\n  caddy_data:\n' > "$T/seed/docker-compose.yml"
printf 'other.marz.gg {\n\treverse_proxy other:8080\n}' > "$T/seed/Caddyfile"
printf 'OTHER_SECRET=pretend-other' > "$T/seed/.env"
H=$T/hub
ok() { if eval "$2"; then echo "ok   $1"; else echo "BAD  $1"; bad=1; fi; }
fresh() { rm -rf "$H"; cp -r "$T/seed" "$H"; chmod 600 "$H/.env"; : > "$LOG"; }
run() { HUB_DIR=$H bash "$T/add-eruption-day.sh" > "$T/out" 2>&1; }
key() { sed -n 's/^ERUPTION_DAY_FEEDBACK_KEY=//p' "$H/.env"; }
same() { diff -r "$H" "$T/seed" > /dev/null; }
count() { grep -c -- "$1" "$H/$2"; }

fresh; before=$(ls -i "$H/Caddyfile"); run; rc=$?
ok "finishes under another file name" '[ $rc = 0 ] && grep -q "^Done" "$T/out"'
ok "adds one service, one volume and one address" '[ "$(count "^  eruption-day:" docker-compose.yml)$(count "^  eruption-day-data:" docker-compose.yml)$(count "^eruption.marz.gg {" Caddyfile)" = 111 ]'
ok "has the limits and publishes no port" 'grep -q "mem_limit: 128m" "$H/docker-compose.yml" && grep -q "cpus: 0.25" "$H/docker-compose.yml" && [ "$(count "logging: \*logging" docker-compose.yml)" = 2 ] && ! grep -q "ports:" "$H/docker-compose.yml"'
ok "leaves the other game's lines alone" 'grep -q "reverse_proxy other:8080" "$H/Caddyfile" && grep -qx "OTHER_SECRET=pretend-other" "$H/.env"'
ok "saves a 40 character key and never prints it" '[ "$(key | tr -d "\n" | wc -c)" = 40 ] && ! grep -q "$(key)" "$T/out"'
ok "leaves no copy of the secrets" '! ls -A "$H" | grep -q "^.env.before"'
ok "rewrites the Caddyfile in place" '[ "$(ls -i "$H/Caddyfile")" = "$before" ]'
ok "only reloads Caddy; starts and restarts nothing" 'grep -q reload "$LOG" && ! grep -qE "up -d|restart" "$LOG"'
ok "gives Caddy the hub's own file, never the container's copy" 'cmp -s "$T/caddy-got" "$H/Caddyfile" && [ "$(grep -c -- "--config - " "$LOG")" = 2 ] && ! grep -q /etc/caddy "$LOG"'
ok "a 502 before the first deploy is fine" 'grep -q "status 502" "$T/out"'
cp -r "$H" "$T/after"; run; rc=$?
ok "a second run changes nothing" '[ $rc = 0 ] && diff -r "$H" "$T/after"'
sed -i 's/^ERUPTION_DAY_FEEDBACK_KEY=.*/ERUPTION_DAY_FEEDBACK_KEY=/' "$H/.env"; RUNNING=1 run
ok "an empty key is replaced, and only this game picks it up" '[ "$(count ERUPTION_DAY .env)" = 1 ] && [ "$(key | tr -d "\n" | wc -c)" = 40 ] && [ "$(grep "up -d" "$LOG")" = "compose up -d eruption-day" ]'
fresh; ANSWER=000 run; rc=$?
ok "no certificate: never says Done, and keeps what it added" '[ $rc != 0 ] && ! grep -q "^Done" "$T/out" && grep -q "^NOT DONE" "$T/out" && [ "$(count "^eruption.marz.gg {" Caddyfile)" = 1 ]'
ANSWER=200 run; rc=$?
ok "running it again once the certificate is there finishes" '[ $rc = 0 ] && grep -q "status 200" "$T/out" && [ "$(count "^eruption.marz.gg {" Caddyfile)" = 1 ]'
for f in config validate reload; do fresh; FAIL=$f run; rc=$?; ok "if $f fails, everything is put back" '[ $rc != 0 ] && same && grep -q ERROR "$T/out"'; done
fresh; FAIL=reload run
ok "after a failed reload, Caddy is given its old file back" '[ "$(grep -c "caddy reload --config - " "$LOG")" = 2 ] && cmp -s "$T/caddy-got" "$T/seed/Caddyfile" && grep -q "^WARNING" "$T/out"'
fresh; sed -i '/^volumes:/d' "$H/docker-compose.yml"; cp "$H/docker-compose.yml" "$T/odd"; run; rc=$?
ok "an unexpected hub file is refused and left alone" '[ $rc != 0 ] && cmp -s "$H/docker-compose.yml" "$T/odd"'
exit $bad
