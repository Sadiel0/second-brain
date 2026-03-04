import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { readNotes, writeNotes } from "@/lib/storage";
import { Note, NoteType } from "@/lib/types";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") as NoteType | null;
  const tags = searchParams.get("tags");
  const search = searchParams.get("search");

  let notes = readNotes();

  if (type) notes = notes.filter((n) => n.type === type);

  if (tags) {
    const tagList = tags.split(",").map((t) => t.trim()).filter(Boolean);
    if (tagList.length > 0) {
      notes = notes.filter((n) => tagList.every((t) => n.tags.includes(t)));
    }
  }

  if (search) {
    const q = search.toLowerCase();
    notes = notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.tags.some((t) => t.toLowerCase().includes(q))
    );
  }

  notes = notes.sort(
    (a, b) => new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime()
  );

  return NextResponse.json(notes);
}

export async function POST(req: NextRequest) {
  const body = await req.json();

  const note: Note = {
    id: uuidv4(),
    title: body.title?.trim() || "",
    content: body.content?.trim() || "",
    type: body.type || "Notes",
    tags: Array.isArray(body.tags) ? body.tags : [],
    status: body.status || null,
    createdDate: new Date().toISOString(),
    dueDate: body.dueDate || null,
    lastModified: new Date().toISOString(),
  };

  if (!note.title && !note.content) {
    return NextResponse.json(
      { error: "Title or content is required" },
      { status: 400 }
    );
  }

  const notes = readNotes();
  notes.unshift(note);
  writeNotes(notes);

  return NextResponse.json(note, { status: 201 });
}
