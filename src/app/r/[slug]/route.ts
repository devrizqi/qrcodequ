import { NextResponse } from "next/server";
import { UAParser } from "ua-parser-js";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const qr = await prisma.qrCode.findUnique({ where: { slug } });

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(req.url).origin;

  if (!qr) {
    return NextResponse.redirect(`${baseUrl}/?status=not-found`, { status: 302 });
  }

  if (!qr.isActive) {
    return NextResponse.redirect(`${baseUrl}/?status=inactive`, { status: 302 });
  }

  const uaString = req.headers.get("user-agent") || "";
  const parser = new UAParser(uaString);
  const device = parser.getDevice();
  const os = parser.getOS();
  const browser = parser.getBrowser();

  let deviceType = "Desktop";
  if (device.type === "mobile") deviceType = "Mobile";
  else if (device.type === "tablet") deviceType = "Tablet";

  const referrer = req.headers.get("referer") || null;

  try {
    await prisma.$transaction([
      prisma.qrScan.create({
        data: {
          qrCodeId: qr.id,
          deviceType,
          os: os.name || "Unknown",
          browser: browser.name || "Unknown",
          referrer,
        },
      }),
      prisma.qrCode.update({
        where: { id: qr.id },
        data: { scanCount: { increment: 1 } },
      }),
    ]);
  } catch (err) {
    console.error("Failed to record QR scan:", err);
  }

  return NextResponse.redirect(qr.targetUrl, { status: 302 });
}
