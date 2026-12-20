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

## Using it from a phone

`HOST=0.0.0.0 npm start` makes it reachable by other devices on your network at
`http://<your computer's IP>:3000`. Use `PORT=4000` to change the port.
