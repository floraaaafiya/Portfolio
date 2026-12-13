# Aiman Afia · Sky World Portfolio

An interactive 3D portfolio: floating islands above the clouds, built with Three.js.

## Files
- `index.html`: the animated intro (city painting → character turns → "Hi, I'm Aiman" lines)
- `world.html`: the 3D floating-island world ("Explore my work" opens it)
- `world.html`: all the text of the 3D world (look for the `<template id="tpl-...">` blocks)
- `style.css`: colours, fonts, layout (change the colours at the top)
- `main.js`: the 3D world, sounds, music, camera flights and the guide character
- `assets/`: your photo and paintings

## Run it on your computer
Double-clicking `index.html` will NOT show the 3D world (browsers block it for local files).
Instead, use VS Code with the **Live Server** extension: right-click `index.html` and pick **Open with Live Server**.

## Put it online (GitHub Pages, free)
1. Go to github.com and click **New repository**.
2. Name it exactly: `afia0630ha-cloud.github.io`, set it to **Public**, and click **Create**.
3. Click **uploading an existing file**. Drag in `index.html`, `style.css`, `main.js`, `README.md` and the whole `assets` folder. Click **Commit changes**.
4. Go to **Settings → Pages**. Under "Branch", choose `main` and `/ (root)`, then click **Save**.
5. Wait 1–2 minutes and open https://afia0630ha-cloud.github.io

To update later: open the file on GitHub, click the ✏️ pencil, edit, then **Commit changes**. The site updates in about a minute.

## Quick edits
- Add a project: copy one `<article class="card">...</article>` block inside `tpl-robotics` and change the text.
- Add a painting: put the image in `assets/`, add it to the `ARTWORKS` list in `main.js` (so it floats in 3D) and add an `<img>` inside `tpl-gallery`.
- Change what the character says: edit `GUIDE_LINES` and `FUN_LINES` in `main.js`.
- Kaggle / art page links: replace the `href="#"` placeholders in `index.html`.

## Put in your own character (intro page)
Draw 3 frames of your character, the same size, on a transparent background:
1. `back.png`: facing away (looking at the city)
2. `side.png`: turned halfway
3. `front.png`: facing the viewer
Put them in `assets/character/` and change the `FRAMES` list near the top of the script in `index.html`
(for example `back: "assets/character/back.png"`). For a smoother turn, you can add more frames in between.
