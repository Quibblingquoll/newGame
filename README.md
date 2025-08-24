# Steel Dragon — Phaser 3 Beat ’Em Up

A left-to-right side-scrolling brawler (Double Dragon vibes) built with **Phaser 3 + Vite**.  
It ships with an **asset fetcher** (`npm run setup`) that downloads **real, web‑sourced** CC0/attribution‑friendly sprites, parallax backgrounds and audio into `assets/`.

> If you cloned this from GitHub or unzipped it locally, run the setup once to fetch assets:
>
> ```bash
> npm install
> npm run setup
> npm run dev
> ```

## Controls
- **Move:** Arrow keys or **WASD**
- **Jump:** **W** or **Space**
- **Light attack:** **J**
- **Heavy attack:** **K**
- **Grab/Throw:** **L** (close to enemy)
- **Pause:** **P** (adjust music/SFX volume)
- **Gamepad:** Left stick / D‑pad to move, A to jump, X/Y for attacks, B to grab

Mobile/touch devices auto‑enable on‑screen controls.

## Features (implemented)
- Basic belt‑lane movement, jump, light/heavy attacks, jump‑kick
- Simple grab + throw (stun then toss)
- Enemy AI with approach/attack/hurt/dead states; wave spawns + soft locks per segment
- Parallax background layers (auto‑loaded)
- Pickups: health and damage boost (timed)
- Hitstop, knockback, invulnerability frames (iframes)
- HUD (health, lives, score, wave); Pause with volume sliders
- Keyboard/Gamepad + optional mobile controls
- Vite dev server & GitHub Pages friendly build

> **Note:** This is a clean, educational starter. Combat timings and content are tuned for a short demo. Extend freely.

## Asset Setup
Run the fetcher to download and unpack CC0/attribution‑friendly assets:

```bash
npm install
npm run setup
```

If a host rate‑limits direct downloads, the script prints fallback links for manual download. Drop the zips into `tools/tmp/` and re‑run `npm run setup`.

## Deploy to GitHub Pages
Two easy options:

### 1) Deploy `/dist` with gh‑pages branch
```bash
npm run build
# push the `dist` folder to a `gh-pages` branch
# e.g., use the gh-pages CLI, or manually:
git init && git add -A && git commit -m "build"
git branch -M gh-pages
git remote add origin <YOUR_REPO_URL>
git push -f origin gh-pages
```
Then set **Pages** to deploy from the **gh-pages** branch (root).

### 2) Use `/docs` trick on `main`
```bash
npm run build
mkdir -p docs && cp -r dist/* docs/
git add docs && git commit -m "docs: site"
git push
```
Then set **Pages** to deploy from `/docs`.

## Credits & Licences
See **`credits.txt`** (bundled). All third‑party assets are either **CC0** or permissive *with attribution* as noted. The game code is MIT‑licensed.

---

Made with ❤️ in Phaser. Have fun punching pixels!
