import { memo, useMemo, useState } from "react";
import {
  PERSONAS_ATTRIBUTION,
  createDefaultConfig,
  createPersonasAvatar,
  downloadPng,
  downloadSvg,
  getPersonasEditorOptions,
  randomizeConfig,
  resetConfig,
} from "../src/index.js";

const VIEWS = [
  ["default", "Portrait"],
  ["bust", "Bust"],
  ["jersey", "Head"],
];

/** One option of a part (a hairstyle, a beard, a shirt), shown as the face wearing it. */
const VariantTile = memo(function VariantTile({ optionKey, variant, selected, onChange, baseConfig }) {
  const preview = useMemo(
    () => createPersonasAvatar({ ...baseConfig, options: { ...baseConfig.options, [optionKey]: variant } }, { size: 48 }),
    [baseConfig, optionKey, variant],
  );
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={variant}
      title={variant}
      onClick={() => onChange(variant)}
      className={`face-editor__tile${selected ? " is-active" : ""}`}
    >
      <img src={preview.svgDataUri} alt="" aria-hidden="true" draggable={false} />
    </button>
  );
});

function VariantGrid({ optionKey, variants, value, onChange, label, baseConfig }) {
  return (
    <div className="face-editor__group">
      <div className="face-editor__label">{label}</div>
      <div className="face-editor__tiles" role="radiogroup" aria-label={label}>
        {variants.map((variant) => (
          <VariantTile key={variant} optionKey={optionKey} variant={variant} selected={value === variant} onChange={onChange} baseConfig={baseConfig} />
        ))}
      </div>
    </div>
  );
}

function ColorRow({ colors, value, onChange, label }) {
  return (
    <div className="face-editor__group">
      <div className="face-editor__label">{label}</div>
      <div className="face-editor__swatches" role="radiogroup" aria-label={label}>
        {colors.map((color) => {
          const selected = value.toLowerCase() === color.toLowerCase();
          return (
            <button
              key={color}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={`${label}: ${color}`}
              title={color}
              onClick={() => onChange(color)}
              className={`face-editor__swatch${selected ? " is-active" : ""}`}
              style={{ backgroundColor: color }}
            />
          );
        })}
      </div>
    </div>
  );
}

/**
 * The face editor: every option is the face itself, not a word for it.
 *
 * Controlled when `config` is given, otherwise it keeps its own state from `initialConfig`.
 *
 * @param {{
 *   config?: import("../src/types.js").AvatarConfig | null,
 *   initialConfig?: import("../src/types.js").AvatarConfig | null,
 *   onChange?: (config: import("../src/types.js").AvatarConfig) => void,
 *   tx?: (text: string) => string,
 *   fileName?: string,
 *   className?: string,
 * }} props
 */
export default function FaceEditor({ config: controlled, initialConfig, onChange, tx = (text) => text, fileName = "face", className = "" }) {
  const editorOptions = useMemo(() => getPersonasEditorOptions(), []);
  const [own, setOwn] = useState(() => initialConfig || createDefaultConfig());
  const [view, setView] = useState("default");
  const [error, setError] = useState("");
  const config = controlled || own;

  const apply = (next) => {
    setError("");
    setOwn(next);
    onChange?.(next);
  };
  const setOption = (key, value) => apply({ ...config, options: { ...config.options, [key]: value } });
  const setColor = (key, color) => setOption(key, [color]);

  const preview = useMemo(() => createPersonasAvatar(config, { size: 256, mode: view }), [config, view]);

  const save = async (kind) => {
    setError("");
    try {
      const rendered = createPersonasAvatar(config, { size: 512, mode: view });
      if (kind === "svg") downloadSvg(rendered.svg, `${fileName}.svg`);
      else await downloadPng(rendered.svgDataUri, `${fileName}.png`);
    } catch (err) {
      setError(err instanceof Error ? err.message : tx("Could not download the face"));
    }
  };

  return (
    <div className={`face-editor ${className}`.trim()}>
      <div className="face-editor__stage">
        <img className={`face-editor__preview face-editor__preview--${view}`} src={preview.svgDataUri} alt={tx("Face preview")} draggable={false} />
        <div className="face-editor__views" role="radiogroup" aria-label={tx("View")}>
          {VIEWS.map(([mode, label]) => (
            <button key={mode} type="button" role="radio" aria-checked={view === mode} className={`face-editor__tool${view === mode ? " is-active" : ""}`} onClick={() => setView(mode)}>
              {tx(label)}
            </button>
          ))}
        </div>
        <div className="face-editor__tools">
          <button type="button" className="face-editor__tool" onClick={() => apply(randomizeConfig(config))}>🎲 {tx("Random face")}</button>
          <button type="button" className="face-editor__tool" onClick={() => apply(resetConfig(config))}>{tx("Reset")}</button>
          <button type="button" className="face-editor__tool" onClick={() => save("svg")}>{tx("Download SVG")}</button>
          <button type="button" className="face-editor__tool" onClick={() => save("png")}>{tx("Download PNG")}</button>
        </div>
        {error ? <p className="face-editor__error" role="alert">{error}</p> : null}
        <p className="face-editor__credit">{PERSONAS_ATTRIBUTION}</p>
      </div>

      <div className="face-editor__options">
        <VariantGrid optionKey="hairVariant" variants={editorOptions.hairVariants} value={config.options.hairVariant} onChange={(value) => setOption("hairVariant", value)} label={tx("Hairstyle")} baseConfig={config} />
        <ColorRow colors={editorOptions.hairColors} value={config.options.hairColor[0]} onChange={(color) => setColor("hairColor", color)} label={tx("Hair colour")} />
        <VariantGrid optionKey="facialHairVariant" variants={editorOptions.facialHairVariants} value={config.options.facialHairVariant || "none"} onChange={(value) => setOption("facialHairVariant", value)} label={tx("Facial hair")} baseConfig={config} />
        <ColorRow colors={editorOptions.skinColors} value={config.options.skinColor[0]} onChange={(color) => setColor("skinColor", color)} label={tx("Skin tone")} />
        <VariantGrid optionKey="clothesVariant" variants={editorOptions.clothesVariants} value={config.options.clothesVariant} onChange={(value) => setOption("clothesVariant", value)} label={tx("Clothing")} baseConfig={config} />
        <ColorRow colors={editorOptions.clothingColors} value={config.options.clothingColor[0]} onChange={(color) => setColor("clothingColor", color)} label={tx("Clothing colour")} />
        <ColorRow colors={editorOptions.backgroundColors} value={config.options.backgroundColor[0]} onChange={(color) => setColor("backgroundColor", color)} label={tx("Background")} />
      </div>
    </div>
  );
}
