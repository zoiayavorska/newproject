import { useState, useEffect, useCallback, useMemo } from "react";

// ── Fonts & CSS ──
const FONT_LINK = "https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap";

const COLORS = {
  bg: "#0F1117",
  surface: "#171B24",
  surfaceAlt: "#1E2330",
  border: "#2A3040",
  borderHover: "#3A4560",
  accent: "#3B82F6",
  accentGlow: "rgba(59,130,246,.15)",
  accentHover: "#2563EB",
  success: "#10B981",
  successBg: "rgba(16,185,129,.1)",
  warning: "#F59E0B",
  warningBg: "rgba(245,158,11,.1)",
  danger: "#EF4444",
  dangerBg: "rgba(239,68,68,.1)",
  info: "#6366F1",
  infoBg: "rgba(99,102,241,.1)",
  text: "#E8ECF4",
  textSecondary: "#8B95A8",
  textMuted: "#5A6478",
  white: "#FFFFFF",
};

// ── Status config ──
const STATUS_COLORS = {
  draft: { bg: "#2A3040", text: "#8B95A8", label: "Чернетка" },
  submitted: { bg: "rgba(99,102,241,.15)", text: "#818CF8", label: "Подано" },
  under_review_ovvoms: { bg: "rgba(245,158,11,.12)", text: "#FBBF24", label: "Перевірка ОВВ/ОМС" },
  transferred_to_cgr: { bg: "rgba(59,130,246,.12)", text: "#60A5FA", label: "Передано ЦГР" },
  under_review_cgr: { bg: "rgba(59,130,246,.15)", text: "#60A5FA", label: "Перевірка ЦГР" },
  request_to_cpmd: { bg: "rgba(168,85,247,.12)", text: "#C084FC", label: "Запит ЦПМД" },
  approved: { bg: "rgba(16,185,129,.12)", text: "#34D399", label: "Схвалено" },
  rejected: { bg: "rgba(239,68,68,.12)", text: "#F87171", label: "Відхилено" },
  risk_zone: { bg: "rgba(245,158,11,.15)", text: "#FBBF24", label: "Зона ризику" },
  nts_assigned: { bg: "rgba(168,85,247,.12)", text: "#C084FC", label: "НТО призначено" },
  nts_completed: { bg: "rgba(168,85,247,.2)", text: "#C084FC", label: "НТО завершено" },
  calculation_created: { bg: "rgba(59,130,246,.12)", text: "#60A5FA", label: "Розрахунок" },
  procurement_created: { bg: "rgba(99,102,241,.12)", text: "#818CF8", label: "Закупівля" },
  demining_in_progress: { bg: "rgba(245,158,11,.18)", text: "#FBBF24", label: "Розмінування" },
  inspection_pending: { bg: "rgba(168,85,247,.12)", text: "#C084FC", label: "Інспектування" },
  certified: { bg: "rgba(16,185,129,.15)", text: "#34D399", label: "Сертифіковано" },
  cleared: { bg: "rgba(16,185,129,.2)", text: "#10B981", label: "Очищено" },
  active_tendering: { bg: "rgba(59,130,246,.12)", text: "#60A5FA", label: "Тендер" },
  contract_signed: { bg: "rgba(16,185,129,.12)", text: "#34D399", label: "Договір" },
  active: { bg: "rgba(16,185,129,.12)", text: "#34D399", label: "Активний" },
  suspended: { bg: "rgba(239,68,68,.12)", text: "#F87171", label: "Зупинено" },
  expired: { bg: "rgba(239,68,68,.08)", text: "#F87171", label: "Закінчився" },
};

const StatusBadge = ({ status }) => {
  const cfg = STATUS_COLORS[status] || { bg: "#2A3040", text: "#8B95A8", label: status };
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", padding: "3px 10px",
      borderRadius: 6, fontSize: 11, fontWeight: 600, letterSpacing: ".02em",
      background: cfg.bg, color: cfg.text, whiteSpace: "nowrap",
    }}>{cfg.label}</span>
  );
};

// ── Icons (inline SVG) ──
const Icon = ({ name, size = 18, color = COLORS.textSecondary }) => {
  const paths = {
    home: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0a1 1 0 01-1-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 01-1 1",
    file: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
    map: "M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7",
    calculator: "M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z",
    cart: "M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z",
    shield: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
    clipboard: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01",
    users: "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z",
    chart: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
    search: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z",
    bell: "M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9",
    check: "M5 13l4 4L19 7",
    x: "M6 18L18 6M6 6l12 12",
    chevron: "M9 5l7 7-7 7",
    plus: "M12 4v16m8-8H4",
    eye: "M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z",
    download: "M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4",
    settings: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z",
    layers: "M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5",
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      {(paths[name] || "").split(" M").map((d, i) => (
        <path key={i} d={i === 0 ? d : "M" + d} />
      ))}
    </svg>
  );
};

// ── Sidebar nav items per role ──
const ROLE_CONFIG = {
  farmer: {
    label: "Сільгоспвиробник",
    color: "#10B981",
    nav: [
      { id: "my-applications", label: "Мої заявки", icon: "file" },
      { id: "create-application", label: "Нова заявка", icon: "plus" },
      { id: "tracking", label: "Відстеження", icon: "eye" },
      { id: "notifications", label: "Сповіщення", icon: "bell" },
    ],
  },
  center: {
    label: "Центр ГР",
    color: "#3B82F6",
    nav: [
      { id: "dashboard", label: "Дашборд", icon: "home" },
      { id: "triggers", label: "Черга тригерів", icon: "layers" },
      { id: "calculator", label: "Калькулятор 9180", icon: "calculator" },
      { id: "procurement", label: "Закупівлі", icon: "cart" },
      { id: "dossier", label: "Досьє територій", icon: "map" },
      { id: "reports", label: "Звітність", icon: "chart" },
    ],
  },
  cpmd: {
    label: "Центр ПМД",
    color: "#8B5CF6",
    nav: [
      { id: "nts-queue", label: "НТО Обстеження", icon: "clipboard" },
      { id: "inspection", label: "Інспектування", icon: "shield" },
      { id: "certificates", label: "Сертифікати", icon: "check" },
    ],
  },
  localauth: {
    label: "ОВВ/ОМС",
    color: "#F59E0B",
    nav: [
      { id: "intake", label: "Прийом заявок", icon: "file" },
      { id: "monthly-list", label: "Місячний перелік", icon: "clipboard" },
    ],
  },
  operator: {
    label: "Оператор ПМД",
    color: "#EC4899",
    nav: [
      { id: "tenders", label: "Тендери", icon: "cart" },
      { id: "my-contracts", label: "Мої контракти", icon: "file" },
      { id: "cert-status", label: "Сертифікація", icon: "shield" },
    ],
  },
  secretary: {
    label: "Секретаріат",
    color: "#14B8A6",
    nav: [
      { id: "registry", label: "Реєстр Операторів", icon: "users" },
      { id: "analytics", label: "Аналітика", icon: "chart" },
    ],
  },
};

// ── Mock data ──
const MOCK_APPLICATIONS = [
  { id: "Z-2026-0041", cadastral: "3220886800:01:003:0115", area: 42.5, region: "Харківська", status: "under_review_cgr", date: "2026-03-12", farmer: "ТОВ «Агро-Лан»" },
  { id: "Z-2026-0042", cadastral: "3220886800:01:003:0228", area: 18.7, region: "Запорізька", status: "nts_completed", date: "2026-03-15", farmer: "ФОП Петренко О.В." },
  { id: "Z-2026-0043", cadastral: "3220886800:01:004:0067", area: 105.3, region: "Миколаївська", status: "procurement_created", date: "2026-02-28", farmer: "ТОВ «Степовий Край»" },
  { id: "Z-2026-0044", cadastral: "3220886800:01:005:0190", area: 31.0, region: "Донецька", status: "demining_in_progress", date: "2026-01-20", farmer: "ФГ «Надія»" },
  { id: "Z-2026-0045", cadastral: "3220886800:01:006:0045", area: 67.8, region: "Херсонська", status: "inspection_pending", date: "2026-01-05", farmer: "ТОВ «Чорноземпром»" },
  { id: "Z-2026-0046", cadastral: "3220886800:01:007:0301", area: 22.1, region: "Чернігівська", status: "cleared", date: "2025-11-15", farmer: "ФОП Коваленко І.М." },
  { id: "Z-2026-0047", cadastral: "3220886800:01:008:0412", area: 53.4, region: "Сумська", status: "draft", date: "2026-04-10", farmer: "ТОВ «Агро-Інвест»" },
];

const MOCK_OPERATORS = [
  { id: "OP-001", name: "ТОВ «Деммайн Сервіс»", edrpou: "43215678", cert: "СПМ-2024-0012", certDate: "2024-03-15", expires: "2029-03-15", status: "active", organ: "ЦПМД ДССТ" },
  { id: "OP-002", name: "ТОВ «SafeGround»", edrpou: "38291045", cert: "СПМ-2023-0087", certDate: "2023-08-20", expires: "2028-08-20", status: "active", organ: "Міжрегіональний центр ГР" },
  { id: "OP-003", name: "ПП «Чиста Земля»", edrpou: "41567890", cert: "СПМ-2022-0034", certDate: "2022-05-10", expires: "2027-05-10", status: "suspended", organ: "Центр розмінування ЗСУ" },
  { id: "OP-004", name: "ТОВ «MineAction UA»", edrpou: "39874512", cert: "СПМ-2024-0055", certDate: "2024-11-01", expires: "2029-11-01", status: "active", organ: "Держ. центр сертифікації" },
];

const PIPELINE_STAGES = [
  { key: "submitted", label: "Подано", count: 12 },
  { key: "under_review", label: "Перевірка", count: 8 },
  { key: "nts", label: "НТО", count: 5 },
  { key: "calculation", label: "Розрахунок", count: 4 },
  { key: "procurement", label: "Закупівля", count: 7 },
  { key: "demining", label: "Розмінування", count: 11 },
  { key: "inspection", label: "Інспектування", count: 3 },
  { key: "cleared", label: "Очищено", count: 24 },
];

// ── Reusable Components ──
const Card = ({ children, style, onClick, hoverable }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: COLORS.surface,
        border: `1px solid ${hovered && hoverable ? COLORS.borderHover : COLORS.border}`,
        borderRadius: 12,
        padding: 20,
        transition: "all .2s ease",
        cursor: onClick ? "pointer" : "default",
        transform: hovered && hoverable ? "translateY(-1px)" : "none",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const Button = ({ children, variant = "primary", size = "md", onClick, style, disabled }) => {
  const [h, setH] = useState(false);
  const variants = {
    primary: { bg: COLORS.accent, hoverBg: COLORS.accentHover, color: "#FFF", border: "none" },
    secondary: { bg: "transparent", hoverBg: COLORS.surfaceAlt, color: COLORS.text, border: `1px solid ${COLORS.border}` },
    ghost: { bg: "transparent", hoverBg: COLORS.surfaceAlt, color: COLORS.textSecondary, border: "none" },
    danger: { bg: COLORS.dangerBg, hoverBg: "rgba(239,68,68,.2)", color: COLORS.danger, border: "none" },
    success: { bg: COLORS.successBg, hoverBg: "rgba(16,185,129,.2)", color: COLORS.success, border: "none" },
  };
  const v = variants[variant];
  const sizes = { sm: { p: "6px 12px", fs: 12 }, md: { p: "8px 16px", fs: 13 }, lg: { p: "12px 24px", fs: 14 } };
  const s = sizes[size];
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => setH(false)}
      style={{
        display: "inline-flex", alignItems: "center", gap: 6,
        padding: s.p, fontSize: s.fs, fontWeight: 600, fontFamily: "'Source Sans 3', sans-serif",
        borderRadius: 8, border: v.border, cursor: disabled ? "not-allowed" : "pointer",
        background: h && !disabled ? v.hoverBg : v.bg, color: v.color,
        transition: "all .15s ease", opacity: disabled ? 0.5 : 1, ...style,
      }}
    >
      {children}
    </button>
  );
};

const Input = ({ label, placeholder, value, onChange, type = "text", style }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 6, ...style }}>
    {label && <label style={{ fontSize: 12, fontWeight: 600, color: COLORS.textSecondary }}>{label}</label>}
    <input
      type={type} placeholder={placeholder} value={value} onChange={onChange}
      style={{
        padding: "10px 14px", borderRadius: 8, border: `1px solid ${COLORS.border}`,
        background: COLORS.surfaceAlt, color: COLORS.text, fontSize: 14, outline: "none",
        fontFamily: "'Source Sans 3', sans-serif", transition: "border-color .15s",
      }}
      onFocus={e => e.target.style.borderColor = COLORS.accent}
      onBlur={e => e.target.style.borderColor = COLORS.border}
    />
  </div>
);

const Select = ({ label, options, value, onChange, style }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 6, ...style }}>
    {label && <label style={{ fontSize: 12, fontWeight: 600, color: COLORS.textSecondary }}>{label}</label>}
    <select
      value={value} onChange={onChange}
      style={{
        padding: "10px 14px", borderRadius: 8, border: `1px solid ${COLORS.border}`,
        background: COLORS.surfaceAlt, color: COLORS.text, fontSize: 14,
        fontFamily: "'Source Sans 3', sans-serif", outline: "none", cursor: "pointer",
      }}
    >
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </div>
);

const DataTable = ({ columns, data, onRowClick }) => (
  <div style={{ overflowX: "auto" }}>
    <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0, fontSize: 13 }}>
      <thead>
        <tr>
          {columns.map(c => (
            <th key={c.key} style={{
              padding: "10px 14px", textAlign: "left", fontWeight: 600, fontSize: 11,
              color: COLORS.textMuted, textTransform: "uppercase", letterSpacing: ".06em",
              borderBottom: `1px solid ${COLORS.border}`, whiteSpace: "nowrap",
            }}>{c.label}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((row, i) => (
          <tr
            key={i}
            onClick={() => onRowClick && onRowClick(row)}
            style={{ cursor: onRowClick ? "pointer" : "default" }}
            onMouseEnter={e => e.currentTarget.style.background = COLORS.surfaceAlt}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
          >
            {columns.map(c => (
              <td key={c.key} style={{
                padding: "12px 14px", borderBottom: `1px solid ${COLORS.border}`,
                color: COLORS.text, whiteSpace: "nowrap",
              }}>
                {c.render ? c.render(row[c.key], row) : row[c.key]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const MetricCard = ({ title, value, subtitle, color = COLORS.accent }) => (
  <Card style={{ minWidth: 160 }}>
    <div style={{ fontSize: 11, color: COLORS.textMuted, textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 8 }}>{title}</div>
    <div style={{ fontSize: 28, fontWeight: 700, color, lineHeight: 1, marginBottom: 4 }}>{value}</div>
    {subtitle && <div style={{ fontSize: 12, color: COLORS.textSecondary }}>{subtitle}</div>}
  </Card>
);

const SectionTitle = ({ children, subtitle }) => (
  <div style={{ marginBottom: 20 }}>
    <h2 style={{ fontSize: 20, fontWeight: 700, color: COLORS.text, margin: 0 }}>{children}</h2>
    {subtitle && <p style={{ fontSize: 13, color: COLORS.textSecondary, margin: "4px 0 0" }}>{subtitle}</p>}
  </div>
);

// ── Page Components ──

// Dashboard (Center)
const DashboardPage = () => {
  const maxCount = Math.max(...PIPELINE_STAGES.map(s => s.count));
  return (
    <div>
      <SectionTitle subtitle="Наскрізний ланцюг розмінування с/г земель">Зведений дашборд</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 14, marginBottom: 28 }}>
        <MetricCard title="Усього досьє" value="74" subtitle="активних ділянок" color={COLORS.accent} />
        <MetricCard title="В процесі" value="50" subtitle="від подачі до очищення" color={COLORS.warning} />
        <MetricCard title="Очищено" value="24" subtitle="за 2026 рік" color={COLORS.success} />
        <MetricCard title="Сер. цикл" value="87д" subtitle="заявка → сертифікат" color={COLORS.info} />
      </div>
      <Card>
        <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.text, marginBottom: 16 }}>Воронка наскрізного ланцюга</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {PIPELINE_STAGES.map(s => (
            <div key={s.key} style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ width: 100, fontSize: 12, color: COLORS.textSecondary, textAlign: "right", flexShrink: 0 }}>{s.label}</span>
              <div style={{ flex: 1, height: 28, background: COLORS.surfaceAlt, borderRadius: 6, overflow: "hidden", position: "relative" }}>
                <div style={{
                  height: "100%", width: `${(s.count / maxCount) * 100}%`,
                  background: `linear-gradient(90deg, ${COLORS.accent}, ${s.key === "cleared" ? COLORS.success : "#6366F1"})`,
                  borderRadius: 6, transition: "width .6s ease",
                  display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 8,
                }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: "#FFF" }}>{s.count}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
      <div style={{ marginTop: 20 }}>
        <Card>
          <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.text, marginBottom: 12 }}>Останні оновлення</div>
          {[
            { text: "ТОВ «Агро-Лан» — заявку передано на перевірку ЦГР", time: "2 год тому", color: COLORS.accent },
            { text: "ФОП Петренко — НТО завершено, категорія К2", time: "5 год тому", color: "#8B5CF6" },
            { text: "ТОВ «Степовий Край» — закупівлю створено в ProZorro", time: "1 день тому", color: COLORS.warning },
            { text: "ФОП Коваленко — сертифікат передачі видано", time: "3 дні тому", color: COLORS.success },
          ].map((item, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: i < 3 ? `1px solid ${COLORS.border}` : "none" }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: item.color, flexShrink: 0 }} />
              <span style={{ flex: 1, fontSize: 13, color: COLORS.text }}>{item.text}</span>
              <span style={{ fontSize: 11, color: COLORS.textMuted, whiteSpace: "nowrap" }}>{item.time}</span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
};

// Triggers queue
const TriggersPage = () => (
  <div>
    <SectionTitle subtitle="Агрегація з 3 каналів: ДАР, ОВВ/ОМС, автовіднесення">Єдина черга тригерів на розмінування</SectionTitle>
    <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
      {["Усі (17)", "ДАР (8)", "ОВВ/ОМС (5)", "Авто (4)"].map((f, i) => (
        <Button key={f} variant={i === 0 ? "primary" : "secondary"} size="sm">{f}</Button>
      ))}
    </div>
    <Card style={{ padding: 0 }}>
      <DataTable
        columns={[
          { key: "id", label: "ID", render: v => <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 12 }}>{v}</span> },
          { key: "region", label: "Область" },
          { key: "area", label: "Площа, га", render: v => <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 12 }}>{v}</span> },
          { key: "farmer", label: "Заявник" },
          { key: "status", label: "Статус", render: v => <StatusBadge status={v} /> },
          { key: "date", label: "Дата" },
        ]}
        data={MOCK_APPLICATIONS.filter(a => a.status !== "draft" && a.status !== "cleared")}
      />
    </Card>
  </div>
);

// Calculator 9180
const CalculatorPage = () => {
  const [category, setCategory] = useState("K2");
  const [area, setArea] = useState("42.5");
  const [groups, setGroups] = useState("3");
  const [profitK, setProfitK] = useState("12");

  const K_VALS = { K1: 0.15, K2: 0.35, K3: 0.55 };
  const areaNum = parseFloat(area) || 0;
  const groupsNum = parseInt(groups) || 1;
  const days = Math.ceil(areaNum / groupsNum);
  const specialists = groupsNum * 6;
  const salary = specialists * days * 1250 * 2.26;
  const insurance = specialists * 250 * 8000;
  const materials = areaNum * 3200;
  const Vp = salary + insurance + materials;
  const adminRate = 0.12;
  const amort = areaNum * 1800;
  const Vi = Vp * adminRate + amort;
  const kCoeff = K_VALS[category];
  const profitRate = (parseFloat(profitK) || 0) / 100;
  const total = Vp + Vi + (Vp + Vi) * kCoeff + (Vp + Vi) * profitRate;

  const fmt = n => new Intl.NumberFormat("uk-UA", { minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n);

  return (
    <div>
      <SectionTitle subtitle="Автоматичний розрахунок за формулою Врозм. = Вп + Ві + (Вп+Ві)×К + (Вп+Ві)×Кп">Калькулятор вартості 9180</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <Card>
          <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.text, marginBottom: 16 }}>Параметри</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Select label="Категорія складності (зі звіту НТО)" value={category} onChange={e => setCategory(e.target.value)}
              options={[{ value: "K1", label: "К1 — низька" }, { value: "K2", label: "К2 — середня" }, { value: "K3", label: "К3 — висока" }]} />
            <Input label="Площа ділянки (га)" value={area} onChange={e => setArea(e.target.value)} />
            <Input label="Кількість груп" value={groups} onChange={e => setGroups(e.target.value)} />
            <Input label="Коефіцієнт прибутку Кп (%)" value={profitK} onChange={e => setProfitK(e.target.value)} />
            <div style={{ padding: "10px 14px", background: COLORS.surfaceAlt, borderRadius: 8, fontSize: 12, color: COLORS.textSecondary }}>
              Розрахункова тривалість: <strong style={{ color: COLORS.text }}>{days} днів</strong> · Фахівців: <strong style={{ color: COLORS.text }}>{specialists}</strong>
            </div>
          </div>
        </Card>
        <Card>
          <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.text, marginBottom: 16 }}>Розрахунок</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {[
              { label: "Зарплата (ЄТС)", value: fmt(salary) },
              { label: "Страхування", value: fmt(insurance) },
              { label: "Матеріали", value: fmt(materials) },
              { label: "Вп (прямі)", value: fmt(Vp), bold: true },
              { label: `Адмін. (${(adminRate * 100).toFixed(0)}%)`, value: fmt(Vp * adminRate) },
              { label: "Амортизація", value: fmt(amort) },
              { label: "Ві (непрямі)", value: fmt(Vi), bold: true },
              { label: `K-коефіцієнт (${category}: ${kCoeff})`, value: fmt((Vp + Vi) * kCoeff) },
              { label: `Кп прибуток (${profitK}%)`, value: fmt((Vp + Vi) * profitRate) },
            ].map((r, i) => (
              <div key={i} style={{
                display: "flex", justifyContent: "space-between", padding: "8px 0",
                borderBottom: `1px solid ${COLORS.border}`,
                fontWeight: r.bold ? 600 : 400, color: r.bold ? COLORS.text : COLORS.textSecondary, fontSize: 13,
              }}>
                <span>{r.label}</span>
                <span style={{ fontFamily: "'JetBrains Mono'", color: r.bold ? COLORS.accent : COLORS.text }}>{r.value} ₴</span>
              </div>
            ))}
            <div style={{
              display: "flex", justifyContent: "space-between", padding: "14px 0 6px",
              fontSize: 18, fontWeight: 700, color: COLORS.success,
            }}>
              <span>Врозм. (разом)</span>
              <span style={{ fontFamily: "'JetBrains Mono'" }}>{fmt(total)} ₴</span>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
            <Button variant="primary" size="sm"><Icon name="download" size={14} color="#FFF" /> Експорт PDF</Button>
            <Button variant="secondary" size="sm">Створити закупівлю →</Button>
          </div>
        </Card>
      </div>
    </div>
  );
};

// Dossier page
const DossierPage = () => (
  <div>
    <SectionTitle subtitle="Центральна сутність ланцюга розмінування">Досьє територій / ділянок</SectionTitle>
    <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
      <Input placeholder="Пошук за кадастровим №, ID, областю..." style={{ flex: 1 }} />
      <Button variant="secondary"><Icon name="search" size={14} color={COLORS.textSecondary} /> Пошук</Button>
    </div>
    <Card style={{ padding: 0 }}>
      <DataTable
        columns={[
          { key: "id", label: "ID досьє", render: v => <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 12, color: COLORS.accent }}>{v}</span> },
          { key: "cadastral", label: "Кадастровий №", render: v => <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 11 }}>{v}</span> },
          { key: "region", label: "Область" },
          { key: "area", label: "Площа", render: v => `${v} га` },
          { key: "farmer", label: "Власник/заявник" },
          { key: "status", label: "Статус", render: v => <StatusBadge status={v} /> },
          { key: "date", label: "Створено" },
        ]}
        data={MOCK_APPLICATIONS}
      />
    </Card>
  </div>
);

// Procurement page
const ProcurementPage = () => (
  <div>
    <SectionTitle subtitle="Інтеграція з ProZorro API · Автоперевірка допуску через Реєстр Операторів ПМД">Закупівлі розмінування</SectionTitle>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 14, marginBottom: 20 }}>
      <MetricCard title="Активні тендери" value="7" color={COLORS.accent} />
      <MetricCard title="Підписані договори" value="11" color={COLORS.success} />
      <MetricCard title="Очікує кваліфікації" value="3" color={COLORS.warning} />
      <MetricCard title="Загальна сума" value="₴42.8M" color={COLORS.info} />
    </div>
    <Card style={{ padding: 0 }}>
      <DataTable
        columns={[
          { key: "id", label: "№ закупівлі", render: v => <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 12, color: COLORS.accent }}>{v}</span> },
          { key: "dossier", label: "Досьє" },
          { key: "region", label: "Область" },
          { key: "amount", label: "Сума" },
          { key: "status", label: "Статус", render: v => <StatusBadge status={v} /> },
          { key: "operator", label: "Переможець" },
        ]}
        data={[
          { id: "UA-2026-04-12-001", dossier: "Z-2026-0043", region: "Миколаївська", amount: "₴5,240,000", status: "active_tendering", operator: "—" },
          { id: "UA-2026-03-28-002", dossier: "Z-2026-0044", region: "Донецька", amount: "₴3,180,000", status: "contract_signed", operator: "ТОВ «Деммайн Сервіс»" },
          { id: "UA-2026-03-15-003", dossier: "Z-2026-0045", region: "Херсонська", amount: "₴8,420,000", status: "contract_signed", operator: "ТОВ «SafeGround»" },
        ]}
      />
    </Card>
  </div>
);

// Farmer: My applications
const MyApplicationsPage = () => (
  <div>
    <SectionTitle subtitle="Відстеження заявок від подачі до сертифіката">Мої заявки</SectionTitle>
    <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
      <Button variant="primary"><Icon name="plus" size={14} color="#FFF" /> Нова заявка</Button>
    </div>
    <Card style={{ padding: 0 }}>
      <DataTable
        columns={[
          { key: "id", label: "ID", render: v => <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 12, color: COLORS.accent }}>{v}</span> },
          { key: "cadastral", label: "Кадастровий №" },
          { key: "area", label: "Площа", render: v => `${v} га` },
          { key: "status", label: "Статус", render: v => <StatusBadge status={v} /> },
          { key: "date", label: "Дата подачі" },
        ]}
        data={MOCK_APPLICATIONS.slice(0, 3)}
      />
    </Card>
  </div>
);

// Farmer: create application form
const CreateApplicationPage = () => (
  <div>
    <SectionTitle subtitle="Електронна заявка на віднесення до зони ризикованого землеробства (FB-1)">Нова заявка</SectionTitle>
    <Card>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Select label="Тип суб'єкта" options={[{ value: "legal", label: "Юридична особа" }, { value: "fop", label: "ФОП" }]} />
        <Input label="Код ЄДРПОУ / РНОКПП" placeholder="12345678" />
        <Input label="Назва / ПІБ" placeholder="ТОВ «Агро-Лан»" />
        <Input label="Email" placeholder="info@agro-lan.ua" type="email" />
        <Input label="Кадастровий номер" placeholder="3220886800:01:003:0115" />
        <Input label="Площа ділянки (га)" placeholder="42.5" />
        <Select label="Область" options={[
          { value: "", label: "Оберіть..." }, { value: "kharkiv", label: "Харківська" },
          { value: "zaporizhzhia", label: "Запорізька" }, { value: "mykolaiv", label: "Миколаївська" },
          { value: "donetsk", label: "Донецька" }, { value: "kherson", label: "Херсонська" },
        ]} />
        <Select label="Підстава" options={[
          { value: "", label: "Оберіть..." },
          { value: "combat", label: "Бойові дії" },
          { value: "occupation", label: "Окупація" },
        ]} />
      </div>
      <div style={{ marginTop: 20 }}>
        <label style={{ fontSize: 12, fontWeight: 600, color: COLORS.textSecondary, display: "block", marginBottom: 6 }}>Документи</label>
        <div style={{
          border: `2px dashed ${COLORS.border}`, borderRadius: 10, padding: "30px 20px",
          textAlign: "center", color: COLORS.textMuted, fontSize: 13,
        }}>
          <Icon name="download" size={24} color={COLORS.textMuted} />
          <div style={{ marginTop: 8 }}>Перетягніть файли або натисніть для завантаження</div>
          <div style={{ fontSize: 11, marginTop: 4 }}>PDF, JPG, PNG · до 10 МБ</div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 14, marginTop: 20, paddingTop: 16, borderTop: `1px solid ${COLORS.border}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 12px", background: COLORS.successBg, borderRadius: 8, fontSize: 12, color: COLORS.success }}>
          <Icon name="check" size={14} color={COLORS.success} /> КВЗУ 001 01 — перевірено
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 12px", background: COLORS.successBg, borderRadius: 8, fontSize: 12, color: COLORS.success }}>
          <Icon name="check" size={14} color={COLORS.success} /> ДЗК — валідація пройдена
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 12px", background: COLORS.warningBg, borderRadius: 8, fontSize: 12, color: COLORS.warning }}>
          <Icon name="bell" size={14} color={COLORS.warning} /> ЄДР — очікування
        </div>
      </div>
      <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
        <Button variant="secondary">Зберегти чернетку</Button>
        <Button variant="primary">Підписати КЕП і подати</Button>
      </div>
    </Card>
  </div>
);

// Farmer: tracking
const TrackingPage = () => {
  const stages = [
    { label: "Подано", done: true, date: "12.03.2026" },
    { label: "Перевірка ОВВ/ОМС", done: true, date: "14.03.2026" },
    { label: "Передано ЦГР", done: true, date: "15.03.2026" },
    { label: "Перевірка ЦГР", active: true, date: "—" },
    { label: "НТО Обстеження", date: "" },
    { label: "Розрахунок вартості", date: "" },
    { label: "Закупівля", date: "" },
    { label: "Розмінування", date: "" },
    { label: "Інспектування", date: "" },
    { label: "Сертифікат", date: "" },
  ];
  return (
    <div>
      <SectionTitle subtitle="Наскрізний трекер від заявки до сертифіката передачі">Відстеження заявки Z-2026-0041</SectionTitle>
      <Card>
        <div style={{ display: "flex", gap: 2, alignItems: "flex-start", overflowX: "auto", paddingBottom: 10 }}>
          {stages.map((s, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", minWidth: 90, position: "relative" }}>
              <div style={{
                width: 28, height: 28, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                background: s.done ? COLORS.success : s.active ? COLORS.accent : COLORS.surfaceAlt,
                border: `2px solid ${s.done ? COLORS.success : s.active ? COLORS.accent : COLORS.border}`,
                marginBottom: 8, position: "relative", zIndex: 1,
              }}>
                {s.done && <Icon name="check" size={14} color="#FFF" />}
                {s.active && <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#FFF" }} />}
              </div>
              <div style={{ fontSize: 11, fontWeight: s.done || s.active ? 600 : 400, color: s.done ? COLORS.success : s.active ? COLORS.accent : COLORS.textMuted, textAlign: "center" }}>{s.label}</div>
              {s.date && <div style={{ fontSize: 10, color: COLORS.textMuted, marginTop: 2 }}>{s.date}</div>}
              {i < stages.length - 1 && (
                <div style={{
                  position: "absolute", top: 13, left: "calc(50% + 16px)", width: "calc(100% - 30px)", height: 2,
                  background: s.done ? COLORS.success : COLORS.border, zIndex: 0,
                }} />
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

// Notifications
const NotificationsPage = () => (
  <div>
    <SectionTitle subtitle="Повідомлення про ключові етапи розгляду">Сповіщення</SectionTitle>
    {[
      { title: "Заявку Z-2026-0041 передано на перевірку ЦГР", body: "Ваша заявка пройшла перевірку ОВВ/ОМС та передана до Центру ГР для подальшого розгляду.", time: "2 год тому", unread: true },
      { title: "Заявку Z-2026-0042 — НТО завершено", body: "Нетехнічне обстеження завершено. Категорія складності: К2 (середня). Очікуйте розрахунок вартості.", time: "5 год тому", unread: true },
      { title: "Заявку Z-2026-0046 — сертифікат передачі видано", body: "Вітаємо! Ділянку очищено та передано. Сертифікат передачі території доступний для завантаження.", time: "3 дні тому", unread: false },
    ].map((n, i) => (
      <Card key={i} style={{ marginBottom: 10, borderLeft: n.unread ? `3px solid ${COLORS.accent}` : "3px solid transparent" }} hoverable>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: COLORS.text }}>{n.title}</span>
          <span style={{ fontSize: 11, color: COLORS.textMuted }}>{n.time}</span>
        </div>
        <p style={{ fontSize: 13, color: COLORS.textSecondary, margin: 0 }}>{n.body}</p>
      </Card>
    ))}
  </div>
);

// NTS Queue (CPMD)
const NTSQueuePage = () => (
  <div>
    <SectionTitle subtitle="Нетехнічне обстеження ділянок, визначення категорії К1/К2/К3">Черга НТО обстежень</SectionTitle>
    <Card style={{ padding: 0 }}>
      <DataTable
        columns={[
          { key: "id", label: "Досьє" },
          { key: "region", label: "Область" },
          { key: "area", label: "Площа", render: v => `${v} га` },
          { key: "status", label: "Статус", render: (_, r) => <StatusBadge status={r.ntsStatus || "nts_assigned"} /> },
          { key: "category", label: "Категорія", render: v => v ? <span style={{ fontWeight: 700, color: COLORS.warning }}>{v}</span> : "—" },
        ]}
        data={[
          { id: "Z-2026-0041", region: "Харківська", area: 42.5, ntsStatus: "nts_assigned", category: null },
          { id: "Z-2026-0042", region: "Запорізька", area: 18.7, ntsStatus: "nts_completed", category: "К2" },
          { id: "Z-2026-0048", region: "Донецька", area: 55.0, ntsStatus: "nts_assigned", category: null },
        ]}
      />
    </Card>
    <Card style={{ marginTop: 20 }}>
      <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.text, marginBottom: 16 }}>Звіт НТО — Z-2026-0041</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <Select label="Тип місцевості" options={[{ value: "", label: "Оберіть..." }, { value: "field", label: "Поле" }, { value: "forest", label: "Лісосмуга" }, { value: "settlement", label: "Населений пункт" }]} />
        <Select label="Тип ВП" options={[{ value: "", label: "Оберіть..." }, { value: "mines", label: "Міни" }, { value: "uxo", label: "Боєприпаси" }, { value: "mixed", label: "Змішаний" }]} />
        <Select label="Категорія складності" options={[{ value: "K1", label: "К1 — низька" }, { value: "K2", label: "К2 — середня" }, { value: "K3", label: "К3 — висока" }]} />
        <Input label="GPS координати" placeholder="49.2345, 36.6789" />
      </div>
      <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
        <Button variant="secondary"><Icon name="download" size={14} color={COLORS.textSecondary} /> Додати фото</Button>
        <Button variant="primary">Підписати КЕП і передати ЦГР</Button>
      </div>
    </Card>
  </div>
);

// Inspection (CPMD)
const InspectionPage = () => (
  <div>
    <SectionTitle subtitle="Перевірка відповідності стандартам ПМД після завершення розмінування">Інспектування</SectionTitle>
    <Card style={{ padding: 0, marginBottom: 20 }}>
      <DataTable
        columns={[
          { key: "id", label: "Досьє" },
          { key: "operator", label: "Оператор" },
          { key: "region", label: "Область" },
          { key: "area", label: "Площа", render: v => `${v} га` },
          { key: "status", label: "Статус", render: v => <StatusBadge status={v} /> },
        ]}
        data={[
          { id: "Z-2026-0045", operator: "ТОВ «SafeGround»", region: "Херсонська", area: 67.8, status: "inspection_pending" },
          { id: "Z-2026-0044", operator: "ТОВ «Деммайн Сервіс»", region: "Донецька", area: 31.0, status: "demining_in_progress" },
        ]}
      />
    </Card>
    <Card>
      <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.text, marginBottom: 16 }}>Чек-лист інспектування — Z-2026-0045</div>
      {[
        "Територія повністю оброблена відповідно до плану",
        "ВП знайдені та знешкоджені / утилізовані",
        "Маркування знято",
        "Документація оператора повна",
        "Глибина обробки відповідає стандартам",
      ].map((item, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: `1px solid ${COLORS.border}` }}>
          <div style={{
            width: 22, height: 22, borderRadius: 6, border: `2px solid ${i < 3 ? COLORS.success : COLORS.border}`,
            background: i < 3 ? COLORS.successBg : "transparent",
            display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
          }}>
            {i < 3 && <Icon name="check" size={12} color={COLORS.success} />}
          </div>
          <span style={{ fontSize: 13, color: COLORS.text }}>{item}</span>
        </div>
      ))}
      <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
        <Button variant="success">Відповідає — видати сертифікат</Button>
        <Button variant="danger">Не відповідає — повернути</Button>
      </div>
    </Card>
  </div>
);

// Certificates (CPMD)
const CertificatesPage = () => (
  <div>
    <SectionTitle subtitle="Сертифікати передачі безпечної території">Видані сертифікати</SectionTitle>
    <Card style={{ padding: 0 }}>
      <DataTable
        columns={[
          { key: "cert", label: "№ сертифіката" },
          { key: "dossier", label: "Досьє" },
          { key: "region", label: "Область" },
          { key: "area", label: "Площа", render: v => `${v} га` },
          { key: "date", label: "Дата видачі" },
          { key: "status", label: "Статус", render: v => <StatusBadge status={v} /> },
        ]}
        data={[
          { cert: "СП-2026-0012", dossier: "Z-2026-0046", region: "Чернігівська", area: 22.1, date: "2026-01-18", status: "cleared" },
        ]}
      />
    </Card>
  </div>
);

// LocalAuth: Intake
const IntakePage = () => (
  <div>
    <SectionTitle subtitle="Прийом паперових та email-заявок від сільгоспвиробників">Прийом заявок (ОВВ/ОМС)</SectionTitle>
    <Card>
      <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.text, marginBottom: 16 }}>Реєстрація нової заявки</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <Select label="Канал надходження" options={[{ value: "paper", label: "Паперова заявка" }, { value: "email", label: "Email з КЕП" }]} />
        <Input label="Дата реєстрації" type="date" />
        <Input label="ПІБ / Назва заявника" placeholder="ФОП Іванов О.О." />
        <Input label="Код ЄДРПОУ / РНОКПП" placeholder="12345678" />
        <Input label="Кадастровий номер" placeholder="3220886800:01:003:0115" />
        <Input label="Площа (га)" placeholder="25.0" />
      </div>
      <div style={{ marginTop: 16 }}>
        <label style={{ fontSize: 12, fontWeight: 600, color: COLORS.textSecondary, display: "block", marginBottom: 10 }}>Чек-лист перевірки (SLA: 3 дні)</label>
        {[
          { label: "ЄДР — перевірка суб'єкта", ok: true },
          { label: "ДРРП — право власності/користування", ok: true },
          { label: "ДЗК — кадастровий номер і КВЗУ 001 01", ok: false },
          { label: "Повнота документів", ok: false },
        ].map((c, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0" }}>
            <div style={{
              width: 20, height: 20, borderRadius: 5, border: `2px solid ${c.ok ? COLORS.success : COLORS.border}`,
              background: c.ok ? COLORS.successBg : "transparent",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              {c.ok && <Icon name="check" size={12} color={COLORS.success} />}
            </div>
            <span style={{ fontSize: 13, color: COLORS.text }}>{c.label}</span>
            {c.ok && <span style={{ fontSize: 11, color: COLORS.success, marginLeft: "auto" }}>Підтверджено</span>}
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
        <Button variant="primary">Зареєструвати</Button>
        <Button variant="danger" size="sm">Повернути заявнику</Button>
      </div>
    </Card>
  </div>
);

// LocalAuth: monthly list
const MonthlyListPage = () => (
  <div>
    <SectionTitle subtitle="Автоформування переліку перевірених заявок з КЕП для передачі ЦГР до 5 числа">Місячний перелік</SectionTitle>
    <Card>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.text }}>Квітень 2026 — 4 заявки перевірено</div>
        <div style={{ display: "flex", gap: 8 }}>
          <Button variant="primary" size="sm">Підписати КЕП і передати ЦГР</Button>
        </div>
      </div>
      <DataTable
        columns={[
          { key: "id", label: "ID" }, { key: "farmer", label: "Заявник" }, { key: "cadastral", label: "Кадастровий №" },
          { key: "area", label: "Площа", render: v => `${v} га` }, { key: "date", label: "Перевірено" },
        ]}
        data={MOCK_APPLICATIONS.slice(0, 4).map(a => ({ ...a, date: "2026-04-03" }))}
      />
    </Card>
  </div>
);

// Operator pages
const TendersPage = () => (
  <div>
    <SectionTitle subtitle="Актуальні тендери з розмінування відповідно до ваших потужностей">Доступні тендери</SectionTitle>
    {[
      { id: "UA-2026-04-12-001", region: "Миколаївська", area: "105.3 га", amount: "₴5,240,000", deadline: "2026-04-27", category: "К2" },
      { id: "UA-2026-04-08-005", region: "Запорізька", area: "38.2 га", amount: "₴2,150,000", deadline: "2026-04-23", category: "К1" },
    ].map((t, i) => (
      <Card key={i} style={{ marginBottom: 12 }} hoverable>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 13, color: COLORS.accent, marginBottom: 4 }}>{t.id}</div>
            <div style={{ fontSize: 15, fontWeight: 600, color: COLORS.text }}>Розмінування с/г земель — {t.region}</div>
            <div style={{ display: "flex", gap: 16, marginTop: 8, fontSize: 12, color: COLORS.textSecondary }}>
              <span>Площа: {t.area}</span>
              <span>Категорія: <strong style={{ color: COLORS.warning }}>{t.category}</strong></span>
              <span>Дедлайн: {t.deadline}</span>
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: COLORS.text }}>{t.amount}</div>
            <Button variant="primary" size="sm" style={{ marginTop: 8 }}>Подати пропозицію</Button>
          </div>
        </div>
      </Card>
    ))}
  </div>
);

const MyContractsPage = () => (
  <div>
    <SectionTitle subtitle="Контракти та статус інспектування">Мої контракти</SectionTitle>
    <Card style={{ padding: 0 }}>
      <DataTable
        columns={[
          { key: "contract", label: "Договір" },
          { key: "region", label: "Область" },
          { key: "area", label: "Площа", render: v => `${v} га` },
          { key: "status", label: "Статус", render: v => <StatusBadge status={v} /> },
        ]}
        data={[
          { contract: "ДОГ-2026-014", region: "Донецька", area: 31.0, status: "demining_in_progress" },
          { contract: "ДОГ-2026-009", region: "Херсонська", area: 67.8, status: "inspection_pending" },
        ]}
      />
    </Card>
  </div>
);

const CertStatusPage = () => (
  <div>
    <SectionTitle subtitle="Статус сертифікації та моніторинг відповідності">Моя сертифікація</SectionTitle>
    <Card>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {[
          { label: "Сертифікат", value: "СПМ-2024-0012" },
          { label: "Статус", value: "Активний", color: COLORS.success },
          { label: "Дійсний до", value: "15.03.2029" },
          { label: "Орган видачі", value: "ЦПМД ДССТ" },
          { label: "Страхування", value: "Чинне до 01.01.2027", color: COLORS.success },
          { label: "Фахівців сертифіковано", value: "24" },
        ].map((f, i) => (
          <div key={i}>
            <div style={{ fontSize: 11, color: COLORS.textMuted, textTransform: "uppercase", letterSpacing: ".04em" }}>{f.label}</div>
            <div style={{ fontSize: 15, fontWeight: 600, color: f.color || COLORS.text, marginTop: 4 }}>{f.value}</div>
          </div>
        ))}
      </div>
    </Card>
  </div>
);

// Secretary pages
const RegistryPage = () => (
  <div>
    <SectionTitle subtitle="Реєстр Операторів ПМД · Дані від 4 акредитованих органів сертифікації">Реєстр Операторів ПМД</SectionTitle>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 14, marginBottom: 20 }}>
      <MetricCard title="Активних" value="18" color={COLORS.success} />
      <MetricCard title="Зупинено" value="2" color={COLORS.danger} />
      <MetricCard title="Закінч. < 90д" value="1" color={COLORS.warning} />
    </div>
    <Card style={{ padding: 0 }}>
      <DataTable
        columns={[
          { key: "name", label: "Оператор" },
          { key: "edrpou", label: "ЄДРПОУ", render: v => <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 12 }}>{v}</span> },
          { key: "cert", label: "Сертифікат" },
          { key: "expires", label: "Дійсний до" },
          { key: "organ", label: "Орган видачі" },
          { key: "status", label: "Статус", render: v => <StatusBadge status={v} /> },
        ]}
        data={MOCK_OPERATORS}
      />
    </Card>
  </div>
);

const AnalyticsPage = () => (
  <div>
    <SectionTitle subtitle="Зведена звітність для Національного органу з питань ПМД">Аналітика</SectionTitle>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
      <Card>
        <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.text, marginBottom: 12 }}>Оператори за статусом</div>
        {[
          { label: "Активні", count: 18, pct: 82, color: COLORS.success },
          { label: "Зупинені", count: 2, pct: 9, color: COLORS.danger },
          { label: "Закінчується < 90 днів", count: 1, pct: 5, color: COLORS.warning },
          { label: "Відкликано", count: 1, pct: 4, color: COLORS.textMuted },
        ].map((s, i) => (
          <div key={i} style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, fontSize: 12, color: COLORS.textSecondary }}>
              <span>{s.label}</span><span>{s.count} ({s.pct}%)</span>
            </div>
            <div style={{ height: 6, background: COLORS.surfaceAlt, borderRadius: 3, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${s.pct}%`, background: s.color, borderRadius: 3 }} />
            </div>
          </div>
        ))}
      </Card>
      <Card>
        <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.text, marginBottom: 12 }}>За органами сертифікації</div>
        {[
          { organ: "ЦПМД ДССТ", count: 8 },
          { organ: "Міжрегіональний центр ГР ДСНС", count: 6 },
          { organ: "Центр розмінування ЗСУ", count: 4 },
          { organ: "Держ. центр сертифікації ДСНС", count: 4 },
        ].map((o, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: i < 3 ? `1px solid ${COLORS.border}` : "none", fontSize: 13, color: COLORS.text }}>
            <span>{o.organ}</span>
            <span style={{ fontWeight: 600 }}>{o.count}</span>
          </div>
        ))}
      </Card>
    </div>
  </div>
);

// Reports (Center)
const ReportsPage = () => (
  <div>
    <SectionTitle subtitle="Стандартизовані звіти для Національного органу і Chemonics/FCDO">Звітність</SectionTitle>
    {[
      { title: "Звіт для Національного органу з питань ПМД", format: "XLSX + PDF", period: "Q1 2026", status: "Готовий" },
      { title: "Звіт для Chemonics/FCDO (грантовий)", format: "PDF", period: "Березень 2026", status: "Чернетка" },
      { title: "Зведена аналітика — воронка ланцюга", format: "PDF", period: "Квітень 2026", status: "Генерується" },
    ].map((r, i) => (
      <Card key={i} style={{ marginBottom: 12 }} hoverable>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 15, fontWeight: 600, color: COLORS.text }}>{r.title}</div>
            <div style={{ fontSize: 12, color: COLORS.textSecondary, marginTop: 4 }}>Формат: {r.format} · Період: {r.period}</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{
              padding: "4px 10px", borderRadius: 6, fontSize: 11, fontWeight: 600,
              background: r.status === "Готовий" ? COLORS.successBg : COLORS.warningBg,
              color: r.status === "Готовий" ? COLORS.success : COLORS.warning,
            }}>{r.status}</span>
            <Button variant="secondary" size="sm"><Icon name="download" size={14} color={COLORS.textSecondary} /></Button>
          </div>
        </div>
      </Card>
    ))}
  </div>
);

// ── Page Router ──
const PAGE_MAP = {
  "dashboard": DashboardPage,
  "triggers": TriggersPage,
  "calculator": CalculatorPage,
  "procurement": ProcurementPage,
  "dossier": DossierPage,
  "reports": ReportsPage,
  "my-applications": MyApplicationsPage,
  "create-application": CreateApplicationPage,
  "tracking": TrackingPage,
  "notifications": NotificationsPage,
  "nts-queue": NTSQueuePage,
  "inspection": InspectionPage,
  "certificates": CertificatesPage,
  "intake": IntakePage,
  "monthly-list": MonthlyListPage,
  "tenders": TendersPage,
  "my-contracts": MyContractsPage,
  "cert-status": CertStatusPage,
  "registry": RegistryPage,
  "analytics": AnalyticsPage,
};

// ── Main App ──
export default function CLEARPrototype() {
  const [role, setRole] = useState("center");
  const [page, setPage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const roleConfig = ROLE_CONFIG[role];
  const PageComponent = PAGE_MAP[page] || DashboardPage;

  useEffect(() => {
    const first = roleConfig.nav[0]?.id;
    if (first) setPage(first);
  }, [role]);

  return (
    <div style={{ fontFamily: "'Source Sans 3', sans-serif", background: COLORS.bg, color: COLORS.text, minHeight: "100vh", display: "flex" }}>
      <link href={FONT_LINK} rel="stylesheet" />

      {/* Sidebar */}
      <aside style={{
        width: sidebarOpen ? 260 : 60, background: COLORS.surface, borderRight: `1px solid ${COLORS.border}`,
        display: "flex", flexDirection: "column", transition: "width .25s ease", overflow: "hidden", flexShrink: 0,
      }}>
        {/* Logo */}
        <div style={{ padding: "18px 16px", display: "flex", alignItems: "center", gap: 10, borderBottom: `1px solid ${COLORS.border}` }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center",
            background: "linear-gradient(135deg, #3B82F6 0%, #10B981 100%)", fontSize: 14, fontWeight: 800, color: "#FFF",
          }}>C</div>
          {sidebarOpen && (
            <div>
              <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.text, letterSpacing: ".08em" }}>CLEAR</div>
              <div style={{ fontSize: 9, color: COLORS.textMuted, letterSpacing: ".06em" }}>MINE ACTION PLATFORM</div>
            </div>
          )}
        </div>

        {/* Role selector */}
        {sidebarOpen && (
          <div style={{ padding: "12px 12px 8px" }}>
            <select
              value={role}
              onChange={e => setRole(e.target.value)}
              style={{
                width: "100%", padding: "8px 10px", borderRadius: 8, border: `1px solid ${COLORS.border}`,
                background: COLORS.surfaceAlt, color: roleConfig.color, fontSize: 13, fontWeight: 600,
                fontFamily: "'Source Sans 3', sans-serif", outline: "none", cursor: "pointer",
              }}
            >
              {Object.entries(ROLE_CONFIG).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
          </div>
        )}

        {/* Nav items */}
        <nav style={{ flex: 1, padding: "8px 8px", display: "flex", flexDirection: "column", gap: 2 }}>
          {roleConfig.nav.map(item => {
            const active = page === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setPage(item.id)}
                style={{
                  display: "flex", alignItems: "center", gap: 10, padding: sidebarOpen ? "10px 12px" : "10px 0",
                  justifyContent: sidebarOpen ? "flex-start" : "center",
                  borderRadius: 8, border: "none", cursor: "pointer", fontSize: 13, fontWeight: active ? 600 : 400,
                  background: active ? COLORS.accentGlow : "transparent",
                  color: active ? COLORS.accent : COLORS.textSecondary,
                  transition: "all .15s ease", fontFamily: "'Source Sans 3', sans-serif", width: "100%",
                }}
              >
                <Icon name={item.icon} size={18} color={active ? COLORS.accent : COLORS.textSecondary} />
                {sidebarOpen && item.label}
              </button>
            );
          })}
        </nav>

        {/* Sidebar toggle */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          style={{
            padding: 14, border: "none", borderTop: `1px solid ${COLORS.border}`,
            background: "transparent", cursor: "pointer", color: COLORS.textMuted,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}
        >
          <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
            style={{ transform: sidebarOpen ? "rotate(180deg)" : "none", transition: "transform .25s" }}>
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        {/* Top bar */}
        <header style={{
          padding: "12px 24px", borderBottom: `1px solid ${COLORS.border}`,
          display: "flex", alignItems: "center", justifyContent: "space-between", background: COLORS.surface,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: roleConfig.color }} />
            <span style={{ fontSize: 14, fontWeight: 600, color: COLORS.text }}>{roleConfig.label}</span>
            <span style={{ fontSize: 12, color: COLORS.textMuted }}>· CLEAR Prototype v1.1</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Button variant="ghost" size="sm"><Icon name="bell" size={16} color={COLORS.textSecondary} /></Button>
            <Button variant="ghost" size="sm"><Icon name="settings" size={16} color={COLORS.textSecondary} /></Button>
            <div style={{
              width: 30, height: 30, borderRadius: "50%", background: `linear-gradient(135deg, ${roleConfig.color}, ${COLORS.accent})`,
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: "#FFF",
            }}>
              {roleConfig.label[0]}
            </div>
          </div>
        </header>

        {/* Page content */}
        <div style={{ flex: 1, padding: 24, overflowY: "auto" }}>
          <PageComponent />
        </div>
      </main>
    </div>
  );
}
