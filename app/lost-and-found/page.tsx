import prisma from "@/lib/prisma";
import { SearchCheck } from "lucide-react";
import LostFoundBoard, { type PublicLostFoundItem } from "@/components/shared/LostFoundBoard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Lost & Found Pet Alert Board",
  description:
    "Report or search missing and found dogs, cats, and companion animals across Asansol, Tilabad, Kumarpur, Raniganj & Durgapur.",
};

export default async function LostAndFoundPage() {
  const [reports, recentShelterCount] = await Promise.all([
    prisma.lostFoundReport.findMany({
      where: { status: { in: ["Active", "Reunited"] } },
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
    }),
    prisma.animal.count(),
  ]);

  const initialReports: PublicLostFoundItem[] = reports.map((r) => ({
    ...r,
    createdAt: r.createdAt.toISOString(),
  }));

  return (
    <main style={{ background: "var(--cream-50)", minHeight: "100vh", paddingTop: "72px" }}>
      <section
        style={{
          background: "linear-gradient(135deg, #1E3A2F 0%, #244739 65%, #2D5645 100%)",
          color: "white",
          padding: "clamp(3rem, 6vw, 4.5rem) 0",
        }}
      >
        <div className="container">
          <span
            className="editorial-eyebrow"
            style={{
              color: "#FAF7F2",
              borderColor: "rgba(255,255,255,0.28)",
              background: "rgba(255,255,255,0.1)",
              marginBottom: "0.85rem",
            }}
          >
            <SearchCheck size={13} style={{ display: "inline", marginRight: 5 }} /> Community Reunion Desk
          </span>
          <h1 style={{ color: "white", fontSize: "clamp(2rem, 4.2vw, 3rem)", marginBottom: "0.85rem" }}>
            Lost &amp; Found Pet Registry
          </h1>
          <p style={{ color: "rgba(250, 247, 242, 0.86)", maxWidth: "60ch", lineHeight: 1.7, margin: 0 }}>
            Helping families reunite with missing pets and connecting safe street sightings across Asansol, Raniganj, and Durgapur while protecting caller phone privacy.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <LostFoundBoard initialReports={initialReports} recentShelterCount={recentShelterCount} />
        </div>
      </section>
    </main>
  );
}
