'use client';

import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';

type LockKey = 'face' | 'hair' | 'wardrobe' | 'voice' | 'accessories';
type CharacterProfile = {
  name: string;
  appearance: string;
  hair: string;
  wardrobe: string;
  voice: string;
  accessories: string;
  image: string;
};
type CharacterKit = {
  format: 'framelock-character-lock';
  version: 1;
  profile: CharacterProfile;
  locks: Record<LockKey, boolean>;
  shot: { scene: string; location: string; camera: string; spokenLine: string };
};

const initialProfile: CharacterProfile = {
  name: 'Main character',
  appearance: '',
  hair: '',
  wardrobe: '',
  voice: '',
  accessories: '',
  image: '',
};

const lockOptions: { key: LockKey; label: string; detail: string }[] = [
  { key: 'face', label: 'Face & identity', detail: 'Keep the same person and facial features' },
  { key: 'hair', label: 'Hair', detail: 'Keep color, cut, texture, and hairline' },
  { key: 'wardrobe', label: 'Clothing', detail: 'Keep the exact outfit and colors' },
  { key: 'voice', label: 'Voice', detail: 'Keep the same voice, accent, and delivery' },
  { key: 'accessories', label: 'Accessories', detail: 'Keep jewelry and other details' },
];

const initialLocks: Record<LockKey, boolean> = {
  face: true,
  hair: true,
  wardrobe: true,
  voice: true,
  accessories: true,
};

function isLockKit(value: unknown): value is CharacterKit {
  if (!value || typeof value !== 'object') return false;
  const kit = value as Record<string, unknown>;
  if (kit.format !== 'framelock-character-lock' || kit.version !== 1) return false;
  if (!kit.profile || typeof kit.profile !== 'object' || !kit.locks || typeof kit.locks !== 'object') return false;
  if (!kit.shot || typeof kit.shot !== 'object') return false;

  const profile = kit.profile as Record<string, unknown>;
  const locks = kit.locks as Record<string, unknown>;
  const shot = kit.shot as Record<string, unknown>;
  const profileKeys: (keyof CharacterProfile)[] = ['name', 'appearance', 'hair', 'wardrobe', 'voice', 'accessories', 'image'];
  const lockKeys: LockKey[] = ['face', 'hair', 'wardrobe', 'voice', 'accessories'];
  const shotKeys: (keyof CharacterKit['shot'])[] = ['scene', 'location', 'camera', 'spokenLine'];
  const validImage = profile.image === '' || (
    typeof profile.image === 'string' &&
    /^data:image\/(?:jpeg|png|webp);base64,/.test(profile.image)
  );

  return profileKeys.every((key) => typeof profile[key] === 'string') &&
    validImage &&
    lockKeys.every((key) => typeof locks[key] === 'boolean') &&
    shotKeys.every((key) => typeof shot[key] === 'string');
}

export default function Home() {
  const [profile, setProfile] = useState(initialProfile);
  const [locks, setLocks] = useState(initialLocks);
  const [scene, setScene] = useState('A quiet, natural moment. The character looks into the camera and gives a small, genuine smile.');
  const [location, setLocation] = useState('');
  const [camera, setCamera] = useState('');
  const [spokenLine, setSpokenLine] = useState('');
  const [promptCopied, setPromptCopied] = useState(false);
  const [notice, setNotice] = useState('');
  const [hydrated, setHydrated] = useState(false);
  const importInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('continuity-lock-profile');
      if (saved) {
        const parsed = JSON.parse(saved) as {
          profile?: CharacterProfile;
          locks?: Record<LockKey, boolean>;
          shot?: { scene?: string; location?: string; camera?: string; spokenLine?: string };
        };
        if (parsed.profile) setProfile({ ...initialProfile, ...parsed.profile });
        if (parsed.locks) setLocks({ ...initialLocks, ...parsed.locks });
        if (parsed.shot) {
          if (typeof parsed.shot.scene === 'string') setScene(parsed.shot.scene);
          if (typeof parsed.shot.location === 'string') setLocation(parsed.shot.location);
          if (typeof parsed.shot.camera === 'string') setCamera(parsed.shot.camera);
          if (typeof parsed.shot.spokenLine === 'string') setSpokenLine(parsed.shot.spokenLine);
        }
      }
    } catch {
      setNotice('Could not read the saved character profile. You can still create a new lock.');
    }
    setHydrated(true);
  }, []);

  const prompt = useMemo(() => {
    const lockedLabels = lockOptions.filter(({ key }) => locks[key]).map(({ label }) => label.toLowerCase());
    const identityDetails = [
      locks.face && profile.appearance && `Face and identity: ${profile.appearance}`,
      locks.hair && profile.hair && `Hair: ${profile.hair}`,
      locks.wardrobe && profile.wardrobe && `Clothing: ${profile.wardrobe}`,
      locks.voice && profile.voice && `Voice: ${profile.voice}`,
      locks.accessories && profile.accessories && `Accessories: ${profile.accessories}`,
    ].filter(Boolean);
    const unlocked = lockOptions.filter(({ key }) => !locks[key]).map(({ label }) => label.toLowerCase());

    return [
      `CONTINUITY LOCK — ${profile.name.trim() || 'Main character'}`,
      profile.image ? 'Use the attached reference image as the single source of truth for this character. Match it exactly; do not reinterpret, redesign, beautify, or replace the person.' : 'Use the supplied character description as the identity reference. Add the character reference image before generating for the strongest visual consistency.',
      lockedLabels.length ? `Keep these attributes identical in every frame: ${lockedLabels.join(', ')}.` : 'No identity attributes are locked. Preserve the character description wherever possible.',
      identityDetails.length ? `IDENTITY DETAILS\n${identityDetails.join('\n')}` : '',
      unlocked.length ? `The following attributes are intentionally unlocked and may change to fit the scene: ${unlocked.join(', ')}.` : '',
      `SCENE\n${scene.trim() || 'Animate the reference character naturally, with subtle movement.'}`,
      location.trim() && `Setting: ${location.trim()}`,
      camera.trim() && `Camera: ${camera.trim()}`,
      spokenLine.trim() && `Dialogue: “${spokenLine.trim()}”. Keep the same voice profile; synchronize lip movement naturally to these exact words.`,
      'CONTINUITY RULES\nNo face drift, identity swap, age change, skin-tone shift, hairstyle change, outfit change, accessory change, or voice/accent change. Keep facial proportions and details stable across all frames. Do not add people, logos, text, or props unless specified. Natural motion only; preserve the reference composition where possible.',
      'Use the generator’s character/reference-image and voice-reference controls if available. A text prompt alone cannot guarantee identical results; keep the same reference assets and seed/settings across shots.',
    ].filter(Boolean).join('\n\n');
  }, [camera, location, locks, profile, scene, spokenLine]);

  function updateProfile<K extends keyof CharacterProfile>(key: K, value: CharacterProfile[K]) {
    setProfile((current) => ({ ...current, [key]: value }));
  }

  async function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setNotice('Choose an image file to use as your reference.');
      return;
    }

    try {
      const image = await createImageBitmap(file);
      const scale = Math.min(1, 1200 / Math.max(image.width, image.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Image processing is unavailable in this browser.');
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      image.close();
      updateProfile('image', canvas.toDataURL('image/jpeg', 0.82));
      setNotice('Reference added. It stays in this browser and is not sent to a generator.');
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not load this image. Try another file.');
    }
    event.target.value = '';
  }

  function saveLock() {
    try {
      window.localStorage.setItem('continuity-lock-profile', JSON.stringify({
        profile,
        locks,
        shot: { scene, location, camera, spokenLine },
      }));
      setNotice('Character lock saved in this browser. No generation credits used.');
    } catch {
      setNotice('Could not save this profile. The reference image may be too large for browser storage.');
    }
  }

  function exportKit() {
    const kit = {
      format: 'framelock-character-lock',
      version: 1,
      exportedAt: new Date().toISOString(),
      profile,
      locks,
      shot: { scene, location, camera, spokenLine },
    };
    const file = new Blob([JSON.stringify(kit, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    const fileName = profile.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'character';
    link.href = url;
    link.download = `${fileName}-framelock-kit.json`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice('Lock kit downloaded with your profile, shot details, and reference image.');
  }

  async function importKit(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      if (file.size > 12 * 1024 * 1024) throw new Error('This kit is larger than 12 MB. Export a smaller reference image and try again.');
      const kit: unknown = JSON.parse(await file.text());
      if (!isLockKit(kit)) throw new Error('This file is not a valid FrameLock kit.');
      setProfile(kit.profile);
      setLocks(kit.locks);
      if (kit.shot) {
        setScene(kit.shot.scene);
        setLocation(kit.shot.location);
        setCamera(kit.shot.camera);
        setSpokenLine(kit.shot.spokenLine);
      }
      try {
        window.localStorage.setItem('continuity-lock-profile', JSON.stringify({
          profile: kit.profile,
          locks: kit.locks,
          shot: kit.shot,
        }));
        setNotice('Lock kit imported and saved on this device. No generator credits used.');
      } catch {
        setNotice('Kit imported for this session, but browser storage is full. Export a smaller reference image to save it.');
      }
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not import this kit.');
    }
    event.target.value = '';
  }

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
      setPromptCopied(true);
      setNotice('Prompt copied. Paste it into your image-to-video generator.');
      window.setTimeout(() => setPromptCopied(false), 1800);
    } catch {
      setNotice('Clipboard access is unavailable. Select and copy the prompt text.');
    }
  }

  return (
    <main className="studio-shell">
      <aside className="sidebar">
        <a className="brand" href="#workspace" aria-label="FrameLock home">
          <span className="brand-mark"><Icon name="aperture" size={19} /></span>
          <span>frame<span className="brand-light">lock</span></span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <a href="#workspace" className="nav-item active"><Icon name="layers" /> <span>Character lock</span></a>
        <a href="#identity" className="nav-item"><Icon name="user" /> <span>Identity profile</span></a>
        <a href="#prompt" className="nav-item"><Icon name="file" /> <span>Prompt builder</span></a>
        <div className="sidebar-bottom">
          <div className="credit-card">
            <div className="credit-icon"><Icon name="spark" size={17} /></div>
            <p className="credit-title">Credit-safe by design</p>
            <p className="credit-copy">Build and refine your prompt before you spend a single generation credit.</p>
            <div className="credit-meter"><span /></div>
            <div className="credit-foot"><span>Generation credits</span><strong>0 used</strong></div>
          </div>
          <div className="user-mini"><div className="avatar">Y</div><div><strong>Your workspace</strong><span>Private on this device</span></div><Icon name="more" size={16} /></div>
        </div>
      </aside>

      <section className="work-area" id="workspace">
        <header className="topbar">
          <div className="crumb"><span>Workspace</span><Icon name="chevron" size={14} /><strong>Character lock</strong></div>
          <div className="topbar-right"><span className="local-badge"><i /> Local & private</span><button className="icon-button" aria-label="Help"><Icon name="help" /></button></div>
        </header>

        <div className="workspace-content">
          <div className="page-heading">
            <div><p className="eyebrow">CONSISTENCY WORKSPACE <span className="eyebrow-dot" /></p><h1>Keep your character <em>the same.</em></h1><p className="subheading">Build one identity reference. Carry it into every image-to-video scene.</p></div>
            <div className="lock-actions">
              <input ref={importInput} className="hidden-input" type="file" accept=".json,application/json" onChange={importKit} />
              <button className="secondary-action" onClick={() => importInput.current?.click()}><Icon name="upload" size={14} /> Import kit</button>
              <button className="save-button" onClick={exportKit}><Icon name="download" size={14} /> Download kit</button>
              <button className="save-button" onClick={saveLock}><Icon name="lock" size={14} /> Save here</button>
            </div>
          </div>

          <div className="notice-strip"><span className="notice-icon"><Icon name="spark" size={16} /></span><span><strong>No model calls. No surprise credits.</strong> FrameLock creates a reusable prompt — you choose when and where to generate.</span></div>

          <div className="studio-grid">
            <div className="left-column">
              <section className="panel reference-panel" id="identity">
                <div className="panel-heading"><div><div className="step-label"><span>01</span> CHARACTER REFERENCE</div><h2>Start with your source image</h2></div><span className="optional-chip">Recommended</span></div>
                <div className="reference-layout">
                  <label className={`upload-zone ${profile.image ? 'has-image' : ''}`}>
                    {profile.image ? <><img src={profile.image} alt="Character reference preview" /><span className="image-overlay"><Icon name="upload" size={16} /> Replace image</span></> : <><span className="upload-symbol"><Icon name="image" size={21} /></span><strong>Drop a reference image here</strong><span>or <u>browse files</u></span><small>JPG, PNG, WEBP · resized privately in your browser</small></>}
                    <input type="file" accept="image/*" onChange={handleImageUpload} />
                  </label>
                  <div className="reference-notes"><span className="tiny-lock"><Icon name="lock" size={13} /></span><div><strong>One image, one identity</strong><p>Use a clear, well-lit image where the face and outfit are easy to see. Reuse this exact reference in your video tool.</p>{profile.image && <a className="image-download" href={profile.image} download={`${profile.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'character'}-reference.jpg`}><Icon name="download" size={12} /> Download reference image</a>}</div></div>
                </div>
              </section>

              <section className="panel identity-panel">
                <div className="panel-heading"><div><div className="step-label"><span>02</span> IDENTITY PROFILE</div><h2>Describe what must not change</h2></div><span className="lock-status"><Icon name="lock" size={12} /> Identity locked</span></div>
                <label className="field-label">Character name<input className="text-input" value={profile.name} onChange={(e) => updateProfile('name', e.target.value)} placeholder="e.g. Maya — the traveler" /></label>
                <div className="fields-grid">
                  <Field label="Face & identity" value={profile.appearance} placeholder="Age range, face shape, skin tone, defining features…" onChange={(value) => updateProfile('appearance', value)} />
                  <Field label="Hair" value={profile.hair} placeholder="Color, cut, texture, parting…" onChange={(value) => updateProfile('hair', value)} />
                  <Field label="Clothing" value={profile.wardrobe} placeholder="Exact outfit, layers, colors, fit…" onChange={(value) => updateProfile('wardrobe', value)} />
                  <Field label="Accessories" value={profile.accessories} placeholder="Glasses, jewelry, tattoos, signature details…" onChange={(value) => updateProfile('accessories', value)} />
                  <Field label="Voice & delivery" value={profile.voice} placeholder="Tone, pitch, accent, pace, texture…" onChange={(value) => updateProfile('voice', value)} />
                </div>
                <div className="lock-list">
                  <div className="lock-list-heading"><strong>Lock these across every shot</strong><span>Tap to toggle</span></div>
                  <div className="lock-toggles">{lockOptions.map(({ key, label }) => <button type="button" className={`lock-toggle ${locks[key] ? 'selected' : ''}`} key={key} onClick={() => setLocks((current) => ({ ...current, [key]: !current[key] }))} aria-pressed={locks[key]}><span className="toggle-check">{locks[key] ? <Icon name="check" size={11} /> : null}</span>{label}</button>)}</div>
                </div>
              </section>

              <section className="panel scene-panel">
                <div className="panel-heading"><div><div className="step-label"><span>03</span> YOUR SHOT</div><h2>Change the scene, not the character</h2></div><span className="scene-chip">Per-shot details</span></div>
                <label className="field-label">What happens in this shot?<textarea className="text-input scene-textarea" value={scene} onChange={(e) => setScene(e.target.value)} placeholder="Describe the action, expression, and mood…" /></label>
                <div className="fields-grid scene-fields"><Field label="Setting" value={location} placeholder="e.g. Sunlit train platform" onChange={setLocation} /><Field label="Camera movement" value={camera} placeholder="e.g. Slow push-in, eye-level" onChange={setCamera} /></div>
                <label className="field-label dialogue-label">Dialogue <span className="optional-text">Optional · for tools with audio</span><input className="text-input" value={spokenLine} onChange={(e) => setSpokenLine(e.target.value)} placeholder="Exact words to be spoken…" /></label>
              </section>
            </div>

            <aside className="right-column" id="prompt">
              <section className="panel prompt-panel">
                <div className="prompt-top"><div><div className="step-label"><span>04</span> READY-TO-USE PROMPT</div><h2>Your continuity prompt</h2></div><span className="live-dot"><i /> LIVE</span></div>
                <p className="prompt-intro">Updates as you edit. Copy it into your video generator alongside the same reference image.</p>
                <div className="prompt-preview"><div className="prompt-toolbar"><span><i /> {profile.name.trim() || 'Main character'} · identity lock</span><button type="button" onClick={copyPrompt} aria-label="Copy prompt"><Icon name="copy" size={14} /></button></div><textarea readOnly value={prompt} aria-label="Generated continuity prompt" /></div>
                <button className="copy-button" onClick={copyPrompt}><Icon name={promptCopied ? 'check' : 'copy'} size={16} />{promptCopied ? 'Copied to clipboard' : 'Copy prompt'}</button>
                <div className="prompt-foot"><Icon name="shield" size={14} /><span>Your profile stays in this browser. Images are never uploaded by FrameLock.</span></div>
              </section>

              <section className="panel adherence-panel"><div className="adherence-heading"><span className="adherence-icon"><Icon name="target" size={17} /></span><div><h3>Consistency checklist</h3><span>Before you generate</span></div></div><div className="check-row"><span className={`check-circle ${profile.image ? 'done' : ''}`}>{profile.image && <Icon name="check" size={10} />}</span><span>Attach the same reference image</span><b>{profile.image ? 'Ready' : 'Add image'}</b></div><div className="check-row"><span className="check-circle done"><Icon name="check" size={10} /></span><span>Reuse character / voice reference</span><b>Prompted</b></div><div className="check-row"><span className="check-circle done"><Icon name="check" size={10} /></span><span>Keep seed and settings consistent</span><b>Guided</b></div></section>

              <div className="honesty-note"><Icon name="info" size={15} /><p><strong>A note on consistency</strong> No prompt can guarantee a perfect match across every AI model. For best results, use a generator with character-reference controls and keep its reference image, seed, and settings unchanged.</p></div>
            </aside>
          </div>
          {notice && <div className="toast" role="status"><Icon name="info" size={15} />{notice}<button onClick={() => setNotice('')} aria-label="Dismiss message">×</button></div>}
          {!hydrated && <span className="sr-only">Loading saved character lock</span>}
        </div>
      </section>
    </main>
  );
}

function Field({ label, value, placeholder, onChange }: { label: string; value: string; placeholder: string; onChange: (value: string) => void }) {
  return <label className="field-label">{label}<input className="text-input" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} /></label>;
}

function Icon({ name, size = 17 }: { name: string; size?: number }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true as const };
  const paths: Record<string, React.ReactNode> = {
    aperture: <><circle cx="12" cy="12" r="9" /><path d="m14.3 3.3-4.6 8 9.2 1.3M3.3 9.7l9.2 1.6-4.6 8M9.7 20.7l4.6-8-9.2-1.3M20.7 14.3l-9.2-1.6 4.6-8" /></>,
    layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M5 21a7 7 0 0 1 14 0" /></>,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h8" /></>,
    lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>,
    spark: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-2-5.8L4 11l6-2.2L12 3Z" /><path d="m19 14 1.1 2.9L23 18l-2.9 1.1L19 22l-1.1-2.9L15 18l2.9-1.1L19 14Z" /></>,
    more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    help: <><circle cx="12" cy="12" r="9" /><path d="M9.6 9a2.5 2.5 0 0 1 4.8 1c0 1.7-2.4 2-2.4 4M12 17.5h.01" /></>,
    image: <><rect x="3" y="3" width="18" height="18" rx="3" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></>,
    upload: <><path d="M12 16V4m-4 4 4-4 4 4" /><path d="M20 16.5v3a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19.5v-3" /></>,
    download: <><path d="M12 4v12m-4-4 4 4 4-4" /><path d="M20 16.5v3a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19.5v-3" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    copy: <><rect x="8" y="8" width="13" height="13" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
    target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>,
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-8h.01" /></>,
  };
  return <svg {...common}>{paths[name] ?? paths.info}</svg>;
}
