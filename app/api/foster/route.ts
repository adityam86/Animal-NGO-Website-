import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { checkDistributedRateLimit } from "@/lib/rate-limit";
import { getClientIp, isSameOriginRequest, readBoundedJson } from "@/lib/security";
import { sendSubmissionAlertEmail } from "@/lib/email";
import { fosterCreateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    if (!isSameOriginRequest(request)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }

    const ip = getClientIp(request);
    const rate = await checkDistributedRateLimit(`foster-apply:${ip}`, 5, 15 * 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many foster applications from this network. Please wait before retrying." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }

    const bodyResult = await readBoundedJson(request, 32 * 1024);
    if (!bodyResult.ok) {
      return NextResponse.json({ error: bodyResult.error }, { status: bodyResult.status });
    }

    const parsed = fosterCreateSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please complete all required foster fields." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const created = await prisma.fosterApplication.create({
      data: {
        name: d.name,
        phone: d.phone,
        email: d.email,
        cityArea: d.cityArea,
        housingType: d.housingType,
        hasExistingPets: d.hasExistingPets,
        preferredSpecies: d.preferredSpecies,
        maxDurationDays: d.maxDurationDays,
        experience: d.experience || null,
        status: "Pending",
      },
      select: {
        id: true,
        status: true,
        createdAt: true,
      },
    });

    void sendSubmissionAlertEmail({
      category: "Foster Care Application",
      subjectLine: `New Emergency Foster: ${d.name} (${d.cityArea})`,
      senderName: d.name,
      senderEmail: d.email,
      summaryLines: [
        `Foster ID: ${created.id}`,
        `Phone: ${d.phone}`,
        `Area: ${d.cityArea} (${d.housingType})`,
        `Preferred Care: ${d.preferredSpecies} (up to ${d.maxDurationDays} days)`,
        `Has Existing Pets: ${d.hasExistingPets ? "Yes" : "No"}`,
      ],
    }).catch(() => {});

    return NextResponse.json({ success: true, ...created }, { status: 201 });
  } catch (error) {
    console.error("Failed to create foster application:", error);
    return NextResponse.json({ error: "Failed to submit foster application." }, { status: 500 });
  }
}
