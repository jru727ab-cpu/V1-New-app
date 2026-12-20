# FrameLock

FrameLock is a lightweight character-continuity workspace for image-to-video creators. Define a character's appearance, hair, clothing, accessories, and voice; attach a reference image; then build a strict, reusable prompt for each scene.

Download a portable lock kit to carry the character profile, locked attributes, reference image, and shot details between devices. Import that JSON kit in FrameLock, or download the reference image and attach it directly to the image-to-video generator you use.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy to Vercel

Import this repository into Vercel and use the default Next.js build settings. The FrameLock workspace needs no provider API keys. The repository's separate login and signup pages require `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` if you intend to use authentication.

## Credit-safe by design

FrameLock does not call an image or video generation API. Character profile data and the resized reference image are stored in the browser's local storage when you save the lock. The prompt updates locally and can be copied into the generator you choose. Downloaded kits are JSON files that contain your reference image data, so keep them private like the original image. No generation credits are used in FrameLock, and your uploaded image is not sent to a FrameLock server.

A provider-agnostic kit keeps the same reference assets and identity details ready to reuse, but no external tool can force a third-party model to preserve identity. For best results, attach the same reference image in a generator that supports character-reference controls, and keep its seed and generation settings consistent. Voice matching also depends on the selected generator supporting voice references.
