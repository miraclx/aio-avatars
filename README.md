# Avatar Packs for AIOHub

The default avatar gallery and pack manifest for [AIOHub](https://github.com/miraclx/aiohub).

The Worker serves:

- `/` - the gallery page to browse sources, packs, categories and pictures.
- `/packs.json` - the manifest AIOHub reads for its picture picker.
- `/:file` - static assets from `public/`.

The manifest contains 100 packs and 3,643 pictures: Nuvio (42), eight Brand packs
(2,509), 69 DiceBear styles with 12 seeds each (828), and 22 DiceBear Animated
styles with 12 SVG seeds each (264).

Pictures are remote URLs. No avatar artwork is bundled or stored here. Each pack
keeps its credit, source link and license note in `public/data.json`. The
`/packs.json` route reads that file and sends CORS headers for other apps.

## Files

- `src/index.js` - Worker routes for the manifest and static gallery.
- `public/data.json` - pack catalog and manifest data.
- `public/index.html`, `public/app.js`, `public/style.css` - browser gallery.
- `wrangler.jsonc` - Cloudflare Worker and static assets config.

## Run and deploy

```sh
npx wrangler deploy
```

The live manifest is at
`https://aio-avatars.miraclx.workers.dev/packs.json`. Point AIOHub at it under
**Hub -> General -> Avatar packs**, or leave the field empty to use it by default.

## License

MIT or Apache-2.0, at your option, unless a file says otherwise. Pack metadata
keeps each source's own credits and license notes.
