// What the AI Writing Assistant can do. Shared by its page and the server.

export const MAX_WRITING_CHARS = 6000;

export const WRITING_ACTIONS = [
  { value: "improve", label: "Improve", note: "Clearer and smoother, in your own voice" },
  { value: "correct", label: "Fix mistakes", note: "Spelling, grammar and punctuation only" },
  { value: "shorten", label: "Shorten", note: "About half as long, keeping every main point" },
  { value: "expand", label: "Expand", note: "Fuller sentences, without new facts" },
  { value: "tone", label: "Change tone", note: "Same message, said differently" },
] as const;
export type WritingAction = (typeof WRITING_ACTIONS)[number]["value"];

export const TONES = [
  { value: "formal", label: "Formal" },
  { value: "friendly", label: "Friendly" },
  { value: "confident", label: "Confident" },
  { value: "simple", label: "Simple" },
  { value: "persuasive", label: "Persuasive" },
] as const;
export type Tone = (typeof TONES)[number]["value"];
