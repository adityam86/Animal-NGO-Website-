import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import prisma from "@/lib/prisma";
import { sendTransactionalEmail } from "@/lib/email";
import { AYUDAR_LEGAL, CONTACT_INFO } from "@/lib/data";

export const dynamic = "force-dynamic";

function verifyBearerToken(authHeader: string | null, expectedSecret: string): boolean {
  if (!authHeader || !expectedSecret) return false;
  const expected = `Bearer ${expectedSecret}`;
  const a = Buffer.from(authHeader, "utf8");
  const b = Buffer.from(expected, "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET?.trim() || "";
  if (!cronSecret || !verifyBearerToken(request.headers.get("authorization"), cronSecret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const now = new Date();
    const next14Days = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

    const [openRescues, pendingLostFound, pendingFosters, dueVaccinations] = await Promise.all([
      prisma.rescueCase.findMany({
        where: { status: { notIn: ["Closed", "Resolved"] } },
        select: { id: true, animalType: true, emergencyLevel: true, location: true, status: true, reportedAt: true },
        orderBy: { reportedAt: "asc" },
        take: 25,
      }),
      prisma.lostFoundReport.count({ where: { status: "Pending" } }),
      prisma.fosterApplication.count({ where: { status: "Pending" } }),
      prisma.vaccination.findMany({
        where: {
          dateDue: { gte: now, lte: next14Days },
        },
        select: {
          vaccineName: true,
          dateDue: true,
          animal: { select: { id: true, name: true, type: true } },
        },
        take: 25,
      }),
    ]);

    const recipient = process.env.ALERT_TO_EMAIL?.trim() || CONTACT_INFO.email;
    const html = `
      <div style="font-family:system-ui,sans-serif;max-width:640px;color:#1A2820;line-height:1.6;">
        <h2 style="color:#183627;margin-bottom:6px;">${AYUDAR_LEGAL.shortName} Daily Sanctuary Digest</h2>
        <p style="font-size:13px;color:#66756D;">Generated ${now.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST</p>
        <ul>
          <li><strong>Open / Active Rescue Cases:</strong> ${openRescues.length}</li>
          <li><strong>Pending Lost &amp; Found Approvals:</strong> ${pendingLostFound}</li>
          <li><strong>Pending Foster Care Applications:</strong> ${pendingFosters}</li>
          <li><strong>Vaccinations Due Within 14 Days:</strong> ${dueVaccinations.length}</li>
        </ul>
        ${
          openRescues.length > 0
            ? `<h3 style="color:#B83232;">Active Rescue Queue</h3><ul>${openRescues
                .map((r) => `<li><strong>${r.id}</strong> [${r.emergencyLevel}] — ${r.animalType} (${r.status}) · ${r.location}</li>`)
                .join("")}</ul>`
            : "<p>Zero pending open rescues.</p>"
        }
        ${
          dueVaccinations.length > 0
            ? `<h3 style="color:#183627;">Upcoming Vaccine Boosters</h3><ul>${dueVaccinations
                .map((v) => `<li>${v.animal.name} (${v.animal.type}) — ${v.vaccineName} due ${v.dateDue?.toLocaleDateString("en-IN")}</li>`)
                .join("")}</ul>`
            : ""
        }
      </div>
    `;

    const mailResult = await sendTransactionalEmail({
      to: recipient,
      subject: `[Daily Digest] ${openRescues.length} Open Rescues • ${dueVaccinations.length} Due Boosters`,
      html,
    });

    return NextResponse.json({
      ok: true,
      summary: {
        openRescues: openRescues.length,
        pendingLostFound,
        pendingFosters,
        dueVaccinations: dueVaccinations.length,
        emailSent: mailResult.sent,
      },
    });
  } catch (error) {
    console.error("Daily digest error:", error);
    return NextResponse.json({ error: "Failed to build daily digest" }, { status: 500 });
  }
}
