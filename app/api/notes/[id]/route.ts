import { NextRequest, NextResponse } from "next/server";
import { readNotes, writeNotes } from "@/lib/storage";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const notes = readNotes();
  const idx = notes.findIndex((n) => n.id === id);

  if (idx === -1) {
    return NextResponse.json({ error: "Note not found" }, { status: 404 });
  }

  notes[idx] = {
    ...notes[idx],
    ...body,
    id,
    lastModified: new Date().toISOString(),
  };

  writeNotes(notes);
  return NextResponse.json(notes[idx]);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const notes = readNotes();
  const filtered = notes.filter((n) => n.id !== id);

  if (filtered.length === notes.length) {
    return NextResponse.json({ error: "Note not found" }, { status: 404 });
  }

  writeNotes(filtered);
  return NextResponse.json({ success: true });
}
