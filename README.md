# Self-Hosted & Utility Tools Hub

**Live site: https://maxkim19931209-sudo.github.io/self-hosted-hub/**

A short, tested list of lightweight self-hosted tools for low-power
home servers (Intel N100-class, 4–8 GB RAM). Every pick includes what
it does, where it fits, its measured footprint, and the one pitfall to
know before you deploy. No heavy panels, no duplicate tools, no
"just buy more RAM."

## What's on the site

- **12 picks** — 9 tools + 3 guides, grouped by job:
  - Self-Hosted & Backup: Vaultwarden, Backrest, Scrutiny
  - File & Media Utilities: FileBrowser Quantum, Navidrome, Kavita
  - Productivity & Desktop Tools: FreshRSS, Glance, rtk
  - Setup Guides & Checklists: Low-Memory NAS Starter Pack,
    Tailscale-Only Access Pattern, Backup & Restore Test Checklist
- **Setup Packs** — downloadable Markdown guides, plus the complete
  paid pack below.
- **6 languages** — English (default), 简体中文, Español, Português,
  Deutsch, 日本語. Switch in the top navigation; your choice is
  remembered.

## Complete Setup Pack ($9)

Ready-to-run Docker Compose stack for the 8 container services
(memory limits preset for 4–8 GB, localhost-only bindings, read-only
media mounts) with `.env` template, Tailscale access patterns,
Vaultwarden HTTPS setup, and a 15-minute restore drill:

**https://maxventure272.gumroad.com/l/rlvdua**

## Run locally

The site is a single self-contained `index.html` — no build step.

```bash
git clone https://github.com/maxkim19931209-sudo/self-hosted-hub.git
cd self-hosted-hub
python3 -m http.server 8000
# open http://127.0.0.1:8000
```

Or just open `index.html` in a browser.

## Notes

- Footprints marked "measured" are idle measurements on N100-class
  hardware; your numbers will vary. Where no single number is honest,
  the card says so instead of inventing one.
- Each tool keeps its own upstream license and documentation —
  always check upstream docs before deploying, back up before
  changes, and test your restores.
- Contact: maxkim19931209@gmail.com
