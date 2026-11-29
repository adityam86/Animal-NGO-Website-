import prisma from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth-server";
import {
  updateLostFoundStatusAction,
  deleteLostFoundAction,
} from "@/app/admin/actions-addons";

export const dynamic = "force-dynamic";

export default async function AdminLostFoundPage() {
  await requireAdminSession(["SUPER_ADMIN", "ADMIN", "COORDINATOR"]);

  const reports = await prisma.lostFoundReport.findMany({
    orderBy: [{ createdAt: "desc" }],
  });

  return (
    <div>
      <div style={{ marginBottom: "1.75rem" }}>
        <h1 style={{ fontSize: "1.8rem", marginBottom: "0.25rem" }}>Lost &amp; Found Registry Moderation</h1>
        <p style={{ color: "var(--stone-600)", fontSize: "0.9rem" }}>
          Review submitted missing/found animal alerts. Set status to &ldquo;Active&rdquo; to publish on `/lost-and-found`, or &ldquo;Reunited&rdquo; once returned safely.
        </p>
      </div>

      <div style={{ display: "grid", gap: "1rem" }}>
        {reports.length === 0 ? (
          <div className="card" style={{ padding: "2rem", textAlign: "center", color: "var(--stone-500)" }}>
            No Lost &amp; Found submissions yet.
          </div>
        ) : (
          reports.map((r) => (
            <div key={r.id} className="card" style={{ padding: "1.25rem", display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem", flexWrap: "wrap" }}>
              <div style={{ maxWidth: "56ch" }}>
                <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.3rem" }}>
                  <span className="badge badge-amber">{r.reportType}</span>
                  <span className="badge badge-green">{r.status}</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: "1.05rem" }}>
                  {r.petName ? `${r.petName} — ` : ""}{r.species} ({r.breedColor})
                </div>
                <div style={{ fontSize: "0.84rem", color: "var(--stone-600)", margin: "0.2rem 0" }}>
                  <strong>Landmark:</strong> {r.landmark} · <strong>Reporter:</strong> {r.contactName} ({r.contactPhone})
                </div>
                <p style={{ fontSize: "0.85rem", color: "var(--stone-700)", margin: 0 }}>{r.description}</p>
              </div>
              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                <form
                  action={async (formData) => {
                    "use server";
                    const st = String(formData.get("status") || "Pending");
                    await updateLostFoundStatusAction(r.id, st);
                  }}
                  style={{ display: "flex", gap: "0.4rem" }}
                >
                  <select name="status" defaultValue={r.status} className="form-select" style={{ minWidth: 130 }}>
                    <option value="Pending">Pending</option>
                    <option value="Active">Active</option>
                    <option value="Reunited">Reunited</option>
                    <option value="Archived">Archived</option>
                  </select>
                  <button type="submit" className="btn btn-outline btn-sm">Update</button>
                </form>
                <form
                  action={async () => {
                    "use server";
                    await deleteLostFoundAction(r.id);
                  }}
                >
                  <button type="submit" className="btn btn-sm" style={{ background: "var(--crimson)", color: "white" }}>Delete</button>
                </form>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
