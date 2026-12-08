import { useState, useRef, useEffect } from "react";
import axios from "axios";
import "./index.css";
import CVEditor from "./CVEditor";
import options from "./Option.json";
import jsPDF from "jspdf";
import { notoSansRegularBase64, notoSansBoldBase64 } from "./notoSansFonts";

const API = "http://localhost:3000";

function FormattedText({ text, color = "var(--text)" }) {
  if (!text) return null;
  const lines = text.split("\n").filter((l) => l.trim());
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {lines.map((line, i) => {
        const trimmed = line.trim();
        return (
          <div
            key={i}
            style={{ display: "flex", gap: 8, alignItems: "flex-start" }}
          >
            <span
              style={{
                color: "var(--accent)",
                fontWeight: 700,
                marginTop: 2,
                flexShrink: 0,
              }}
            >
              •
            </span>
            <span style={{ fontSize: 13, color, lineHeight: 1.7 }}>
              {trimmed}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function getScoreColor(score) {
  if (score >= 70) return "#00B896";
  if (score >= 50) return "#4F6EF7";
  if (score >= 30) return "#F59E0B";
  return "#F25C5C";
}

function Typing() {
  return (
    <div className="msg ai">
      <div className="msg-avatar">✦</div>
      <div
        className="msg-bubble"
        style={{
          background: "var(--surface2)",
          border: "1px solid var(--border)",
        }}
      >
        <div className="typing">
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  );
}

function Divider() {
  return <div className="ui-divider" />;
}

function CVSection({ title, children, visible = true }) {
  if (!visible) return null;

  return (
    <>
      <div className="cv-field">
        <div className="cv-field-label">{title}</div>
        {children}
      </div>
      <Divider />
    </>
  );
}

function InfoGrid({ children }) {
  return <div className="cv-info-grid">{children}</div>;
}

function InfoCard({ label, value }) {
  return (
    <div className="cv-info-card">
      <div className="cv-info-label">{label}</div>
      <div className="cv-info-value">{value || "-"}</div>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="cv-info-row">
      <span>{label}</span>
      <b>{value || "-"}</b>
    </div>
  );
}

function TagGroup({ title, items = [], variant = "", tone = "" }) {
  if (!items?.length) return null;

  return (
    <CVSection title={`${title} (${items.length})`}>
      <div className="skill-tags">
        {items.map((item, i) => (
          <span
            className={`tag ${variant}`}
            style={tagThemes[tone] || undefined}
            key={`${item}-${i}`}
          >
            {item}
          </span>
        ))}
      </div>
    </CVSection>
  );
}

const tagThemes = {
  tech: {
    color: "var(--accent)",
    background: "rgba(108,99,255,0.12)",
    border: "1px solid rgba(108,99,255,0.35)",
    borderRadius: 6,
  },
  soft: {
    color: "#f97316",
    background: "rgba(249,115,22,0.10)",
    border: "1px solid rgba(249,115,22,0.35)",
    borderRadius: 6,
  },
  computer: {
    background: "rgba(0,212,170,0.12)",
    color: "var(--accent2)",
    border: "1px solid rgba(0,212,170,0.35)",
    borderRadius: 6,
  },
  language: {
    background: "rgba(37,99,235,0.10)",
    color: "#2563eb",
    border: "1px solid rgba(37,99,235,0.35)",
    borderRadius: 6,
  },
  talent: {
    background: "rgba(219,39,119,0.10)",
    color: "#db2777",
    border: "1px solid rgba(219,39,119,0.35)",
    borderRadius: 6,
  },
  sport: {
    background: "rgba(22,163,74,0.10)",
    color: "#16a34a",
    border: "1px solid rgba(22,163,74,0.35)",
    borderRadius: 6,
  },
};

// ── PDF generation (vector text, small file size, Mongolian Cyrillic support) ──
const PDF_MARGIN = 18;
const PDF_PAGE_WIDTH = 210;
const PDF_PAGE_HEIGHT = 297;
const PDF_CONTENT_WIDTH = PDF_PAGE_WIDTH - PDF_MARGIN * 2;

function registerCvFonts(pdf) {
  pdf.addFileToVFS("NotoSans-Regular.ttf", notoSansRegularBase64);
  pdf.addFont("NotoSans-Regular.ttf", "NotoSans", "normal");
  pdf.addFileToVFS("NotoSans-Bold.ttf", notoSansBoldBase64);
  pdf.addFont("NotoSans-Bold.ttf", "NotoSans", "bold");
  pdf.setFont("NotoSans", "normal");
}

// NOTE: skill/language/talent/sport items are printed as plain names only —
// no proficiency levels or percentages (e.g. "(Ахисан дунд шат)", "(70%)") are added.
function buildCvPdf(candidate) {
  const fullName =
    candidate.firstName || candidate.lastName
      ? `${candidate.lastName || ""} ${candidate.firstName || ""}`.trim()
      : candidate.name || "Тодорхойгүй";

  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const gender =
    candidate.gender === "male"
      ? "Эрэгтэй"
      : candidate.gender === "female"
        ? "Эмэгтэй"
        : "-";

  const driverLicense = candidate.driverLicense?.length
    ? candidate.driverLicense.join(", ")
    : "-";

  const workEnd = candidate.currentlyWorking
    ? "Ажиллаж байгаа"
    : candidate.employmentEndDate || "-";

  const hasWorkExperience =
    Boolean(candidate.experienceJobBranch) ||
    Boolean(candidate.experienceProfession) ||
    Boolean(candidate.experienceJobTitle?.trim()) ||
    Boolean(candidate.experienceCompany?.trim()) ||
    Boolean(candidate.experienceAbout?.trim()) ||
    Boolean(candidate.employmentStartDate) ||
    Boolean(candidate.employmentEndDate) ||
    Boolean(candidate.currentlyWorking);

  const schoolEnd = candidate.currentlyStudying
    ? "Суралцаж байгаа"
    : candidate.educationEndDate || "-";

  const pdf = new jsPDF("p", "mm", "a4");
  registerCvFonts(pdf);

  let y = 20;

  const ensureSpace = (needed) => {
    if (y + needed > PDF_PAGE_HEIGHT - PDF_MARGIN) {
      pdf.addPage();
      pdf.setFont("NotoSans", "normal");
      y = 20;
    }
  };

  const setBold = (size, color = [17, 24, 39]) => {
    pdf.setFont("NotoSans", "bold");
    pdf.setFontSize(size);
    pdf.setTextColor(...color);
  };
  const setNormal = (size, color = [31, 41, 55]) => {
    pdf.setFont("NotoSans", "normal");
    pdf.setFontSize(size);
    pdf.setTextColor(...color);
  };

  const bodyLine = (text, opts = {}) => {
    const { bold = false, size = 10.5, color = [31, 41, 55], gap = 5 } = opts;
    bold ? setBold(size, color) : setNormal(size, color);
    const lines = pdf.splitTextToSize(text, PDF_CONTENT_WIDTH);
    lines.forEach((line) => {
      ensureSpace(gap);
      pdf.text(line, PDF_MARGIN, y);
      y += gap;
    });
    y += 1.5;
  };

  const sectionTitle = (title) => {
    ensureSpace(12);
    setBold(13, [29, 78, 216]);
    pdf.text(title, PDF_MARGIN, y);
    y += 4;
    pdf.setDrawColor(217, 222, 235);
    pdf.setLineWidth(0.25);
    pdf.line(PDF_MARGIN, y, PDF_MARGIN + PDF_CONTENT_WIDTH, y);
    y += 6;
  };

  const rowLeftRight = (leftText, rightText, opts = {}) => {
    const { boldLeft = false, size = 10.5 } = opts;
    ensureSpace(6);
    boldLeft ? setBold(size, [17, 24, 39]) : setNormal(size, [31, 41, 55]);
    pdf.text(leftText, PDF_MARGIN, y);
    if (rightText) {
      setNormal(9.5, [107, 114, 128]);
      pdf.text(rightText, PDF_MARGIN + PDF_CONTENT_WIDTH, y, {
        align: "right",
      });
    }
    y += 5.5;
  };

  const skillGrid = (items, bulleted = false) => {
    if (!items?.length) return;

    const gap = 6;
    const colWidth = (PDF_CONTENT_WIDTH - gap * 2) / 3;
    const lineHeight = 4.6;

    setNormal(9.5, [31, 41, 55]);

    const wrapped = items.map((item) =>
      pdf.splitTextToSize(`${bulleted ? "• " : ""}${item}`, colWidth - 2),
    );

    for (let i = 0; i < wrapped.length; i += 3) {
      const rowItems = wrapped.slice(i, i + 3);
      const maxLines = Math.max(...rowItems.map((lines) => lines.length));

      ensureSpace(maxLines * lineHeight + 1);

      const rowY = y;

      for (let colIdx = 0; colIdx < rowItems.length; colIdx++) {
        const lines = rowItems[colIdx];
        const x = PDF_MARGIN + colIdx * (colWidth + gap);

        for (let li = 0; li < lines.length; li++) {
          pdf.text(lines[li], x, rowY + li * lineHeight);
        }
      }

      y += maxLines * lineHeight + 1.5;
    }

    y += 1.5;
  };

  // ── Header ──
  const avatarR = 8;
  const avatarCx = PDF_MARGIN + avatarR;
  const avatarCy = y + avatarR;
  pdf.setFillColor(229, 233, 242);
  pdf.circle(avatarCx, avatarCy, avatarR, "F");
  setBold(13, [100, 116, 139]);
  pdf.text(initials || "?", avatarCx, avatarCy + 1.3, { align: "center" });

  setBold(17);
  pdf.text(fullName, PDF_MARGIN + avatarR * 2 + 6, y + 6);

  let contactY = y + 2;
  setNormal(10, [55, 65, 81]);
  if (candidate.phone) {
    pdf.text(
      `Утас: ${candidate.phone}`,
      PDF_MARGIN + PDF_CONTENT_WIDTH,
      contactY,
      {
        align: "right",
      },
    );
    contactY += 5;
  }
  if (candidate.email) {
    pdf.text(
      `И-мэйл: ${candidate.email}`,
      PDF_MARGIN + PDF_CONTENT_WIDTH,
      contactY,
      {
        align: "right",
      },
    );
    contactY += 5;
  }

  y += avatarR * 2 + 6;

  const headlineText =
    candidate.about ||
    `${candidate.educationOccupation || "Программ хангамж"}ийн бакалавр зэрэгтэй.`;
  bodyLine(headlineText, { size: 10.5, color: [55, 65, 81], gap: 5 });
  y += 3;

  // ── Ерөнхий мэдээлэл ──
  sectionTitle("Ерөнхий мэдээлэл");
  bodyLine(
    `Төрсөн огноо: ${candidate.birthDate || "-"}    Хүйс: ${gender}    Гэрлэлтийн байдал: ${candidate.maritalStatus || "-"}`,
  );
  bodyLine(
    `Регистрийн дугаар: ${candidate.register || "-"}    Жолооны үнэмлэх: ${driverLicense}`,
  );
  y += 3;

  // ── Миний тухай ──
  if (candidate.about?.trim()) {
    sectionTitle("Миний тухай");
    bodyLine(candidate.about);
    y += 3;
  }

  // ── Ажлын туршлага ──
  if (hasWorkExperience) {
    sectionTitle("Ажлын туршлага");
    if (candidate.experienceCompany) {
      bodyLine(candidate.experienceCompany, { bold: true, size: 11 });
    }
    if (
      candidate.experienceJobTitle ||
      candidate.employmentStartDate ||
      candidate.employmentEndDate ||
      candidate.currentlyWorking
    ) {
      const dateStr =
        candidate.employmentStartDate ||
        candidate.employmentEndDate ||
        candidate.currentlyWorking
          ? `${candidate.employmentStartDate || ""} - ${workEnd}`
          : "";
      rowLeftRight(`• ${candidate.experienceJobTitle || ""}`, dateStr);
    }
    if (candidate.experienceAbout) {
      bodyLine(candidate.experienceAbout);
    }
    y += 3;
  }

  // ── Боловсрол ──
  sectionTitle("Боловсрол");
  rowLeftRight(
    candidate.educationInstitution || "-",
    `${candidate.educationStartDate || "-"} - ${schoolEnd}`,
    { boldLeft: true, size: 11 },
  );
  bodyLine(
    `${candidate.educationLevel || "-"} | ${
      candidate.educationOccupation || candidate.educationBranch || "-"
    } | ${candidate.educationGpa ? `${candidate.educationGpa} голч` : "-"} | ${
      candidate.educationCountry || "-"
    }`,
    { color: [75, 85, 99] },
  );
  y += 3;

  // ── Ур чадвар ──
  const hasAnySkills =
    candidate.softSkills?.length ||
    candidate.languages?.length ||
    candidate.ComputerKnowledge?.length ||
    candidate.talents?.length ||
    candidate.sports?.length ||
    candidate.technicalSkills?.length;

  if (hasAnySkills) {
    sectionTitle("Ур чадвар");

    if (candidate.technicalSkills?.length > 0) {
      bodyLine("Мэргэжлийн ур чадвар:", { bold: true, size: 10.5, gap: 4.6 });
      skillGrid(candidate.technicalSkills, true);
    }

    if (candidate.softSkills?.length > 0) {
      bodyLine("Хувийн ур чадвар:", { bold: true, size: 10.5, gap: 4.6 });
      skillGrid(candidate.softSkills, true);
    }

    if (candidate.ComputerKnowledge?.length > 0) {
      bodyLine("Компьютерын программын мэдлэг:", {
        bold: true,
        size: 10.5,
        gap: 4.6,
      });
      skillGrid(candidate.ComputerKnowledge);

      if (candidate.languages?.length > 0) {
        bodyLine("Гадаад хэлний мэдлэг:", { bold: true, size: 10.5, gap: 4.6 });
        skillGrid(candidate.languages);
      }
    }

    if (candidate.talents?.length > 0) {
      bodyLine("Урлагийн ур чадвар:", { bold: true, size: 10.5, gap: 4.6 });
      skillGrid(candidate.talents);
    }

    if (candidate.sports?.length > 0) {
      bodyLine("Спортын ур чадвар:", { bold: true, size: 10.5, gap: 4.6 });
      skillGrid(candidate.sports);
    }
  }

  return pdf;
}

function CVModal({ candidate, onClose, onEdit, onReanalyze }) {
  const [actionError, setActionError] = useState("");

  const fullName =
    candidate.firstName || candidate.lastName
      ? `${candidate.lastName || ""} ${candidate.firstName || ""}`.trim()
      : candidate.name || "Тодорхойгүй";

  const initials = fullName
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const hasWorkExperience =
    Boolean(candidate.experienceJobBranch) ||
    Boolean(candidate.experienceProfession) ||
    Boolean(candidate.experienceJobTitle?.trim()) ||
    Boolean(candidate.experienceCompany?.trim()) ||
    Boolean(candidate.experienceAbout?.trim()) ||
    Boolean(candidate.employmentStartDate) ||
    Boolean(candidate.employmentEndDate) ||
    Boolean(candidate.currentlyWorking);

  const getOptionName = (list, id, nameKey = "name") => {
    if (!id) return "-";

    const found = list?.find((item) => Number(item.id) === Number(id));
    if (found) return found[nameKey];

    return String(id);
  };

  const educationLevelName = getOptionName(
    options.educationLevel,
    candidate.educationLevel,
  );

  const educationCountryName = getOptionName(
    options.Countrys,
    candidate.educationCountry,
    "title_mn",
  );

  const educationBranchName = getOptionName(
    options.branchProfession,
    candidate.educationBranch,
  );

  const educationOccupationName = getOptionName(
    options.OccupationData,
    candidate.educationOccupation,
    "title_mn",
  );

  const pdfCandidate = {
    ...candidate,
    educationLevel: educationLevelName,
    educationCountry: educationCountryName,
    educationBranch: educationBranchName,
    educationOccupation: educationOccupationName,
  };

  const hasValue = (value) => {
    if (Array.isArray(value)) return value.length > 0;
    return value !== undefined && value !== null && String(value).trim() !== "";
  };

  const validateBeforeAction = () => {
    const missing = [];

    // Ерөнхий мэдээлэл
    if (!hasValue(candidate.lastName)) missing.push("Овог");
    if (!hasValue(candidate.firstName)) missing.push("Нэр");
    if (!hasValue(candidate.gender)) missing.push("Хүйс");
    if (!hasValue(candidate.register)) missing.push("Регистр");
    if (!hasValue(candidate.driverLicense)) missing.push("Жолооны үнэмлэх");
    if (!hasValue(candidate.maritalStatus)) missing.push("Гэрлэлтийн байдал");

    // Боловсрол
    if (!hasValue(candidate.educationLevel)) missing.push("Боловсролын түвшин");
    if (!hasValue(candidate.educationCountry)) missing.push("Улс");
    if (!hasValue(candidate.educationInstitution)) missing.push("Сургууль");
    if (!hasValue(candidate.educationBranch)) missing.push("Мэргэжлийн салбар");
    if (!hasValue(candidate.educationOccupation)) missing.push("Мэргэжил");
    if (!hasValue(candidate.educationStartDate)) missing.push("Элссэн он");

    if (!candidate.currentlyStudying && !hasValue(candidate.educationEndDate)) {
      missing.push("Төгссөн он");
    }

    if (missing.length > 0) {
      setActionError(
        `CV татах эсвэл CV шинжлэхийн өмнө дараах мэдээллийг бөглөнө үү: ${missing.join(", ")}.`,
      );
      return false;
    }

    setActionError("");
    return true;
  };

  const handleDownloadCV = () => {
    if (!validateBeforeAction()) return;

    const pdf = buildCvPdf(pdfCandidate);
    const fileName = `${fullName || "CV"}`.replace(/\s+/g, "_");
    pdf.save(`${fileName}_CV.pdf`);
  };

  const handleReanalyzeClick = () => {
    if (!validateBeforeAction()) return;
    onReanalyze();
  };

  return (
    <>
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-box" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <div className="modal-title">Миний CV</div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <button
                onClick={onEdit}
                style={{
                  padding: "6px 14px",
                  background: "var(--accent)",
                  border: "none",
                  borderRadius: "var(--radius-sm)",
                  color: "white",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Засах
              </button>
              <div className="modal-close" onClick={onClose}>
                ×
              </div>
            </div>
          </div>

          <div className="modal-body">
            <div className="cv-name-header">
              <div className="cv-avatar">{initials}</div>
              <div>
                <div
                  style={{
                    fontFamily: "'Space Grotesk',sans-serif",
                    fontSize: 18,
                    fontWeight: 700,
                  }}
                >
                  {fullName}
                </div>
                <div style={{ fontSize: 13, color: "var(--text2)" }}>
                  {candidate.experienceYears > 0
                    ? `${candidate.experienceYears} жилийн туршлагатай`
                    : "Туршлагагүй / Шинэ мэргэжилтэн"}
                </div>
              </div>
            </div>

            <CVSection title="Ерөнхий мэдээлэл">
              <InfoGrid>
                <InfoCard label="Овог" value={candidate.lastName} />
                <InfoCard label="Нэр" value={candidate.firstName} />
                <InfoCard
                  label="Хүйс"
                  value={
                    candidate.gender === "male"
                      ? "Эрэгтэй"
                      : candidate.gender === "female"
                        ? "Эмэгтэй"
                        : "-"
                  }
                />
              </InfoGrid>

              <InfoRow label="Регистр" value={candidate.register} />
              <InfoRow
                label="Жолооны үнэмлэх"
                value={
                  candidate.driverLicense?.length
                    ? candidate.driverLicense.join(", ")
                    : "-"
                }
              />
              <InfoRow
                label="Гэрлэлтийн байдал"
                value={candidate.maritalStatus}
              />
            </CVSection>

            {candidate.about?.trim() && (
              <CVSection title="Миний тухай">
                <div
                  className="cv-note"
                  style={{
                    whiteSpace: "pre-line",
                    lineHeight: 1.7,
                    fontSize: 13,
                    color: "var(--text)",
                  }}
                >
                  {candidate.about}
                </div>
              </CVSection>
            )}

            {hasWorkExperience && (
              <CVSection title="Ажлын туршлага">
                <InfoRow
                  label="Албан тушаал"
                  value={candidate.experienceJobTitle}
                />
                <InfoRow
                  label="Байгууллага"
                  value={candidate.experienceCompany}
                />
                <InfoRow
                  label="Ажилд орсон он"
                  value={`${candidate.employmentStartDate || "-"} - ${
                    candidate.currentlyWorking
                      ? "Одоо ажиллаж байгаа"
                      : candidate.employmentEndDate || "-"
                  }`}
                />

                {candidate.experienceAbout && (
                  <div className="cv-note">
                    <b>Ажилсан төсөл:</b> {candidate.experienceAbout}
                  </div>
                )}
              </CVSection>
            )}

            <CVSection title="Боловсрол">
              <InfoRow label="Боловсролын түвшин" value={educationLevelName} />
              <InfoRow label="Улс" value={educationCountryName} />
              <InfoRow label="Мэргэжлийн салбар" value={educationBranchName} />
              <InfoRow label="Мэргэжил" value={educationOccupationName} />
              <InfoRow
                label="Сургууль"
                value={candidate.educationInstitution}
              />
              <InfoRow label="Голч" value={candidate.educationGpa} />
              <InfoRow
                label="Элссэн он"
                value={`${candidate.educationStartDate || "-"} - ${
                  candidate.currentlyStudying
                    ? "Одоо сурч байгаа"
                    : candidate.educationEndDate || "-"
                }`}
              />
            </CVSection>

            {candidate.technicalSkills?.length > 0 && (
              <TagGroup
                title="Мэргэжлийн ур чадвар"
                items={candidate.technicalSkills}
                tone="tech"
              />
            )}

            {candidate.softSkills?.length > 0 && (
              <TagGroup
                title="Хувийн ур чадвар"
                items={candidate.softSkills}
                tone="soft"
              />
            )}

            {candidate.ComputerKnowledge?.length > 0 && (
              <TagGroup
                title="Компьютерын программын мэдлэг"
                items={candidate.ComputerKnowledge}
                tone="computer"
              />
            )}

            {candidate.languages?.length > 0 && (
              <TagGroup
                title="Хэлний мэдлэг"
                items={candidate.languages}
                tone="language"
              />
            )}

            {candidate.talents?.length > 0 && (
              <TagGroup
                title="Урлагийн ур чадвар"
                items={candidate.talents}
                tone="talent"
              />
            )}

            {candidate.sports?.length > 0 && (
              <TagGroup
                title="Спортын ур чадвар"
                items={candidate.sports}
                tone="sport"
              />
            )}

            <div className="cv-field">
              <div className="cv-field-label">
                Нийт ур чадвар (
                {(candidate.technicalSkills?.length || 0) +
                  (candidate.softSkills?.length || 0) +
                  (candidate.ComputerKnowledge?.length || 0)}
                )
              </div>
              <div className="stats-row">
                <div className="stat-box">
                  <div className="stat-num">
                    {candidate.technicalSkills?.length || 0}
                  </div>
                  <div className="stat-label">Техник</div>
                </div>
                <div className="stat-box">
                  <div className="stat-num">
                    {candidate.softSkills?.length || 0}
                  </div>
                  <div className="stat-label">Хувийн</div>
                </div>
                <div className="stat-box">
                  <div className="stat-num">
                    {candidate.ComputerKnowledge?.length || 0}
                  </div>
                  <div className="stat-label">Компьютер</div>
                </div>
              </div>
            </div>
          </div>
          <div></div>
          <div className="cv-modal-footer">
            {actionError && (
              <div className="cv-action-error">{actionError}</div>
            )}

            <div className="cv-modal-actions-row">
              <button
                onClick={handleDownloadCV}
                className="cv-action-btn secondary"
              >
                CV татах
              </button>

              <button
                onClick={handleReanalyzeClick}
                className="cv-action-btn primary"
              >
                CV шинжлэх
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function ScoreRing({ score }) {
  const scoreColor = getScoreColor(score);
  const r = 28,
    c = 2 * Math.PI * r;
  const offset = c - (score / 100) * c;
  return (
    <svg width="72" height="72" style={{ transform: "rotate(-90deg)" }}>
      <circle
        cx="36"
        cy="36"
        r={r}
        fill="none"
        stroke="var(--border)"
        strokeWidth="5"
      />
      <circle
        cx="36"
        cy="36"
        r={r}
        fill="none"
        stroke={scoreColor}
        strokeWidth="5"
        strokeDasharray={c}
        strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: "stroke-dashoffset 0.8s ease" }}
      />
      <text
        x="36"
        y="40"
        textAnchor="middle"
        style={{
          transform: "rotate(90deg) translate(0px,-72px)",
          fill: scoreColor,
          fontSize: 16,
          fontWeight: 700,
          fontFamily: "'Space Grotesk',sans-serif",
        }}
      >
        {score}%
      </text>
    </svg>
  );
}

function ConfirmModal({ skill, onConfirm, onCancel }) {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div
        className="modal-box"
        style={{ width: 420 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-title">CV-д нэмэх</div>
          <div className="modal-close" onClick={onCancel}>
            ×
          </div>
        </div>
        <div className="modal-body">
          <div style={{ fontSize: 14, lineHeight: 1.7, marginBottom: 20 }}>
            Та{" "}
            <strong
              style={{
                color: "var(--accent)",
                background: "rgba(108,99,255,0.12)",
                padding: "2px 8px",
                borderRadius: 6,
              }}
            >
              "{skill}"
            </strong>{" "}
            ур чадварыг өөрийн CV-д оруулахдаа итгэлтэй байна уу?
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button
              onClick={onCancel}
              style={{
                flex: 1,
                padding: "10px",
                background: "var(--surface2)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-sm)",
                color: "var(--text)",
                fontSize: 14,
                cursor: "pointer",
              }}
            >
              Үгүй
            </button>
            <button
              onClick={onConfirm}
              style={{
                flex: 1,
                padding: "10px",
                background: "var(--accent)",
                border: "none",
                borderRadius: "var(--radius-sm)",
                color: "white",
                fontSize: 14,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Тийм
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function JobDetailModal({ job, onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-box"
        style={{ width: 600 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <div className="modal-title">{job.title}</div>
            <div style={{ fontSize: 12, color: "var(--text2)", marginTop: 3 }}>
              {job.company} · {job.salary}
            </div>
          </div>
          <div className="modal-close" onClick={onClose}>
            ×
          </div>
        </div>
        <div className="modal-body">
          {job.duties && (
            <div className="cv-field">
              <div className="cv-field-label">Гүйцэтгэх үндсэн үүрэг</div>
              <div
                style={{
                  background: "var(--surface2)",
                  padding: "12px 14px",
                  borderRadius: "var(--radius-sm)",
                  border: "1px solid var(--border)",
                }}
              >
                <FormattedText text={job.duties} />
              </div>
            </div>
          )}

          {job.requirements && (
            <div className="cv-field">
              <div className="cv-field-label">
                Ажлын байранд тавигдах шаардлага
              </div>
              <div
                style={{
                  background: "var(--surface2)",
                  padding: "12px 14px",
                  borderRadius: "var(--radius-sm)",
                  border: "1px solid var(--border)",
                }}
              >
                <FormattedText text={job.requirements} />
              </div>
            </div>
          )}

          {job.additionalInfo && (
            <div className="cv-field">
              <div className="cv-field-label">Нэмэлт мэдээлэл</div>
              <div
                style={{
                  background: "rgba(0,212,170,0.05)",
                  padding: "12px 14px",
                  borderRadius: "var(--radius-sm)",
                  border: "1px solid rgba(0,212,170,0.15)",
                }}
              >
                <FormattedText text={job.additionalInfo} color="var(--text)" />
              </div>
            </div>
          )}

          {job.location && (
            <div className="cv-field">
              <div className="cv-field-label">Байршил</div>
              <div className="cv-field-value">{job.location}</div>
            </div>
          )}

          {job.url && (
            <a
              href={job.url}
              target="_blank"
              rel="noreferrer"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                color: "var(--accent)",
                fontSize: 13,
                textDecoration: "none",
                marginTop: 4,
              }}
            >
              Zangia.mn-ээс харах →
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

function JobCard({ job, expanded, onToggle, cvSkills = {}, onAddSkill }) {
  const [showDetail, setShowDetail] = useState(false);
  // const color = getScoreColor(job.score);
  const addedSofts = cvSkills.softSkills || [];
  return (
    <>
      {showDetail && (
        <JobDetailModal job={job} onClose={() => setShowDetail(false)} />
      )}
      <div
        className={`job-item ${expanded ? "selected" : ""}`}
        onClick={onToggle}
      >
        <div className="job-item-top">
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="job-title" style={{ fontSize: 13 }}>
              {job.title}
            </div>
            <div className="job-company">{job.company}</div>
            <div style={{ fontSize: 11, color: "var(--text3)", marginTop: 2 }}>
              {job.salary ? ` ${job.salary}` : "Цалин тохиролцоно"}
            </div>
          </div>
          <ScoreRing score={job.score} />
        </div>

        <div className="breakdown" style={{ marginTop: 10 }}>
          {[
            {
              label: "Техник",
              val: job.breakdown.technicalScore,
              color: "#6c63ff",
            },
            { label: "Soft", val: job.breakdown.softScore, color: "#00d4aa" },
            {
              label: "Туршлага",
              val: job.breakdown.experienceScore,
              color: "#ffb347",
            },
            {
              label: "Боловсрол",
              val: job.breakdown.educationScore ?? 100,
              color: "#ff6b6b",
            },
          ].map((b) => (
            <div className="breakdown-item" key={b.label}>
              <div className="breakdown-label">
                {b.label} {b.val}%
              </div>
              <div className="breakdown-bar">
                <div
                  className="breakdown-fill"
                  style={{ width: `${b.val}%`, background: b.color }}
                />
              </div>
            </div>
          ))}
        </div>

        {expanded && (
          <div
            style={{
              marginTop: 14,
              paddingTop: 14,
              borderTop: "1px solid var(--border)",
            }}
          >
            {/* Шаардаж буй skills */}
            {(job.requiredTechnical?.length > 0 ||
              job.requiredSoft?.length > 0) && (
              <div style={{ marginBottom: 12 }}>
                <div className="section-title">Шаардаж буй skill</div>
                <div className="skill-tags">
                  {(job.requiredTechnical || []).map((s) => {
                    const matched = job.matchedSkills.includes(s);
                    return (
                      <span
                        key={s}
                        className="tag"
                        style={{
                          background: matched
                            ? "rgba(0,212,170,0.12)"
                            : "rgba(255,107,107,0.08)",
                          color: matched ? "#065f46" : "var(--text2)",
                          border: `1px solid ${matched ? "rgba(0,212,170,0.25)" : "rgba(255,107,107,0.15)"}`,
                          position: "relative",
                        }}
                      >
                        {matched ? "✓ " : ""}
                        {s}
                      </span>
                    );
                  })}
                  {(job.requiredSoft || []).map((s) => {
                    const matched = job.matchedSkills.includes(s);
                    return (
                      <span
                        key={s}
                        className="tag"
                        style={{
                          background: matched
                            ? "rgba(255,179,71,0.12)"
                            : "rgba(100,100,120,0.1)",
                          color: matched ? "var(--warning)" : "var(--text3)",
                          border: `1px solid ${matched ? "rgba(255,179,71,0.25)" : "rgba(100,100,120,0.15)"}`,
                        }}
                      >
                        {matched ? "✓ " : ""}
                        {s}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Тохирсон */}
            {job.matchedSkills.length > 0 && (
              <div style={{ marginBottom: 10 }}>
                <div className="section-title">
                  Тохирсон ({job.matchedSkills.length})
                </div>
                <div className="skill-tags">
                  {job.matchedSkills.map((s) => (
                    <span className="tag matched" key={s}>
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Дутуу техник */}
            {job.missingTechnical.length > 0 && (
              <div style={{ marginBottom: 10 }}>
                <div className="section-title">
                  Дутуу техник ({job.missingTechnical.length})
                </div>
                <div className="skill-tags">
                  {job.missingTechnical.map((s) => (
                    <span key={s} className="tag missing">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Дутуу soft */}
            {job.missingSoft?.length > 0 && (
              <div style={{ marginBottom: 10 }}>
                <div className="section-title">
                  Дутуу хувийн ур чадвар ({job.missingSoft.length})
                </div>
                <div className="skill-tags">
                  {job.missingSoft.map((s) => {
                    const added = addedSofts.some(
                      (a) => a.toLowerCase() === s.toLowerCase(),
                    );
                    return (
                      <span
                        key={s}
                        className={`tag skill-addable ${added ? "skill-added" : ""}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!added && onAddSkill) onAddSkill(s, "softSkills");
                        }}
                      >
                        {added ? "✓" : "+"} {s}
                      </span>
                    );
                  })}
                </div>
                {job.missingSoft.some((s) => !addedSofts.includes(s)) && (
                  <div
                    style={{
                      fontSize: 11,
                      color: "var(--text3)",
                      marginTop: 6,
                    }}
                  ></div>
                )}
              </div>
            )}

            <button
              className="view-cv-btn"
              style={{
                marginTop: 20,
                background: "var(--surface2)",
              }}
              onClick={(e) => {
                e.stopPropagation();
                setShowDetail(true);
              }}
            >
              Ажлын байрны дэлгэрэнгүй
            </button>
          </div>
        )}
      </div>
    </>
  );
}

function MatchResult({ report, cvSkills, onAddSkill }) {
  const [selected, setSelected] = useState(null);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Summary stats */}
      <div className="stats-row">
        {[
          {
            num: `${report.summary.bestScore}%`,
            label: "Хамгийн өндөр",
            color: "#4F6EF7",
          },
          {
            num: `${report.summary.averageMatchScore}%`,
            label: "Дундаж",
            color: "#00B896",
          },
          {
            num: report.summary.totalJobsMatched,
            label: "Тохирсон ажлын байр",
            color: "#F59E0B",
          },
          {
            num:
              report.candidate.experienceYears > 0
                ? `${report.candidate.experienceYears} жил`
                : "0",
            label: "Ажлын туршлага",
            color: "#F25C5C",
          },
        ].map((s, i) => (
          <div className="stat-box" key={i}>
            <div className="stat-num" style={{ color: s.color }}>
              {s.num}
            </div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* CV skills */}
      <div>
        <div className="section-title">Мэргэжлийн ур чадвар</div>
        <div className="skill-tags">
          {cvSkills.technicalSkills.map((s) => (
            <span className="tag skill" key={s}>
              {s}
            </span>
          ))}
        </div>

        {cvSkills.softSkills.length > 0 && (
          <>
            <div className="section-title" style={{ marginTop: 10 }}>
              Хувийн ур чадвар
            </div>
            <div className="skill-tags">
              {cvSkills.softSkills.map((s) => (
                <span
                  className="tag"
                  key={s}
                  style={{
                    background: "rgba(255,179,71,0.1)",
                    color: "var(--warning)",
                    border: "1px solid rgba(255,179,71,0.2)",
                  }}
                >
                  {s}
                </span>
              ))}
            </div>
          </>
        )}

        {cvSkills.ComputerKnowledge?.length > 0 && (
          <>
            <div className="section-title" style={{ marginTop: 10 }}>
              Компьютерын программын мэдлэг
            </div>
            <div className="skill-tags">
              {cvSkills.ComputerKnowledge.map((s, i) => (
                <span
                  className="tag"
                  style={tagThemes.computer}
                  key={`${s}-${i}`}
                >
                  {s}
                </span>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Job list */}
      <div>
        <div className="section-title">Тохирсон ажлын байрууд</div>
        <div className="job-list">
          {report.topMatches.map((job, i) => (
            <JobCard
              key={i}
              job={job}
              expanded={selected === i}
              onToggle={() => setSelected(selected === i ? null : i)}
              cvSkills={cvSkills}
              onAddSkill={onAddSkill}
            />
          ))}
        </div>
      </div>

      {/* Priority skills */}
      {report.skillAnalysis.prioritySkillsToLearn.length > 0 && (
        <div>
          <div className="section-title">Эзэмших шаардлагатай ур чадвар</div>
          <div className="priority-list">
            {report.skillAnalysis.prioritySkillsToLearn.map((s, i) => (
              <div className="priority-item" key={i}>
                <div
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: "50%",
                    background:
                      i === 0
                        ? "rgba(255,107,107,0.15)"
                        : i === 1
                          ? "rgba(255,179,71,0.15)"
                          : "rgba(108,99,255,0.15)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 11,
                    fontWeight: 700,
                    color:
                      i === 0
                        ? "#ff6b6b"
                        : i === 1
                          ? "#ffb347"
                          : "var(--accent)",
                    flexShrink: 0,
                  }}
                >
                  {i + 1}
                </div>
                <div className="priority-name">{s.skill}</div>
                <div className="priority-count">{s.neededInJobs} ажилд</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI advice */}
      {report.aiRecommendation?.overallAssessment && (
        <div>
          <div className="section-title">AI үнэлгээ</div>
          <div className="advice-box" style={{ marginBottom: 10 }}>
            {report.aiRecommendation.overallAssessment}
          </div>
          {report.aiRecommendation.careerAdvice && (
            <>
              <div className="section-title">Зөвлөгөө</div>
              <div className="advice-box">
                {report.aiRecommendation.careerAdvice}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function UploadArea({ onFile }) {
  const [drag, setDrag] = useState(false);
  return (
    <div
      className={`upload-area ${drag ? "drag" : ""}`}
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        const f = e.dataTransfer.files[0];
        if (f?.type === "application/pdf") onFile(f);
      }}
    >
      <input
        type="file"
        accept=".pdf"
        onChange={(e) => {
          if (e.target.files[0]) onFile(e.target.files[0]);
        }}
      />
      <div className="upload-icon">📄</div>
      <div className="upload-title">Resume PDF оруулах</div>
      <div className="upload-sub">Drag & drop эсвэл дарж файл сонгоно уу</div>
    </div>
  );
}

export default function App() {
  const defaultMessages = [
    {
      role: "ai",
      type: "text",
      text: "Сайн байна уу! Би таны CV-г шинжлэн хамгийн тохирсон ажлын байруудыг олж өгнө.\n\nResume PDF-ээ upload хийнэ үү. Эсвэл та өөрийн CV-г бүтээх боломжтой.",
    },
    { role: "ai", type: "upload" },
  ];

  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem("cv_messages");
    return saved ? JSON.parse(saved) : defaultMessages;
  });

  useEffect(() => {
    localStorage.setItem("cv_messages", JSON.stringify(messages));
  }, [messages]);

  const [loading, setLoading] = useState(false);
  const [input, setInput] = useState("");
  const [uploadDone, setUploadDone] = useState(false);
  const [showCV, setShowCV] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [confirmSkill, setConfirmSkill] = useState(null);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const [report, setReport] = useState(() => {
    const saved = localStorage.getItem("cv_report");
    return saved ? JSON.parse(saved) : null;
  });

  const [cvSkills, setCvSkills] = useState(() => {
    const saved = localStorage.getItem("cv_skills");

    if (!saved) {
      return {
        technicalSkills: [],
        softSkills: [],
        ComputerKnowledge: [],
      };
    }

    return {
      technicalSkills: [],
      softSkills: [],
      ComputerKnowledge: [],
      ...JSON.parse(saved),
    };
  });

  useEffect(() => {
    if (report) {
      localStorage.setItem("cv_report", JSON.stringify(report));
    }
  }, [report]);

  useEffect(() => {
    localStorage.setItem("cv_skills", JSON.stringify(cvSkills));
  }, [cvSkills]);

  useEffect(() => {
    if (report) {
      setUploadDone(true);
    }
  }, [report]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const addMsg = (msg) => setMessages((prev) => [...prev, msg]);

  const handleAddSkill = (skill, type) => {
    setConfirmSkill({ skill, type });
  };

  const confirmAdd = () => {
    if (!confirmSkill) return;
    const { skill, type } = confirmSkill;
    setCvSkills((prev) => ({
      ...prev,
      [type]: prev[type].includes(skill) ? prev[type] : [...prev[type], skill],
    }));
    setConfirmSkill(null);
  };

  const handleSaveCV = (updatedCV) => {
    // CVEditor-с ireh buh fields-g hadgalah
    const name = updatedCV.firstName
      ? `${updatedCV.lastName || ""} ${updatedCV.firstName}`.trim()
      : updatedCV.name;

    // Compute experienceYears from experiences array if available
    let expYears = Number(updatedCV.experienceYears) || 0;

    const startYear = Number(updatedCV.employmentStartDate);
    const endYear = updatedCV.currentlyWorking
      ? new Date().getFullYear()
      : Number(updatedCV.employmentEndDate);

    if (startYear && endYear && endYear >= startYear) {
      expYears = Math.max(0, endYear - startYear);
    }

    // Хуучин array бүтэцтэй CV байвал бас дэмжинэ
    if (
      Array.isArray(updatedCV.experiences) &&
      updatedCV.experiences.length > 0
    ) {
      expYears = Math.round(
        updatedCV.experiences.reduce((total, exp) => {
          if (!exp.startDate) return total;

          const start = new Date(exp.startDate);
          const end = exp.current
            ? new Date()
            : exp.endDate
              ? new Date(exp.endDate)
              : new Date();

          return (
            total + Math.max(0, (end - start) / (1000 * 60 * 60 * 24 * 365))
          );
        }, 0),
      );
    }

    // Merge education: prefer educations array, fallback to education
    let edu = updatedCV.education || [];
    if (
      Array.isArray(updatedCV.educations) &&
      updatedCV.educations.length > 0
    ) {
      edu = updatedCV.educations.map((e) =>
        [e.degree, e.school, e.major].filter(Boolean).join(" | "),
      );
    }

    setReport((prev) => ({
      ...(prev || {}),
      summary: prev?.summary || {
        bestScore: 0,
        bestMatch: "CV бүтээсэн",
        totalJobsMatched: 0,
        averageMatchScore: 0,
      },
      topMatches: prev?.topMatches || [],
      skillAnalysis: prev?.skillAnalysis || {
        prioritySkillsToLearn: [],
      },
      candidate: {
        ...(prev?.candidate || {}),
        ...updatedCV,

        name,
        about: updatedCV.about || "",
        experienceYears: expYears,
        education: edu,

        technicalSkills: updatedCV.technicalSkills || [],
        softSkills: updatedCV.softSkills || [],
        languages: updatedCV.languages || [],
        ComputerKnowledge: updatedCV.ComputerKnowledge || [],
        talents: updatedCV.talents || [],
        sports: updatedCV.sports || [],

        totalSkills:
          (updatedCV.technicalSkills?.length || 0) +
          (updatedCV.softSkills?.length || 0) +
          (updatedCV.ComputerKnowledge?.length || 0),
      },
    }));
    setCvSkills({
      technicalSkills: updatedCV.technicalSkills || [],
      softSkills: updatedCV.softSkills || [],
      ComputerKnowledge: updatedCV.ComputerKnowledge || [],
    });
    setShowEditor(false);
    setShowCV(true);

    addMsg({
      role: "ai",
      type: "text",
      text: "CV амжилттай хадгалагдлаа!",
    });
  };

  const handleReanalyze = async () => {
    setShowCV(false);
    setLoading(true);

    addMsg({
      role: "user",
      type: "text",
      text: "Шинэчилсэн CV-г дахин шинжилж байна...",
    });

    try {
      const mergedCV = {
        ...report.candidate,
        technicalSkills: cvSkills.technicalSkills,
        softSkills: cvSkills.softSkills,
        ComputerKnowledge: cvSkills.ComputerKnowledge,
      };

      const res = await fetch("http://localhost:3000/api/match/json?top=5", {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify(mergedCV),
      });

      const data = await res.json();
      if (!res.ok || !data.report) throw new Error(data.error);
      const r = data.report;

      setReport((prev) => ({
        ...prev,
        ...r,
        candidate: {
          ...mergedCV,
          ...(r.candidate || {}),
        },
      }));

      addMsg({
        role: "ai",
        type: "text",
        text: `Шинжилгээ дууслаа! хамгийн өндөр тохирсон **${r.summary.bestScore}%** — **${r.summary.bestMatch}**`,
      });

      addMsg({ role: "ai", type: "result", report: r });
    } catch (err) {
      addMsg({
        role: "ai",
        type: "text",
        text: err.message || "Дахин шинжилгээнд алдаа гарлаа.",
      });
    }

    setLoading(false);
  };

  const handleFile = async (file) => {
    if (uploadDone) return;
    setUploadDone(true);
    addMsg({ role: "user", type: "text", text: ` ${file.name}` });
    setLoading(true);

    const form = new FormData();
    form.append("resume", file);

    try {
      const res = await axios.post(`${API}/api/match?top=5`, form);
      const r = res.data.report;
      setReport(r);
      setCvSkills({
        technicalSkills: [...(r.candidate.technicalSkills || [])],
        softSkills: [...(r.candidate.softSkills || [])],
        ComputerKnowledge: [...(r.candidate.ComputerKnowledge || [])],
      });

      addMsg({
        role: "ai",
        type: "text",
        text: `**${r.candidate.name}** таны CV-г шинжилж дууслаа!\n\n${r.summary.totalJobsMatched} ажлын байртай харьцуулахад хамгийн өндөр тохирсон **${r.summary.bestScore}%** — **${r.summary.bestMatch}**`,
      });
      addMsg({ role: "ai", type: "result", report: r });

      const firstSkill =
        r.skillAnalysis?.prioritySkillsToLearn?.[0]?.skill || "Ур чадвар";

      addMsg({
        role: "ai",
        type: "text",
        text: `Та өөрийн ажил мэргэжлийн холбогдолтой асуулт байвал асууж болно. \nЖишээ нь: \n✦ ${firstSkill} сурахад хэр хугацаа шаардлагатай вэ?`,
      });
    } catch (e) {
      const msg =
        e.response?.data?.error || "Серверт холбогдоход алдаа гарлаа.";
      addMsg({ role: "ai", type: "text", text: `${msg}` });
      setUploadDone(false);
    }
    setLoading(false);
    inputRef.current?.focus();
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const q = input.trim();
    setInput("");
    addMsg({ role: "user", type: "text", text: q });
    setLoading(true);

    try {
      const context = report
        ? [
            `Нэр: ${report.candidate.name}`,
            `Туршлага: ${report.candidate.experienceYears} жил`,
            `Боловсрол: ${report.candidate.educationLevel || ""} ${report.candidate.educationOccupation || ""}`,

            `Эзэмшсэн мэргэжлийн ур чадвар: ${report.candidate.technicalSkills?.join(", ")}`,
            `Эзэмшсэн хувийн ур чадвар: ${report.candidate.softSkills?.join(", ")}`,
            `Эзэмшсэн компьютерын мэдлэг: ${report.candidate.ComputerKnowledge?.join(", ")}`,
            `Хэлний мэдлэг: ${report.candidate.languages?.join(", ")}`,

            `Хамгийн тохирсон ажил: ${report.summary.bestMatch}`,
            `Хамгийн өндөр тохирц: ${report.summary.bestScore}%`,
            `Дундаж тохирц: ${report.summary.averageMatchScore}%`,
            `Нийт харьцуулсан ажлын байр: ${report.summary.totalJobsMatched}`,

            `Тэргүүн ээлжинд сурах шаардлагатай ур чадварууд: ${report.skillAnalysis.prioritySkillsToLearn
              ?.slice(0, 5)
              .map((s) => `${s.skill} (${s.neededInJobs} ажилд хэрэгтэй)`)
              .join(", ")}`,

            `Top matching jobs: ${report.topMatches
              ?.slice(0, 5)
              .map((j) => `${j.title} @ ${j.company} - ${j.score}%`)
              .join("; ")}`,

            `AI үнэлгээ: ${report.aiRecommendation?.overallAssessment || ""}`,
            `Карьер зөвлөгөө: ${report.aiRecommendation?.careerAdvice || ""}`,
          ].join("\n")
        : "";
      const res = await axios.post(`${API}/api/chat`, {
        question: q,
        context,
        history: messages.filter((m) => m.type === "text").slice(-8),
      });
      addMsg({ role: "ai", type: "text", text: res.data.answer });
    } catch {
      addMsg({
        role: "ai",
        type: "text",
        text: "Хариу авахад алдаа гарлаа.",
      });
    }
    setLoading(false);
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <span>✦</span> Анкет шинжээч AI
        </div>
        {[
          { icon: "💬", label: "Шинжилгээ", action: null },
          {
            icon: "📋",
            label: report ? "Миний CV" : "CV Бүтээх",
            locked: false,
            action: () => {
              if (report) {
                setShowCV(true);
              } else {
                setShowEditor(true);
              }
            },
          },
        ].map((item, i) => (
          <button
            key={i}
            className={`nav-item ${i === 0 ? "active" : ""}`}
            disabled={item.locked}
            onClick={item.action || undefined}
          >
            <span className="icon">{item.icon}</span>
            {item.label}
          </button>
        ))}
        {report && (
          <div
            style={{
              marginTop: 16,
              padding: "12px",
              background: "var(--surface2)",
              borderRadius: "var(--radius-sm)",
              border: "1px solid var(--border)",
            }}
          >
            <div
              style={{ fontSize: 11, color: "var(--text3)", marginBottom: 6 }}
            >
              ШИНЖИЛГЭЭ
            </div>
            <div style={{ fontSize: 13, fontWeight: 600 }}>
              {report.candidate.name}
            </div>
            <div
              style={{
                fontSize: 12,
                color: "var(--text2)",
                marginTop: 2,
                display: "flex",
                flexDirection: "column",
                gap: 2,
              }}
            >
              {report.candidate.technicalSkills?.length > 0 && (
                <span>
                  {report.candidate.technicalSkills.length} мэргэжлийн ур чадвар
                </span>
              )}
              {report.candidate.softSkills?.length > 0 && (
                <span>
                  {report.candidate.softSkills.length} хувийн ур чадвар
                </span>
              )}
              {report.candidate.ComputerKnowledge?.length > 0 && (
                <span>
                  {report.candidate.ComputerKnowledge.length} компьютерын мэдлэг
                </span>
              )}
            </div>
            <div
              style={{
                fontSize: 12,
                color: "var(--accent2)",
                marginTop: 4,
                fontWeight: 600,
              }}
            >
              {report?.summary?.bestScore ?? 0}% хамгийн өндөр
            </div>
          </div>
        )}
        <button
          className="view-cv-btn"
          style={{ width: "100%", marginTop: 8, justifyContent: "center" }}
          onClick={() => {
            localStorage.removeItem("cv_report");
            localStorage.removeItem("cv_skills");
            localStorage.removeItem("cv_messages");
            setReport(null);
            setCvSkills({
              technicalSkills: [],
              softSkills: [],
              ComputerKnowledge: [],
            });
            setUploadDone(false);
            setMessages(defaultMessages);
          }}
        >
          Шинэ чат эхлүүлэх
        </button>
        <div className="sidebar-footer">
          Анкет шинжээч AI · {new Date().getFullYear()}
        </div>
      </aside>

      <main className="main">
        <div className="topbar">
          <div className="topbar-title">Анкет шинжээч AI</div>
          {loading && (
            <div
              style={{
                fontSize: 12,
                color: "var(--accent)",
                marginLeft: 12,
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <div className="typing" style={{ display: "inline-flex" }}>
                <span />
                <span />
                <span />
              </div>
              Боловсруулж байна...
            </div>
          )}
          {report?.summary && (
            <div className="topbar-sub">
              {report.summary.totalJobsMatched || 0} ажил шинжлэгдсэн
            </div>
          )}
        </div>

        <div className="chat-wrap">
          <div className="chat-messages">
            {messages.map((msg, i) => {
              if (msg.type === "upload" && !uploadDone) {
                return (
                  <div key={i} className="msg ai">
                    <div className="msg-avatar">✦</div>
                    <div style={{ flex: 1, maxWidth: 460 }}>
                      <UploadArea onFile={handleFile} />
                    </div>
                  </div>
                );
              }
              if (msg.type === "result") {
                return (
                  <div key={i} className="msg ai" style={{ maxWidth: "100%" }}>
                    <div className="msg-avatar">✦</div>
                    <div style={{ flex: 1 }}>
                      <MatchResult
                        report={msg.report}
                        cvSkills={cvSkills}
                        onAddSkill={handleAddSkill}
                        confirmSkill={confirmSkill}
                        onConfirmAdd={confirmAdd}
                        onCancelConfirm={() => setConfirmSkill(null)}
                      />
                    </div>
                  </div>
                );
              }
              if (msg.type === "upload") return null;
              return (
                <div key={i} className={`msg ${msg.role}`}>
                  <div className="msg-avatar">
                    {msg.role === "ai" ? "✦" : "Та"}
                  </div>
                  <div
                    className="msg-bubble"
                    style={{ whiteSpace: "pre-line" }}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })}
            {loading && <Typing />}
            <div ref={bottomRef} />
          </div>

          <div className="chat-input-wrap">
            <div className="chat-input-box">
              <textarea
                ref={inputRef}
                className="chat-input"
                placeholder={
                  report
                    ? "Асуулт бичнэ үү..."
                    : "PDF upload хийсний дараа асуулт асуух боломжтой"
                }
                value={input}
                rows={1}
                disabled={!report}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
              />
              <button
                className="send-btn"
                onClick={handleSend}
                disabled={!input.trim() || loading || !report}
              >
                ↑
              </button>
            </div>
          </div>
        </div>
      </main>

      {confirmSkill && (
        <ConfirmModal
          skill={confirmSkill.skill}
          onConfirm={confirmAdd}
          onCancel={() => setConfirmSkill(null)}
        />
      )}

      {showCV && report && (
        <CVModal
          candidate={{
            ...report.candidate,
            softSkills: cvSkills.softSkills,
            technicalSkills: cvSkills.technicalSkills,
            ComputerKnowledge: cvSkills.ComputerKnowledge,
          }}
          onClose={() => setShowCV(false)}
          onEdit={() => {
            setShowCV(false);
            setShowEditor(true);
          }}
          onReanalyze={handleReanalyze}
        />
      )}
      {showEditor && (
        <CVEditor
          mode={report ? "edit" : "create"}
          candidate={
            report
              ? {
                  ...report.candidate,
                  about: report.candidate.about || "",
                  technicalSkills: cvSkills.technicalSkills,
                  softSkills: cvSkills.softSkills,
                  ComputerKnowledge: cvSkills.ComputerKnowledge,
                }
              : {
                  name: "",
                  firstName: "",
                  lastName: "",
                  about: "",
                  technicalSkills: [],
                  softSkills: [],
                  ComputerKnowledge: [],
                  languages: [],
                  talents: [],
                  sports: [],
                  education: [],
                }
          }
          onClose={() => setShowEditor(false)}
          onSave={handleSaveCV}
        />
      )}
    </div>
  );
}
