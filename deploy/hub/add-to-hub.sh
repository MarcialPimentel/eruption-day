#!/usr/bin/env bash
# One-time setup: adds Eruption Day to the hub droplet (the shared server running Marz's browser games).
# Run it on the droplet as the deploy user (docs/deploy.md, step 3):
#
#   bash add-to-hub.sh        (any file name works)
#
# It adds the eruption-day service and its volume to /opt/hub/docker-compose.yml, a eruption.marz.gg
# block to /opt/hub/Caddyfile and an inbox key to /opt/hub/.env (never shown), checks them, then reloads
# Caddy. It never downloads or starts the game: the first deploy does. Safe to run twice. If anything fails, all three files are put back exactly as they were.
# Afterwards, copy the compose and Caddy changes into the hub repo, the master copy of the server's files.
set -euo pipefail
umask 077
cd "${HUB_DIR:-/opt/hub}"   # HUB_DIR is only for rehearsing on a copy

for f in docker-compose.yml Caddyfile; do
  [ -f "$f" ] || { echo "ERROR: there's no $f in $(pwd). Nothing was changed."; exit 1; }
done
stamp=$(date -u +%Y%m%d-%H%M%S)-$$
had_env=1
[ -f .env ] || { had_env=0; touch .env; }
for f in docker-compose.yml Caddyfile .env; do cp -p "$f" "$f.before-eruption-day-$stamp"; done

# However this script ends, a run that didn't get to the end puts everything back. The files are rewritten
# in place, not replaced: Caddy sees its file through a mount that follows the original.
finished=0; reloading=0
tidy() {
  code=$?
  if [ "$finished" = 0 ]; then
    for f in docker-compose.yml Caddyfile .env; do cat "$f.before-eruption-day-$stamp" > "$f"; done
    [ "$had_env" = 1 ] || rm -f .env
    # A reload that failed or was cut short may still have changed something, so Caddy gets the old file back too.
    if [ "$reloading" = 1 ]; then
      docker compose exec -T caddy caddy reload --config - --adapter caddyfile < Caddyfile > /dev/null 2>&1 || echo "WARNING: Caddy didn't take its old file back either. Check that the other games open."
    fi
    echo "ERROR: that didn't work, so the hub's files were put back as they were. Nothing was changed."
    [ "$code" != 0 ] || code=1
  fi
  # The copies of .env hold every game's secrets, so none is left behind. The other two stay only if they differ.
  rm -f ".env.before-eruption-day-$stamp" .eruption-day.tmp
  for f in docker-compose.yml Caddyfile; do
    if cmp -s "$f" "$f.before-eruption-day-$stamp"; then rm -f "$f.before-eruption-day-$stamp"; fi
  done
  exit "$code"
}
trap tidy EXIT
rewrite() { cat .eruption-day.tmp > "$1"; }

echo "==> 1/5 docker-compose.yml"
grep -q '^x-logging: &logging' docker-compose.yml || { echo "There's no 'x-logging: &logging' block (the hub's log limits)."; exit 1; }
grep -q '^volumes:' docker-compose.yml || { echo "There's no top-level 'volumes:' line."; exit 1; }
if grep -q '^  eruption-day:' docker-compose.yml; then
  echo "Already has the eruption-day service."
else
  service=$(cat <<'SERVICE'
  # Eruption Day (repo: eruption-day, deploy/hub/add-to-hub.sh). Serves the page (the game runs in the
  # browser) and keeps player feedback, on port 8080 inside Docker; Caddy is the only way in. A restart
  # interrupts nothing. A tiny server, so it gets a smaller cap than the online games.
  eruption-day:
    image: ghcr.io/marcialpimentel/eruption-day:latest
    restart: unless-stopped
    environment:
      PORT: "8080"
      # Private feedback inbox, https://eruption.marz.gg/feedback-inbox (repo: eruption-day, docs/deploy.md).
      FEEDBACK_KEY: ${ERUPTION_DAY_FEEDBACK_KEY:-}
    volumes:
      - eruption-day-data:/app/data
    stop_grace_period: 5s
    healthcheck:
      test: ["CMD", "node", "-e", "fetch('http://localhost:8080/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
      interval: 30s
      timeout: 5s
      retries: 3
      start_period: 10s
    logging: *logging
    mem_limit: 128m
    cpus: 0.25
SERVICE
)
  SERVICE="$service" awk '/^volumes:/ && !done { print ENVIRON["SERVICE"] "\n"; done = 1 } { print }' docker-compose.yml > .eruption-day.tmp
  rewrite docker-compose.yml
  echo "Added the eruption-day service."
fi
if grep -q '^  eruption-day-data:' docker-compose.yml; then
  echo "Already has the eruption-day-data volume."
else
  awk '{ print } /^volumes:/ && !done { print "  eruption-day-data:"; done = 1 }' docker-compose.yml > .eruption-day.tmp
  rewrite docker-compose.yml
  echo "Added the eruption-day-data volume."
fi

echo "==> 2/5 The feedback inbox's key"
new_key=0
if grep -q '^ERUPTION_DAY_FEEDBACK_KEY=.' .env; then
  echo "Already has ERUPTION_DAY_FEEDBACK_KEY."
else
  key=$(od -An -N20 -tx1 /dev/urandom | tr -d ' \n')
  [ "${#key}" = 40 ] || { echo "Couldn't make a key."; exit 1; }
  # An empty entry goes, and a last line without a line break gets one.
  awk '!/^ERUPTION_DAY_FEEDBACK_KEY=/ { print }' .env > .eruption-day.tmp
  printf 'ERUPTION_DAY_FEEDBACK_KEY=%s\n' "$key" >> .eruption-day.tmp
  rewrite .env
  [ "$had_env" = 1 ] || chmod 600 .env
  new_key=1
  echo "Made a key and saved it in $(pwd)/.env as ERUPTION_DAY_FEEDBACK_KEY (not shown here)."
fi
docker compose config -q

echo "==> 3/5 Caddyfile"
if grep -q '^eruption\.marz\.gg' Caddyfile; then
  echo "Already has eruption.marz.gg."
else
  [ -z "$(tail -c1 Caddyfile)" ] || echo >> Caddyfile
  cat >> Caddyfile <<'CADDY'

# Eruption Day (repo: eruption-day). The game container serves the page and keeps player feedback.
eruption.marz.gg {
	encode gzip
	reverse_proxy eruption-day:8080
}
CADDY
  echo "Added eruption.marz.gg."
fi
# Caddy is given this folder's Caddyfile. The path inside its container can be an old copy, and loading that would take other games offline.
docker compose exec -T caddy caddy validate --config - --adapter caddyfile < Caddyfile > .eruption-day.tmp 2>&1 || { echo "Caddy says the Caddyfile is invalid:"; tail -5 .eruption-day.tmp; exit 1; }

echo "==> 4/5 Reloading Caddy (no downtime for the other games)"
reloading=1
docker compose exec -T caddy caddy reload --config - --adapter caddyfile < Caddyfile > .eruption-day.tmp 2>&1 || { echo "Caddy wouldn't reload:"; tail -5 .eruption-day.tmp; exit 1; }
finished=1

if [ "$new_key" = 1 ] && [ -n "$(docker compose ps -q eruption-day 2>/dev/null)" ]; then
  echo "Restarting Eruption Day so it picks up its key (the other games aren't touched)."
  docker compose up -d eruption-day
fi

echo "==> 5/5 Is eruption.marz.gg being served, with a real certificate? (up to two minutes)"
# Asks this server's own Caddy, by name. Any answer over HTTPS will do: a 502 only means the game isn't deployed yet.
# No answer means no certificate, or Caddy isn't using the new address. The files stay: they're valid and already loaded.
answer=000; tries=${CHECK_TRIES:-24}
while [ "$tries" -gt 0 ]; do
  answer=$(curl -s -o /dev/null -m 10 -w '%{http_code}' --resolve eruption.marz.gg:443:127.0.0.1 https://eruption.marz.gg/healthz) || answer=000
  [ "$answer" = 000 ] || break
  tries=$((tries - 1)); [ "$tries" = 0 ] || sleep "${CHECK_WAIT:-5}"
done
if [ "$answer" = 000 ]; then
  echo "NOT DONE: the files are added and Caddy loaded them, but eruption.marz.gg doesn't answer over HTTPS yet."
  # Says whether the record exists, never the address: this output gets pasted into chats.
  if getent hosts eruption.marz.gg > /dev/null; then echo "It has a DNS record, so look at Caddy's log: docker compose logs --tail 50 caddy"; else echo "It has no DNS record yet (docs/deploy.md, step 2)."; fi
  echo "Then run this script again. It won't add anything twice."
  exit 1
fi
echo "Done. eruption.marz.gg answers over HTTPS (status $answer)."
if [ -n "$(docker compose ps -q eruption-day 2>/dev/null)" ]; then
  echo "The game is already running."
else
  echo "The game isn't running yet, and that's fine: its first deploy downloads and starts it. Until then the address shows an error."
fi
