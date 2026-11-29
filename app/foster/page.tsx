"use client";

import { useState } from "react";
import Link from "next/link";
import { HeartHandshake, CheckCircle2, Home, ShieldCheck, AlertCircle } from "lucide-react";
import { AYUDAR_LEGAL, CONTACT_INFO } from "@/lib/data";

export default function FosterPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [cityArea, setCityArea] = useState("");
  const [housingType, setHousingType] = useState<
    "Independent House" | "Apartment / Flat" | "Gated Society" | "Farmhouse / Yard"
  >("Apartment / Flat");
  const [preferredSpecies, setPreferredSpecies] = useState<
    "Puppies / Dogs" | "Kittens / Cats" | "Bottle-Fed Babies" | "Post-Op Recovery"
  >("Puppies / Dogs");
  const [maxDurationDays, setMaxDurationDays] = useState(14);
  const [hasExistingPets, setHasExistingPets] = useState(false);
  const [experience, setExperience] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/foster", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          cityArea,
          housingType,
          preferredSpecies,
          maxDurationDays: Number(maxDurationDays),
          hasExistingPets,
          experience,
        }),
      });
      const data = (await res.json()) as { success?: boolean; id?: string; error?: string };
      if (!res.ok || !data.success) {
        setError(data.error || "Please check all fields and retry.");
      } else {
        setSubmittedId(data.id || "REGISTERED");
      }
    } catch {
      setError("Network error while submitting foster registration.");
    } finally {
      setSubmitting(false);
    }
  };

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
            <Home size={13} style={{ display: "inline", marginRight: 5 }} /> Short-Term Sanctuary Relief
          </span>
          <h1 style={{ color: "white", fontSize: "clamp(2rem, 4.2vw, 3rem)", marginBottom: "0.85rem" }}>
            Emergency Short-Term Foster Network
          </h1>
          <p style={{ color: "rgba(250, 247, 242, 0.86)", maxWidth: "60ch", lineHeight: 1.7, margin: 0 }}>
            Open a quiet corner of your home for 7 to 21 days so recovering surgical patients and orphaned puppies or kittens heal away from overcrowded shelter wards. Food, vaccinations, and vet consultations remain covered by {AYUDAR_LEGAL.shortName}.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ maxWidth: "920px", display: "flex", flexDirection: "column", gap: "2.25rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
            {[
              {
                title: "Post-Op Healing (7–14 days)",
                desc: "Quiet floor space for sterilized or bandage-healing dogs while sutures close safely.",
              },
              {
                title: "Orphaned Pups & Kittens",
                desc: "Warm box, gentle formula or starter kibble until first vaccination immunity builds.",
              },
              {
                title: "Zero Vet Expense to You",
                desc: "Ayudar's veterinary hospital provides medicines, bandages, and priority checkups.",
              },
            ].map((item) => (
              <div key={item.title} className="card" style={{ padding: "1.25rem" }}>
                <div style={{ fontWeight: 700, fontSize: "1rem", color: "var(--green-800)", marginBottom: "0.35rem" }}>
                  {item.title}
                </div>
                <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--stone-600)", lineHeight: 1.6 }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          {submittedId ? (
            <div className="card card-elevated" style={{ padding: "2rem", background: "var(--green-50)", border: "1.5px solid var(--green-300)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", marginBottom: "0.65rem" }}>
                <CheckCircle2 size={24} style={{ color: "var(--green-700)" }} />
                <h2 style={{ margin: 0, fontSize: "1.35rem", color: "var(--green-900)" }}>
                  Foster Profile Logged ({submittedId})
                </h2>
              </div>
              <p style={{ color: "var(--stone-700)", fontSize: "0.94rem", lineHeight: 1.65 }}>
                Thank you for stepping up as an emergency foster home in our Asansol–Raniganj–Durgapur network. Our coordinator will call you before matching a gentle recovering companion, or reach {CONTACT_INFO.primaryContact.name} at {CONTACT_INFO.phone}.
              </p>
              <Link href="/adoption" className="btn btn-primary btn-sm">
                Meet Adoptable Residents →
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="card card-elevated" style={{ padding: "1.85rem", display: "flex", flexDirection: "column", gap: "1.1rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.55rem" }}>
                <HeartHandshake size={20} style={{ color: "var(--terracotta)" }} />
                <h2 style={{ margin: 0, fontSize: "1.35rem" }}>Register as an Emergency Foster Home</h2>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.9rem" }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="foster-name">Full Name *</label>
                  <input id="foster-name" required className="form-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="foster-phone">Mobile / WhatsApp *</label>
                  <input id="foster-phone" required className="form-input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98..." />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="foster-email">Email *</label>
                  <input id="foster-email" type="email" required className="form-input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="foster-area">Neighbourhood / City *</label>
                  <input id="foster-area" required className="form-input" value={cityArea} onChange={(e) => setCityArea(e.target.value)} placeholder="e.g., Kumarpur, Asansol / Raniganj" />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="foster-housing">Home Type *</label>
                  <select id="foster-housing" className="form-select" value={housingType} onChange={(e) => setHousingType(e.target.value as typeof housingType)}>
                    <option value="Apartment / Flat">Apartment / Flat</option>
                    <option value="Independent House">Independent House</option>
                    <option value="Gated Society">Gated Society</option>
                    <option value="Farmhouse / Yard">Farmhouse / Yard</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="foster-species">Preferred Foster Need *</label>
                  <select id="foster-species" className="form-select" value={preferredSpecies} onChange={(e) => setPreferredSpecies(e.target.value as typeof preferredSpecies)}>
                    <option value="Puppies / Dogs">Puppies / Dogs</option>
                    <option value="Kittens / Cats">Kittens / Cats</option>
                    <option value="Bottle-Fed Babies">Bottle-Fed Babies</option>
                    <option value="Post-Op Recovery">Post-Op Recovery (Quiet Rest)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="foster-days">Typical Stay Availability (Days)</label>
                  <input id="foster-days" type="number" min={3} max={90} className="form-input" value={maxDurationDays} onChange={(e) => setMaxDurationDays(Number(e.target.value))} />
                </div>
              </div>

              <label style={{ display: "flex", alignItems: "center", gap: "0.55rem", fontSize: "0.9rem", fontWeight: 600, color: "var(--stone-700)" }}>
                <input type="checkbox" checked={hasExistingPets} onChange={(e) => setHasExistingPets(e.target.checked)} style={{ width: 17, height: 17 }} />
                I currently have pets at home (vaccinated / separate room available for quarantine)
              </label>

              <div className="form-group">
                <label className="form-label" htmlFor="foster-exp">Prior Pet / Care Notes</label>
                <textarea id="foster-exp" className="form-textarea" style={{ minHeight: 76 }} value={experience} onChange={(e) => setExperience(e.target.value)} placeholder="Share availability windows, family support, or comfort with medications..." />
              </div>

              {error && (
                <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", color: "var(--crimson)", fontSize: "0.86rem", fontWeight: 600 }}>
                  <AlertCircle size={15} /> {error}
                </div>
              )}

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem" }}>
                <button type="submit" disabled={submitting} className="btn btn-primary">
                  {submitting ? "Submitting..." : "Submit Foster Registration"}
                </button>
                <span style={{ fontSize: "0.8rem", color: "var(--stone-500)", display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                  <ShieldCheck size={14} style={{ color: "var(--green-600)" }} />
                  Short-term placements are coordinated &amp; supported by our shelter team.
                </span>
              </div>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
