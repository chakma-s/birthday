# Fairytale & Ghibli Birthday Website

A four-section, Pixar & Studio Ghibli–inspired birthday surprise built with semantic HTML5, modern CSS, and vanilla JavaScript — ready for zero-build static hosting on **GitHub Pages**.

---

## Project Structure

```text
Happy_Birthday/
├── .nojekyll
├── index.html
├── README.md
├── assets/
│   ├── decorations/
│   │   ├── favicon.svg
│   │   ├── finale-sakura-tree-bg.jpg
│   │   ├── magic-lavender-bg.jpg
│   │   ├── princess-sky-bg.jpg
│   │   └── sakura-ghibli-bg.jpg
│   ├── images/
│   │   ├── img1.jpg
│   │   ├── img2.jpg
│   │   ├── img3.jpg
│   │   ├── img4.jpg
│   │   └── img5.jpg
│   └── music/
│       └── song-1.mp3
├── css/
│   └── style.css
└── js/
    ├── config.js        ← Personalize name, messages, photo captions & tracks here
    ├── animations.js
    ├── music.js
    └── main.js
```

---

## How to Personalize

### 1. Edit Name, Messages & Captions
Open [`js/config.js`](js/config.js) and edit:
- `name`: Recipient's name (shown in the page title, hero, and finale).
- `hero`: Eyebrow, greeting, subtitle, CTA label, and scroll hint.
- `photos`: Image paths, captions, `alt` text, and `position` (`object-position` focal coordinates).
- `magicSection`: Letter greeting, paragraphs, sign-off, signature, and secret envelope message.
- `finaleSection`: Final wish heading, message, cake prompt, and closing line.

### 2. Replace Photographs
Place up to five photos in `assets/images/` (currently `img1.jpg` through `img5.jpg`) and match their paths in `photos` inside [`js/config.js`](js/config.js).

### 3. Replace or Add Background Music (Up to 5 Tracks)
Place up to five `.mp3` or `.wav` tracks in `assets/music/` and list their relative paths under `music.tracks` in [`js/config.js`](js/config.js).
> Keep all paths **relative** (no leading `/`) so everything loads cleanly on a GitHub Pages subpath such as `https://<username>.github.io/<repo>/`.

---

## Deploying to GitHub Pages

1. **Create a new repository** on GitHub (for example, `Happy_Birthday`).
2. **Initialize & push** from this folder:
   ```bash
   git init
   git add .
   git commit -m "Deploy birthday surprise website"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
3. On GitHub, open your repository's **Settings → Pages**.
4. Under **Build and deployment → Source**, select **Deploy from a branch**.
5. Choose branch **`main`** and folder **`/ (root)`**, then click **Save**.
6. Wait 1–2 minutes for GitHub Pages to build, then open:
   `https://<your-username>.github.io/<your-repo>/`
