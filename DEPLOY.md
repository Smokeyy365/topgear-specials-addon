# Deploying to GitHub Pages

Copy-paste steps to publish the addon and install it. I've already initialised
the local git repo and made the first commit, so you only need to create the
GitHub repo, push, and turn on Pages.

The examples assume the repo is named **`topgear-specials-addon`**. If you pick a
different name, swap it in throughout — the install URL changes to match.

---

## 1. Create an empty repo on GitHub

Go to <https://github.com/new> and create a repo:

- **Owner:** Smokeyy365
- **Name:** `topgear-specials-addon`
- **Visibility:** **Public** (required for free GitHub Pages)
- **Do NOT** add a README, .gitignore, or license — this project already has them.

Click **Create repository**.

## 2. Push this project

In a terminal in the project folder
(`D:\Documents\New project\stremio-topgear-specials`):

```bash
git remote add origin https://github.com/Smokeyy365/topgear-specials-addon.git
git branch -M main
git push -u origin main
```

(The first push will prompt you to authenticate — Git Credential Manager / your
browser. That's the GitHub sign-in I can't do for you.)

## 3. Turn on GitHub Pages

On the repo page: **Settings → Pages**, then under **Build and deployment**:

- **Source:** *Deploy from a branch*
- **Branch:** `main`  •  **Folder:** `/docs`
- **Save**

Wait ~1 minute for the first deploy. Your site goes live at:

```
https://smokeyy365.github.io/topgear-specials-addon/
```

## 4. Install in Stremio

Two ways:

- **Easiest:** open the landing page
  `https://smokeyy365.github.io/topgear-specials-addon/` and click
  **➕ Install in Stremio**.
- **Manual:** in Stremio → Addons → paste this into the search box and install:
  ```
  https://smokeyy365.github.io/topgear-specials-addon/manifest.json
  ```

The three catalog rows then appear under **Discover** (and you can pin them to
your Board / home).

---

## Updating later

After editing `data/specials.json`:

```bash
npm run build
git add -A
git commit -m "Update specials"
git push
```

GitHub Pages redeploys automatically within a minute or two.

## Optional: deploy with the GitHub CLI instead

If you install the GitHub CLI (`winget install --id GitHub.cli`) and run
`gh auth login` once, steps 1–2 collapse to:

```bash
gh repo create topgear-specials-addon --public --source . --push
```

You'd still enable Pages via **Settings → Pages** (step 3), or with:

```bash
gh api -X POST repos/Smokeyy365/topgear-specials-addon/pages \
  -f "source[branch]=main" -f "source[path]=/docs"
```
