import type { HazardItem, HazardPin } from "../types";

type Props = {
  hazards: HazardItem[];
  pins: HazardPin[];
  selectedPinId: string | null;
  onSelectPin: (id: string | null) => void;
  onChange: (hazards: HazardItem[]) => void;
  onAdd: () => void;
};

export function HazardPanel({
  hazards,
  pins,
  selectedPinId,
  onSelectPin,
  onChange,
  onAdd,
}: Props) {
  function update(id: string, patch: Partial<HazardItem>) {
    onChange(hazards.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }

  function remove(id: string) {
    onChange(hazards.filter((item) => item.id !== id));
  }

  return (
    <section className="panel">
      <header>
        <h3>課題と解決方法</h3>
        <button className="btn small" type="button" onClick={onAdd}>
          課題を追加
        </button>
      </header>
      {hazards.length === 0 ? (
        <div className="empty-state">
          画像の怪しい箇所をマークするか、課題を追加してください。
        </div>
      ) : (
        <div className="hazard-list">
          {hazards.map((item) => {
            const pinIndex = pins.findIndex((pin) => pin.id === item.pinId);
            const selected = item.pinId != null && item.pinId === selectedPinId;
            return (
              <article
                key={item.id}
                className={`hazard-card ${selected ? "selected" : ""}`}
                onClick={() => onSelectPin(item.pinId ?? null)}
              >
                <div className="hazard-head">
                  <span className="badge">
                    {pinIndex >= 0 ? `箇所 ${pinIndex + 1}` : "課題"}
                  </span>
                  <button
                    className="icon-btn"
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      remove(item.id);
                    }}
                  >
                    削除
                  </button>
                </div>
                <div className="field">
                  <label>課題・怪しい点</label>
                  <textarea
                    rows={2}
                    value={item.issue}
                    placeholder="例: 離席中も本番画面がロックされていない"
                    onChange={(event) => update(item.id, { issue: event.target.value })}
                  />
                </div>
                <div className="field">
                  <label>解決方法</label>
                  <textarea
                    rows={2}
                    value={item.solution}
                    placeholder="例: 離席時は必ず画面ロックし、自動ロックを5分にする"
                    onChange={(event) => update(item.id, { solution: event.target.value })}
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
