# Sound Board

Run `npm start`, then open http://localhost:3000. Nothing to install besides Node.

## Adding sounds

1. Drop a folder into `sounds/`. Each folder is a section of the page.
2. Put `.mp3` files in it. Each file is a button, titled with its file name
   (underscores become spaces).
3. Refresh the page.

## Naming sections

Map folder names to section headings in `categories.json`:

```json
{
  "animals": "Animal Noises",
  "movie-quotes": "Movie Quotes"
}
```

Sections appear in the order listed. Folders that aren't listed come after,
alphabetically, under their folder name. Empty folders are hidden.

## Editing sounds

Tap **Edit** (top right), then a sound. Drag the two handles to
set where it starts (attack) and stops (cutoff), and set its gain. Tap **Done** to
go back to playing. **Reset** undoes a sound's edits.

Edits are saved in the browser you make them in. The mp3 files aren't changed, and
other devices and visitors don't see your edits.

## Microphone

The bar at the bottom of every page turns the mic on and off. While it's on, your
voice plays through the speakers and all sounds dip to 15% (`DIP_LEVEL` in
`public/index.html`). Mic gain goes from 0 to 300% and is remembered.

If you hear squealing, the mic is picking up the speakers: lower the gain, move
the mic away, or use headphones. Browsers only allow the mic over https or on
localhost, so it works on GitHub Pages but not at a local network address.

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
