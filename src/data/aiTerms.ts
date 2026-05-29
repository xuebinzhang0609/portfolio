export type AiTerm = {
  text: string;
  weight?: number; /* 0.6–1 — affects size & opacity */
  highlight?: boolean;
};

/** Floating labels in the hero WebGL scene */
export const aiTerms: AiTerm[] = [
  { text: "Computer Vision", weight: 1, highlight: true },
  { text: "Vision AI", weight: 0.98, highlight: true },
  { text: "OCR", weight: 0.95, highlight: true },
  { text: "Image AI", weight: 0.92, highlight: true },
  { text: "AI Developer", weight: 0.9, highlight: true },
  { text: "LLM", weight: 0.9, highlight: true },
  { text: "Multimodal", weight: 0.88, highlight: true },
  { text: "GPT", weight: 0.85 },
  { text: "RAG", weight: 0.85 },
  { text: "YOLO", weight: 0.8 },
  { text: "CNN", weight: 0.75 },
  { text: "Object Detection", weight: 0.8 },
  { text: "Azure OpenAI", weight: 0.88, highlight: true },
  { text: "Embedding", weight: 0.75 },
  { text: "Neural", weight: 0.8 },
  { text: "Transformer", weight: 0.72 },
  { text: "Vector DB", weight: 0.7 },
  { text: "Document Vision", weight: 0.82 },
  { text: "ML", weight: 0.8 },
  { text: ".NET", weight: 0.8 },
  { text: "ASP.NET", weight: 0.75 },
  { text: "React", weight: 0.8 },
  { text: "Angular", weight: 0.75 },
  { text: "TypeScript", weight: 0.7 },
  { text: "REST API", weight: 0.65 },
  { text: "SQL", weight: 0.65 },
  { text: "Cloud", weight: 0.7 },
  { text: "DevOps", weight: 0.65 },
  { text: "React Native", weight: 0.7 },
  { text: "Xamarin", weight: 0.65 },
];
