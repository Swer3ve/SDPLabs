import { useState } from "react";
import options from "./Option.json";
// ── Helpers ───────────────────────────────────
function Section({ title, icon, children }) {
  return (
    <div
      style={{
        marginBottom: 16,
        background: "var(--surface)",
        borderRadius: "var(--radius)",
        border: "1px solid var(--border)",
        overflow: "hidden",
        boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
      }}
    >
      <div
        style={{
          padding: "12px 16px",
          borderBottom: "1px solid var(--border)",
          display: "flex",
          alignItems: "center",
          gap: 8,
          background: "var(--surface2)",
        }}
      >
        <span style={{ fontSize: 16 }}>{icon}</span>
        <span
          style={{
            fontFamily: "'Plus Jakarta Sans',sans-serif",
            fontWeight: 600,
            fontSize: 13.5,
            color: "var(--text)",
          }}
        >
          {title}
        </span>
      </div>
      <div style={{ padding: "14px 16px" }}>{children}</div>
    </div>
  );
}

function TextInput({
  label,
  value,
  onChange,
  placeholder,
  multiline,
  style = {},
  inputStyle = {},
}) {
  const baseStyle = {
    width: "100%",
    padding: "11px 13px",
    borderRadius: "var(--radius-sm)",
    border: "1px solid var(--border)",
    background: "var(--surface)",
    color: "var(--text)",
    fontSize: 13,
    outline: "none",
    resize: "vertical",
    lineHeight: 1.6,
    ...inputStyle,
  };

  return (
    <div style={style}>
      {label && (
        <label
          style={{
            fontSize: 11,
            color: "var(--text3)",
            marginBottom: 6,
            display: "block",
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            fontWeight: 600,
          }}
        >
          {label}
        </label>
      )}

      {multiline ? (
        <textarea
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          style={baseStyle}
        />
      ) : (
        <input
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          style={baseStyle}
        />
      )}
    </div>
  );
}

function SelectedTags({ items, onRemove, color, bg, border }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
      {items.map((s, i) => (
        <span
          key={`${s}-${i}`}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            padding: "6px 10px",
            borderRadius: 20,
            background: bg,
            color,
            fontSize: 13,
            border,
          }}
        >
          {s}
          <span
            onClick={() => onRemove(s)}
            style={{ cursor: "pointer", opacity: 0.6 }}
          >
            ×
          </span>
        </span>
      ))}
    </div>
  );
}

// ── CV Editor Modal ───────────────────────────
export default function CVEditor({
  candidate,
  onClose,
  onSave,
  mode = "edit",
}) {
  const findOptionId = (list = [], value, keys = ["name", "title_mn"]) => {
    if (!value) return "";

    const valueText = String(value).toLowerCase().trim();

    // already id
    const byId = list.find((item) => Number(item.id) === Number(value));
    if (byId) return byId.id;

    // exact text
    const exact = list.find((item) =>
      keys.some(
        (key) =>
          item[key] && String(item[key]).toLowerCase().trim() === valueText,
      ),
    );
    if (exact) return exact.id;

    // partial text
    const partial = list.find((item) =>
      keys.some(
        (key) =>
          item[key] &&
          (String(item[key]).toLowerCase().includes(valueText) ||
            valueText.includes(String(item[key]).toLowerCase())),
      ),
    );

    return partial?.id || "";
  };

  const [cv, setCv] = useState({
    name: candidate.name || "",
    experienceYears: Number(candidate.experienceYears) || 0,
    education: Array.isArray(candidate.education)
      ? [...candidate.education]
      : [],
    technicalSkills: Array.isArray(candidate.technicalSkills)
      ? [...candidate.technicalSkills]
      : [],
    softSkills: Array.isArray(candidate.softSkills)
      ? [...candidate.softSkills]
      : [],
    languages: Array.isArray(candidate.languages)
      ? [...candidate.languages]
      : [],
    ComputerKnowledge: Array.isArray(candidate.ComputerKnowledge)
      ? [...candidate.ComputerKnowledge]
      : [],
    talents: Array.isArray(candidate.talents) ? [...candidate.talents] : [],
    sports: Array.isArray(candidate.sports) ? [...candidate.sports] : [],

    about: candidate.about || "",
    firstName: candidate.firstName || "",
    lastName: candidate.lastName || "",
    birthDate: candidate.birthDate || "",
    gender: candidate.gender || "",
    register: candidate.register || "",
    driverLicense: candidate.driverLicense || [],
    maritalStatus: candidate.maritalStatus || "",
    experienceJobBranch: candidate.experienceJobBranch ?? "",
    experienceProfession: candidate.experienceProfession || "",
    experienceJobTitle: candidate.experienceJobTitle || "",
    experienceCompany: candidate.experienceCompany || "",
    experienceAbout: candidate.experienceAbout || "",
    educationLevel: findOptionId(
      options.educationLevel,
      candidate.educationLevel,
      ["name"],
    ),

    educationCountry: findOptionId(
      options.Countrys,
      candidate.educationCountry,
      ["title_mn", "name"],
    ),

    educationBranch: findOptionId(
      options.branchProfession,
      candidate.educationBranch,
      ["name", "title_mn"],
    ),

    educationOccupation: findOptionId(
      options.OccupationData,
      candidate.educationOccupation,
      ["title_mn", "name"],
    ),
    educationInstitution: candidate.educationInstitution || "",
    educationGpa: candidate.educationGpa || "",
    educationStartDate: candidate.educationStartDate || "",
    educationEndDate: candidate.educationEndDate || "",
    currentlyStudying: candidate.currentlyStudying || false,
    employmentStartDate: candidate.employmentStartDate || "",
    employmentEndDate: candidate.employmentEndDate || "",
    currentlyWorking: candidate.currentlyWorking || false,
  });
  const [sportSearch, setSportSearch] = useState("");
  const [showAllSports, setShowAllSports] = useState(false);

  const [talentSearch, setTalentSearch] = useState("");
  const [showAllTalents, setShowAllTalents] = useState(false);

  const [computerSearch, setComputerSearch] = useState("");
  const [showAllComputer, setShowAllComputer] = useState(false);

  const [languageSearch, setLanguageSearch] = useState("");
  const [showAllLanguages, setShowAllLanguages] = useState(false);

  const [skillSearch, setSkillSearch] = useState("");
  const [showAllSkills, setShowAllSkills] = useState(false);

  const [softSkillSearch, setSoftSkillSearch] = useState("");
  const [showAllSoftSkills, setShowAllSoftSkills] = useState(false);

  const filteredSports =
    options.Sports?.filter((item) =>
      item.title_mn?.toLowerCase().includes(sportSearch.toLowerCase()),
    ) || [];

  const visibleSports = showAllSports
    ? filteredSports
    : filteredSports.slice(0, 18);

  const filteredTalents =
    options.Talents?.filter((item) =>
      item.title_mn?.toLowerCase().includes(talentSearch.toLowerCase()),
    ) || [];

  const visibleTalents = showAllTalents
    ? filteredTalents
    : filteredTalents.slice(0, 18);

  const filteredComputerKnowledge =
    options.ComputerKnowledge?.filter((item) =>
      item.title_mn?.toLowerCase().includes(computerSearch.toLowerCase()),
    ) || [];

  const visibleComputerKnowledge = showAllComputer
    ? filteredComputerKnowledge
    : filteredComputerKnowledge.slice(0, 18);

  const languageSource = showAllLanguages
    ? options.LanguageKnowledge
    : options.LittleLanguageKnowledge || options.LanguageKnowledge;

  const filteredLanguages =
    languageSource?.filter((lang) =>
      lang.title_mn?.toLowerCase().includes(languageSearch.toLowerCase()),
    ) || [];

  const filteredSoftSkills =
    options.SoftSkills?.filter((skill) =>
      skill.title_mn?.toLowerCase().includes(softSkillSearch.toLowerCase()),
    ) || [];

  const visibleSoftSkills = showAllSoftSkills
    ? filteredSoftSkills
    : filteredSoftSkills.slice(0, 18);

  const filteredSkills =
    options.TechnicalSkills?.filter((skill) =>
      skill.title_mn?.toLowerCase().includes(skillSearch.toLowerCase()),
    ) || [];

  const visibleSkills = showAllSkills
    ? filteredSkills
    : filteredSkills.slice(0, 18);

  const selectedBranch = options.branchProfession.find(
    (b) => b.id === Number(cv.experienceJobBranch),
  );

  const occupations =
    options.OccupationData?.filter(
      (item) => item.branch_id === Number(cv.educationBranch),
    ) || [];

  const professions = selectedBranch?.professions || [];

  // const experienceProfessions =
  //   options.branchProfession?.find(
  //     (b) => b.id === Number(cv.experienceJobBranch),
  //   )?.professions || [];

  const toggleDriverLicense = (license) => {
    setCv((prev) => ({
      ...prev,
      driverLicense: prev.driverLicense.includes(license)
        ? prev.driverLicense.filter((x) => x !== license)
        : [...prev.driverLicense, license],
    }));
  };
  const labelStyle = {
    fontSize: 11,
    color: "var(--text3)",
    marginBottom: 5,
    marginTop: 12,
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    fontWeight: 600,
  };

  const fieldStyle = {
    width: "100%",
    background: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius-sm)",
    padding: "8px 12px",
    color: "var(--text)",
    fontSize: 13,
    boxSizing: "border-box",
  };

  const inputErrorStyle = {
    border: "1px solid #ef4444",
    background: "rgba(239,68,68,0.04)",
  };

  const errorTextStyle = {
    marginTop: 5,
    fontSize: 11.5,
    color: "#ef4444",
    fontWeight: 500,
  };

  const FieldError = ({ name }) =>
    errors[name] ? <div style={errorTextStyle}>{errors[name]}</div> : null;

  const getFieldStyle = (name) => ({
    ...fieldStyle,
    ...(errors[name] ? inputErrorStyle : {}),
  });

  const tagThemes = {
    tech: {
      color: "var(--accent)",
      bg: "rgba(108,99,255,0.12)",
      border: "1px solid rgba(108,99,255,0.35)",
    },
    soft: {
      color: "#f97316",
      bg: "rgba(249,115,22,0.10)",
      border: "1px solid rgba(249,115,22,0.35)",
    },
    computer: {
      color: "var(--accent2)",
      bg: "rgba(0,212,170,0.12)",
      border: "1px solid rgba(0,212,170,0.35)",
    },
    language: {
      color: "#2563eb",
      bg: "rgba(37,99,235,0.10)",
      border: "1px solid rgba(37,99,235,0.35)",
    },
    talent: {
      color: "#db2777",
      bg: "rgba(219,39,119,0.10)",
      border: "1px solid rgba(219,39,119,0.35)",
    },
    sport: {
      color: "#16a34a",
      bg: "rgba(22,163,74,0.10)",
      border: "1px solid rgba(22,163,74,0.35)",
    },
  };

  const update = (field, val) => {
    setCv((prev) => ({ ...prev, [field]: val }));

    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const addToArr = (field, val) =>
    setCv((prev) => ({
      ...prev,
      [field]:
        Array.isArray(prev[field]) && !prev[field].includes(val)
          ? [...prev[field], val]
          : prev[field] || [],
    }));
  const removeFromArr = (field, val) =>
    setCv((prev) => ({
      ...prev,
      [field]: Array.isArray(prev[field])
        ? prev[field].filter((x) => x !== val)
        : [],
    }));

  const validateCV = () => {
    const nextErrors = {};

    if (!cv.about?.trim()) {
      nextErrors.about = "Миний тухай хэсгийг бөглөнө үү.";
    }

    const hasWorkExperience =
      Boolean(cv.experienceJobBranch) ||
      Boolean(cv.experienceProfession) ||
      Boolean(cv.experienceJobTitle?.trim()) ||
      Boolean(cv.experienceCompany?.trim()) ||
      Boolean(cv.experienceAbout?.trim()) ||
      Boolean(cv.employmentStartDate) ||
      Boolean(cv.employmentEndDate) ||
      Boolean(cv.currentlyWorking);

    if (hasWorkExperience) {
      if (!cv.experienceJobBranch) {
        nextErrors.experienceJobBranch = "Ажлын байрны чиглэл сонгоно уу.";
      }

      if (!cv.experienceProfession) {
        nextErrors.experienceProfession = "Мэргэжил сонгоно уу.";
      }

      if (!cv.experienceJobTitle?.trim()) {
        nextErrors.experienceJobTitle = "Ажлын байрны нэр оруулна уу.";
      }

      if (!cv.experienceCompany?.trim()) {
        nextErrors.experienceCompany = "Байгууллагын нэр оруулна уу.";
      }

      if (!cv.employmentStartDate) {
        nextErrors.employmentStartDate = "Ажилд орсон огноо сонгоно уу.";
      }

      if (!cv.currentlyWorking && !cv.employmentEndDate) {
        nextErrors.employmentEndDate = "Ажлаас гарсан огноо сонгоно уу.";
      }
    }

    const hasEducation =
      Boolean(cv.educationLevel) ||
      Boolean(cv.educationCountry) ||
      Boolean(cv.educationInstitution?.trim()) ||
      Boolean(cv.educationBranch) ||
      Boolean(cv.educationOccupation) ||
      Boolean(cv.educationStartDate) ||
      Boolean(cv.educationEndDate) ||
      Boolean(cv.currentlyStudying);

    if (hasEducation) {
      if (!cv.educationLevel) {
        nextErrors.educationLevel = "Боловсролын түвшин сонгоно уу.";
      }

      if (!cv.educationCountry) {
        nextErrors.educationCountry = "Улс сонгоно уу.";
      }

      if (!cv.educationInstitution?.trim()) {
        nextErrors.educationInstitution = "Сургуулийн нэр оруулна уу.";
      }

      if (!cv.educationBranch) {
        nextErrors.educationBranch = "Мэргэжлийн салбар сонгоно уу.";
      }

      if (!cv.educationOccupation) {
        nextErrors.educationOccupation = "Мэргэжил сонгоно уу.";
      }

      if (!cv.educationStartDate) {
        nextErrors.educationStartDate = "Элссэн он сонгоно уу.";
      }

      if (!cv.currentlyStudying && !cv.educationEndDate) {
        nextErrors.educationEndDate = "Төгссөн он сонгоно уу.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = () => {
    if (!validateCV()) return;
    onSave(cv);
  };

  const initials = `${cv.lastName || ""} ${cv.firstName || ""}`
    .trim()
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const [errors, setErrors] = useState({});

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-box"
        style={{ width: 640, maxHeight: "90vh" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="modal-header">
          <div className="modal-title">
            {mode === "create" ? "CV бүтээх" : "CV засах"}
          </div>
          <div className="modal-close" onClick={onClose}>
            ×
          </div>
        </div>

        {/* Body */}
        <div className="modal-body" style={{ paddingTop: 16 }}>
          {/* Profile */}
          <Section
            title="Ерөнхий мэдээлэл"
            icon={
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  background:
                    "linear-gradient(135deg, var(--accent), var(--accent2))",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 12,
                  fontWeight: 700,
                  color: "white",
                  fontFamily: "'Space Grotesk',sans-serif",
                }}
              >
                {initials}
              </div>
            }
          >
            <div
              style={{
                display: "flex",
                gap: 16,
                alignItems: "center",
                marginBottom: 16,
              }}
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, 1fr)",
                  gap: 12,
                }}
              >
                <TextInput
                  label="Овог"
                  value={cv.lastName}
                  onChange={(v) => update("lastName", v)}
                  placeholder="Овог"
                />

                <TextInput
                  label="Нэр"
                  value={cv.firstName}
                  onChange={(v) => update("firstName", v)}
                  placeholder="Нэр"
                />

                <div>
                  <div
                    style={{
                      fontSize: 11,
                      color: "var(--text3)",
                      marginBottom: 5,
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      fontWeight: 600,
                    }}
                  >
                    Төрсөн он
                  </div>

                  <input
                    type="date"
                    value={cv.birthDate}
                    onChange={(e) => update("birthDate", e.target.value)}
                    style={{
                      width: "100%",
                      background: "var(--surface)",
                      border: "1px solid var(--border)",
                      borderRadius: "var(--radius-sm)",
                      padding: "8px 12px",
                      color: "var(--text)",
                      fontSize: 13,
                      boxSizing: "border-box",
                    }}
                  />
                </div>

                <div>
                  <div
                    style={{
                      fontSize: 11,
                      color: "var(--text3)",
                      marginBottom: 5,
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      fontWeight: 600,
                    }}
                  >
                    Хүйс
                  </div>

                  <select
                    value={cv.gender}
                    onChange={(e) => update("gender", e.target.value)}
                    style={{
                      width: "100%",
                      background: "var(--surface)",
                      border: "1px solid var(--border)",
                      borderRadius: "var(--radius-sm)",
                      padding: "8px 12px",
                      color: "var(--text)",
                      fontSize: 13,
                    }}
                  >
                    <option value="">Сонгох</option>
                    <option value="male">Эрэгтэй</option>
                    <option value="female">Эмэгтэй</option>
                  </select>
                </div>

                <TextInput
                  label="Регистрийн дугаар"
                  value={cv.register}
                  onChange={(v) => update("register", v)}
                  placeholder="Регистрийн дугаар"
                />

                <div style={{ marginTop: 12 }}>
                  <div
                    style={{
                      fontSize: 11,
                      color: "var(--text3)",
                      marginBottom: 8,
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      fontWeight: 600,
                    }}
                  >
                    Жолооны үнэмлэх
                  </div>

                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 12,
                    }}
                  >
                    {["A", "B", "C", "D", "E", "M"].map((license) => (
                      <label
                        key={license}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                          cursor: "pointer",
                          fontSize: 13,
                          color: "var(--text)",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={cv.driverLicense.includes(license)}
                          onChange={() => toggleDriverLicense(license)}
                        />
                        {license}
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      fontSize: 11,
                      color: "var(--text3)",
                      marginBottom: 5,
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      fontWeight: 600,
                    }}
                  >
                    Гэрлэлтийн байдал
                  </div>

                  <select
                    value={cv.maritalStatus}
                    onChange={(e) => update("maritalStatus", e.target.value)}
                    style={{
                      width: "100%",
                      background: "var(--surface)",
                      border: "1px solid var(--border)",
                      borderRadius: "var(--radius-sm)",
                      padding: "8px 12px",
                      color: "var(--text)",
                      fontSize: 13,
                    }}
                  >
                    <option value="">Сонгох</option>
                    <option value="Гэрлэсэн">Гэрлэсэн</option>
                    <option value="Гэрлээгүй">Гэрлээгүй</option>
                  </select>
                </div>
              </div>
            </div>
          </Section>

          <Section title="Миний тухай" icon="">
            <TextInput
              value={cv.about}
              onChange={(v) => update("about", v)}
              placeholder="Өөрийн тухай товч бичнэ үү"
              multiline
              inputStyle={{
                minHeight: 150,
                ...(errors.about ? inputErrorStyle : {}),
              }}
            />
            <FieldError name="about" />
          </Section>

          <Section title="Ажлын туршлага" icon="">
            <div>
              <div style={{ ...labelStyle, marginTop: 0 }}>
                Ажлын байрны чиглэл
              </div>

              <select
                value={cv.experienceJobBranch}
                onChange={(e) => {
                  const value = e.target.value;
                  update(
                    "experienceJobBranch",
                    value === "" ? "" : Number(value),
                  );
                  update("experienceProfession", "");
                  update("experienceJobTitle", "");
                }}
                style={getFieldStyle("experienceJobBranch")}
              >
                <option value="">Сонгох</option>
                {options.branchProfession?.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
              <FieldError name="experienceJobBranch" />

              {Number(cv.experienceJobBranch) > 0 && (
                <>
                  <div style={labelStyle}>Мэргэжил</div>

                  <select
                    value={cv.experienceProfession}
                    onChange={(e) => {
                      const professionId = Number(e.target.value);
                      const profession = professions.find(
                        (p) => p.id === professionId,
                      );

                      update("experienceProfession", professionId);
                      update("experienceJobTitle", profession?.name || "");
                    }}
                    style={getFieldStyle("experienceProfession")}
                  >
                    <option value="">Сонгох</option>
                    {professions.map((profession) => (
                      <option key={profession.id} value={profession.id}>
                        {profession.name}
                      </option>
                    ))}
                  </select>
                  <FieldError name="experienceProfession" />
                </>
              )}

              <div style={{ marginTop: 12 }}>
                <TextInput
                  label="Ажлын байрны нэр"
                  value={cv.experienceJobTitle}
                  onChange={(v) => update("experienceJobTitle", v)}
                  placeholder="Ажиллаж байсан албан тушаал"
                  inputStyle={errors.experienceJobTitle ? inputErrorStyle : {}}
                />
                <FieldError name="experienceJobTitle" />
              </div>

              <TextInput
                style={{ marginTop: 12 }}
                label="Байгууллагын нэр"
                value={cv.experienceCompany}
                onChange={(v) => update("experienceCompany", v)}
                placeholder="Байгууллагын нэр"
                inputStyle={errors.experienceCompany ? inputErrorStyle : {}}
              />
              <FieldError name="experienceCompany" />

              <TextInput
                style={{ marginTop: 12 }}
                label="Ажлын тухай"
                value={cv.experienceAbout}
                onChange={(v) => update("experienceAbout", v)}
                placeholder="Та тус компанид ажиллах хугацаандаа хийж байсан гол ажлуудаа оруулна уу"
              />

              <div style={labelStyle}>Ажилд орсон он</div>

              <select
                value={cv.employmentStartDate}
                onChange={(e) => update("employmentStartDate", e.target.value)}
                style={getFieldStyle("employmentStartDate")}
              >
                <option value="">Сонгоно уу</option>

                {Array.from({ length: 50 }, (_, i) => {
                  const year = new Date().getFullYear() - i;

                  return (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  );
                })}
              </select>
              <FieldError name="employmentStartDate" />

              <div
                style={{
                  marginTop: 12,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  gap: 8,
                  width: "fit-content",
                }}
              >
                <input
                  type="checkbox"
                  id="currentlyWorking"
                  checked={cv.currentlyWorking}
                  onChange={(e) => {
                    update("currentlyWorking", e.target.checked);
                    if (e.target.checked) update("employmentEndDate", "");
                  }}
                />

                <label
                  htmlFor="currentlyWorking"
                  style={{
                    fontSize: 13,
                    color: "var(--text)",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  Одоо ажиллаж байгаа
                </label>
              </div>

              {!cv.currentlyWorking && (
                <>
                  <div style={labelStyle}>Ажлаас гарсан он</div>

                  <select
                    value={cv.employmentEndDate}
                    onChange={(e) =>
                      update("employmentEndDate", e.target.value)
                    }
                    style={getFieldStyle("employmentEndDate")}
                  >
                    <option value="">Сонгоно уу</option>

                    {Array.from({ length: 50 }, (_, i) => {
                      const year = new Date().getFullYear() - i;

                      return (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      );
                    })}
                  </select>
                  <FieldError name="employmentEndDate" />
                </>
              )}
            </div>
          </Section>

          {/* Education */}
          <Section title="Боловсрол" icon="">
            <div
              style={{
                fontSize: 11,
                color: "var(--text3)",
                marginBottom: 5,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                fontWeight: 600,
              }}
            >
              Боловсролын түвшин
            </div>

            <select
              value={cv.educationLevel}
              onChange={(e) => update("educationLevel", Number(e.target.value))}
              style={getFieldStyle("educationLevel")}
            >
              <option value="">Сонгох</option>

              {options.educationLevel?.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
            <FieldError name="educationLevel" />
            <div
              style={{
                fontSize: 11,
                color: "var(--text3)",
                marginBottom: 5,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                fontWeight: 600,
                marginTop: 12,
              }}
            >
              Улс
            </div>

            <select
              value={cv.educationCountry}
              onChange={(e) => update("educationCountry", e.target.value)}
              style={getFieldStyle("educationCountry")}
            >
              <option value="">Сонгох</option>

              {options.Countrys?.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title_mn}
                </option>
              ))}
            </select>
            <FieldError name="educationCountry" />

            <TextInput
              style={{ marginTop: 12 }}
              label="Сургууль"
              value={cv.educationInstitution}
              onChange={(v) => update("educationInstitution", v)}
              placeholder="Сургууль оруулна уу"
              inputStyle={errors.educationInstitution ? inputErrorStyle : {}}
            />
            <FieldError name="educationInstitution" />

            <div
              style={{
                fontSize: 11,
                color: "var(--text3)",
                marginBottom: 5,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                fontWeight: 600,
                marginTop: 12,
              }}
            >
              Мэргэжлийн салбар
            </div>

            <select
              value={cv.educationBranch}
              onChange={(e) => {
                update("educationBranch", Number(e.target.value));
                update("educationOccupation", "");
              }}
              style={getFieldStyle("educationBranch")}
            >
              <option value="">Сонгох</option>

              {options.branchProfession?.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
            <FieldError name="educationBranch" />

            <div
              style={{
                fontSize: 11,
                color: "var(--text3)",
                marginBottom: 5,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                fontWeight: 600,
                marginTop: 12,
              }}
            >
              Мэргэжил
            </div>

            <select
              value={cv.educationOccupation}
              onChange={(e) =>
                update("educationOccupation", Number(e.target.value))
              }
              disabled={!cv.educationBranch}
              style={getFieldStyle("educationOccupation")}
            >
              <option value="">Сонгох</option>

              {occupations.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title_mn}
                </option>
              ))}
            </select>
            <FieldError name="educationOccupation" />

            <TextInput
              style={{ marginTop: 12 }}
              label="Голч дүн"
              value={cv.educationGpa}
              onChange={(v) => update("educationGpa", v)}
              placeholder="Голч дүн"
            />
            <div
              style={{
                fontSize: 11,
                color: "var(--text3)",
                marginBottom: 5,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                fontWeight: 600,
                marginTop: 12,
              }}
            >
              Элссэн он
            </div>

            <select
              value={cv.educationStartDate}
              onChange={(e) => update("educationStartDate", e.target.value)}
              style={getFieldStyle("educationStartDate")}
            >
              <option value="">Сонгох</option>

              {Array.from({ length: 50 }, (_, i) => {
                const year = new Date().getFullYear() - i;
                return (
                  <option key={year} value={year}>
                    {year}
                  </option>
                );
              })}
            </select>
            <FieldError name="educationStartDate" />
            <div>
              <div
                style={{
                  marginTop: 12,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  gap: 8,
                  width: "fit-content",
                }}
              >
                <input
                  type="checkbox"
                  id="currentlyStudying"
                  checked={cv.currentlyStudying}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    update("currentlyStudying", checked);

                    if (checked) {
                      update("educationEndDate", "");
                      setErrors((prev) => {
                        const next = { ...prev };
                        delete next.educationEndDate;
                        return next;
                      });
                    }
                  }}
                />

                <label
                  htmlFor="currentlyStudying"
                  style={{
                    fontSize: 13,
                    color: "var(--text)",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  Одоо сурч байгаа
                </label>
              </div>
            </div>
            {!cv.currentlyStudying && (
              <div>
                <div
                  style={{
                    fontSize: 11,
                    color: "var(--text3)",
                    marginBottom: 5,
                    marginTop: 12,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    fontWeight: 600,
                  }}
                >
                  Төгссөн он
                </div>

                <select
                  value={cv.educationEndDate}
                  onChange={(e) => update("educationEndDate", e.target.value)}
                  style={getFieldStyle("educationEndDate")}
                >
                  <option value="">Сонгох</option>

                  {Array.from({ length: 50 }, (_, i) => {
                    const year = new Date().getFullYear() - i;
                    return (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    );
                  })}
                </select>
                <FieldError name="educationEndDate" />
              </div>
            )}
          </Section>

          {/* Technical Skills */}
          <Section title="Мэргэжлийн ур чадвар" icon="">
            <input
              type="text"
              value={skillSearch}
              onChange={(e) => {
                setSkillSearch(e.target.value);
                setShowAllSkills(false);
              }}
              placeholder="Ур чадвар хайх..."
              style={{
                width: "100%",
                marginBottom: 10,
                padding: "10px 12px",
                border: "1px solid #d1d5db",
                borderRadius: 8,
                background: "#fff",
                color: "var(--text)",
                fontSize: 14,
                boxSizing: "border-box",
              }}
            />
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 8,
                maxHeight: showAllSkills ? 400 : "none",
                overflowY: showAllSkills ? "auto" : "visible",
                paddingRight: showAllSkills ? 8 : 0,
                marginBottom: 10,
              }}
            >
              {visibleSkills.map((skill) => {
                const name = skill.title_mn.trim();
                const selected = cv.technicalSkills.some(
                  (s) => s.toLowerCase() === name.toLowerCase(),
                );

                return (
                  <button
                    key={skill.id}
                    type="button"
                    onClick={() => {
                      if (!selected) {
                        addToArr("technicalSkills", name);
                      }
                    }}
                    style={{
                      padding: "8px 12px",
                      borderRadius: 8,
                      border: selected
                        ? tagThemes.tech.border
                        : "1px solid #d1d5db",
                      background: selected ? tagThemes.tech.bg : "#fff",
                      color: selected ? tagThemes.tech.color : "var(--text)",
                      cursor: "pointer",
                      fontSize: 13,
                    }}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
            {filteredSkills.length > 18 && (
              <button
                type="button"
                onClick={() => setShowAllSkills((prev) => !prev)}
                style={{
                  padding: "8px 12px",
                  borderRadius: 8,
                  border: `1px dashed ${tagThemes.tech.color}`,
                  color: tagThemes.tech.color,
                  background: "#fff",
                  cursor: "pointer",
                  fontSize: 13,
                  fontWeight: 500,
                  marginBottom: 14,
                }}
              >
                {showAllSkills
                  ? "··· Түгээмэл ур чадварууд"
                  : "··· Бүгдийг үзэх"}
              </button>
            )}

            <SelectedTags
              items={cv.technicalSkills}
              onRemove={(v) => removeFromArr("technicalSkills", v)}
              color={tagThemes.tech.color}
              bg={tagThemes.tech.bg}
              border={tagThemes.tech.border}
            />
          </Section>

          {/* Soft Skills */}
          <Section title="Хувийн ур чадвар" icon="">
            <input
              type="text"
              value={softSkillSearch}
              onChange={(e) => {
                setSoftSkillSearch(e.target.value);
                setShowAllSoftSkills(false);
              }}
              placeholder="Хувийн ур чадвар хайх..."
              style={{
                width: "100%",
                marginBottom: 10,
                padding: "10px 12px",
                border: "1px solid #d1d5db",
                borderRadius: 8,
                background: "#fff",
                color: "var(--text)",
                fontSize: 14,
                boxSizing: "border-box",
              }}
            />

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 8,
                maxHeight: showAllSoftSkills ? 420 : "none",
                overflowY: showAllSoftSkills ? "auto" : "visible",
                paddingRight: showAllSoftSkills ? 8 : 0,
                marginBottom: 10,
              }}
            >
              {visibleSoftSkills.map((skill) => {
                const name = skill.title_mn.trim();

                const selected = cv.softSkills.some(
                  (s) => s.toLowerCase() === name.toLowerCase(),
                );

                return (
                  <button
                    key={skill.id}
                    type="button"
                    onClick={() => {
                      if (!selected) {
                        addToArr("softSkills", name);
                      }
                    }}
                    style={{
                      padding: "8px 12px",
                      borderRadius: 8,
                      border: selected
                        ? tagThemes.soft.border
                        : "1px solid #d1d5db",
                      background: selected ? tagThemes.soft.bg : "#fff",
                      color: selected ? tagThemes.soft.color : "var(--text)",
                      cursor: "pointer",
                      fontSize: 13,
                    }}
                  >
                    {name}
                  </button>
                );
              })}
            </div>

            {filteredSoftSkills.length > 18 && (
              <button
                type="button"
                onClick={() => setShowAllSoftSkills((prev) => !prev)}
                style={{
                  padding: "8px 12px",
                  borderRadius: 8,
                  border: `1px dashed ${tagThemes.soft.color}`,
                  background: "#fff",
                  color: tagThemes.soft.color,
                  cursor: "pointer",
                  fontSize: 13,
                  fontWeight: 500,
                  marginBottom: 14,
                }}
              >
                {showAllSoftSkills
                  ? "··· Түгээмэл ур чадварууд"
                  : "··· Бүгдийг үзэх"}
              </button>
            )}

            <SelectedTags
              items={cv.softSkills}
              onRemove={(v) => removeFromArr("softSkills", v)}
              color={tagThemes.soft.color}
              bg={tagThemes.soft.bg}
              border={tagThemes.soft.border}
            />
          </Section>

          <Section title="Компьютерын программын мэдлэг">
            <input
              type="text"
              value={computerSearch}
              onChange={(e) => {
                setComputerSearch(e.target.value);
                setShowAllComputer(false);
              }}
              placeholder="Программын мэдлэг хайх..."
              style={{
                width: "100%",
                marginBottom: 10,
                padding: "10px 12px",
                border: "1px solid #d1d5db",
                borderRadius: 8,
                background: "#fff",
                color: "var(--text)",
                fontSize: 14,
                boxSizing: "border-box",
              }}
            />

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 8,
                maxHeight: showAllComputer ? 420 : "none",
                overflowY: showAllComputer ? "auto" : "visible",
                paddingRight: showAllComputer ? 8 : 0,
                marginBottom: 10,
              }}
            >
              {visibleComputerKnowledge.map((item) => {
                const name = item.title_mn.trim();
                const selected = cv.ComputerKnowledge.some(
                  (s) => s.toLowerCase() === name.toLowerCase(),
                );

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (!selected) addToArr("ComputerKnowledge", name);
                    }}
                    style={{
                      padding: "8px 12px",
                      borderRadius: 8,
                      cursor: "pointer",
                      fontSize: 13,
                      border: selected
                        ? tagThemes.computer.border
                        : "1px solid #d1d5db",
                      background: selected ? tagThemes.computer.bg : "#fff",
                      color: selected
                        ? tagThemes.computer.color
                        : "var(--text)",
                    }}
                  >
                    {name}
                  </button>
                );
              })}
            </div>

            {filteredComputerKnowledge.length > 18 && (
              <button
                type="button"
                onClick={() => setShowAllComputer((prev) => !prev)}
                style={{
                  padding: "8px 12px",
                  borderRadius: 8,
                  border: `1px dashed ${tagThemes.computer.color}`,
                  background: "#fff",
                  color: tagThemes.computer.color,
                  cursor: "pointer",
                  fontSize: 13,
                  fontWeight: 500,
                  marginBottom: 14,
                }}
              >
                {showAllComputer ? "··· Түгээмэл программ" : "··· Бүгдийг үзэх"}
              </button>
            )}

            <SelectedTags
              items={cv.ComputerKnowledge}
              onRemove={(v) => removeFromArr("ComputerKnowledge", v)}
              color={tagThemes.computer.color}
              bg={tagThemes.computer.bg}
              border={tagThemes.computer.border}
            />
          </Section>

          {/* Languages */}
          <Section title="Гадаад хэлний мэдлэг">
            <input
              type="text"
              value={languageSearch}
              onChange={(e) => {
                setLanguageSearch(e.target.value);
                if (e.target.value) {
                  setShowAllLanguages(true);
                }
              }}
              placeholder="Гадаад хэл хайх..."
              style={{
                width: "100%",
                marginBottom: 10,
                padding: "10px 12px",
                border: "1px solid #d1d5db",
                borderRadius: 8,
                background: "#fff",
                color: "var(--text)",
                fontSize: 14,
                boxSizing: "border-box",
              }}
            />

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 8,
                maxHeight: showAllLanguages ? 420 : "none",
                overflowY: showAllLanguages ? "auto" : "visible",
                paddingRight: showAllLanguages ? 8 : 0,
                marginBottom: 10,
              }}
            >
              {filteredLanguages.map((lang) => {
                const name = lang.title_mn.trim();
                const selected = cv.languages.some(
                  (s) => s.toLowerCase() === name.toLowerCase(),
                );

                return (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => {
                      if (!selected) {
                        addToArr("languages", name);
                      }
                    }}
                    style={{
                      padding: "8px 12px",
                      borderRadius: 8,
                      border: selected
                        ? tagThemes.language.border
                        : "1px solid #d1d5db",
                      background: selected ? tagThemes.language.bg : "#fff",
                      color: selected
                        ? tagThemes.language.color
                        : "var(--text)",
                      cursor: "pointer",
                      fontSize: 13,
                    }}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
            {filteredLanguages.length > 18 && (
              <button
                type="button"
                onClick={() => setShowAllLanguages((prev) => !prev)}
                style={{
                  padding: "8px 12px",
                  borderRadius: 8,
                  border: `1px dashed ${tagThemes.language.color}`,
                  background: "#fff",
                  color: tagThemes.language.color,
                  cursor: "pointer",
                  fontSize: 13,
                  fontWeight: 500,
                  marginBottom: 14,
                }}
              >
                {showAllLanguages ? "··· Түгээмэл хэлнүүд" : "··· Бүгдийг үзэх"}
              </button>
            )}

            <SelectedTags
              items={cv.languages}
              onRemove={(v) => removeFromArr("languages", v)}
              color={tagThemes.language.color}
              bg={tagThemes.language.bg}
              border={tagThemes.language.border}
            />
          </Section>

          <Section title="Урлагийн ур чадвар">
            <input
              type="text"
              value={talentSearch}
              onChange={(e) => {
                setTalentSearch(e.target.value);
                setShowAllTalents(false);
              }}
              placeholder="Урлагийн ур чадвар хайх..."
              style={{
                width: "100%",
                marginBottom: 10,
                padding: "10px 12px",
                border: "1px solid #d1d5db",
                borderRadius: 8,
                background: "#fff",
                color: "var(--text)",
                fontSize: 14,
                boxSizing: "border-box",
              }}
            />

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 8,
                maxHeight: showAllTalents ? 420 : "none",
                overflowY: showAllTalents ? "auto" : "visible",
                paddingRight: showAllTalents ? 8 : 0,
                marginBottom: 10,
              }}
            >
              {visibleTalents.map((item) => {
                const name = item.title_mn.trim();
                const selected = cv.talents.some(
                  (s) => s.toLowerCase() === name.toLowerCase(),
                );

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (!selected) addToArr("talents", name);
                    }}
                    style={{
                      padding: "8px 12px",
                      borderRadius: 8,
                      border: selected
                        ? tagThemes.talent.border
                        : "1px solid #d1d5db",
                      background: selected ? tagThemes.talent.bg : "#fff",
                      color: selected ? tagThemes.talent.color : "var(--text)",
                      cursor: "pointer",
                      fontSize: 13,
                    }}
                  >
                    {name}
                  </button>
                );
              })}
            </div>

            {filteredTalents.length > 18 && (
              <button
                type="button"
                onClick={() => setShowAllTalents((prev) => !prev)}
                style={{
                  padding: "8px 12px",
                  borderRadius: 8,
                  border: `1px dashed ${tagThemes.talent.color}`,
                  color: tagThemes.talent.color,
                  background: "#fff",
                  cursor: "pointer",
                  fontSize: 13,
                  fontWeight: 500,
                  marginBottom: 14,
                }}
              >
                {showAllTalents
                  ? "··· Түгээмэл ур чадварууд"
                  : "··· Бүгдийг үзэх"}
              </button>
            )}

            <SelectedTags
              items={cv.talents}
              onRemove={(v) => removeFromArr("talents", v)}
              color={tagThemes.talent.color}
              bg={tagThemes.talent.bg}
              border={tagThemes.talent.border}
            />
          </Section>
          <Section title="Спортын ур чадвар">
            <input
              type="text"
              value={sportSearch}
              onChange={(e) => {
                setSportSearch(e.target.value);
                setShowAllSports(false);
              }}
              placeholder="Спортын ур чадвар хайх..."
              style={{
                width: "100%",
                marginBottom: 10,
                padding: "10px 12px",
                border: "1px solid #d1d5db",
                borderRadius: 8,
                background: "#fff",
                color: "var(--text)",
                fontSize: 14,
                boxSizing: "border-box",
              }}
            />

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 8,
                maxHeight: showAllSports ? 420 : "none",
                overflowY: showAllSports ? "auto" : "visible",
                paddingRight: showAllSports ? 8 : 0,
                marginBottom: 10,
              }}
            >
              {visibleSports.map((item) => {
                const name = item.title_mn.trim();

                const selected = cv.sports.some(
                  (s) => s.toLowerCase() === name.toLowerCase(),
                );

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (!selected) {
                        addToArr("sports", name);
                      }
                    }}
                    style={{
                      padding: "8px 12px",
                      borderRadius: 8,
                      border: selected
                        ? tagThemes.sport.border
                        : "1px solid #d1d5db",
                      background: selected ? tagThemes.sport.bg : "#fff",
                      color: selected ? tagThemes.sport.color : "var(--text)",
                      cursor: "pointer",
                      fontSize: 13,
                    }}
                  >
                    {name}
                  </button>
                );
              })}
            </div>

            {filteredSports.length > 18 && (
              <button
                type="button"
                onClick={() => setShowAllSports((prev) => !prev)}
                style={{
                  padding: "8px 12px",
                  borderRadius: 8,
                  border: `1px dashed ${tagThemes.sport.color}`,
                  color: tagThemes.sport.color,
                  background: "#fff",
                  cursor: "pointer",
                  fontSize: 13,
                  fontWeight: 500,
                  marginBottom: 14,
                }}
              >
                {showAllSports ? "··· Түгээмэл спортууд" : "··· Бүгдийг үзэх"}
              </button>
            )}

            <SelectedTags
              items={cv.sports}
              onRemove={(v) => removeFromArr("sports", v)}
              color={tagThemes.sport.color}
              bg={tagThemes.sport.bg}
              border={tagThemes.sport.border}
            />
          </Section>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: "14px 22px",
            borderTop: "1px solid var(--border)",
            display: "flex",
            gap: 10,
            background: "var(--surface)",
            position: "sticky",
            bottom: 0,
            borderRadius: "0 0 16px 16px",
          }}
        >
          <button
            onClick={onClose}
            style={{
              flex: 1,
              padding: "9px",
              background: "var(--surface2)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-sm)",
              color: "var(--text)",
              fontSize: 13.5,
              cursor: "pointer",
              fontWeight: 500,
            }}
          >
            Цуцлах
          </button>
          <button
            onClick={handleSave}
            style={{
              flex: 2,
              padding: "9px",
              background: "var(--accent)",
              border: "none",
              borderRadius: "var(--radius-sm)",
              color: "white",
              fontSize: 13.5,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Хадгалах
          </button>
        </div>
      </div>
    </div>
  );
}
