# AIO Avatars

Profile pictures for everyone on your [AIOHub](https://github.com/miraclx/aiohub): 101 packs and 3,703 pictures, from
Nuvio's artwork, community brand avatars, DiceBear's styles and Pals, including animated GIFs for DiceBear Animated and
Pals. Browse them at
[aio-avatars.miraclx.workers.dev](https://aio-avatars.miraclx.workers.dev/).

## Use it

AIOHub reads this list from the start. Open your profile, choose Picture, and pick one.

Any app can read the same list:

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

Most pictures link to where their artist publishes them. The 22 DiceBear Animated packs are pre-rendered GIFs hosted
here (192 px, 30 frames at 15 fps, 2 second loops), so they load and animate in apps that cannot animate SVG. The
optional Bloub Animated pack is hosted here too. Each pack carries its source's credit and license in
`public/data.json`; DiceBear Animated styles are CC0 1.0.

## Add your own pack

Serve a file of the same shape over https and add its address in AIOHub under Hub, General, Avatar packs. Its packs
show beside these.

```json
{
  "version": 2,
  "packs": [
    {
      "id": "garden",
      "name": "Garden",
      "source": "Your name or site",
      "shape": "circle",
      "license": "CC BY 4.0",
      "credit": "Drawn by you.",
      "creditUrl": "https://example.com/",
      "items": [
        {"id": "fern", "name": "Fern", "category": "plants", "url": "https://example.com/fern.png"}
      ]
    }
  ]
}
```

Picture links must be https. `shape` is `circle` or `square`, and `category` groups the pictures inside a pack.

## Optional Bloub Animated pack

`public/bloub/packs.json` is a separate, optional source for AIOHub with the idle
Bloub Animated pack from Bloub's flat MIT bot (14 shapes x 12 colours, expressions
rotating through the catalogue): 168 loops, 192 px transparent, 60 frames at 20 fps,
3 s. Add `https://aio-avatars.miraclx.workers.dev/bloub/packs.json` under
**Hub -> General -> Avatar packs**, or leave it out. It is not in the default
gallery. The manifest is under `public/bloub/`, with Bloub's licence and credit and
`LICENSE-BLOUB.txt`. Generated GIFs are deployment artifacts and are not kept in
git. Only the flat `BloubBot` output is used; the noncommercial plush and OpenBot
entries are not included.

## Pals

The default gallery starts with **Pals**, 60 original friendly animated GIFs made
for AIO Avatars (12 shapes x 5 pastel palettes). Each is an opaque 192 px circular
tile with a gentle bob, slight tilt, blink and glance, drawn so the circle crops
cleanly in every player. Assets are under `public/pals/` and the manifest is
`public/pals/packs.json`; the GIFs are deployment artifacts and are not kept in git.

## Run your own copy

```
npx wrangler deploy
```

The packs live in `public/data.json`. The gallery is `public/index.html`, `public/app.js` and `public/style.css`.

## License

MIT or Apache-2.0, at your option, unless a file says otherwise. Each pack carries its source's own credit and license
in `public/data.json`.
