"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Phone, PlusCircle, CheckCircle2, AlertCircle, Search } from "lucide-react";
import { shouldBypassImageOptimization } from "@/lib/image-url";
import { CONTACT_INFO } from "@/lib/data";
import ImageUploader from "@/components/shared/ImageUploader";

export type PublicLostFoundItem = {
  id: string;
  reportType: string;
  petName: string | null;
  species: string;
  breedColor: string;
  landmark: string;
  description: string;
  photoUrl: string | null;
  contactName: string;
  status: string;
  createdAt: string;
};

export default function LostFoundBoard({
  initialReports,
  recentShelterCount,
}: {
  initialReports: PublicLostFoundItem[];
  recentShelterCount: number;
}) {
  const [filterType, setFilterType] = useState<"All" | "Lost" | "Found" | "Reunited">("All");
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [reportType, setReportType] = useState<"Lost" | "Found">("Lost");
  const [petName, setPetName] = useState("");
  const [species, setSpecies] = useState("Dog");
  const [breedColor, setBreedColor] = useState("");
  const [landmark, setLandmark] = useState("");
  const [description, setDescription] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState("");
  const [error, setError] = useState("");

  const filtered = initialReports.filter((r) => {
    if (filterType === "Reunited" && r.status !== "Reunited") return false;
    if ((filterType === "Lost" || filterType === "Found") && r.reportType !== filterType) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      return (
        (r.petName || "").toLowerCase().includes(q) ||
        r.species.toLowerCase().includes(q) ||
        r.breedColor.toLowerCase().includes(q) ||
        r.landmark.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/lost-found", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportType,
          petName,
          species,
          breedColor,
          landmark,
          description,
          photoUrl: photoUrl || null,
          contactName,
          contactPhone,
        }),
      });
      const data = (await res.json()) as { success?: boolean; id?: string; error?: string };
      if (!res.ok || !data.success) {
        setError(data.error || "Unable to submit notice. Please check all fields.");
      } else {
        setSubmittedId(data.id || "LOGGED");
        setPetName("");
        setBreedColor("");
        setLandmark("");
        setDescription("");
        setPhotoUrl("");
        setContactName("");
        setContactPhone("");
      }
    } catch {
      setError("Network error while posting alert.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      {/* Top Action & Search Strip */}
      <div
        className="card"
        style={{
          padding: "1.25rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", alignItems: "center" }}>
          {(["All", "Lost", "Found", "Reunited"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilterType(t)}
              className={`btn btn-sm ${filterType === t ? "btn-primary" : "btn-outline"}`}
            >
              {t}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap", alignItems: "center", flex: "1 1 260px", justifyContent: "flex-end" }}>
          <div style={{ position: "relative", minWidth: "210px", flex: "0 1 260px" }}>
            <Search size={14} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--stone-400)" }} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search breed, collar, area..."
              className="form-input"
              style={{ paddingLeft: "2rem", height: 38 }}
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setShowForm((prev) => !prev);
              setSubmittedId("");
            }}
            className="btn btn-terracotta btn-sm"
            style={{ gap: "0.4rem" }}
          >
            <PlusCircle size={15} /> {showForm ? "Hide Form" : "Post Lost / Found Pet"}
          </button>
        </div>
      </div>

      {/* Shelter Cross-Match Banner */}
      <div
        style={{
          background: "var(--green-50)",
          border: "1px solid var(--green-200)",
          borderRadius: "var(--radius-lg)",
          padding: "1rem 1.25rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "0.75rem",
          fontSize: "0.88rem",
          color: "var(--stone-700)",
        }}
      >
        <span>
          Looking for a recently rescued pet? We also maintain <strong>{recentShelterCount}</strong> sanctuary animal records in Asansol.
        </span>
        <Link href="/animals" style={{ fontWeight: 700, color: "var(--green-800)" }}>
          Browse Sanctuary Intakes →
        </Link>
      </div>

      {/* Submission Panel */}
      {showForm && (
        <div className="card card-elevated" style={{ padding: "1.75rem" }}>
          {submittedId ? (
            <div style={{ background: "var(--green-50)", border: "1.5px solid var(--green-300)", borderRadius: "var(--radius-md)", padding: "1.25rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.55rem", color: "var(--green-800)", fontWeight: 700, marginBottom: "0.35rem" }}>
                <CheckCircle2 size={20} /> Notice Submitted ({submittedId})
              </div>
              <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--stone-700)", lineHeight: 1.6 }}>
                Our shelter coordinator reviews Lost &amp; Found posts quickly to verify landmark accuracy and protect phone privacy before publishing publicly. For urgent road sightings, also WhatsApp {CONTACT_INFO.emergencyPhone}.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <h2 style={{ fontSize: "1.3rem", margin: 0 }}>Post a Missing or Found Animal Notice</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "0.85rem" }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="lf-type">Report Type *</label>
                  <select id="lf-type" className="form-select" value={reportType} onChange={(e) => setReportType(e.target.value as "Lost" | "Found")}>
                    <option value="Lost">Lost Pet (Missing from Home)</option>
                    <option value="Found">Found Animal (Safe / Spotted)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="lf-species">Species *</label>
                  <select id="lf-species" className="form-select" value={species} onChange={(e) => setSpecies(e.target.value)}>
                    <option value="Dog">Dog / Puppy</option>
                    <option value="Cat">Cat / Kitten</option>
                    <option value="Bird">Bird / Parrot</option>
                    <option value="Cow / Calf">Cow / Calf</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="lf-petname">Pet Name (if known)</label>
                  <input id="lf-petname" className="form-input" value={petName} onChange={(e) => setPetName(e.target.value)} placeholder="e.g., Coco" />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="lf-breed">Color, Markings &amp; Collar *</label>
                  <input id="lf-breed" required className="form-input" value={breedColor} onChange={(e) => setBreedColor(e.target.value)} placeholder="e.g., Brown Indie with red collar" />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="lf-landmark">Last Seen Landmark *</label>
                  <input id="lf-landmark" required className="form-input" value={landmark} onChange={(e) => setLandmark(e.target.value)} placeholder="e.g., Near Burnpur Station Gate" />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="lf-cname">Your Name *</label>
                  <input id="lf-cname" required className="form-input" value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="Full name" />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="lf-cphone">Mobile (Kept Private w/ Shelter) *</label>
                  <input id="lf-cphone" required className="form-input" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="+91 98..." />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="lf-desc">Distinctive Signs &amp; Date/Time *</label>
                <textarea id="lf-desc" required className="form-textarea" style={{ minHeight: 75 }} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Time last seen, temperament, ear notch, or injuries..." />
              </div>

              <ImageUploader
                uploadEndpoint="/api/lost-found/upload"
                value={photoUrl}
                onChange={setPhotoUrl}
                label="Clear Photo (Recommended)"
                helperText="EXIF metadata is stripped automatically (JPG/PNG/WebP)"
              />

              {error && (
                <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", color: "var(--crimson)", fontSize: "0.86rem", fontWeight: 600 }}>
                  <AlertCircle size={15} /> {error}
                </div>
              )}

              <div>
                <button type="submit" disabled={submitting} className="btn btn-primary">
                  {submitting ? "Submitting Notice..." : "Submit for Rapid Review"}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Listings Grid */}
      {filtered.length === 0 ? (
        <div className="card" style={{ padding: "2.25rem", textAlign: "center", border: "1px dashed var(--cream-300)" }}>
          <p style={{ fontWeight: 700, color: "var(--stone-700)", marginBottom: "0.35rem" }}>
            No active Lost or Found pet notices match this filter right now.
          </p>
          <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--stone-500)" }}>
            Use &ldquo;Post Lost / Found Pet&rdquo; above if a pet went missing or was spotted in Asansol, Raniganj, or Durgapur.
          </p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 290px), 1fr))", gap: "1.35rem" }}>
          {filtered.map((item) => (
            <div key={item.id} className="card card-elevated" style={{ overflow: "hidden", display: "flex", flexDirection: "column" }}>
              {item.photoUrl && (
                <div style={{ position: "relative", aspectRatio: "16 / 10", background: "var(--cream-100)" }}>
                  <Image
                    src={item.photoUrl}
                    alt={`${item.reportType} ${item.species}`}
                    fill
                    unoptimized={shouldBypassImageOptimization(item.photoUrl)}
                    style={{ objectFit: "cover" }}
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                </div>
              )}
              <div style={{ padding: "1.2rem", display: "flex", flexDirection: "column", gap: "0.55rem", flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.4rem" }}>
                  <span className={`badge ${item.status === "Reunited" ? "badge-green" : item.reportType === "Lost" ? "badge-amber" : "badge-green"}`}>
                    {item.status === "Reunited" ? "REUNITED" : item.reportType.toUpperCase()}
                  </span>
                  <span style={{ fontSize: "0.75rem", color: "var(--stone-500)" }}>
                    {new Date(item.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
                  </span>
                </div>
                <h3 style={{ fontSize: "1.12rem", margin: 0 }}>
                  {item.petName ? `${item.petName} — ` : ""}{item.species} ({item.breedColor})
                </h3>
                <div style={{ fontSize: "0.82rem", color: "var(--stone-600)", display: "flex", alignItems: "center", gap: "0.35rem" }}>
                  <MapPin size={14} style={{ color: "var(--terracotta)" }} /> {item.landmark}
                </div>
                <p style={{ fontSize: "0.86rem", color: "var(--stone-700)", margin: 0, lineHeight: 1.55, flex: 1 }}>
                  {item.description}
                </p>
                <div style={{ borderTop: "1px solid var(--cream-200)", paddingTop: "0.7rem", marginTop: "0.35rem", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.4rem" }}>
                  <span style={{ fontSize: "0.76rem", color: "var(--stone-500)" }}>
                    Listed by {item.contactName}
                  </span>
                  <a
                    href={`tel:${CONTACT_INFO.emergencyPhone.replace(/\s+/g, "")}`}
                    style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--green-800)", display: "inline-flex", alignItems: "center", gap: "0.25rem" }}
                  >
                    <Phone size={12} /> Helpline Match
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
