import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { checkDistributedRateLimit } from "@/lib/rate-limit";
import { getClientIp, isSameOriginRequest, readBoundedJson } from "@/lib/security";
import { sendSubmissionAlertEmail } from "@/lib/email";
import { lostFoundCreateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const reports = await prisma.lostFoundReport.findMany({
      where: {
        status: { in: ["Active", "Reunited"] },
      },
      orderBy: [{ createdAt: "desc" }],
      take: 60,
      select: {
        id: true,
        reportType: true,
        petName: true,
        species: true,
        breedColor: true,
        landmark: true,
        description: true,
        photoUrl: true,
        contactName: true,
        status: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      { reports },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Failed to fetch lost & found reports:", error);
    return NextResponse.json({ reports: [] });
  }
}

export async function POST(request: Request) {
  try {
    if (!isSameOriginRequest(request)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }

    const ip = getClientIp(request);
    const rate = await checkDistributedRateLimit(`lost-found:${ip}`, 6, 15 * 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many submissions from this network. Please wait before posting again." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }

    const bodyResult = await readBoundedJson(request, 32 * 1024);
    if (!bodyResult.ok) {
      return NextResponse.json({ error: bodyResult.error }, { status: bodyResult.status });
    }

    const parsed = lostFoundCreateSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please complete all required fields." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const created = await prisma.lostFoundReport.create({
      data: {
        reportType: d.reportType,
        petName: d.petName || null,
        species: d.species,
        breedColor: d.breedColor,
        landmark: d.landmark,
        description: d.description,
        photoUrl: d.photoUrl || null,
        contactName: d.contactName,
        contactPhone: d.contactPhone,
        status: "Pending",
      },
      select: {
        id: true,
        reportType: true,
        status: true,
      },
    });

    void sendSubmissionAlertEmail({
      category: "Lost & Found Report",
      subjectLine: `[${d.reportType}] ${d.species} near ${d.landmark}`,
      senderName: d.contactName,
      senderEmail: "ayudar.india20@gmail.com",
      summaryLines: [
        `Report ID: ${created.id}`,
        `Contact Phone: ${d.contactPhone}`,
        `Pet Name / Breed: ${d.petName || "Unnamed"} (${d.breedColor})`,
        `Landmark: ${d.landmark}`,
        `Status: Pending Admin Approval`,
      ],
    }).catch(() => {});

    return NextResponse.json(
      {
        success: true,
        id: created.id,
        status: created.status,
        message: "Alert submitted for rapid coordinator verification before publishing.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to create lost & found report:", error);
    return NextResponse.json({ error: "Failed to submit lost & found notice." }, { status: 500 });
  }
}
