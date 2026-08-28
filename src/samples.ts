import type { SampleScene } from "./types";

function asset(path: string): string {
  return `${import.meta.env.BASE_URL}${path}`;
}

export const SAMPLE_SCENES: SampleScene[] = [
  {
    id: "warehouse",
    title: "倉庫の荷役作業",
    place: "物流倉庫",
    src: asset("scenes/warehouse.jpg"),
    hint: "積み荷の高さ、床面、非常口、保護具に注目してみましょう。",
  },
  {
    id: "office",
    title: "オフィスの日常",
    place: "事務所",
    src: asset("scenes/office.jpg"),
    hint: "配線、コンセント、動線、棚の上の荷物を確認しましょう。",
  },
  {
    id: "kitchen",
    title: "厨房の調理シーン",
    place: "厨房",
    src: asset("scenes/kitchen.jpg"),
    hint: "濡れた床、刃物、熱源、保護具、消火器の位置を見てみましょう。",
  },
  {
    id: "dock",
    title: "荷受・配送ドック",
    place: "荷受場",
    src: asset("scenes/dock.jpg"),
    hint: "車両の死角、床の滑り、パレット、人の立ち位置に注目しましょう。",
  },
  {
    id: "server",
    title: "サーバ室の運用",
    place: "サーバ室",
    src: asset("scenes/server.jpg"),
    hint: "床のケーブル、消火器、電源、飲料、開口部の養生を確認しましょう。",
  },
];

export function getSample(id: string): SampleScene | undefined {
  return SAMPLE_SCENES.find((scene) => scene.id === id);
}
