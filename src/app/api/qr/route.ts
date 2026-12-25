import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

function generateSlug(length = 7): string {
  const chars = "abcdefghijkmnpqrstuvwxyz23456789";
  const bytes = crypto.randomBytes(length);
  let slug = "";
  for (let i = 0; i < length; i++) {
    slug += chars[bytes[i] % chars.length];
  }
  return slug;
}

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const qrCodes = await prisma.qrCode.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      slug: true,
      type: true,
      targetUrl: true,
      styleJson: true,
      isActive: true,
      scanCount: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return NextResponse.json({ qrCodes });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const name = typeof body.name === "string" && body.name.trim() ? body.name.trim() : "QR Code Baru";
    const type = typeof body.type === "string" ? body.type : "url";
    const targetUrl = typeof body.targetUrl === "string" ? body.targetUrl.trim() : "";
    const payloadJson = body.payloadJson ?? {};
    const styleJson = body.styleJson ?? {};

    if (!targetUrl) {
      return NextResponse.json({ error: "Target URL/konten wajib diisi." }, { status: 400 });
    }

    let slug = generateSlug();
    for (let attempt = 0; attempt < 5; attempt++) {
      const exists = await prisma.qrCode.findUnique({ where: { slug } });
      if (!exists) break;
      slug = generateSlug();
    }

    const qrCode = await prisma.qrCode.create({
      data: {
        userId: session.userId,
        name,
        slug,
        type,
        targetUrl,
        payloadJson,
        styleJson,
      },
    });

    return NextResponse.json({ qrCode }, { status: 201 });
  } catch (error) {
    console.error("Create QR error:", error);
    return NextResponse.json({ error: "Gagal menyimpan QR Code." }, { status: 500 });
  }
}
