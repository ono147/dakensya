import type { Session } from "../types";
import { SAMPLE_SCENES } from "../samples";

type Props = {
  sessions: Session[];
  thumbnails: Record<string, string>;
  onOpen: (id: string) => void;
  onCreate: () => void;
  onCreateFromSample: (sampleId: string) => void;
  onDelete: (id: string) => void;
};

function formatDate(value: string): string {
  return new Date(value).toLocaleString("ja-JP", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function SessionHome({
  sessions,
  thumbnails,
  onOpen,
  onCreate,
  onCreateFromSample,
  onDelete,
}: Props) {
  return (
    <main className="page">
      <section className="hero-card">
        <div>
          <p className="kicker">PC OPERATIONS KYT</p>
          <h2>デスクの画面を見て、危うい点を議論する</h2>
          <p>
            PCで本番作業をしているとき、情報漏洩・誤操作・転倒・感電などが起きないかをチームで見つけるKYTボードです。
            デスク、監視席、会議室、在宅のサンプルからすぐ始められるほか、生成AIで自部署の場面も作れます。
          </p>
          <div className="hero-actions">
            <button className="btn primary" type="button" onClick={onCreate}>
              空のセッションを始める
            </button>
          </div>
        </div>
        <ol className="round-list">
          <li>
            <span className="round-no">1</span>
            <div>
              <strong>現状把握</strong>
              <div className="muted">画面・配線・帳票に何が潜んでいるか</div>
            </div>
          </li>
          <li>
            <span className="round-no">2</span>
            <div>
              <strong>本質追求</strong>
              <div className="muted">これが危険のポイントだ</div>
            </div>
          </li>
          <li>
            <span className="round-no">3</span>
            <div>
              <strong>対策樹立</strong>
              <div className="muted">あなたならどうする</div>
            </div>
          </li>
          <li>
            <span className="round-no">4</span>
            <div>
              <strong>目標設定</strong>
              <div className="muted">私たちはこうする</div>
            </div>
          </li>
        </ol>
      </section>

      <div className="section-title">
        <h3>サンプル場面から始める</h3>
        <span className="muted">クリックすると新しいセッションが開きます</span>
      </div>
      <div className="scene-grid">
        {SAMPLE_SCENES.map((scene) => (
          <button
            key={scene.id}
            className="scene-card"
            type="button"
            onClick={() => onCreateFromSample(scene.id)}
          >
            <img src={scene.src} alt={scene.title} />
            <div>
              <strong>{scene.title}</strong>
              <span className="muted">{scene.place}</span>
            </div>
          </button>
        ))}
      </div>

      <div className="section-title" style={{ marginTop: 28 }}>
        <h3>保存したセッション</h3>
        <span className="muted">このブラウザに自動保存されます</span>
      </div>
      {sessions.length === 0 ? (
        <div className="panel empty-state">まだセッションはありません。</div>
      ) : (
        <div className="session-grid">
          {sessions.map((session) => {
            const sampleId =
              session.image.kind === "sample" ? session.image.sampleId : null;
            const thumb = sampleId ? thumbnails[sampleId] : null;
            return (
              <article key={session.id} className="session-card">
                <button type="button" onClick={() => onOpen(session.id)} style={{ all: "unset", cursor: "pointer", display: "block", width: "100%" }}>
                  {thumb ? (
                    <img className="session-thumb" src={thumb} alt="" />
                  ) : (
                    <div className="session-thumb empty">画像未設定 / AI生成</div>
                  )}
                  <div className="body">
                    <strong>{session.title}</strong>
                    <span className="muted">{formatDate(session.updatedAt)}</span>
                  </div>
                </button>
                <div className="body" style={{ paddingTop: 0 }}>
                  <button
                    className="btn small ghost ink"
                    type="button"
                    onClick={() => onDelete(session.id)}
                  >
                    削除
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
