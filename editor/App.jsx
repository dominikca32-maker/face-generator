import { useEffect, useMemo, useState } from "react";
import FaceEditor from "./FaceEditor.jsx";
import {
  createDefaultConfig,
  createPlayerAvatarConfig,
  normalizeAvatarConfig,
  seedPortraitDataUri,
  seedPortraitSvg,
  downloadSvg,
  staffSilhouetteDataUri,
} from "../src/index.js";

const STORAGE_KEY = "face-generator:v1";
const TABS = [
  ["editor", "Editor"],
  ["seed", "From a seed"],
  ["staff", "Staff silhouettes"],
];

function loadConfig() {
  try {
    const saved = normalizeAvatarConfig(JSON.parse(localStorage.getItem(STORAGE_KEY) || "null"));
    if (saved) return saved;
  } catch {
    // A broken save starts fresh.
  }
  return createDefaultConfig("face-generator");
}

function useCopy() {
  const [copied, setCopied] = useState("");
  const copy = async (label, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      setTimeout(() => setCopied(""), 1500);
    } catch {
      setCopied("");
    }
  };
  return [copied, copy];
}

function EditorTab() {
  const [config, setConfig] = useState(loadConfig);
  const [copied, copy] = useCopy();
  const [draft, setDraft] = useState(null);
  const [draftError, setDraftError] = useState("");
  const [playerSeed, setPlayerSeed] = useState("");
  const json = useMemo(() => JSON.stringify(config, null, 2), [config]);
  const snippet = `import { createPersonasAvatar } from "face-generator";\n\nconst config = ${json};\nconst { svg, svgDataUri } = createPersonasAvatar(config, { size: 256 });`;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Private mode: the editor still works, it just forgets on reload.
    }
  }, [config]);

  const applyDraft = () => {
    let parsed = null;
    try {
      parsed = normalizeAvatarConfig(JSON.parse(draft));
    } catch {
      parsed = null;
    }
    if (!parsed) {
      setDraftError("This is not a valid face config.");
      return;
    }
    setConfig(parsed);
    setDraft(null);
    setDraftError("");
  };

  return (
    <div className="split">
      <section className="panel">
        <FaceEditor config={config} onChange={setConfig} />
      </section>
      <aside className="panel panel--side">
        <label>
          <span className="label">Player face from a seed</span>
          <span className="row">
            <input className="input" value={playerSeed} placeholder="player-10" onChange={(event) => setPlayerSeed(event.target.value)} />
            <button type="button" className="face-editor__tool" disabled={!playerSeed.trim()} onClick={() => setConfig(createPlayerAvatarConfig(playerSeed.trim()))}>Use</button>
          </span>
        </label>
        <div className="row">
          <button type="button" className="face-editor__tool" onClick={() => copy("json", json)}>{copied === "json" ? "Copied" : "Copy JSON"}</button>
          <button type="button" className="face-editor__tool" onClick={() => copy("code", snippet)}>{copied === "code" ? "Copied" : "Copy code"}</button>
          <button type="button" className="face-editor__tool" onClick={() => { setDraft(json); setDraftError(""); }}>Paste JSON</button>
        </div>
        {draft === null ? (
          <pre className="code">{json}</pre>
        ) : (
          <div className="draft">
            <textarea className="code" value={draft} spellCheck={false} onChange={(event) => setDraft(event.target.value)} aria-label="Face config JSON" />
            {draftError ? <p className="face-editor__error" role="alert">{draftError}</p> : null}
            <div className="row">
              <button type="button" className="face-editor__tool" onClick={applyDraft}>Apply</button>
              <button type="button" className="face-editor__tool" onClick={() => setDraft(null)}>Cancel</button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}

function SeedTab() {
  const [prefix, setPrefix] = useState("agent");
  const [count, setCount] = useState(24);
  const [picked, setPicked] = useState(null);
  const [copied, copy] = useCopy();
  const seeds = useMemo(() => Array.from({ length: count }, (_, index) => `${prefix || "face"}-${index + 1}`), [prefix, count]);
  const active = picked && seeds.includes(picked) ? picked : seeds[0];

  return (
    <div className="split">
      <section className="panel">
        <p className="lead">The same seed always gives the same face. Use an id of your character as the seed and the person looks the same everywhere.</p>
        <div className="fields">
          <label>
            <span className="label">Seed prefix</span>
            <input className="input" value={prefix} onChange={(event) => setPrefix(event.target.value)} />
          </label>
          <label>
            <span className="label">Faces</span>
            <input className="input" type="number" min="1" max="120" value={count} onChange={(event) => setCount(Math.max(1, Math.min(120, Number(event.target.value) || 1)))} />
          </label>
        </div>
        <div className="gallery" role="radiogroup" aria-label="Faces">
          {seeds.map((seed) => (
            <button key={seed} type="button" role="radio" aria-checked={seed === active} aria-label={seed} title={seed} className={`gallery__tile${seed === active ? " is-active" : ""}`} onClick={() => setPicked(seed)}>
              <img src={seedPortraitDataUri(seed)} alt="" aria-hidden="true" />
            </button>
          ))}
        </div>
      </section>
      <aside className="panel panel--side">
        <img className="big" src={seedPortraitDataUri(active, { size: 256 })} alt={`Face of ${active}`} />
        <code className="seed">{active}</code>
        <div className="row">
          <button type="button" className="face-editor__tool" onClick={() => copy("seed", active)}>{copied === "seed" ? "Copied" : "Copy seed"}</button>
          <button type="button" className="face-editor__tool" onClick={() => downloadSvg(seedPortraitSvg(active, { size: 512 }), `${active}.svg`)}>Download SVG</button>
        </div>
        <pre className="code">{`import { seedPortraitDataUri } from "face-generator";\n\nimg.src = seedPortraitDataUri(${JSON.stringify(active)});`}</pre>
        <p className="credit">Toon Head by Johan Melin, CC BY 4.0.</p>
      </aside>
    </div>
  );
}

function StaffTab() {
  const [club, setClub] = useState("harbour-united");
  const [colors, setColors] = useState({ primary: "#1D4ED8", secondary: "#FFFFFF" });
  const desks = ["president", "sporting-director", "coach", "scout", "physio", "press"];

  return (
    <section className="panel">
      <p className="lead">Silhouettes in club colours, one per club and desk. A colour pair that is too flat gets a readable plate.</p>
      <div className="fields">
        <label>
          <span className="label">Club seed</span>
          <input className="input" value={club} onChange={(event) => setClub(event.target.value)} />
        </label>
        <label>
          <span className="label">Colours</span>
          <span className="row">
            <input type="color" aria-label="Primary colour" className="color" value={colors.primary} onChange={(event) => setColors({ ...colors, primary: event.target.value })} />
            <input type="color" aria-label="Secondary colour" className="color" value={colors.secondary} onChange={(event) => setColors({ ...colors, secondary: event.target.value })} />
          </span>
        </label>
      </div>
      <div className="staff">
        {desks.map((desk) => (
          <figure key={desk} className="staff__item">
            <img src={staffSilhouetteDataUri(`${club}|${desk}`, colors, { size: 96 })} alt="" />
            <figcaption>{desk}</figcaption>
          </figure>
        ))}
      </div>
      <pre className="code">{`import { staffSilhouetteDataUri } from "face-generator";\n\nimg.src = staffSilhouetteDataUri(${JSON.stringify(`${club}|coach`)}, ${JSON.stringify(colors)});`}</pre>
      <p className="credit">Shadows by DiceBear, CC0 1.0.</p>
    </section>
  );
}

export default function App() {
  const [tab, setTab] = useState("editor");
  return (
    <div className="page">
      <header className="page__head">
        <h1>Face Generator</h1>
        <p>Faces for game characters as SVG, rendered in the browser. No avatar API is called.</p>
        <div className="tabs" role="tablist">
          {TABS.map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} className={`tabs__tab${tab === id ? " is-active" : ""}`} onClick={() => setTab(id)}>{label}</button>
          ))}
        </div>
      </header>
      <main>
        {tab === "editor" ? <EditorTab /> : null}
        {tab === "seed" ? <SeedTab /> : null}
        {tab === "staff" ? <StaffTab /> : null}
      </main>
      <footer className="page__foot">Code under the MIT licence. The artwork comes from DiceBear styles with their own licences, see NOTICE.md.</footer>
    </div>
  );
}
