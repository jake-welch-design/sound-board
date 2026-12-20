# Sound Board

Run `npm start`, then open http://localhost:3000. Nothing to install besides Node.

## Adding sounds

1. Drop a folder into `sounds/`. Each folder is a category.
2. Put `.mp3` files in it. Each file is a button, titled with its file name
   (underscores become spaces).
3. Refresh the page.

## Naming categories

Map folder names to display names in `categories.json`:

```json
{
  "animals": "Animal Noises",
  "movie-quotes": "Movie Quotes"
}
```

Categories appear in the order listed. Folders that aren't listed come after,
alphabetically, under their folder name.

## Publishing to GitHub Pages

One-time setup: push this project to a GitHub repo with a `main` branch, then in
the repo go to **Settings > Pages** and set **Source** to **GitHub Actions**.
If the first deploy ran before you changed that setting, re-run it from the
**Actions** tab.

After that, every push to `main` rebuilds and publishes the site. If
`categories.json` has a typo the build fails and the live site stays as it was.

`npm run build` creates the same static site locally in `dist/`.

## Using your local copy from a phone

`HOST=0.0.0.0 npm start` makes it reachable by other devices on your network at
`http://<your computer's IP>:3000`. Use `PORT=4000` to change the port.
