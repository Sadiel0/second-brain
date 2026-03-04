import { NextResponse } from "next/server";
import { readNotes, getAllTags } from "@/lib/storage";
import { DEFAULT_TAGS } from "@/lib/types";

export async function GET() {
  const notes = readNotes();
  const noteTags = getAllTags(notes);
  const merged = Array.from(new Set([...DEFAULT_TAGS, ...noteTags])).sort();
  return NextResponse.json(merged);
}
