# FrameLock

FrameLock is a lightweight character-continuity workspace for image-to-video creators. Define a character's appearance, hair, clothing, accessories, and voice; attach a reference image; then build a strict, reusable prompt for each scene.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Credit-safe by design

FrameLock does not call an image or video generation API. Character profile data and the resized reference image are stored in the browser's local storage when you save the lock. The prompt updates locally and can be copied into the generator you choose. This means no generation credits are used in FrameLock, and your uploaded image is not sent to a FrameLock server.

A text prompt cannot guarantee perfect consistency across every model. For best results, attach the same reference image in a generator that supports character-reference controls, and keep its seed and generation settings consistent. Voice matching also depends on the selected generator supporting voice references.
