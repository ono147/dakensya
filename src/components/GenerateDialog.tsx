import { useMemo, useState } from "react";
import {
  HAZARD_OPTIONS,
  SCENE_PRESETS,
  buildImagePrompt,
  generateSceneImage,
} from "../imageGen";

type Props = {
  onClose: () => void;
  onGenerated: (dataUrl: string, prompt: string) => void;
};

export function GenerateDialog({ onClose, onGenerated }: Props) {
  const [presetId, setPresetId] = useState(SCENE_PRESETS[0].id);
  const [hazardIds, setHazardIds] = useState<string[]>(["wet", "stack", "exit"]);
  const [extra, setExtra] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [message, setMessage] = useState("");

  const prompt = useMemo(
    () => buildImagePrompt({ presetId, hazardIds, extra }),
    [presetId, hazardIds, extra],
  );

  function toggleHazard(id: string) {
    setHazardIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  async function generate() {
    setStatus("loading");
    setMessage("画像を生成しています。十数秒かかることがあります…");
    try {
      const dataUrl = await generateSceneImage(prompt);
      onGenerated(dataUrl, prompt);
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "生成に失敗しました");
    }
  }

  return (
    <div className="dialog-backdrop" role="presentation" onClick={onClose}>
      <div
        className="dialog"
        role="dialog"
        aria-labelledby="generate-title"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="generate-title">生成AIでKYT画像をつくる</h2>
        <p className="muted">
          場面と潜ませたい危険を選ぶと、議論用の写真を生成します。危険箇所はラベルせず、チームで探すための画像になります。
        </p>

        <div className="field" style={{ marginTop: 16 }}>
          <label>場面</label>
          <div className="chip-row">
            {SCENE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className={`chip ${presetId === preset.id ? "on" : ""}`}
                onClick={() => setPresetId(preset.id)}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label>潜ませる危険</label>
          <div className="chip-row">
            {HAZARD_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                className={`chip ${hazardIds.includes(option.id) ? "on" : ""}`}
                onClick={() => toggleHazard(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label htmlFor="extra">追加の指定（任意）</label>
          <textarea
            id="extra"
            rows={3}
            value={extra}
            onChange={(event) => setExtra(event.target.value)}
            placeholder="例: 夜勤中の物流センター。人が2人いる。雨の日。"
          />
        </div>

        <p className={`status ${status === "error" ? "error" : ""}`}>{message}</p>

        <div className="hero-actions" style={{ justifyContent: "flex-end" }}>
          <button className="btn ghost ink" type="button" onClick={onClose}>
            閉じる
          </button>
          <button
            className="btn primary"
            type="button"
            disabled={status === "loading"}
            onClick={() => void generate()}
          >
            {status === "loading" ? "生成中…" : "画像を生成する"}
          </button>
        </div>
      </div>
    </div>
  );
}
