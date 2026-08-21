export type ImageRef =
  | { kind: "none" }
  | { kind: "sample"; sampleId: string }
  | { kind: "stored"; imageId: string };

export type HazardPin = {
  id: string;
  x: number;
  y: number;
};

export type HazardItem = {
  id: string;
  issue: string;
  solution: string;
  pinId?: string;
};

export type Session = {
  id: string;
  title: string;
  facilitator: string;
  members: string;
  createdAt: string;
  updatedAt: string;
  image: ImageRef;
  imagePrompt?: string;
  notes: string;
  pins: HazardPin[];
  hazards: HazardItem[];
};

export type SampleScene = {
  id: string;
  title: string;
  place: string;
  src: string;
  hint: string;
};
