import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const qrCode = await prisma.qrCode.findFirst({
    where: { id, userId: session.userId },
  });

  if (!qrCode) {
    return NextResponse.json({ error: "QR Code tidak ditemukan." }, { status: 404 });
  }

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const scans = await prisma.qrScan.findMany({
    where: {
      qrCodeId: qrCode.id,
      scannedAt: { gte: thirtyDaysAgo },
    },
    orderBy: { scannedAt: "asc" },
    select: {
      deviceType: true,
      os: true,
      browser: true,
      scannedAt: true,
    },
  });

  const byDate: Record<string, number> = {};
  const byDevice: Record<string, number> = {};
  const byOs: Record<string, number> = {};
  const byBrowser: Record<string, number> = {};

  for (const scan of scans) {
    const day = scan.scannedAt.toISOString().slice(0, 10);
    byDate[day] = (byDate[day] || 0) + 1;
    byDevice[scan.deviceType] = (byDevice[scan.deviceType] || 0) + 1;
    byOs[scan.os] = (byOs[scan.os] || 0) + 1;
    byBrowser[scan.browser] = (byBrowser[scan.browser] || 0) + 1;
  }

  return NextResponse.json({
    qrCode,
    analytics: {
      byDate: Object.entries(byDate).map(([date, count]) => ({ date, count })),
      byDevice: Object.entries(byDevice).map(([name, count]) => ({ name, count })),
      byOs: Object.entries(byOs).map(([name, count]) => ({ name, count })),
      byBrowser: Object.entries(byBrowser).map(([name, count]) => ({ name, count })),
    },
  });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.qrCode.findFirst({
    where: { id, userId: session.userId },
  });

  if (!existing) {
    return NextResponse.json({ error: "QR Code tidak ditemukan." }, { status: 404 });
  }

  const body = await req.json();
  const data: {
    name?: string;
    targetUrl?: string;
    isActive?: boolean;
    styleJson?: object;
  } = {};

  if (typeof body.name === "string" && body.name.trim()) {
    data.name = body.name.trim();
  }
  if (typeof body.targetUrl === "string" && body.targetUrl.trim()) {
    data.targetUrl = body.targetUrl.trim();
  }
  if (typeof body.isActive === "boolean") {
    data.isActive = body.isActive;
  }
  if (body.styleJson && typeof body.styleJson === "object") {
    data.styleJson = body.styleJson;
  }

  const updated = await prisma.qrCode.update({
    where: { id: existing.id },
    data,
  });

  return NextResponse.json({ qrCode: updated });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.qrCode.findFirst({
    where: { id, userId: session.userId },
  });

  if (!existing) {
    return NextResponse.json({ error: "QR Code tidak ditemukan." }, { status: 404 });
  }

  await prisma.qrCode.delete({ where: { id: existing.id } });
  return NextResponse.json({ ok: true });
}
