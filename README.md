# Muhammad Adam — Portfolio

Personal portfolio for my IT internship (OJT, 15 Mar – 30 Jul 2027).
Plain HTML, CSS and JavaScript. No build step, no frameworks.

## Run it on your computer

Open `index.html` in a browser, or run a tiny local server from this folder:

```
python -m http.server 8000
```

Then go to http://localhost:8000

## Folder map

| Path | What's in it |
|---|---|
| `index.html` | All the page content (English) |
| `assets/js/i18n.js` | Bahasa Melayu translations, one line per text |
| `assets/js/main.js` | Animations, ID-card physics, language switch |
| `assets/css/style.css` | All styling; colours are set at the top |
| `assets/img/` | Photos and screenshots |
| `assets/files/` | Resume PDF |
| `DESIGN.md` | Colours, fonts and motion rules |

## Swap a placeholder for a real picture

Find the `<div class="ph">` (placeholder) in `index.html` and replace it with an image, for example:

```html
<img src="assets/img/render-01.jpg" alt="Short description of the render" loading="lazy">
```

Keep images under about 300 KB each (export as JPG or WebP, 1600 px wide is plenty).

## Put it on GitHub

1. Create a new public repository on github.com, e.g. `portfolio`.
2. Upload every file in this folder (drag and drop works), keeping the folders as they are.

## Put it live on Netlify

1. On app.netlify.com choose **Add new site → Import an existing project → GitHub** and pick the repo.
2. Leave the build command empty and set the publish directory to `/`.
3. Deploy. Then rename the site under **Site configuration → Change site name** (e.g. `adam-aura`).

Every time you push a change to GitHub, Netlify updates the live site on its own.
