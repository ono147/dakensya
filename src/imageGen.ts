export type ScenePreset = {
  id: string;
  label: string;
  prompt: string;
};

export type HazardOption = {
  id: string;
  label: string;
  prompt: string;
};

export const SCENE_PRESETS: ScenePreset[] = [
  {
    id: "warehouse",
    label: "倉庫・物流",
    prompt:
      "photorealistic busy warehouse operations floor with high racks, pallets, cardboard boxes and a forklift",
  },
  {
    id: "office",
    label: "オフィス",
    prompt:
      "photorealistic open-plan office with desks, monitors, filing cabinets and a walkway",
  },
  {
    id: "kitchen",
    label: "厨房・食品",
    prompt:
      "photorealistic commercial restaurant kitchen with stainless steel counters, stoves and tile floor",
  },
  {
    id: "factory",
    label: "工場ライン",
    prompt:
      "photorealistic factory assembly line with machines, workbenches and tools",
  },
  {
    id: "dock",
    label: "荷受・配送",
    prompt:
      "photorealistic loading dock with a delivery truck, pallets and dock plate",
  },
  {
    id: "server",
    label: "サーバ室・監視",
    prompt:
      "photorealistic server room and operations floor with racks, cables and monitoring desks",
  },
  {
    id: "retail",
    label: "店舗バックヤード",
    prompt:
      "photorealistic retail store backroom with stock shelves, cardboard boxes and a ladder",
  },
  {
    id: "field",
    label: "屋外現場",
    prompt:
      "photorealistic outdoor maintenance site with tools, a ladder, cables and a work vehicle",
  },
];

export const HAZARD_OPTIONS: HazardOption[] = [
  { id: "wet", label: "濡れた床", prompt: "a wet floor with no warning sign" },
  {
    id: "stack",
    label: "不安定な積み荷",
    prompt: "an unstable high stack of boxes that looks ready to fall",
  },
  {
    id: "ppe",
    label: "保護具の未着用",
    prompt: "a worker without required protective equipment",
  },
  {
    id: "exit",
    label: "非常口の遮断",
    prompt: "an emergency exit partially blocked by objects",
  },
  {
    id: "cable",
    label: "床の配線",
    prompt: "loose cables running across a walkway",
  },
  {
    id: "overload",
    label: "電源の過負荷",
    prompt: "an overloaded electrical outlet with many adapters",
  },
  {
    id: "blind",
    label: "死角に人がいる",
    prompt: "a person standing in a vehicle blind spot",
  },
  {
    id: "height",
    label: "高所の不安全",
    prompt: "someone working at height unsafely",
  },
  {
    id: "tool",
    label: "工具の置きっぱなし",
    prompt: "tools left on the edge of a work surface",
  },
  {
    id: "fire",
    label: "消火器が見えない",
    prompt: "a fire extinguisher blocked by stacked items",
  },
];

export function buildImagePrompt(input: {
  presetId: string;
  hazardIds: string[];
  extra: string;
}): string {
  const preset = SCENE_PRESETS.find((item) => item.id === input.presetId);
  const scene = preset?.prompt ?? "photorealistic workplace operations scene";
  const hazards = HAZARD_OPTIONS.filter((item) =>
    input.hazardIds.includes(item.id),
  ).map((item) => item.prompt);
  const extra = input.extra.trim();

  const parts = [
    `${scene}, documentary workplace safety training photograph`,
    "realistic clutter, natural lighting, no text, no watermarks, no labels",
  ];
  if (hazards.length > 0) {
    parts.push(`include these unlabeled hazards: ${hazards.join(", ")}`);
  }
  if (extra) {
    parts.push(extra);
  }
  return parts.join(". ");
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export async function generateSceneImage(prompt: string): Promise<string> {
  const seed = Math.floor(Math.random() * 1_000_000_000);
  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=1280&height=720&nologo=true&model=flux&seed=${seed}&referrer=kyt-app`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`画像生成に失敗しました（${response.status}）`);
    }
    const blob = await response.blob();
    if (!blob.type.startsWith("image/")) {
      throw new Error("画像として読み込めませんでした。もう一度お試しください。");
    }
    return blobToDataUrl(blob);
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("画像")) {
      throw error;
    }
    // CORS 等で取得できない場合は、生成URLをそのまま使う
    return url;
  }
}
