import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const drives = await prisma.communityDrive.findMany({
      where: {
        status: { in: ["Scheduled", "Ongoing"] },
      },
      orderBy: [{ date: "asc" }],
      take: 12,
      select: {
        id: true,
        title: true,
        driveType: true,
        areaWard: true,
        date: true,
        timeSlot: true,
        coordinator: true,
        notes: true,
        status: true,
      },
    });

    return NextResponse.json({ drives }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Failed to load upcoming drives:", error);
    return NextResponse.json({ drives: [] });
  }
}
