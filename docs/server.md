# The Tor server

A free Google Cloud e2-micro (Debian 13, 1 GB RAM + 1 GB swap) runs the private side.
Readers on the normal web are served by Cloudflare; this server only answers over Tor.
Its public IP is deliberately not written down here.

## What runs on it

| Service | What it does | Listens on |
|---|---|---|
| `nginx` | Serves the built site (`/var/www/mirror/current`) | `127.0.0.1:8090` only |
| `update-mirror.timer` | Every 15 minutes, downloads a new build from the repo's `site` branch if there is one (runs as user `mirrorsync`, keeps the last 3 builds) | n/a |
| `tor-mirror` | Onion address for the website mirror | no public port |
| `globaleaks` | Anonymous submissions; runs its own Tor and onion address | `127.0.0.1` only (`/etc/default/globaleaks`: `LISTENING_IP=127.0.0.1`) |
| `egress-cap.timer` | Every 10 minutes, stops `tor-mirror` once 750 MB has been sent this month (the free tier includes 1 GB), and starts it again next month | n/a |
| `vnstat` | Counts traffic for the cap | n/a |
| `unattended-upgrades` | Installs security updates | n/a |

The mirror uses its own Tor service (`/etc/tor/mirror-torrc`, data in `/var/lib/tor-mirror`)
because the GlobaLeaks package disables the system `tor` service on install and on every upgrade.

## Onion addresses

- Website mirror: `paodkzv75s3rmd4lyxipxftddypxl23e7xgczpkzzemtsfnfwzoeq2ad.onion`
- Submissions (GlobaLeaks): published on the site once its setup is finished

The mirror's address comes from the key in `/var/lib/tor-mirror/deshkiawaaz/`. Losing that
folder means losing the address, so keep an offline backup of it.

## Updating the mirror

Automatic: merging to `main` publishes the build to the `site` branch, and the server
picks it up within 15 minutes. The server needs no GitHub login, and GitHub has no key
to the server. To update right away: `sudo systemctl start update-mirror`.

## Checks

```bash
systemctl is-active nginx tor-mirror globaleaks egress-cap.timer update-mirror.timer
journalctl -u update-mirror -n 5 # mirror updates
vnstat -i ens4 -m              # traffic this month
journalctl -t egress-cap -n 5  # cap decisions
```

## Notes

- Google Cloud's firewall should allow only SSH (22). Ports 80 and 443 should be closed there too:
  GlobaLeaks adds redirects from 80/443 to itself.
- The GlobaLeaks package signing key expires on 2026-12-31. If updates fail after that,
  fetch the new key from https://deb.globaleaks.org/globaleaks.asc.
