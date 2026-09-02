import { useMemo, useState } from "react";
import {
  HAZARD_OPTIONS,
  PEOPLE_OPTIONS,
  SCENE_PRESETS,
  TIME_OPTIONS,
  buildImagePrompt,
  generateSceneCandidates,
  polishPrompt,
  type ImageQuality,
} from "../imageGen";

type Props = {
  onClose: () => void;
  onGenerated: (dataUrl: string, prompt: string) => void;
};

export function GenerateDialog({ onClose, onGenerated }: Props) {
  const [presetId, setPresetId] = useState("desk");
  const [hazardIds, setHazardIds] = useState<string[]>([
    "unlocked",
    "drink",
    "cable",
  ]);
  const [timeId, setTimeId] = useState("day");
  const [peopleId, setPeopleId] = useState("empty");
  const [extra, setExtra] = useState("");
  const [quality, setQuality] = useState<ImageQuality>("quality");
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [message, setMessage] = useState("");
  const [polished, setPolished] = useState("");
  const [previews, setPreviews] = useState<string[]>([]);
  const [selected, setSelected] = useState(0);

  const brief = useMemo(
    () => buildImagePrompt({ presetId, hazardIds, timeId, peopleId, extra }),
    [presetId, hazardIds, timeId, peopleId, extra],
  );

  function toggleHazard(id: string) {
    setHazardIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  async function generate() {
    setStatus("loading");
    setMessage("プロンプトを磨いています…");
    setPreviews([]);
    try {
      const prompt = await polishPrompt(brief);
      setPolished(prompt);
      setMessage(
        quality === "quality"
          ? "高精細モデルで2案を生成しています。20〜40秒かかることがあります…"
          : "2案を生成しています…",
      );
      const images = await generateSceneCandidates(prompt, quality, 2);
      setPreviews(images);
      setSelected(0);
      setStatus("idle");
      setMessage("気に入った案を選んで採用してください。");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "生成に失敗しました");
    }
  }

  return (
    <div className="dialog-backdrop" role="presentation" onClick={onClose}>
      <div
        className="dialog wide"
        role="dialog"
        aria-labelledby="generate-title"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="generate-title">PC作業のKYT画像をつくる</h2>
        <p className="muted">
          デスクや会議室など、本番作業の場面を選ぶと、FLUX系モデルで議論用写真を2案生成します。危険はラベルしません。初回のみ、画像生成サービスの確認画面が出ることがあります。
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

        <div className="option-grid">
          <div className="field">
            <label>時間帯</label>
            <div className="chip-row">
              {TIME_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className={`chip ${timeId === option.id ? "on" : ""}`}
                  onClick={() => setTimeId(option.id)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
          <div className="field">
            <label>人の配置</label>
            <div className="chip-row">
              {PEOPLE_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className={`chip ${peopleId === option.id ? "on" : ""}`}
                  onClick={() => setPeopleId(option.id)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="field">
          <label htmlFor="extra">追加の指定（任意）</label>
          <textarea
            id="extra"
            rows={3}
            value={extra}
            onChange={(event) => setExtra(event.target.value)}
            placeholder="例: 本番リリース作業中。デュアルモニタ。隣席から画面が見える。"
          />
        </div>

        <div className="field">
          <label>画質</label>
          <div className="chip-row">
            <button
              type="button"
              className={`chip ${quality === "quality" ? "on" : ""}`}
              onClick={() => setQuality("quality")}
            >
              高精細（推奨）
            </button>
            <button
              type="button"
              className={`chip ${quality === "fast" ? "on" : ""}`}
              onClick={() => setQuality("fast")}
            >
              高速
            </button>
          </div>
        </div>

        {polished && (
          <details className="prompt-box">
            <summary>使ったプロンプト</summary>
            <p>{polished}</p>
          </details>
        )}

        {previews.length > 0 && (
          <div className="preview-grid">
            {previews.map((src, index) => (
              <button
                key={`${index}-${src.slice(0, 24)}`}
                type="button"
                className={`preview-card ${selected === index ? "on" : ""}`}
                onClick={() => setSelected(index)}
              >
                <img src={src} alt={`生成案 ${index + 1}`} />
                <span>{selected === index ? "選択中" : `案 ${index + 1}`}</span>
              </button>
            ))}
          </div>
        )}

        <p className={`status ${status === "error" ? "error" : ""}`}>{message}</p>

        <div className="hero-actions" style={{ justifyContent: "flex-end" }}>
          <button className="btn ghost ink" type="button" onClick={onClose}>
            閉じる
          </button>
          <button
            className="btn"
            type="button"
            disabled={status === "loading"}
            onClick={() => void generate()}
          >
            {status === "loading" ? "生成中…" : previews.length ? "やり直す" : "2案を生成する"}
          </button>
          <button
            className="btn primary"
            type="button"
            disabled={status === "loading" || previews.length === 0}
            onClick={() => onGenerated(previews[selected], polished || brief)}
          >
            この画像を採用
          </button>
        </div>
      </div>
    </div>
  );
}
