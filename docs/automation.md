# What happens when a change is merged

Every merge to `main` runs `.github/workflows/deploy.yml`:

1. **Build** the site (every pull request is built too, so a broken change shows up before merging).
2. **Deploy to Cloudflare**: the main site.
3. **Publish the build to the `site` branch**, a single commit holding the built site. From there:
   - the **Tor mirror** downloads it within 15 minutes (see `docs/server.md`)
   - the **GitHub Pages backup** at https://deshkiawaaz.github.io copies it every 3 hours
     (repo `DeshKiAwaaz/deshkiawaaz.github.io`)
4. **Timestamp**: a list of SHA-256 fingerprints of every article and data file is stamped with
   [OpenTimestamps](https://opentimestamps.org) and saved to the `proofs` branch. Every Monday,
   `upgrade-proofs.yml` adds the Bitcoin confirmation to the proofs. This lets anyone prove later
   what we published and when.
5. **archive.org**: the home page and every new or changed article are saved to the Wayback Machine.

Steps 4 and 5 never block a deploy: if a timestamp server or archive.org is down, the site still goes live.

## Checking a proof

```bash
pip install opentimestamps-client
git fetch origin proofs && git checkout origin/proofs -- proofs
ots verify proofs/2026/12/<file>.txt.ots
sha256sum src/content/articles/<article>.md   # compare with the line in the .txt
```
