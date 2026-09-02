import { useEffect, useMemo, useState } from "react";
import { GenerateDialog } from "./components/GenerateDialog";
import { HazardPanel } from "./components/HazardPanel";
import { ImageStage } from "./components/ImageStage";
import { NotesPanel } from "./components/NotesPanel";
import { SessionHome } from "./components/SessionHome";
import { SAMPLE_SCENES, getSample } from "./samples";
import {
  createSession,
  deleteImage,
  fileToDataUrl,
  loadImage,
  loadSessions,
  saveImage,
  saveSessions,
  newId,
} from "./storage";
import type { HazardItem, ImageRef, Session } from "./types";

export default function App() {
  const [sessions, setSessions] = useState<Session[]>(() => loadSessions());
  const [activeId, setActiveId] = useState<string | null>(null);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [generateOpen, setGenerateOpen] = useState(false);
  const [markMode, setMarkMode] = useState(true);
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);

  const active = sessions.find((session) => session.id === activeId) ?? null;

  useEffect(() => {
    saveSessions(sessions);
  }, [sessions]);

  useEffect(() => {
    let cancelled = false;
    async function resolveImage(image: ImageRef) {
      if (image.kind === "sample") {
        const sample = getSample(image.sampleId);
        if (!cancelled) setImageSrc(sample?.src ?? null);
        return;
      }
      if (image.kind === "stored") {
        const stored = await loadImage(image.imageId);
        if (!cancelled) setImageSrc(stored);
        return;
      }
      if (!cancelled) setImageSrc(null);
    }
    if (active) {
      void resolveImage(active.image);
    } else {
      setImageSrc(null);
    }
    return () => {
      cancelled = true;
    };
  }, [active]);

  const thumbnails = useMemo(() => {
    const map: Record<string, string> = {};
    for (const scene of SAMPLE_SCENES) {
      map[scene.id] = scene.src;
    }
    return map;
  }, []);

  function patchActive(updater: (session: Session) => Session) {
    if (!activeId) return;
    setSessions((current) =>
      current.map((session) =>
        session.id === activeId
          ? { ...updater(session), updatedAt: new Date().toISOString() }
          : session,
      ),
    );
  }

  function startSession(partial?: Partial<Session>) {
    const session = createSession(partial);
    setSessions((current) => [session, ...current]);
    setActiveId(session.id);
    setSelectedPinId(null);
    setMarkMode(true);
  }

  async function applyStoredImage(dataUrl: string, prompt?: string) {
    if (!active) return;
    const imageId = newId();
    await saveImage(imageId, dataUrl);
    if (active.image.kind === "stored") {
      await deleteImage(active.image.imageId);
    }
    patchActive((session) => ({
      ...session,
      image: { kind: "stored", imageId },
      imagePrompt: prompt,
      pins: [],
      hazards: session.hazards.map((item) => ({ ...item, pinId: undefined })),
    }));
    setImageSrc(dataUrl);
    setGenerateOpen(false);
  }

  async function onUpload(file: File) {
    const dataUrl = await fileToDataUrl(file);
    await applyStoredImage(dataUrl);
  }

  function addPin(x: number, y: number) {
    const pinId = newId();
    const hazard: HazardItem = {
      id: newId(),
      issue: "",
      solution: "",
      pinId,
    };
    patchActive((session) => ({
      ...session,
      pins: [...session.pins, { id: pinId, x, y }],
      hazards: [hazard, ...session.hazards],
    }));
    setSelectedPinId(pinId);
  }

  async function removeSession(id: string) {
    const target = sessions.find((session) => session.id === id);
    if (target?.image.kind === "stored") {
      await deleteImage(target.image.imageId);
    }
    setSessions((current) => current.filter((session) => session.id !== id));
    if (activeId === id) setActiveId(null);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="hanko" aria-hidden="true">
            <span>KYT</span>
          </div>
          <div>
            <h1>危険予知トレーニング</h1>
            <p>PC本番作業向けワークショップ</p>
          </div>
        </div>
        <div className="topbar-actions">
          {active && (
            <>
              <button className="btn ghost" type="button" onClick={() => window.print()}>
                印刷 / PDF
              </button>
              <button className="btn" type="button" onClick={() => setActiveId(null)}>
                セッション一覧
              </button>
            </>
          )}
        </div>
      </header>

      {!active ? (
        <SessionHome
          sessions={sessions}
          thumbnails={thumbnails}
          onOpen={setActiveId}
          onCreate={() => startSession()}
          onCreateFromSample={(sampleId) => {
            const sample = getSample(sampleId);
            startSession({
              title: sample ? `${sample.title}のKYT` : "新しいKYTセッション",
              image: { kind: "sample", sampleId },
            });
          }}
          onDelete={(id) => void removeSession(id)}
        />
      ) : (
        <main className="page workspace">
          <div className="meta-bar">
            <div className="field">
              <label htmlFor="title">テーマ</label>
              <input
                id="title"
                value={active.title}
                onChange={(event) =>
                  patchActive((session) => ({ ...session, title: event.target.value }))
                }
              />
            </div>
            <div className="field">
              <label htmlFor="facilitator">進行役</label>
              <input
                id="facilitator"
                value={active.facilitator}
                onChange={(event) =>
                  patchActive((session) => ({
                    ...session,
                    facilitator: event.target.value,
                  }))
                }
                placeholder="ファシリテーター名"
              />
            </div>
            <div className="field">
              <label htmlFor="members">参加者</label>
              <input
                id="members"
                value={active.members}
                onChange={(event) =>
                  patchActive((session) => ({ ...session, members: event.target.value }))
                }
                placeholder="チームメンバー"
              />
            </div>
            <button
              className="btn primary"
              type="button"
              onClick={() => startSession()}
            >
              新規セッション
            </button>
          </div>

          <ImageStage
            src={imageSrc}
            pins={active.pins}
            selectedPinId={selectedPinId}
            markMode={markMode}
            hint={
              active.image.kind === "sample"
                ? getSample(active.image.sampleId)?.hint
                : "生成画像の中から、画面・配線・帳票・飲み物など危うい点を探しましょう。"
            }
            onToggleMarkMode={() => setMarkMode((value) => !value)}
            onSelectPin={setSelectedPinId}
            onAddPin={addPin}
            onUpload={(file) => void onUpload(file)}
            onOpenGenerate={() => setGenerateOpen(true)}
            onClearImage={() => {
              void (async () => {
                if (active.image.kind === "stored") {
                  await deleteImage(active.image.imageId);
                }
                patchActive((session) => ({
                  ...session,
                  image: { kind: "none" },
                  imagePrompt: undefined,
                  pins: [],
                }));
              })();
            }}
          />

          <div className="lower-grid">
            <NotesPanel
              value={active.notes}
              onChange={(notes) => patchActive((session) => ({ ...session, notes }))}
            />
            <HazardPanel
              hazards={active.hazards}
              pins={active.pins}
              selectedPinId={selectedPinId}
              onSelectPin={setSelectedPinId}
              onChange={(hazards) => patchActive((session) => ({ ...session, hazards }))}
              onAdd={() =>
                patchActive((session) => ({
                  ...session,
                  hazards: [
                    { id: newId(), issue: "", solution: "" },
                    ...session.hazards,
                  ],
                }))
              }
            />
          </div>
        </main>
      )}

      {generateOpen && (
        <GenerateDialog
          onClose={() => setGenerateOpen(false)}
          onGenerated={(dataUrl, prompt) => void applyStoredImage(dataUrl, prompt)}
        />
      )}
    </div>
  );
}
