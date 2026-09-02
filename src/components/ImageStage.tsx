import { useRef, type MouseEvent } from "react";
import type { HazardPin } from "../types";

type Props = {
  src: string | null;
  pins: HazardPin[];
  selectedPinId: string | null;
  markMode: boolean;
  hint?: string;
  onToggleMarkMode: () => void;
  onSelectPin: (id: string) => void;
  onAddPin: (x: number, y: number) => void;
  onUpload: (file: File) => void;
  onOpenGenerate: () => void;
  onClearImage: () => void;
};

export function ImageStage({
  src,
  pins,
  selectedPinId,
  markMode,
  hint,
  onToggleMarkMode,
  onSelectPin,
  onAddPin,
  onUpload,
  onOpenGenerate,
  onClearImage,
}: Props) {
  const fileRef = useRef<HTMLInputElement>(null);

  function handleClick(event: MouseEvent<HTMLDivElement>) {
    if (!src || !markMode) return;
    const target = event.currentTarget.querySelector("img");
    if (!target) return;
    const rect = target.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    ) {
      return;
    }
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    onAddPin(x, y);
  }

  return (
    <section className="image-stage">
      <div className="image-toolbar">
        <div className="hero-actions">
          <button className="btn small" type="button" onClick={() => fileRef.current?.click()}>
            画像をアップロード
          </button>
          <button className="btn small primary" type="button" onClick={onOpenGenerate}>
            AIで画像を生成
          </button>
          {src && (
            <button className="btn small ghost ink" type="button" onClick={onClearImage}>
              画像を外す
            </button>
          )}
        </div>
        <button
          className={`btn small ${markMode ? "primary" : "ghost ink"}`}
          type="button"
          onClick={onToggleMarkMode}
        >
          {markMode ? "マークモード ON" : "マークモード OFF"}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) onUpload(file);
            event.target.value = "";
          }}
        />
      </div>

      <div className="image-frame" onClick={handleClick}>
        {src ? (
          <>
            <img src={src} alt="KYT対象の現場画像" />
            {pins.map((pin, index) => (
              <button
                key={pin.id}
                type="button"
                className={`pin ${selectedPinId === pin.id ? "active" : ""}`}
                style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                onClick={(event) => {
                  event.stopPropagation();
                  onSelectPin(pin.id);
                }}
                aria-label={`危険箇所 ${index + 1}`}
              >
                <span>{index + 1}</span>
              </button>
            ))}
          </>
        ) : (
          <div className="image-placeholder">
            <div>
              <h3>作業画面の画像を置きましょう</h3>
              <p>
                デスクや会議室の写真をアップロードするか、生成AIでPC本番作業の場面を作ってください。
              </p>
            </div>
          </div>
        )}
      </div>
      <p className="pin-hint">
        {src
          ? markMode
            ? "画像をクリックすると危険箇所にピンが打てます。下の課題欄と連動します。"
            : "ピンを打つときはマークモードをONにしてください。"
          : "サンプル、アップロード、AI生成のいずれでも進められます。"}
        {hint ? ` ${hint}` : ""}
      </p>
    </section>
  );
}
