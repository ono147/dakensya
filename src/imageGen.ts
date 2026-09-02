export type ScenePreset = {
  id: string;
  label: string;
  prompt: string;
};

export type PromptOption = {
  id: string;
  label: string;
  prompt: string;
};

export type ImageQuality = "fast" | "quality";

export const SCENE_PRESETS: ScenePreset[] = [
  {
    id: "desk",
    label: "デスク本番作業",
    prompt:
      "a real Japanese open-plan office desk used for PC production operations, dual monitors, keyboard, mouse, headset, fluorescent lighting, slightly cluttered weekday work surface",
  },
  {
    id: "noc",
    label: "監視・運用席",
    prompt:
      "an IT operations monitoring room with several operator desks facing a wall of status screens, cool monitor glow, night-shift atmosphere",
  },
  {
    id: "meeting",
    label: "会議室・画面共有",
    prompt:
      "a glass-walled meeting room with a conference table, a laptop, and a large display, hallway visible through the glass",
  },
  {
    id: "remote",
    label: "在宅勤務",
    prompt:
      "a work-from-home setup at a dining table in a lived-in apartment, laptop plus a second monitor mixed with household objects",
  },
  {
    id: "helpdesk",
    label: "問い合わせ対応",
    prompt:
      "a customer support / helpdesk desk with headset, dual monitors, ticket console, and nearby walkway for colleagues",
  },
  {
    id: "afterhours",
    label: "終業後のオフィス",
    prompt:
      "an after-hours office floor at dusk, most people gone, leftover desk lights and unlocked workstations",
  },
  {
    id: "hotdesk",
    label: "フリーアドレス",
    prompt:
      "a hot-desking office with shared desks, docking stations, lockers, and people sitting close together",
  },
];

export const HAZARD_OPTIONS: PromptOption[] = [
  {
    id: "unlocked",
    label: "画面ロックなし",
    prompt: "a PC left unlocked and unattended with the session still open",
  },
  {
    id: "sticky",
    label: "付箋のパスワード",
    prompt: "a sticky note with scribbled writing stuck to a monitor bezel",
  },
  {
    id: "shoulder",
    label: "画面の覗き見",
    prompt: "a monitor facing a walkway so passersby can see the screen",
  },
  {
    id: "prod",
    label: "離席中の本番画面",
    prompt: "an unattended production admin console or deploy terminal left on screen",
  },
  {
    id: "drink",
    label: "PC横の飲み物",
    prompt: "an open drink placed right next to a keyboard",
  },
  {
    id: "cable",
    label: "床の配線",
    prompt: "LAN and power cables spilling into the aisle as a trip hazard",
  },
  {
    id: "power",
    label: "電源タップの過負荷",
    prompt: "a daisy-chained overloaded power strip under the desk",
  },
  {
    id: "papers",
    label: "置きっぱなしの帳票",
    prompt: "confidential printed papers left face-up on the desk",
  },
  {
    id: "usb",
    label: "不明なUSB",
    prompt: "an unknown USB flash drive plugged into the front of a PC",
  },
  {
    id: "print",
    label: "複合機の取り忘れ",
    prompt: "a shared printer tray full of face-up documents with nobody nearby",
  },
  {
    id: "bag",
    label: "通路の荷物",
    prompt: "bags or cardboard boxes blocking a walkway or doorway",
  },
  {
    id: "heater",
    label: "足元のヒーター",
    prompt: "a small space heater running under the desk near paper and cables",
  },
];

export const TIME_OPTIONS: PromptOption[] = [
  { id: "day", label: "日中", prompt: "weekday daytime fluorescent office lighting" },
  { id: "night", label: "夜勤・残業", prompt: "late evening, dim overhead lights and strong monitor glow" },
  { id: "close", label: "終業直後", prompt: "just after closing time, quieter floor, leftover lights" },
];

export const PEOPLE_OPTIONS: PromptOption[] = [
  { id: "solo", label: "1人", prompt: "one worker present, slightly turned away from the camera" },
  { id: "few", label: "2〜3人", prompt: "two or three colleagues nearby, natural conversation distance" },
  { id: "empty", label: "席が空", prompt: "the main seat is empty, implying someone just walked away" },
];

export function buildImagePrompt(input: {
  presetId: string;
  hazardIds: string[];
  timeId: string;
  peopleId: string;
  extra: string;
}): string {
  const preset = SCENE_PRESETS.find((item) => item.id === input.presetId);
  const hazards = HAZARD_OPTIONS.filter((item) =>
    input.hazardIds.includes(item.id),
  ).map((item) => item.prompt);
  const time = TIME_OPTIONS.find((item) => item.id === input.timeId);
  const people = PEOPLE_OPTIONS.find((item) => item.id === input.peopleId);
  const extra = input.extra.trim();

  return [
    "Professional documentary photograph for PC operations safety training (KYT).",
    "Full-frame 35mm, f/2.8, 16:9, photorealistic, eye-level, no illustration, no CGI look.",
    `Setting: ${preset?.prompt ?? "a Japanese office used for PC production work"}.`,
    time ? `Time and mood: ${time.prompt}.` : "",
    people ? `People: ${people.prompt}.` : "",
    hazards.length > 0
      ? `Include these unlabeled, easy-to-spot hazards in the same frame: ${hazards.join("; ")}.`
      : "",
    extra ? `Additional direction: ${extra}.` : "",
    "Screens, badges, and papers must be unreadable. No logos, no watermarks, no captions, no arrows, no safety posters, no readable UI text.",
    "Looks like a real workplace snapshot from a Japanese office, believable clutter, natural color, sharp foreground details.",
  ]
    .filter(Boolean)
    .join(" ");
}

const ENHANCE_SYSTEM = [
  "You rewrite briefs into a single vivid photorealistic photography prompt.",
  "Keep every requested hazard. Do not add labels, captions, arrows, watermarks, or readable on-screen text.",
  "Output only the prompt, 110-170 words, English, no quotes.",
].join(" ");

export async function polishPrompt(brief: string): Promise<string> {
  try {
    const response = await fetch("https://text.pollinations.ai/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "openai",
        messages: [
          { role: "system", content: ENHANCE_SYSTEM },
          { role: "user", content: brief },
        ],
      }),
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) return brief;
    const text = (await response.text()).trim().replace(/^["']|["']$/g, "");
    return text.length >= 80 ? text : brief;
  } catch {
    return brief;
  }
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function imageUrl(prompt: string, model: string, seed: number): string {
  const params = new URLSearchParams({
    width: "1440",
    height: "810",
    nologo: "true",
    enhance: "true",
    safe: "true",
    model,
    seed: String(seed),
    referrer: "kyt-pc-ops",
  });
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?${params}`;
}

async function fetchPollinationsImage(prompt: string, model: string): Promise<string> {
  const seed = Math.floor(Math.random() * 1_000_000_000);
  const url = imageUrl(prompt, model, seed);
  const response = await fetch(url, { signal: AbortSignal.timeout(90_000) });
  if (!response.ok) {
    throw new Error(`画像生成に失敗しました（${response.status}）`);
  }
  const blob = await response.blob();
  if (!blob.type.startsWith("image/") || blob.size < 8_000) {
    throw new Error("画像として読み込めませんでした。もう一度お試しください。");
  }
  return blobToDataUrl(blob);
}

async function toDataUrl(result: HTMLImageElement | string): Promise<string> {
  const src = typeof result === "string" ? result : result.src;
  if (src.startsWith("data:")) return src;
  const response = await fetch(src);
  if (!response.ok) {
    throw new Error("生成画像の取得に失敗しました");
  }
  return blobToDataUrl(await response.blob());
}

async function generateWithPuter(prompt: string, quality: ImageQuality): Promise<string> {
  const puter = window.puter;
  if (!puter?.ai?.txt2img) {
    throw new Error("画像生成ライブラリを読み込めませんでした");
  }
  const models =
    quality === "quality"
      ? ["black-forest-labs/flux-1.1-pro", "black-forest-labs/flux-schnell"]
      : ["black-forest-labs/flux-schnell"];
  let lastError: unknown;
  for (const model of models) {
    try {
      const result = await puter.ai.txt2img(prompt, {
        model,
        ratio: { w: 16, h: 9 },
        output_quality: quality === "quality" ? 90 : 75,
        output_megapixels: quality === "quality" ? "1" : "0.5",
      });
      return await toDataUrl(result);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("画像生成に失敗しました");
}

export async function generateSceneImage(
  prompt: string,
  quality: ImageQuality,
): Promise<string> {
  try {
    return await generateWithPuter(prompt, quality);
  } catch {
    return fetchPollinationsImage(prompt, quality === "quality" ? "gptimage" : "flux");
  }
}

export async function generateSceneCandidates(
  prompt: string,
  quality: ImageQuality,
  count = 2,
): Promise<string[]> {
  const results = await Promise.allSettled(
    Array.from({ length: count }, () => generateSceneImage(prompt, quality)),
  );
  const images = results
    .filter((item): item is PromiseFulfilledResult<string> => item.status === "fulfilled")
    .map((item) => item.value);
  if (images.length === 0) {
    const failed = results.find((item) => item.status === "rejected");
    const reason = failed && failed.status === "rejected" ? failed.reason : null;
    throw reason instanceof Error ? reason : new Error("画像生成に失敗しました");
  }
  return images;
}
