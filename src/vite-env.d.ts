/// <reference types="vite/client" />

interface PuterAI {
  txt2img: (
    prompt: string,
    options?: Record<string, unknown>,
  ) => Promise<HTMLImageElement | string>;
}

interface Window {
  puter?: {
    ai: PuterAI;
  };
}
