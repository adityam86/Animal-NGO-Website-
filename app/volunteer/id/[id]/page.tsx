import Link from "next/link";
import prisma from "@/lib/prisma";
import { ShieldCheck, AlertTriangle, MapPin, ArrowLeft } from "lucide-react";
import { AYUDAR_LEGAL, CONTACT_INFO } from "@/lib/data";
import QrCodeImage from "@/components/shared/QrCodeImage";
import PrintButton from "@/components/shared/PrintButton";

export const dynamic = "force-dynamic";

export default async function VolunteerIdBadgePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cleanId = decodeURIComponent(id).trim();

  const volunteer = cleanId
    ? await prisma.volunteer.findUnique({
        where: { id: cleanId },
        select: {
          id: true,
          name: true,
          location: true,
          status: true,
          roles: { select: { role: true } },
          createdAt: true,
        },
      })
    : null;

  const isVerified =
    Boolean(volunteer) &&
    (volunteer?.status === "Approved" || volunteer?.status === "Active");

  const canonicalUrl = `https://www.ayudarindia.com/volunteer/id/${encodeURIComponent(cleanId)}`;

  return (
    <main style={{ background: "var(--cream-50)", minHeight: "100vh", paddingTop: "72px" }}>
      <section className="section">
        <div className="container" style={{ maxWidth: "680px" }}>
          <Link
            href="/volunteer"
            className="no-print"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.4rem",
              fontSize: "0.86rem",
              fontWeight: 600,
              color: "var(--stone-600)",
              marginBottom: "1.25rem",
            }}
          >
            <ArrowLeft size={15} /> Back to Volunteer &amp; Feeder Network
          </Link>

          {!volunteer || !isVerified ? (
            <div className="card card-elevated" style={{ padding: "2rem", textAlign: "center" }}>
              <AlertTriangle size={34} style={{ color: "var(--terracotta)", marginInline: "auto", marginBottom: "0.75rem" }} />
              <h1 style={{ fontSize: "1.45rem", marginBottom: "0.5rem" }}>Volunteer ID Not Active</h1>
              <p style={{ color: "var(--stone-600)", fontSize: "0.92rem", lineHeight: 1.65 }}>
                {volunteer
                  ? `Application ${volunteer.id} currently has status "${volunteer.status}". Official street feeder & volunteer badges activate once approved by Ayudar coordinators.`
                  : "No matching approved volunteer or community feeder ID was found."}
              </p>
              <Link href="/volunteer" className="btn btn-primary btn-sm">
                Apply or Contact Coordinator
              </Link>
            </div>
          ) : (
            <div
              className="card card-elevated"
              style={{
                padding: "2rem",
                border: "2px solid var(--green-600)",
                background: "var(--color-surface)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: "1.25rem",
                  flexWrap: "wrap",
                  borderBottom: "1px solid var(--cream-200)",
                  paddingBottom: "1.25rem",
                  marginBottom: "1.25rem",
                }}
              >
                <div>
                  <span
                    className="badge badge-green"
                    style={{ marginBottom: "0.55rem", display: "inline-flex", alignItems: "center", gap: "0.35rem" }}
                  >
                    <ShieldCheck size={13} /> VERIFIED COMMUNITY FEEDER &amp; VOLUNTEER
                  </span>
                  <h1 style={{ fontSize: "1.65rem", margin: "0 0 0.2rem" }}>{volunteer.name}</h1>
                  <div style={{ fontFamily: "monospace", fontSize: "0.84rem", color: "var(--stone-600)" }}>
                    ID: {volunteer.id} · Status: {volunteer.status}
                  </div>
                </div>

                <QrCodeImage
                  value={canonicalUrl}
                  size={104}
                  label={`Verification QR for Volunteer ${volunteer.name}`}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginBottom: "1.25rem" }}>
                <div>
                  <div style={{ fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", color: "var(--stone-500)", marginBottom: "0.3rem" }}>
                    Authorized Roles
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                    {volunteer.roles.length > 0 ? (
                      volunteer.roles.map((r) => (
                        <span key={r.role} className="badge badge-green">
                          {r.role}
                        </span>
                      ))
                    ) : (
                      <span className="badge badge-green">Community Welfare Volunteer</span>
                    )}
                  </div>
                </div>

                {volunteer.location && (
                  <div style={{ fontSize: "0.88rem", color: "var(--stone-700)", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                    <MapPin size={15} style={{ color: "var(--terracotta)" }} />
                    Corridor: <strong>{volunteer.location}</strong>
                  </div>
                )}
              </div>

              <div
                style={{
                  background: "var(--green-50)",
                  border: "1px solid var(--green-200)",
                  borderRadius: "var(--radius-md)",
                  padding: "1rem 1.15rem",
                  fontSize: "0.83rem",
                  color: "var(--stone-700)",
                  lineHeight: 1.65,
                  marginBottom: "1.25rem",
                }}
              >
                <strong>Authorized Affiliation ({AYUDAR_LEGAL.name}):</strong> Registered welfare NGO ({AYUDAR_LEGAL.regNo}, NITI Aayog {AYUDAR_LEGAL.nitiAayogId}). Peaceful feeding of community dogs and cats at designated clean spots is protected under the Animal Birth Control (Dogs) Rules, 2023 &amp; Article 51A(g) of the Constitution of India.
                <div style={{ marginTop: "0.4rem", color: "var(--green-800)", fontWeight: 600 }}>
                  24/7 Coordinator Verification Desk: {CONTACT_INFO.emergencyPhone} ({CONTACT_INFO.primaryContact.name})
                </div>
              </div>

              <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
                <PrintButton label="Print Official ID Card" />
                <span style={{ fontSize: "0.78rem", color: "var(--stone-500)" }}>
                  Issued {new Date(volunteer.createdAt).toLocaleDateString("en-IN", { month: "short", year: "numeric" })} · Personal phone &amp; email kept private
                </span>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
