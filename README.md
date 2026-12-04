# CECS Engineering (Pvt) Ltd — Website

Static website (HTML + CSS + JavaScript) for CECS Engineering (Pvt) Ltd, ready to host free on **GitHub Pages**.

## Folder structure

```
cecs-website/
├── index.html              ← main page
├── 404.html                ← custom "page not found"
├── robots.txt
├── .nojekyll               ← tells GitHub Pages to serve files as-is
├── .gitignore
├── README.md
└── assets/
    ├── css/styles.css
    ├── js/script.js
    └── img/
        ├── featured-build.svg   ← placeholder image (replace with your photo)
        └── favicon.svg
```

## Publish on GitHub Pages (website method — no Git install needed)

1. Sign in at https://github.com and click **New repository**.
2. Name it, e.g. `cecs-website`. Set it to **Public**. Click **Create repository**.
3. Click **uploading an existing file**, then drag in **everything inside** the `cecs-website` folder
   (keep the `assets` folder structure; include `.nojekyll`). Click **Commit changes**.
4. Go to **Settings → Pages**.
5. Under **Build and deployment → Source**, choose **Deploy from a branch**.
   Branch: **main**, folder: **/ (root)** → **Save**.
6. Wait 1–2 minutes. Your site will be live at:
   `https://YOUR-USERNAME.github.io/cecs-website/`

> Tip: name the repository `YOUR-USERNAME.github.io` to get the shorter address `https://YOUR-USERNAME.github.io/`.

## Publish using Git (command line)

```bash
cd cecs-website
git init
git add .
git commit -m "Initial website upload"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/cecs-website.git
git push -u origin main
```
Then do steps 4–6 above.

## Replace the placeholder image

`assets/img/featured-build.svg` is a placeholder illustration. To use your real photo:
1. Copy your photo into `assets/img/` as `featured-build.jpg`.
2. In `index.html`, change both `assets/img/featured-build.svg` references (hero + Commercial project card) to `assets/img/featured-build.jpg`.
   Also update the `og:image` line in the `<head>`.

## Quote form

GitHub Pages cannot run server code, so the form works in one of two ways (set in `assets/js/script.js`):
- **Default:** opens the visitor's email app with the quote request pre-filled, addressed to `QUOTE_EMAIL`.
- **Better:** create a free form at https://formspree.io, copy your endpoint URL and paste it into `FORM_ENDPOINT`.
  Submissions then arrive in your inbox without opening an email app.

## Things to edit

| What | Where |
|---|---|
| Phone, email, address, text | `index.html` |
| Colours | `:root` variables at top of `assets/css/styles.css` |
| Estimator rates (USD/sq.ft) | `RATES` in `assets/js/script.js` |
| Quote email / Formspree | `QUOTE_EMAIL`, `FORM_ENDPOINT` in `assets/js/script.js` |

The cost estimator gives **indicative figures only** — adjust the rates to match your real pricing.

## Custom domain (optional)

Settings → Pages → **Custom domain**, enter your domain, and add the DNS records GitHub shows. Enable **Enforce HTTPS**.

## Update the site later

Edit a file on GitHub (pencil icon) or push new commits; the site redeploys automatically in about a minute.
