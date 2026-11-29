"use client";

import { useState } from "react";
import { Building2, Copy, CheckCircle2, Smartphone, MessageCircle } from "lucide-react";
import { AYUDAR_LEGAL, CONTACT_INFO } from "@/lib/data";
import QrCodeImage from "@/components/shared/QrCodeImage";

export default function DirectBankUpiCard() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const upiId = process.env.NEXT_PUBLIC_TRUST_UPI_ID?.trim() || "";
  const bankName = process.env.NEXT_PUBLIC_TRUST_BANK_NAME?.trim() || "";
  const accountNo = process.env.NEXT_PUBLIC_TRUST_ACCOUNT_NO?.trim() || "";
  const ifscCode = process.env.NEXT_PUBLIC_TRUST_IFSC?.trim() || "";

  const hasLiveUpi = Boolean(upiId);
  const hasLiveBank = Boolean(bankName && accountNo && ifscCode);

  const upiUri = upiId
    ? `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(AYUDAR_LEGAL.name)}&cu=INR`
    : "";

  const copyText = (key: string, val: string) => {
    navigator.clipboard?.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div
      style={{
        background: "var(--color-surface)",
        border: "1.5px solid var(--green-200)",
        borderRadius: "var(--radius-xl)",
        padding: "1.65rem",
        boxShadow: "var(--shadow-sm)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1.5rem", flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 260 }}>
          <span className="editorial-eyebrow" style={{ marginBottom: "0.55rem" }}>
            <Smartphone size={13} style={{ display: "inline", marginRight: 5 }} /> Zero-Fee Direct Trust Remittance
          </span>
          <h3 style={{ fontSize: "1.3rem", marginBottom: "0.4rem" }}>
            Direct UPI QR &amp; NEFT / CSR Wire Transfer
          </h3>
          <p style={{ fontSize: "0.88rem", color: "var(--stone-600)", lineHeight: 1.65, margin: "0 0 1rem" }}>
            Prefer zero gateway deductions for major medical donations, monthly ration sponsorships, or corporate CSR transfers ({AYUDAR_LEGAL.csrRegNo})?
          </p>

          {hasLiveUpi && (
            <div
              style={{
                background: "var(--cream-50)",
                border: "1px solid var(--cream-200)",
                borderRadius: "var(--radius-md)",
                padding: "0.85rem 1rem",
                marginBottom: "0.85rem",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "0.75rem",
                flexWrap: "wrap",
              }}
            >
              <div>
                <div style={{ fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", color: "var(--stone-500)" }}>Official Trust UPI ID (VPA)</div>
                <div style={{ fontFamily: "monospace", fontWeight: 700, fontSize: "0.95rem", color: "var(--green-800)" }}>{upiId}</div>
              </div>
              <button type="button" onClick={() => copyText("upi", upiId)} className="btn btn-outline btn-sm" style={{ gap: "0.35rem" }}>
                {copiedKey === "upi" ? <CheckCircle2 size={14} /> : <Copy size={14} />}
                {copiedKey === "upi" ? "Copied" : "Copy UPI"}
              </button>
            </div>
          )}

          {hasLiveBank && (
            <div
              style={{
                background: "var(--cream-50)",
                border: "1px solid var(--cream-200)",
                borderRadius: "var(--radius-md)",
                padding: "0.95rem 1rem",
                fontSize: "0.84rem",
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
                gap: "0.65rem",
                marginBottom: "0.85rem",
              }}
            >
              <div>
                <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--stone-500)", textTransform: "uppercase" }}>Beneficiary Name</div>
                <div style={{ fontWeight: 700 }}>{AYUDAR_LEGAL.name}</div>
              </div>
              <div>
                <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--stone-500)", textTransform: "uppercase" }}>Bank</div>
                <div style={{ fontWeight: 600 }}>{bankName}</div>
              </div>
              <div>
                <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--stone-500)", textTransform: "uppercase" }}>Account Number</div>
                <div style={{ fontFamily: "monospace", fontWeight: 700 }}>{accountNo}</div>
              </div>
              <div>
                <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--stone-500)", textTransform: "uppercase" }}>IFSC Code</div>
                <div style={{ fontFamily: "monospace", fontWeight: 700 }}>{ifscCode}</div>
              </div>
            </div>
          )}

          {!hasLiveUpi && !hasLiveBank && (
            <div
              style={{
                background: "var(--green-50)",
                border: "1px solid var(--green-200)",
                borderRadius: "var(--radius-md)",
                padding: "1rem 1.15rem",
                fontSize: "0.86rem",
                color: "var(--stone-700)",
                lineHeight: 1.65,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontWeight: 700, color: "var(--green-800)", marginBottom: "0.35rem" }}>
                <Building2 size={16} /> Request Trust Bank Account / Direct UPI QR
              </div>
              For direct NEFT, RTGS, CSR grant wires, or official BHIM UPI QR without gateway fees, message <strong>{CONTACT_INFO.primaryContact.name}</strong> directly on WhatsApp or email <strong>{CONTACT_INFO.email}</strong> with your PAN for same-day 80G issuance.
            </div>
          )}

          <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap", marginTop: "1rem" }}>
            <a
              href={`${CONTACT_INFO.whatsappUrl}?text=${encodeURIComponent("Hello Ayudar Team, I want to transfer a direct UPI / NEFT donation and receive an 80G receipt.")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary btn-sm"
              style={{ gap: "0.4rem" }}
            >
              <MessageCircle size={14} /> Send UTR / Request Direct QR
            </a>
            <a href={`mailto:${CONTACT_INFO.email}?subject=80G%20CSR%20Wire%20%2F%20Direct%20Transfer`} className="btn btn-outline btn-sm">
              Email Accounts Desk
            </a>
          </div>
        </div>

        {hasLiveUpi && (
          <div style={{ textAlign: "center" }}>
            <QrCodeImage value={upiUri} size={136} label={`BHIM UPI QR for ${AYUDAR_LEGAL.name}`} />
            <div style={{ fontSize: "0.72rem", fontWeight: 600, color: "var(--stone-500)", marginTop: "0.4rem" }}>
              Scan with GPay / PhonePe / BHIM
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
