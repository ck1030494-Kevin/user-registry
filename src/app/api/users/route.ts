// src/app/api/users/route.ts
import { NextRequest, NextResponse } from "next/server";
import { addUser, getAllUsers, deleteUser } from "@/lib/store";

export async function GET() {
  const users = getAllUsers();
  return NextResponse.json({ users });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, birthdate } = body;

  if (!name || typeof name !== "string" || name.trim().length < 1) {
    return NextResponse.json({ error: "姓名不能為空" }, { status: 400 });
  }
  if (!birthdate || !/^\d{4}-\d{2}-\d{2}$/.test(birthdate)) {
    return NextResponse.json({ error: "日期格式錯誤" }, { status: 400 });
  }

  const record = addUser(name, birthdate);
  return NextResponse.json({ user: record }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "缺少 id" }, { status: 400 });

  const ok = deleteUser(id);
  if (!ok) return NextResponse.json({ error: "找不到此筆資料" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
