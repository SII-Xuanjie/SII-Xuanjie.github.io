# Xuanjie Mao / 毛宣杰

A static bilingual research homepage. No build step or external dependencies.

## GitHub Pages
Create a public repository named `SII-Xuanjie.github.io` under the `SII-Xuanjie` account.
Put the contents of this folder (including `.nojekyll`) in the root of the default branch.
Under Settings → Pages, choose Deploy from a branch, select the default branch and /(root), then save.
Review all files before pushing: the website and the contents of a public repository are public.

## Local preview
Run `python3 -m http.server 8000` here and open http://localhost:8000/. Opening index.html
as a file can prevent the JavaScript modules from loading in some browsers.

## Editing
- `index.html`: biography, affiliations, research and email links; default English text and Chinese translations (`data-zh`).
- `photos.js`: titles and categories; name each display image `KEY.webp` and its thumbnail `KEY-t.webp`.
- `assets/`: metadata-stripped, resized WebP files.
- `main.js`: language switch, gallery and lightbox.
- `trajectory.js`: procedural 3D research illustration.
- `style.css`: responsive layout, palette and type.
