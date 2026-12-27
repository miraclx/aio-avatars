# AIO Avatars

Profile pictures for everyone on your [AIOHub](https://github.com/miraclx/aiohub): 3,643 to choose from, in 100 packs.
Browse them at [aio-avatars.miraclx.workers.dev](https://aio-avatars.miraclx.workers.dev/).

- **Nuvio:** 42 animals, portraits and sketches from Nuvio’s own profile artwork.
- **Brand packs:** 2,509 Netflix, Disney+, Prime Video, Paramount+, PlayStation, Xbox and Steam profile pictures, and Sonny
  Angels, from the community’s Jellyfin avatar collection.
- **DiceBear:** 69 drawn styles, from Adventurer and Lorelei to Pixel Art, 12 pictures each.
- **DiceBear Animated:** 22 of those styles, moving, 12 pictures each.

## Choose one

In AIOHub, tap your picture under **You** and pick one from any pack, or press **Choose for me**. Every new hub has these
packs from the start.

## Read the list from any app

The whole list is one file, `packs.json`:

```
$ curl -s https://aio-avatars.miraclx.workers.dev/packs.json | jq '.packs[0] | {name, count: (.items | length), first: .items[0]}'
{
  "name": "Nuvio",
  "count": 42,
  "first": {
    "id": "avatar_saul_goodman",
    "name": "Bao",
    "category": "animals",
    "url": "https://api.nuvio.tv/storage/v1/object/public/avatars/animals/bao-v1.png",
    "file": "animals/bao-v1.png",
    "bg": "#FF7900"
  }
}
```

Each picture’s link points to where its maker publishes it. The animated packs are GIFs hosted on this site, so they move in
any app that shows a GIF. Each pack names its source’s credit and license.

## Add your own pack

Put a file like this anywhere on https:

```json
{
  "name": "Nora’s drawings",
  "packs": [
    {
      "id": "garden",
      "name": "Garden",
      "license": "CC BY 4.0",
      "credit": "Drawn by Nora.",
      "creditUrl": "https://example.com/",
      "items": [
        {"id": "fern", "name": "Fern", "category": "plants", "url": "https://example.com/fern.png"}
      ]
    }
  ]
}
```

Then, in AIOHub, open **Hub → General → Avatar packs**, press **+ Add a pack source** and paste its address. The Picture
sheet shows its packs beside these, under the file’s `name`. A pack needs an `id`, a `name` and at least one picture with an
https link; `category` groups the pictures inside it. When two sources have a pack with the same `id`, the one higher in the
list shows.

## Run your own copy

```
npx wrangler deploy
```

The packs live in `public/data.json`. The gallery is `public/index.html`, `public/app.js` and `public/style.css`. The animated
packs’ GIFs still load from aio-avatars.miraclx.workers.dev, where their links point.

## License

MIT or Apache-2.0, at your option, unless a file says otherwise. Each pack carries its source’s own credit and license
in `public/data.json`.
