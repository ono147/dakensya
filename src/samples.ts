import type { SampleScene } from "./types";

function asset(path: string): string {
  return `${import.meta.env.BASE_URL}${path}`;
}

export const SAMPLE_SCENES: SampleScene[] = [
  {
    id: "desk",
    title: "デスクでの本番作業",
    place: "執務デスク",
    src: asset("scenes/desk.jpg"),
    hint: "画面ロック、飲み物、配線、付箋、帳票の置き方に注目してみましょう。",
  },
  {
    id: "noc",
    title: "監視・運用オペレーション",
    place: "監視席",
    src: asset("scenes/noc.jpg"),
    hint: "離席中の画面、覗き見、ケーブル、飲み物、通路の荷物を確認しましょう。",
  },
  {
    id: "meeting",
    title: "会議室の画面共有",
    place: "会議室",
    src: asset("scenes/meeting.jpg"),
    hint: "廊下から見える画面、取り忘れ資料、配線、開きっぱなしのPCを見てみましょう。",
  },
  {
    id: "remote",
    title: "在宅での本番作業",
    place: "在宅勤務",
    src: asset("scenes/remote.jpg"),
    hint: "同居人からの覗き見、画面の濡れ、延長コード、書類の置き場を確認しましょう。",
  },
  {
    id: "afterhours",
    title: "終業後のオフィス",
    place: "執務フロア",
    src: asset("scenes/afterhours.jpg"),
    hint: "ロックされていないPC、複合機の出力、ヒーター、通路の荷物に注目しましょう。",
  },
];

export function getSample(id: string): SampleScene | undefined {
  return SAMPLE_SCENES.find((scene) => scene.id === id);
}
