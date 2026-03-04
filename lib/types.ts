export type NoteType = "Projects" | "Areas" | "Resources" | "Notes" | "Archive";
export type NoteStatus = "Not started" | "In progress" | "Done";

export interface Note {
  id: string;
  title: string;
  content: string;
  type: NoteType;
  tags: string[];
  status: NoteStatus | null;
  createdDate: string;
  dueDate: string | null;
  lastModified: string;
}

export const DEFAULT_TAGS = [
  "Crypto",
  "AI",
  "Money",
  "Philosophy",
  "Thoughts",
  "Ideas",
  "Writing",
  "Web3",
  "Mindset",
  "Training",
  "Books",
  "Quotes",
  "Inspiration",
];

export const PARA_TYPES: NoteType[] = [
  "Projects",
  "Areas",
  "Resources",
  "Notes",
  "Archive",
];

export const STATUS_OPTIONS: NoteStatus[] = [
  "Not started",
  "In progress",
  "Done",
];
