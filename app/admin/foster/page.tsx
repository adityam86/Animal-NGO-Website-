import prisma from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth-server";
import {
  updateFosterStatusAction,
  deleteFosterAction,
} from "@/app/admin/actions-addons";

export const dynamic = "force-dynamic";

export default async function AdminFosterPage() {
  await requireAdminSession(["SUPER_ADMIN", "ADMIN", "COORDINATOR"]);

  const fosters = await prisma.fosterApplication.findMany({
    orderBy: [{ createdAt: "desc" }],
  });

  return (
    <div>
      <div style={{ marginBottom: "1.75rem" }}>
        <h1 style={{ fontSize: "1.8rem", marginBottom: "0.25rem" }}>Emergency Foster Care Network</h1>
        <p style={{ color: "var(--stone-600)", fontSize: "0.9rem" }}>
          Screen short-term home foster homes for post-op surgical patients, orphan pups, and kittens.
        </p>
      </div>

      <div style={{ display: "grid", gap: "1rem" }}>
        {fosters.length === 0 ? (
          <div className="card" style={{ padding: "2rem", textAlign: "center", color: "var(--stone-500)" }}>
            No foster applications received yet.
          </div>
        ) : (
          fosters.map((f) => (
            <div key={f.id} className="card" style={{ padding: "1.25rem", display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem", flexWrap: "wrap" }}>
              <div>
                <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.3rem" }}>
                  <span className="badge badge-green">{f.status}</span>
                  <span className="badge badge-stone">{f.preferredSpecies}</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: "1.05rem" }}>
                  {f.name} — {f.cityArea}
                </div>
                <div style={{ fontSize: "0.84rem", color: "var(--stone-600)" }}>
                  {f.phone} · {f.email} · {f.housingType} · Up to {f.maxDurationDays} days · Existing pets: {f.hasExistingPets ? "Yes" : "No"}
                </div>
                {f.experience && (
                  <p style={{ fontSize: "0.84rem", color: "var(--stone-700)", margin: "0.35rem 0 0" }}>{f.experience}</p>
                )}
              </div>
              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                <form
                  action={async (formData) => {
                    "use server";
                    const st = String(formData.get("status") || "Pending");
                    await updateFosterStatusAction(f.id, st);
                  }}
                  style={{ display: "flex", gap: "0.4rem" }}
                >
                  <select name="status" defaultValue={f.status} className="form-select" style={{ minWidth: 140 }}>
                    <option value="Pending">Pending</option>
                    <option value="Verified">Verified</option>
                    <option value="Active Foster">Active Foster</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                  <button type="submit" className="btn btn-outline btn-sm">Update</button>
                </form>
                <form
                  action={async () => {
                    "use server";
                    await deleteFosterAction(f.id);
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
