export type AiTerm = {
  text: string;
  weight?: number;
  highlight?: boolean;
};

export const aiTerms: AiTerm[] = [
  { text: "Computer Vision", weight: 1, highlight: true },
  { text: "Vision AI", weight: 0.98, highlight: true },
  { text: "OCR", weight: 0.95, highlight: true },
  { text: "Image AI", weight: 0.92, highlight: true },
  { text: "LLM", weight: 0.9, highlight: true },
  { text: "Multimodal", weight: 0.88, highlight: true },
  { text: "GPT", weight: 0.85 },
  { text: "RAG", weight: 0.85 },
  { text: "Azure OpenAI", weight: 0.88, highlight: true },
  { text: "React", weight: 0.8 },
  { text: "Angular", weight: 0.75 },
  { text: ".NET", weight: 0.8 },
  { text: "TypeScript", weight: 0.7 },
];
