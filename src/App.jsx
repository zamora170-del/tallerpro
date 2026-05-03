import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  LayoutDashboard, Users, ClipboardList, Package, BookOpen,
  DollarSign, BarChart3, Settings, LogOut, Menu, Search, Plus,
  ChevronRight, Eye, EyeOff, AlertTriangle, CheckCircle, Clock,
  Wrench, XCircle, Phone, Mail, MapPin, Shield, Database, Palette,
  Building2, Edit2, Trash2, Lock, Unlock, Download, RefreshCw,
  TrendingUp, TrendingDown, Banknote, Save, Activity, ArrowUpRight,
  ArrowDownRight, Check, AlertCircle, X, Tag, Calendar, Star,
  ChevronDown, Zap, Filter, CreditCard, FileText, Info
} from "lucide-react";

// ═══════════════════════════════════════════════════════
// STORAGE LAYER — window.storage with localStorage fallback
// ═══════════════════════════════════════════════════════
const storage = (() => {
  if (window.storage) return window.storage;
  return {
    get: async (k) => { const v = localStorage.getItem(k); return v ? { value: v } : null; },
    set: async (k, v) => { localStorage.setItem(k, v); return { key: k, value: v }; },
    delete: async (k) => { localStorage.removeItem(k); return { key: k, deleted: true }; },
    list: async (prefix) => {
      const keys = Object.keys(localStorage).filter(k => !prefix || k.startsWith(prefix));
      return { keys };
    }
  };
})();

const DB = {
  async load(key, def = null) {
    try {
      const r = await storage.get(key);
      return r ? JSON.parse(r.value) : def;
    } catch { return def; }
  },
  async save(key, value) {
    try { await storage.set(key, JSON.stringify(value)); return true; }
    catch (e) { console.error("Storage:", e); return false; }
  },
  async exists(key) {
    try { const r = await storage.get(key); return r !== null; }
    catch { return false; }
  }
};

// ═══════════════════════════════════════════════════════
// SEED DATA
// ═══════════════════════════════════════════════════════
const SEED = {
  usuarios: [
    { id: 1, nombre: "Carlos Méndez", email: "admin@taller.co", password: "admin123", rol: "ADM", activo: 1, intentos_login: 0, bloqueado_hasta: null, created_at: "2026-01-15" },
    { id: 2, nombre: "Ana Torres", email: "contadora@taller.co", password: "admin123", rol: "CON", activo: 1, intentos_login: 0, bloqueado_hasta: null, created_at: "2026-02-01" },
    { id: 3, nombre: "Luis Prada", email: "tecnico@taller.co", password: "admin123", rol: "TEC", activo: 1, intentos_login: 0, bloqueado_hasta: null, created_at: "2026-02-10" },
    { id: 4, nombre: "Sofía Ruiz", email: "recep@taller.co", password: "admin123", rol: "REC", activo: 1, intentos_login: 0, bloqueado_hasta: null, created_at: "2026-03-01" },
  ],
  proveedores: [
    { id: 1, nombre: "Distribuidora TecnoCol", telefono: "3111111111", email: "ventas@tecnocol.com", confiabilidad: 4.5, created_at: "2026-01-01" },
    { id: 2, nombre: "RepuestosPlus", telefono: "3222222222", email: "info@repuestosplus.com", confiabilidad: 4.0, created_at: "2026-01-01" },
  ],
  lotes: [
    { id: 1, referencia: "LOTE-2026-001", proveedor_id: 1, fecha_compra: "2026-01-15", factura: "F-001", cantidad: 10, costo_unitario: 95000, created_at: "2026-01-15" },
    { id: 2, referencia: "LOTE-2026-002", proveedor_id: 1, fecha_compra: "2026-03-01", factura: "F-002", cantidad: 15, costo_unitario: 45000, created_at: "2026-03-01" },
    { id: 3, referencia: "LOTE-2026-003", proveedor_id: 2, fecha_compra: "2026-04-01", factura: "F-003", cantidad: 8, costo_unitario: 180000, created_at: "2026-04-01" },
  ],
  repuestos: [
    { id: 1, codigo_interno: "RQ000001", tipo: "Pantalla", marca: "Samsung", modelo: "Galaxy S23", lote_id: 1, stock: 5, stock_reservado: 0, reservado_hasta: null, reservado_por: null, ubicacion: "A-01", calidad: "original", precio_venta: 142500, deleted_at: null, created_at: "2026-01-15" },
    { id: 2, codigo_interno: "RQ000002", tipo: "Batería", marca: "iPhone", modelo: "14 Pro", lote_id: 2, stock: 8, stock_reservado: 0, reservado_hasta: null, reservado_por: null, ubicacion: "B-03", calidad: "compatible", precio_venta: 67500, deleted_at: null, created_at: "2026-03-01" },
    { id: 3, codigo_interno: "RQ000003", tipo: "Pantalla", marca: "iPhone", modelo: "14 Pro", lote_id: 3, stock: 3, stock_reservado: 1, reservado_hasta: null, reservado_por: null, ubicacion: "A-02", calidad: "original", precio_venta: 270000, deleted_at: null, created_at: "2026-04-01" },
    { id: 4, codigo_interno: "RQ000004", tipo: "Conector", marca: "Samsung", modelo: "A54", lote_id: 2, stock: 12, stock_reservado: 0, reservado_hasta: null, reservado_por: null, ubicacion: "C-01", calidad: "compatible", precio_venta: 22500, deleted_at: null, created_at: "2026-03-01" },
    { id: 5, codigo_interno: "RQ000005", tipo: "Batería", marca: "Xiaomi", modelo: "Redmi Note 12", lote_id: 2, stock: 1, stock_reservado: 0, reservado_hasta: null, reservado_por: null, ubicacion: "B-05", calidad: "compatible", precio_venta: 52500, deleted_at: null, created_at: "2026-03-01" },
  ],
  clientes: [
    { id: 1, nombre: "Jorge Ramírez", telefono: "3001234567", email: "jorge@email.com", ciudad: "Bogotá", deleted_at: null, created_at: "2026-01-10" },
    { id: 2, nombre: "María González", telefono: "3107654321", email: "maria@email.com", ciudad: "Medellín", deleted_at: null, created_at: "2026-02-05" },
    { id: 3, nombre: "Pedro Castro", telefono: "3209876543", email: null, ciudad: "Cali", deleted_at: null, created_at: "2026-02-20" },
  ],
  ordenes: [],
  kardex: [
    { id: 1, repuesto_id: 1, tipo: "entrada", cantidad: 10, orden_id: null, usuario_id: 1, motivo: "Stock inicial lote LOTE-2026-001", created_at: "2026-01-15T10:00:00.000Z" },
    { id: 2, repuesto_id: 2, tipo: "entrada", cantidad: 15, orden_id: null, usuario_id: 1, motivo: "Stock inicial lote LOTE-2026-002", created_at: "2026-03-01T10:00:00.000Z" },
    { id: 3, repuesto_id: 3, tipo: "entrada", cantidad: 8, orden_id: null, usuario_id: 1, motivo: "Stock inicial lote LOTE-2026-003", created_at: "2026-04-01T10:00:00.000Z" },
    { id: 4, repuesto_id: 4, tipo: "entrada", cantidad: 15, orden_id: null, usuario_id: 1, motivo: "Stock inicial", created_at: "2026-03-01T10:00:00.000Z" },
    { id: 5, repuesto_id: 5, tipo: "entrada", cantidad: 3, orden_id: null, usuario_id: 1, motivo: "Stock inicial", created_at: "2026-03-01T10:00:00.000Z" },
    { id: 6, repuesto_id: 5, tipo: "ajuste_salida", cantidad: 2, orden_id: null, usuario_id: 1, motivo: "Extravío en bodega - conteo físico", created_at: "2026-04-28T11:00:00.000Z" },
  ],
  caja: { fecha: new Date().toISOString().slice(0, 10), saldo_inicial: 500000, abierta: true, abierta_por: 1, movimientos: [] },
  config: {
    factor_instalacion: 1.5, stock_minimo_global: 2, plazo_recogida_dias: 30,
    garantia_taller_dias: 30, reserva_duracion_horas: 2,
    formato_codigo_repuesto: "RQ", formato_codigo_orden: "ORD",
    intentos_maximos_login: 5, tiempo_bloqueo_minutos: 15,
    algoritmo_asignacion: "fefo_costo", dias_garantia_verde: 45,
    dias_garantia_amarillo: 15, ponderacion_fecha: 0.7, ponderacion_costo: 0.3,
    permitir_asignacion_vencido: false,
  },
  config_taller: {
    nombre_taller: "TallerPro", nit_rut: "900.123.456-7", propietario: "Carlos Méndez",
    direccion: "Cra 15 #93-47 L-203", ciudad: "Bogotá", telefono: "3001234567",
    whatsapp: "3001234567", email: "info@tallerpro.co", slogan: "Tu equipo, nuestra pasión",
    pie_factura: "Garantía 30 días en mano de obra.",
    tema: "claro", color_primario: "#4f46e5", moneda_simbolo: "$",
    moneda_codigo: "COP", formato_fecha: "DD/MM/YYYY",
  },
};

async function initDB() {
  if (await DB.exists("_initialized")) return;
  for (const [key, value] of Object.entries(SEED)) {
    await DB.save(`db_${key}`, value);
  }
  await DB.save("_initialized", true);
}

// ═══════════════════════════════════════════════════════
// CONSTANTS
// ═══════════════════════════════════════════════════════
const ESTADOS_ORDEN = ["recibido","diagnostico","espera_repuesto","reparando","calidad","listo","entregado","anulado"];
const ESTADO_LABELS = { recibido:"Recibido", diagnostico:"Diagnóstico", espera_repuesto:"Espera Repuesto", reparando:"Reparando", calidad:"Control Calidad", listo:"Listo", entregado:"Entregado", anulado:"Anulado" };
const ESTADO_COLORS = { recibido:"bg-slate-100 text-slate-700", diagnostico:"bg-blue-100 text-blue-700", espera_repuesto:"bg-amber-100 text-amber-700", reparando:"bg-orange-100 text-orange-700", calidad:"bg-purple-100 text-purple-700", listo:"bg-emerald-100 text-emerald-700", entregado:"bg-teal-100 text-teal-700", anulado:"bg-red-100 text-red-700" };
const ROL_LABELS = { ADM:"Administrador", CON:"Contador", TEC:"Técnico", REC:"Recepcionista", AUD:"Auditor" };
const ROL_COLORS = { ADM:"bg-violet-100 text-violet-700", CON:"bg-blue-100 text-blue-700", TEC:"bg-orange-100 text-orange-700", REC:"bg-emerald-100 text-emerald-700", AUD:"bg-slate-100 text-slate-700" };
const CALIDAD_COLORS = { original:"bg-emerald-100 text-emerald-700", compatible:"bg-blue-100 text-blue-700", remanufacturado:"bg-amber-100 text-amber-700" };
const KARDEX_COLORS = { entrada:"bg-emerald-100 text-emerald-700", salida:"bg-red-100 text-red-700", ajuste_entrada:"bg-blue-100 text-blue-700", ajuste_salida:"bg-amber-100 text-amber-700", perdida:"bg-slate-100 text-slate-600" };
const KARDEX_LABELS = { entrada:"Entrada", salida:"Salida", ajuste_entrada:"Ajuste (+)", ajuste_salida:"Ajuste (−)", perdida:"Pérdida" };

// ═══════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════
const fmt = (n) => new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", minimumFractionDigits: 0 }).format(n || 0);
const fmtDate = (d) => d ? new Date(d).toLocaleDateString("es-CO") : "—";
const hoy = () => new Date().toISOString().slice(0, 10);
const now = () => new Date().toISOString();
const genId = () => Date.now() + Math.floor(Math.random() * 1000);

function genCodigoRepuesto(repuestos, prefijo = "RQ") {
  const last = repuestos.filter(r => r.codigo_interno.startsWith(prefijo)).sort((a, b) => b.codigo_interno.localeCompare(a.codigo_interno))[0];
  const seq = last ? parseInt(last.codigo_interno.replace(prefijo, ""), 10) + 1 : 1;
  return prefijo + String(seq).padStart(6, "0");
}

function genNumeroOrden(ordenes, prefijo = "ORD") {
  const fecha = hoy().replace(/-/g, "");
  const last = ordenes.sort((a, b) => b.id - a.id)[0];
  let seq = 1;
  if (last?.numero_orden) {
    const parts = last.numero_orden.split("-");
    seq = parseInt(parts[parts.length - 1], 10) + 1;
  }
  return `${prefijo}-${fecha}-${String(seq).padStart(5, "0")}`;
}

function seleccionarMejorRepuesto(tipo, marca, modelo, repuestos, lotes, config) {
  const now_d = new Date();
  const candidatos = repuestos
    .filter(r => r.deleted_at === null &&
      r.tipo.toLowerCase().includes(tipo.toLowerCase()) &&
      r.marca.toLowerCase().includes(marca.toLowerCase()) &&
      r.modelo.toLowerCase().includes(modelo.toLowerCase()) &&
      (r.stock - r.stock_reservado) >= 1)
    .map(r => {
      const lote = lotes.find(l => l.id === r.lote_id);
      if (!lote) return null;
      const fc = new Date(lote.fecha_compra);
      const vence = new Date(fc.getTime() + 180 * 24 * 60 * 60 * 1000);
      const dias = Math.ceil((vence - now_d) / (1000 * 3600 * 24));
      return { ...r, lote, diasGarantia: dias, costo: lote.costo_unitario };
    }).filter(Boolean);

  if (!candidatos.length) return null;

  const alg = config?.algoritmo_asignacion || "fefo_costo";
  if (alg === "fefo") {
    candidatos.sort((a, b) => a.diasGarantia - b.diasGarantia);
  } else {
    const maxCosto = Math.max(...candidatos.map(c => c.costo));
    candidatos.forEach(c => {
      const sf = Math.max(0, 1 - c.diasGarantia / 180);
      const sc = maxCosto > 0 ? c.costo / maxCosto : 0;
      const pf = config?.ponderacion_fecha ?? 0.7;
      const pc = config?.ponderacion_costo ?? 0.3;
      c.score = pf * sf + pc * sc;
    });
    candidatos.sort((a, b) => b.score - a.score);
  }
  return candidatos[0];
}

// ═══════════════════════════════════════════════════════
// UI PRIMITIVES
// ═══════════════════════════════════════════════════════
const Badge = ({ children, className = "" }) =>
  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${className}`}>{children}</span>;

const Card = ({ children, className = "" }) =>
  <div className={`bg-white rounded-2xl border border-slate-200/80 shadow-sm ${className}`}>{children}</div>;

function Button({ children, onClick, variant = "primary", size = "md", className = "", disabled = false, type = "button" }) {
  const base = "inline-flex items-center gap-2 font-semibold rounded-xl transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed";
  const sizes = { sm: "px-3 py-1.5 text-xs", md: "px-4 py-2.5 text-sm", lg: "px-6 py-3 text-base" };
  const variants = {
    primary: "bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm shadow-indigo-200",
    secondary: "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50",
    danger: "bg-red-600 text-white hover:bg-red-700 shadow-sm shadow-red-200",
    ghost: "text-slate-600 hover:bg-slate-100",
    success: "bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm shadow-emerald-200",
    warning: "bg-amber-500 text-white hover:bg-amber-600",
  };
  return <button type={type} onClick={onClick} disabled={disabled} className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}>{children}</button>;
}

function Input({ label, value, onChange, type = "text", placeholder, required, disabled, className = "", hint, error }) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}{required && <span className="text-red-500 ml-1">*</span>}</label>}
      <input type={type} value={value ?? ""} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        disabled={disabled} required={required}
        className={`px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white transition disabled:bg-slate-50 disabled:text-slate-400 ${error ? "border-red-400" : "border-slate-300"}`}
      />
      {hint && <p className="text-xs text-slate-400">{hint}</p>}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

function Select({ label, value, onChange, options, className = "" }) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</label>}
      <select value={value ?? ""} onChange={e => onChange(e.target.value)}
        className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white">
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

function Textarea({ label, value, onChange, rows = 3, placeholder, className = "" }) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</label>}
      <textarea value={value ?? ""} onChange={e => onChange(e.target.value)} rows={rows} placeholder={placeholder}
        className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white resize-none" />
    </div>
  );
}

function Modal({ title, children, onClose, size = "md" }) {
  const sizes = { sm: "max-w-md", md: "max-w-xl", lg: "max-w-2xl", xl: "max-w-4xl" };
  useEffect(() => {
    const fn = e => e.key === "Escape" && onClose();
    document.addEventListener("keydown", fn);
    return () => document.removeEventListener("keydown", fn);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className={`bg-white rounded-2xl shadow-2xl w-full ${sizes[size]} max-h-[90vh] flex flex-col`} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-bold text-slate-800">{title}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 transition"><X size={18} /></button>
        </div>
        <div className="overflow-y-auto flex-1 p-6">{children}</div>
      </div>
    </div>
  );
}

function Table({ columns, data, onRowClick, loading }) {
  if (loading) return <div className="flex items-center justify-center p-12 text-slate-400"><RefreshCw size={20} className="animate-spin mr-2" />Cargando...</div>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-100">
            {columns.map(c => <th key={c.key} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">{c.label}</th>)}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 && <tr><td colSpan={columns.length} className="px-4 py-12 text-center text-slate-400 text-sm">Sin registros</td></tr>}
          {data.map((row, i) => (
            <tr key={i} onClick={() => onRowClick?.(row)} className={`border-b border-slate-50 transition-colors ${onRowClick ? "cursor-pointer hover:bg-indigo-50/50" : ""}`}>
              {columns.map(c => <td key={c.key} className="px-4 py-3 text-slate-700">{c.render ? c.render(row[c.key], row) : (row[c.key] ?? "—")}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex gap-2 flex-wrap justify-end">{actions}</div>}
    </div>
  );
}

function KpiCard({ title, value, sub, icon: Icon, color = "indigo", trend }) {
  const colors = { indigo:"bg-indigo-50 text-indigo-600", green:"bg-emerald-50 text-emerald-600", amber:"bg-amber-50 text-amber-600", red:"bg-red-50 text-red-600", violet:"bg-violet-50 text-violet-600" };
  return (
    <Card className="p-5 hover:-translate-y-0.5 transition-transform duration-200">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</p>
          <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">{value}</p>
          {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
        </div>
        <div className={`p-3 rounded-xl ${colors[color]}`}><Icon size={20} /></div>
      </div>
      {trend !== undefined && (
        <div className={`flex items-center gap-1 mt-3 text-xs font-semibold ${trend >= 0 ? "text-emerald-600" : "text-red-500"}`}>
          {trend >= 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{Math.abs(trend)}% vs. mes anterior
        </div>
      )}
    </Card>
  );
}

// ═══════════════════════════════════════════════════════
// LOGIN PAGE
// ═══════════════════════════════════════════════════════
function LoginPage({ onLogin }) {
  const [email, setEmail] = useState("admin@taller.co");
  const [password, setPassword] = useState("admin123");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handle = async () => {
    if (!email || !password) { setError("Completa todos los campos."); return; }
    setLoading(true); setError("");
    const usuarios = await DB.load("db_usuarios", []);
    const user = usuarios.find(u => u.email === email && u.activo === 1);
    if (!user) { setError("Usuario no encontrado o inactivo."); setLoading(false); return; }
    if (user.password !== password) {
      const updated = usuarios.map(u => u.id === user.id ? { ...u, intentos_login: (u.intentos_login || 0) + 1 } : u);
      await DB.save("db_usuarios", updated);
      setError("Credenciales inválidas."); setLoading(false); return;
    }
    const updated = usuarios.map(u => u.id === user.id ? { ...u, intentos_login: 0 } : u);
    await DB.save("db_usuarios", updated);
    onLogin({ id: user.id, nombre: user.nombre, rol: user.rol, email: user.email });
    setLoading(false);
  };

  const usuarios_prueba = SEED.usuarios.filter(u => u.activo);

  return (
    <div className="min-h-screen flex" style={{ fontFamily: "'DM Sans', system-ui, sans-serif", background: "linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)" }}>
      <div className="hidden lg:flex flex-1 items-center justify-center p-12">
        <div className="text-center max-w-md">
          <div className="w-24 h-24 bg-indigo-500 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-indigo-900/50">
            <Wrench size={44} className="text-white" />
          </div>
          <h1 className="text-5xl font-black text-white mb-4 tracking-tight">TallerPro</h1>
          <p className="text-indigo-300 text-lg mb-10">Sistema de Gestión para Talleres de Reparación de Celulares</p>
          <div className="grid grid-cols-2 gap-3 text-left">
            {[["📱 Órdenes","Flujo completo de reparación"],["📦 Inventario FEFO+","Asignación inteligente"],["💳 Caja","Registro contable inmutable"],["📊 Reportes","Dashboard ejecutivo en tiempo real"]].map(([t, d]) => (
              <div key={t} className="bg-white/5 border border-white/10 rounded-xl p-4 backdrop-blur-sm">
                <p className="font-bold text-white text-sm">{t}</p>
                <p className="text-indigo-300 text-xs mt-1">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="w-full lg:w-[460px] flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center"><Wrench size={22} className="text-white" /></div>
            <span className="text-xl font-black text-slate-900">TallerPro</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-1">Bienvenido de nuevo</h2>
          <p className="text-slate-500 text-sm mb-8">Base de datos local — 100% offline</p>
          <div className="space-y-4">
            <Input label="Correo electrónico" value={email} onChange={setEmail} type="email" placeholder="usuario@taller.co" />
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Contraseña</label>
              <div className="relative">
                <input type={show ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handle()}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 pr-11"
                  placeholder="••••••••" />
                <button onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                  {show ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>
            {error && <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 border border-red-200 rounded-xl px-3 py-2"><AlertCircle size={15} />{error}</div>}
            <Button onClick={handle} disabled={loading} className="w-full justify-center py-3">
              {loading ? <RefreshCw size={16} className="animate-spin" /> : null}{loading ? "Verificando..." : "Iniciar sesión"}
            </Button>
          </div>
          <div className="mt-8 pt-6 border-t border-slate-100">
            <p className="text-xs text-slate-400 font-semibold uppercase mb-3">Usuarios de prueba (contraseña: admin123)</p>
            <div className="space-y-1.5">
              {usuarios_prueba.map(u => (
                <button key={u.id} onClick={() => { setEmail(u.email); setPassword("admin123"); }}
                  className="w-full text-left px-3 py-2 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition text-xs">
                  <span className={`inline-block px-1.5 py-0.5 rounded font-bold mr-2 text-xs ${ROL_COLORS[u.rol]}`}>{u.rol}</span>
                  <span className="text-slate-700 font-medium">{u.nombre}</span>
                  <span className="text-slate-400 ml-1">— {u.email}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// DASHBOARD PAGE
// ═══════════════════════════════════════════════════════
function Dashboard({ user }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [ordenes, repuestos, clientes, caja, config] = await Promise.all([
        DB.load("db_ordenes", []), DB.load("db_repuestos", []),
        DB.load("db_clientes", []), DB.load("db_caja", {}), DB.load("db_config", {})
      ]);
      const activas = ordenes.filter(o => !["entregado","anulado"].includes(o.estado));
      const ingresos = (caja.movimientos || []).filter(m => m.tipo === "ingreso").reduce((s, m) => s + m.monto, 0);
      const egresos = (caja.movimientos || []).filter(m => m.tipo === "egreso").reduce((s, m) => s + m.monto, 0);
      const saldo = (caja.saldo_inicial || 0) + ingresos - egresos;
      const stockMin = config.stock_minimo_global || 2;
      const bajos = repuestos.filter(r => !r.deleted_at && (r.stock - r.stock_reservado) <= stockMin);
      const ultOrdenes = [...ordenes].sort((a, b) => b.id - a.id).slice(0, 5);
      const estados = ESTADOS_ORDEN.map(e => ({ estado: e, count: ordenes.filter(o => o.estado === e).length })).filter(e => e.count > 0);
      setData({ activas: activas.length, total_clientes: clientes.filter(c => !c.deleted_at).length, saldo, stockBajos: bajos, ultOrdenes, estados, ingresos });
      setLoading(false);
    })();
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-400"><RefreshCw size={24} className="animate-spin" /></div>;

  return (
    <div>
      <PageHeader title={`Buenos días, ${user.nombre.split(" ")[0]} 👋`} subtitle={`Resumen operativo del día · ${new Date().toLocaleDateString("es-CO", { weekday:"long", year:"numeric", month:"long", day:"numeric" })}`} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KpiCard title="Órdenes activas" value={data.activas} sub="En proceso" icon={ClipboardList} color="indigo" />
        <KpiCard title="Ingresos del día" value={fmt(data.ingresos)} sub="Pagos recibidos" icon={TrendingUp} color="green" />
        <KpiCard title="Saldo en caja" value={fmt(data.saldo)} sub="Balance actual" icon={DollarSign} color="amber" />
        <KpiCard title="Stock bajo mínimo" value={data.stockBajos.length} sub="Requieren reorden" icon={AlertTriangle} color="red" />
      </div>
      <div className="grid lg:grid-cols-5 gap-4 mb-4">
        <Card className="lg:col-span-3 p-5">
          <h3 className="font-bold text-slate-700 mb-4 text-sm uppercase tracking-wide flex items-center gap-2"><BarChart3 size={14} className="text-indigo-500" />Órdenes por estado</h3>
          <div className="space-y-2.5">
            {data.estados.map(({ estado, count }) => (
              <div key={estado} className="flex items-center gap-3">
                <Badge className={`w-36 justify-center text-xs ${ESTADO_COLORS[estado]}`}>{ESTADO_LABELS[estado]}</Badge>
                <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500 rounded-full transition-all" style={{ width: `${Math.max((count / data.activas) * 100, 8)}%` }} />
                </div>
                <span className="text-sm font-bold text-slate-700 w-6 text-right tabular-nums">{count}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card className="lg:col-span-2 p-5">
          <h3 className="font-bold text-slate-700 mb-4 text-sm uppercase tracking-wide flex items-center gap-2"><ClipboardList size={14} className="text-indigo-500" />Últimas órdenes</h3>
          <div className="space-y-3">
            {data.ultOrdenes.length === 0 && <p className="text-sm text-slate-400 text-center py-4">Sin órdenes aún</p>}
            {data.ultOrdenes.map(o => (
              <div key={o.id} className="flex items-center gap-3">
                <div className="w-9 h-9 bg-indigo-100 rounded-xl flex items-center justify-center flex-shrink-0"><Wrench size={15} className="text-indigo-600" /></div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-800 truncate font-mono">{o.numero_orden}</p>
                  <p className="text-xs text-slate-400">{o.equipo_marca} {o.equipo_modelo}</p>
                </div>
                <Badge className={`text-xs ${ESTADO_COLORS[o.estado]}`}>{ESTADO_LABELS[o.estado]}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
      {data.stockBajos.length > 0 && (
        <Card className="p-5 border-amber-200 bg-amber-50/50">
          <div className="flex items-center gap-2 mb-3"><AlertTriangle size={15} className="text-amber-600" /><h3 className="font-bold text-amber-800 text-sm">Repuestos bajo el mínimo de stock</h3></div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {data.stockBajos.map(r => (
              <div key={r.id} className="bg-white rounded-xl px-3 py-2 border border-amber-200">
                <p className="text-xs font-bold text-slate-800 font-mono">{r.codigo_interno}</p>
                <p className="text-xs text-slate-500 truncate">{r.tipo} {r.marca} {r.modelo}</p>
                <p className="text-xs font-semibold text-amber-700 mt-0.5">Disponible: {r.stock - r.stock_reservado}</p>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// CLIENTES PAGE
// ═══════════════════════════════════════════════════════
function Clientes({ user }) {
  const [clientes, setClientes] = useState([]);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ nombre:"", telefono:"", email:"", ciudad:"", direccion:"" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => { const d = await DB.load("db_clientes", []); setClientes(d); setLoading(false); };
  useEffect(() => { load(); }, []);

  const save_all = async (data) => { setClientes(data); await DB.save("db_clientes", data); };

  const openNew = () => { setForm({ nombre:"", telefono:"", email:"", ciudad:"", direccion:"" }); setErr(""); setModal("nuevo"); };
  const openEdit = (c) => { setForm({ nombre: c.nombre, telefono: c.telefono, email: c.email||"", ciudad: c.ciudad||"", direccion: c.direccion||"" }); setErr(""); setModal(c); };

  const guardar = async () => {
    if (!form.nombre.trim() || !form.telefono.trim()) { setErr("Nombre y teléfono son requeridos."); return; }
    const activos = clientes.filter(c => !c.deleted_at);
    const dup = activos.find(c => c.telefono === form.telefono.trim() && (modal === "nuevo" || c.id !== modal.id));
    if (dup) { setErr("Ya existe un cliente con ese teléfono."); return; }
    let nuevos;
    if (modal === "nuevo") {
      nuevos = [...clientes, { id: genId(), ...form, telefono: form.telefono.trim(), deleted_at: null, created_at: now() }];
    } else {
      nuevos = clientes.map(c => c.id === modal.id ? { ...c, ...form } : c);
    }
    await save_all(nuevos); setModal(null);
  };

  const eliminar = async (id) => {
    const nuevos = clientes.map(c => c.id === id ? { ...c, deleted_at: now() } : c);
    await save_all(nuevos);
  };

  const filtered = clientes.filter(c => !c.deleted_at && (
    c.nombre.toLowerCase().includes(search.toLowerCase()) ||
    c.telefono.includes(search) ||
    (c.email || "").toLowerCase().includes(search.toLowerCase())
  ));

  const canEdit = ["ADM","REC"].includes(user.rol);
  const canDelete = user.rol === "ADM";

  return (
    <div>
      <PageHeader title="Clientes" subtitle={`${filtered.length} clientes activos`}
        actions={canEdit && <Button onClick={openNew} icon={<Plus size={15} />}>Nuevo cliente</Button>} />
      <Card>
        <div className="p-4 border-b border-slate-100">
          <div className="relative max-w-sm">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por nombre, teléfono o email..."
              className="pl-9 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm w-full focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
        </div>
        <Table loading={loading} data={filtered} columns={[
          { key: "nombre", label: "Nombre" },
          { key: "telefono", label: "Teléfono", render: v => <span className="flex items-center gap-1 font-mono text-xs"><Phone size={11} className="text-slate-400" />{v}</span> },
          { key: "email", label: "Email", render: v => v ? <span className="flex items-center gap-1 text-xs"><Mail size={11} className="text-slate-400" />{v}</span> : <span className="text-slate-300">—</span> },
          { key: "ciudad", label: "Ciudad", render: v => v ? <span className="flex items-center gap-1 text-xs"><MapPin size={11} className="text-slate-400" />{v}</span> : "—" },
          { key: "created_at", label: "Registro", render: v => fmtDate(v) },
          { key: "_", label: "", render: (_, row) => (
            <div className="flex gap-1" onClick={e => e.stopPropagation()}>
              {canEdit && <button onClick={() => openEdit(row)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-indigo-600 transition"><Edit2 size={13} /></button>}
              {canDelete && <button onClick={() => eliminar(row.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 transition"><Trash2 size={13} /></button>}
            </div>
          )}
        ]} />
      </Card>
      {modal && (
        <Modal title={modal === "nuevo" ? "Nuevo cliente" : "Editar cliente"} onClose={() => setModal(null)}>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Nombre completo" value={form.nombre} onChange={v => setForm(p => ({...p, nombre: v}))} required className="col-span-2" />
            <Input label="Teléfono" value={form.telefono} onChange={v => setForm(p => ({...p, telefono: v}))} required hint="Debe ser único" />
            <Input label="Email" value={form.email} onChange={v => setForm(p => ({...p, email: v}))} type="email" />
            <Input label="Ciudad" value={form.ciudad} onChange={v => setForm(p => ({...p, ciudad: v}))} />
            <Input label="Dirección" value={form.direccion} onChange={v => setForm(p => ({...p, direccion: v}))} />
          </div>
          {err && <div className="mt-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2 flex items-center gap-2"><AlertCircle size={13} />{err}</div>}
          <div className="flex justify-end gap-2 mt-6">
            <Button variant="secondary" onClick={() => setModal(null)}>Cancelar</Button>
            <Button onClick={guardar} icon={<Save size={14} />}>Guardar</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// ÓRDENES PAGE
// ═══════════════════════════════════════════════════════
function Ordenes({ user }) {
  const [ordenes, setOrdenes] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [repuestos, setRepuestos] = useState([]);
  const [lotes, setLotes] = useState([]);
  const [config, setConfig] = useState({});
  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [search, setSearch] = useState("");
  const [detalle, setDetalle] = useState(null);
  const [modalNueva, setModalNueva] = useState(false);
  const [modalAsignar, setModalAsignar] = useState(false);
  const [modalPago, setModalPago] = useState(false);
  const [busquedaRep, setBusquedaRep] = useState({ tipo:"", marca:"", modelo:"" });
  const [resultadosRep, setResultadosRep] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ cliente_id:"", marca:"", modelo:"", imei:"", falla:"", tecnico_id:"", mano_obra: 0, descuento: 0 });
  const [usuarios, setUsuarios] = useState([]);

  const load = async () => {
    const [o, c, r, l, cfg, u] = await Promise.all([
      DB.load("db_ordenes", []), DB.load("db_clientes", []),
      DB.load("db_repuestos", []), DB.load("db_lotes", []),
      DB.load("db_config", {}), DB.load("db_usuarios", [])
    ]);
    setOrdenes(o); setClientes(c.filter(x => !x.deleted_at));
    setRepuestos(r); setLotes(l); setConfig(cfg);
    setUsuarios(u.filter(x => x.activo && x.rol === "TEC"));
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const saveOrdenes = async (data) => { setOrdenes(data); await DB.save("db_ordenes", data); };
  const saveRepuestos = async (data) => { setRepuestos(data); await DB.save("db_repuestos", data); };

  const crearOrden = async () => {
    if (!form.cliente_id || !form.marca || !form.modelo) return;
    const cliente = clientes.find(c => String(c.id) === String(form.cliente_id));
    const prefijo = config.formato_codigo_orden || "ORD";
    const numero = genNumeroOrden(ordenes, prefijo);
    const nueva = {
      id: genId(), numero_orden: numero,
      cliente_id: form.cliente_id, cliente_nombre: cliente?.nombre || "",
      equipo_marca: form.marca, equipo_modelo: form.modelo,
      imei: form.imei || null, falla_reportada: form.falla || null,
      tecnico_id: form.tecnico_id || null,
      estado: "recibido", valor_mano_obra: parseFloat(form.mano_obra) || 0,
      descuento: parseFloat(form.descuento) || 0,
      repuestos_asignados: [], pagado: 0,
      created_by: user.id, created_at: now(), fecha_ingreso: now(), fecha_entrega: null,
      deleted_at: null
    };
    await saveOrdenes([...ordenes, nueva]);
    setModalNueva(false);
    setForm({ cliente_id:"", marca:"", modelo:"", imei:"", falla:"", tecnico_id:"", mano_obra: 0, descuento: 0 });
  };

  const avanzarEstado = async (orden) => {
    const idx = ESTADOS_ORDEN.indexOf(orden.estado);
    if (idx >= ESTADOS_ORDEN.length - 2) return;
    const nuevo = ESTADOS_ORDEN[idx + 1];
    const updated = ordenes.map(o => o.id === orden.id ? { ...o, estado: nuevo, ...(nuevo === "entregado" ? { fecha_entrega: now() } : {}) } : o);
    await saveOrdenes(updated);
    setDetalle(d => d && d.id === orden.id ? { ...d, estado: nuevo } : d);
  };

  const anularOrden = async (orden) => {
    const updated = ordenes.map(o => o.id === orden.id ? { ...o, estado: "anulado" } : o);
    // Liberar reservas
    const repsUpdated = repuestos.map(r => {
      const tiene = orden.repuestos_asignados?.some(ra => ra.repuesto_id === r.id && !ra.instalado);
      if (tiene) return { ...r, stock_reservado: Math.max(0, r.stock_reservado - 1), reservado_hasta: null, reservado_por: null };
      return r;
    });
    await saveOrdenes(updated);
    await saveRepuestos(repsUpdated);
    setDetalle(null);
  };

  const buscarRepuestos = () => {
    if (!busquedaRep.tipo && !busquedaRep.marca && !busquedaRep.modelo) { alert("Ingresa al menos un criterio de búsqueda"); return; }
    const mejor = seleccionarMejorRepuesto(busquedaRep.tipo, busquedaRep.marca, busquedaRep.modelo, repuestos, lotes, config);
    if (!mejor) { setResultadosRep([]); return; }
    const candidatos = repuestos
      .filter(r => !r.deleted_at &&
        (r.tipo.toLowerCase().includes(busquedaRep.tipo.toLowerCase()) || !busquedaRep.tipo) &&
        (r.marca.toLowerCase().includes(busquedaRep.marca.toLowerCase()) || !busquedaRep.marca) &&
        (r.modelo.toLowerCase().includes(busquedaRep.modelo.toLowerCase()) || !busquedaRep.modelo) &&
        (r.stock - r.stock_reservado) >= 1)
      .map(r => {
        const lote = lotes.find(l => l.id === r.lote_id);
        if (!lote) return null;
        const dias = Math.ceil((new Date(lote.fecha_compra).getTime() + 180 * 86400000 - Date.now()) / 86400000);
        return { ...r, lote, diasGarantia: dias };
      }).filter(Boolean)
      .sort((a, b) => {
        if (a.id === mejor.id) return -1;
        if (b.id === mejor.id) return 1;
        return b.diasGarantia - a.diasGarantia;
      });
    setResultadosRep(candidatos);
  };

  const asignarRepuesto = async (rep) => {
    if (!detalle) return;
    const horas = config.reserva_duracion_horas || 2;
    const hasta = new Date(Date.now() + horas * 3600000).toISOString();
    const factor = config.factor_instalacion || 1.5;
    const lote = lotes.find(l => l.id === rep.lote_id);
    const valorUnitario = (lote?.costo_unitario || 0) * factor;

    const repUpdated = repuestos.map(r => r.id === rep.id
      ? { ...r, stock_reservado: r.stock_reservado + 1, reservado_hasta: hasta, reservado_por: user.id }
      : r);
    const asignacion = { repuesto_id: rep.id, codigo: rep.codigo_interno, tipo: rep.tipo, marca: rep.marca, modelo: rep.modelo, cantidad: 1, valor_unitario: valorUnitario, instalado: false };
    const ordenUpdated = ordenes.map(o => o.id === detalle.id
      ? { ...o, repuestos_asignados: [...(o.repuestos_asignados || []), asignacion] }
      : o);
    await saveRepuestos(repUpdated);
    await saveOrdenes(ordenUpdated);
    setDetalle(d => d ? { ...d, repuestos_asignados: [...(d.repuestos_asignados || []), asignacion] } : d);
    setModalAsignar(false); setResultadosRep([]); setBusquedaRep({ tipo:"", marca:"", modelo:"" });
  };

  const instalarRepuesto = async (repId) => {
    const repuesto = repuestos.find(r => r.id === repId);
    if (!repuesto) return;
    const repsUp = repuestos.map(r => r.id === repId
      ? { ...r, stock: r.stock - 1, stock_reservado: Math.max(0, r.stock_reservado - 1), reservado_hasta: null, reservado_por: null }
      : r);
    const ordenUp = ordenes.map(o => o.id === detalle.id
      ? { ...o, repuestos_asignados: o.repuestos_asignados.map(ra => ra.repuesto_id === repId ? { ...ra, instalado: true } : ra) }
      : o);
    const kardex = await DB.load("db_kardex", []);
    const nuevoMov = { id: genId(), repuesto_id: repId, tipo: "salida", cantidad: 1, orden_id: detalle.id, usuario_id: user.id, motivo: `Instalación en orden ${detalle.numero_orden}`, created_at: now() };
    await DB.save("db_kardex", [...kardex, nuevoMov]);
    await saveRepuestos(repsUp); await saveOrdenes(ordenUp);
    setDetalle(d => d ? { ...d, repuestos_asignados: d.repuestos_asignados.map(ra => ra.repuesto_id === repId ? { ...ra, instalado: true } : ra) } : d);
  };

  const calcularTotal = (o) => {
    const repTotal = (o.repuestos_asignados || []).reduce((s, r) => s + r.valor_unitario * r.cantidad, 0);
    return (o.valor_mano_obra + repTotal) * (1 - (o.descuento || 0) / 100);
  };

  const filtered = ordenes.filter(o => !o.deleted_at &&
    (filtroEstado === "todos" || o.estado === filtroEstado) &&
    (o.numero_orden?.includes(search) || o.cliente_nombre?.toLowerCase().includes(search.toLowerCase()) || `${o.equipo_marca} ${o.equipo_modelo}`.toLowerCase().includes(search.toLowerCase()))
  );

  const PERMS = { ADM: true, CON: false, TEC: user.rol === "TEC", REC: true };
  const canCreate = ["ADM","REC"].includes(user.rol);

  const gDias = config.dias_garantia_verde || 45;
  const aDias = config.dias_garantia_amarillo || 15;

  return (
    <div>
      <PageHeader title="Órdenes de Reparación" subtitle={`${filtered.length} de ${ordenes.filter(o=>!o.deleted_at).length} órdenes`}
        actions={canCreate && <Button onClick={() => setModalNueva(true)} icon={<Plus size={15} />}>Nueva orden</Button>} />
      <Card>
        <div className="p-4 border-b border-slate-100 flex flex-wrap gap-3 items-center">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar orden, cliente, equipo..."
              className="pl-9 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm w-72 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div className="flex gap-1 flex-wrap">
            <button onClick={() => setFiltroEstado("todos")} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${filtroEstado === "todos" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>Todos</button>
            {ESTADOS_ORDEN.slice(0, -1).map(e => (
              <button key={e} onClick={() => setFiltroEstado(e)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${filtroEstado === e ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{ESTADO_LABELS[e]}</button>
            ))}
          </div>
        </div>
        <Table loading={loading} data={filtered} onRowClick={setDetalle} columns={[
          { key:"numero_orden", label:"N° Orden", render: v => <span className="font-mono text-xs font-bold text-indigo-700">{v}</span> },
          { key:"cliente_nombre", label:"Cliente" },
          { key:"equipo_marca", label:"Equipo", render: (v, r) => `${v} ${r.equipo_modelo}` },
          { key:"estado", label:"Estado", render: v => <Badge className={ESTADO_COLORS[v]}>{ESTADO_LABELS[v]}</Badge> },
          { key:"_total", label:"Total", render: (_, r) => { const t = calcularTotal(r); return t > 0 ? <span className="font-semibold">{fmt(t)}</span> : "—"; } },
          { key:"fecha_ingreso", label:"Ingreso", render: v => fmtDate(v) },
        ]} />
      </Card>

      {/* Detalle orden */}
      {detalle && (
        <Modal title={`Orden ${detalle.numero_orden}`} onClose={() => setDetalle(null)} size="lg">
          <div className="space-y-5">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge className={`${ESTADO_COLORS[detalle.estado]} text-sm px-3 py-1`}>{ESTADO_LABELS[detalle.estado]}</Badge>
              {!["anulado","entregado"].includes(detalle.estado) && (
                <Button size="sm" variant="success" onClick={() => avanzarEstado(detalle)} icon={<ChevronRight size={13} />}>
                  Avanzar a: {ESTADO_LABELS[ESTADOS_ORDEN[ESTADOS_ORDEN.indexOf(detalle.estado) + 1]]}
                </Button>
              )}
              {!["anulado","entregado"].includes(detalle.estado) && <Button size="sm" variant="danger" onClick={() => anularOrden(detalle)} icon={<XCircle size={13} />}>Anular</Button>}
              {!["anulado","entregado"].includes(detalle.estado) && <Button size="sm" variant="secondary" onClick={() => setModalAsignar(true)}>+ Asignar repuesto</Button>}
              {!["anulado"].includes(detalle.estado) && (
                <Button size="sm" variant="primary" onClick={() => setModalPago(true)} icon={<CreditCard size={13} />}>Registrar pago</Button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[["Cliente", detalle.cliente_nombre], ["Equipo", `${detalle.equipo_marca} ${detalle.equipo_modelo}`], ["IMEI", detalle.imei || "—"], ["Falla reportada", detalle.falla_reportada || "—"], ["Mano de obra", fmt(detalle.valor_mano_obra)], ["Total", fmt(calcularTotal(detalle))], ["Pagado", fmt(detalle.pagado || 0)], ["Saldo pendiente", fmt(calcularTotal(detalle) - (detalle.pagado || 0))]].map(([l, v]) => (
                <div key={l}><p className="text-xs text-slate-400 font-semibold uppercase">{l}</p><p className="font-semibold text-slate-800 mt-0.5">{v}</p></div>
              ))}
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Repuestos asignados</p>
              {(!detalle.repuestos_asignados || detalle.repuestos_asignados.length === 0)
                ? <p className="text-sm text-slate-400">Ninguno asignado.</p>
                : <div className="space-y-2">
                  {detalle.repuestos_asignados.map((ra, i) => (
                    <div key={i} className={`flex items-center justify-between rounded-xl px-3 py-2 text-sm ${ra.instalado ? "bg-emerald-50 border border-emerald-200" : "bg-slate-50 border border-slate-200"}`}>
                      <div>
                        <span className="font-mono font-bold text-xs text-slate-600">{ra.codigo}</span>
                        <span className="mx-2 text-slate-400">·</span>
                        <span>{ra.tipo} {ra.marca} {ra.modelo}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{fmt(ra.valor_unitario)}</span>
                        {ra.instalado ? <Badge className="bg-emerald-100 text-emerald-700"><Check size={10} />Instalado</Badge>
                          : <Button size="sm" variant="secondary" onClick={() => instalarRepuesto(ra.repuesto_id)}>Instalar</Button>}
                      </div>
                    </div>
                  ))}
                </div>
              }
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Flujo de estado</p>
              <div className="flex items-center gap-1 flex-wrap">
                {ESTADOS_ORDEN.slice(0, -1).map((e, i) => {
                  const cur = ESTADOS_ORDEN.indexOf(detalle.estado);
                  const done = i < cur, active = i === cur;
                  return (
                    <div key={e} className="flex items-center gap-1">
                      <div className={`px-2 py-1 rounded text-xs font-semibold ${active ? "bg-indigo-600 text-white" : done ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-400"}`}>
                        {done && <Check size={9} className="inline mr-0.5" />}{ESTADO_LABELS[e]}
                      </div>
                      {i < ESTADOS_ORDEN.length - 2 && <ChevronRight size={11} className="text-slate-300" />}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </Modal>
      )}

      {modalPago && detalle && (
        <ModalPago orden={detalle} user={user} onClose={() => setModalPago(false)}
          onPaid={(nuevoPagado) => {
            setDetalle(d => d ? { ...d, pagado: nuevoPagado } : d);
            setOrdenes(prev => prev.map(o => o.id === detalle.id ? { ...o, pagado: nuevoPagado } : o));
          }} />
      )}

      {/* Asignar repuesto con FEFO+ */}
      {modalAsignar && (
        <Modal title="Asignar repuesto (FEFO+ activo)" onClose={() => { setModalAsignar(false); setResultadosRep([]); setBusquedaRep({ tipo:"", marca:"", modelo:"" }); }} size="xl">
          <div className="mb-4 p-3 bg-indigo-50 border border-indigo-200 rounded-xl text-xs text-indigo-700 flex items-start gap-2">
            <Zap size={13} className="mt-0.5 flex-shrink-0" />
            Algoritmo activo: <strong>{config.algoritmo_asignacion || "fefo_costo"}</strong> — Prioriza repuestos según garantía del proveedor y costo de reposición.
          </div>
          <div className="grid grid-cols-3 gap-3 mb-4">
            <Input label="Tipo" value={busquedaRep.tipo} onChange={v => setBusquedaRep(p => ({...p, tipo: v}))} placeholder="Pantalla, Batería..." />
            <Input label="Marca" value={busquedaRep.marca} onChange={v => setBusquedaRep(p => ({...p, marca: v}))} placeholder="Samsung, iPhone..." />
            <Input label="Modelo" value={busquedaRep.modelo} onChange={v => setBusquedaRep(p => ({...p, modelo: v}))} placeholder="Galaxy S23..." />
          </div>
          <Button onClick={buscarRepuestos} icon={<Search size={14} />} className="mb-4">Buscar repuestos compatibles</Button>
          {resultadosRep.length === 0
            ? <p className="text-sm text-slate-400 text-center py-6">Ingresa criterios y busca para ver resultados.</p>
            : <Table data={resultadosRep} columns={[
              { key:"codigo_interno", label:"Código", render: v => <span className="font-mono text-xs font-bold text-indigo-700">{v}</span> },
              { key:"tipo", label:"Tipo" }, { key:"marca", label:"Marca" }, { key:"modelo", label:"Modelo" },
              { key:"_disp", label:"Stock disp.", render: (_, r) => <span className="font-bold text-emerald-700">{r.stock - r.stock_reservado}</span> },
              { key:"precio_venta", label:"Precio venta", render: v => fmt(v) },
              { key:"diasGarantia", label:"Garantía prov.", render: v => {
                if (v > gDias) return <Badge className="bg-emerald-100 text-emerald-700"><Check size={9} />{v} días</Badge>;
                if (v > aDias) return <Badge className="bg-amber-100 text-amber-700"><AlertTriangle size={9} />{v} días</Badge>;
                if (v > 0) return <Badge className="bg-orange-100 text-orange-700"><AlertTriangle size={9} />{v} días</Badge>;
                return <Badge className="bg-red-100 text-red-700"><X size={9} />Vencida</Badge>;
              }},
              { key:"score", label:"Score FEFO+", render: v => v != null ? <span className="font-mono text-xs font-bold text-slate-600">{Number(v).toFixed(3)}</span> : "—" },
              { key:"_accion", label:"", render: (_, r) => <Button size="sm" onClick={() => asignarRepuesto(r)}>Asignar</Button> }
            ]} />
          }
        </Modal>
      )}

      {/* Nueva orden */}
      {modalNueva && (
        <Modal title="Nueva orden de reparación" onClose={() => setModalNueva(false)}>
          <div className="grid grid-cols-2 gap-4">
            <Select label="Cliente" value={form.cliente_id} onChange={v => setForm(p=>({...p, cliente_id: v}))} className="col-span-2"
              options={[{value:"",label:"— Seleccionar cliente —"}, ...clientes.map(c => ({value: String(c.id), label: `${c.nombre} · ${c.telefono}`}))]} />
            <Input label="Marca del equipo" value={form.marca} onChange={v => setForm(p=>({...p, marca: v}))} placeholder="Samsung, iPhone..." required />
            <Input label="Modelo" value={form.modelo} onChange={v => setForm(p=>({...p, modelo: v}))} placeholder="Galaxy S23..." required />
            <Input label="IMEI (opcional)" value={form.imei} onChange={v => setForm(p=>({...p, imei: v}))} hint="14-16 dígitos" className="col-span-2" />
            <Select label="Técnico asignado" value={form.tecnico_id} onChange={v => setForm(p=>({...p, tecnico_id: v}))} className="col-span-2"
              options={[{value:"",label:"— Sin asignar —"}, ...usuarios.map(u => ({value: String(u.id), label: u.nombre}))]} />
            <Input label="Mano de obra ($)" value={form.mano_obra} onChange={v => setForm(p=>({...p, mano_obra: v}))} type="number" />
            <Input label="Descuento (%)" value={form.descuento} onChange={v => setForm(p=>({...p, descuento: v}))} type="number" hint="0-100" />
            <Textarea label="Falla reportada" value={form.falla} onChange={v => setForm(p=>({...p, falla: v}))} className="col-span-2" placeholder="Describa la falla..." />
          </div>
          <div className="flex justify-end gap-2 mt-6">
            <Button variant="secondary" onClick={() => setModalNueva(false)}>Cancelar</Button>
            <Button onClick={crearOrden} disabled={!form.cliente_id || !form.marca || !form.modelo} icon={<Plus size={14} />}>Crear orden</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// INVENTARIO PAGE
// ═══════════════════════════════════════════════════════
function Inventario({ user }) {
  const [repuestos, setRepuestos] = useState([]);
  const [lotes, setLotes] = useState([]);
  const [proveedores, setProveedores] = useState([]);
  const [config, setConfig] = useState({});
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalRep, setModalRep] = useState(null);
  const [modalLote, setModalLote] = useState(false);
  const [formRep, setFormRep] = useState({ tipo:"", marca:"", modelo:"", calidad:"original", ubicacion:"", precio_venta: 0, lote_id:"" });
  const [formLote, setFormLote] = useState({ referencia:"", proveedor_id:"", fecha_compra: hoy(), factura:"", cantidad: 1, costo_unitario: 0 });

  const load = async () => {
    const [r, l, p, cfg] = await Promise.all([DB.load("db_repuestos",[]), DB.load("db_lotes",[]), DB.load("db_proveedores",[]), DB.load("db_config",{})]);
    setRepuestos(r); setLotes(l); setProveedores(p); setConfig(cfg); setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const saveReps = async (d) => { setRepuestos(d); await DB.save("db_repuestos", d); };
  const saveLotes = async (d) => { setLotes(d); await DB.save("db_lotes", d); };

  const agregarRepuesto = async () => {
    if (!formRep.tipo || !formRep.marca || !formRep.modelo) return;
    const prefijo = config.formato_codigo_repuesto || "RQ";
    const codigo = genCodigoRepuesto(repuestos, prefijo);
    const nuevo = { id: genId(), codigo_interno: codigo, tipo: formRep.tipo, marca: formRep.marca, modelo: formRep.modelo, calidad: formRep.calidad, ubicacion: formRep.ubicacion, precio_venta: parseFloat(formRep.precio_venta) || 0, lote_id: parseInt(formRep.lote_id) || null, stock: 0, stock_reservado: 0, reservado_hasta: null, reservado_por: null, deleted_at: null, created_at: now() };
    const kardex = await DB.load("db_kardex", []);
    await saveReps([...repuestos, nuevo]);
    setModalRep(null);
  };

  const agregarLote = async () => {
    if (!formLote.referencia || formLote.costo_unitario <= 0) return;
    const nuevo = { id: genId(), referencia: formLote.referencia, proveedor_id: parseInt(formLote.proveedor_id) || null, fecha_compra: formLote.fecha_compra, factura: formLote.factura, cantidad: parseInt(formLote.cantidad), costo_unitario: parseFloat(formLote.costo_unitario), created_at: now() };
    await saveLotes([...lotes, nuevo]);
    setModalLote(false);
    setFormLote({ referencia:"", proveedor_id:"", fecha_compra: hoy(), factura:"", cantidad: 1, costo_unitario: 0 });
  };

  const filtered = repuestos.filter(r => !r.deleted_at && (
    r.codigo_interno.toLowerCase().includes(search.toLowerCase()) ||
    r.tipo.toLowerCase().includes(search.toLowerCase()) ||
    r.marca.toLowerCase().includes(search.toLowerCase()) ||
    r.modelo.toLowerCase().includes(search.toLowerCase())
  ));

  const minGlobal = config.stock_minimo_global || 2;
  const canEdit = user.rol === "ADM";

  return (
    <div>
      <PageHeader title="Inventario de Repuestos" subtitle={`${filtered.length} repuestos activos · Factor instalación: ×${config.factor_instalacion || 1.5}`}
        actions={<>
          {canEdit && <Button variant="secondary" onClick={() => setModalLote(true)} icon={<Tag size={14} />} size="sm">Nuevo lote</Button>}
          {canEdit && <Button onClick={() => { setFormRep({ tipo:"", marca:"", modelo:"", calidad:"original", ubicacion:"", precio_venta: 0, lote_id:"" }); setModalRep("nuevo"); }} icon={<Plus size={15} />}>Nuevo repuesto</Button>}
        </>} />
      <Card>
        <div className="p-4 border-b border-slate-100">
          <div className="relative max-w-sm">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar código, tipo, marca, modelo..."
              className="pl-9 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm w-full focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
        </div>
        <Table loading={loading} data={filtered} columns={[
          { key:"codigo_interno", label:"Código", render: v => <span className="font-mono text-xs font-bold text-indigo-700">{v}</span> },
          { key:"tipo", label:"Tipo" }, { key:"marca", label:"Marca" }, { key:"modelo", label:"Modelo" },
          { key:"calidad", label:"Calidad", render: v => <Badge className={CALIDAD_COLORS[v] || "bg-slate-100 text-slate-600"}>{v}</Badge> },
          { key:"stock", label:"Stock", render: v => <span className="font-bold tabular-nums">{v}</span> },
          { key:"stock_reservado", label:"Reservado", render: v => <span className="text-amber-600 font-semibold tabular-nums">{v}</span> },
          { key:"_disp", label:"Disponible", render: (_, r) => {
            const d = r.stock - r.stock_reservado;
            return <span className={`font-bold tabular-nums ${d <= minGlobal ? "text-red-600" : "text-emerald-600"}`}>{d}</span>;
          }},
          { key:"precio_venta", label:"Precio venta", render: v => <span className="font-semibold text-indigo-700">{fmt(v)}</span> },
          { key:"ubicacion", label:"Ubicación", render: v => v ? <Badge className="bg-slate-100 text-slate-600 font-mono">{v}</Badge> : "—" },
          { key:"_lote", label:"Lote", render: (_, r) => {
            const l = lotes.find(x => x.id === r.lote_id);
            return l ? <span className="text-xs font-mono text-slate-500">{l.referencia}</span> : "—";
          }},
        ]} />
      </Card>

      {modalRep === "nuevo" && (
        <Modal title="Nuevo repuesto" onClose={() => setModalRep(null)}>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Tipo" value={formRep.tipo} onChange={v => setFormRep(p=>({...p, tipo: v}))} placeholder="Pantalla, Batería..." required className="col-span-2" />
            <Input label="Marca" value={formRep.marca} onChange={v => setFormRep(p=>({...p, marca: v}))} required />
            <Input label="Modelo" value={formRep.modelo} onChange={v => setFormRep(p=>({...p, modelo: v}))} required />
            <Select label="Calidad" value={formRep.calidad} onChange={v => setFormRep(p=>({...p, calidad: v}))}
              options={[{value:"original",label:"Original"},{value:"compatible",label:"Compatible"},{value:"remanufacturado",label:"Remanufacturado"}]} />
            <Input label="Ubicación física" value={formRep.ubicacion} onChange={v => setFormRep(p=>({...p, ubicacion: v}))} placeholder="A-01, B-03..." />
            <Input label="Precio de venta ($)" value={formRep.precio_venta} onChange={v => setFormRep(p=>({...p, precio_venta: v}))} type="number" />
            <Select label="Lote asociado" value={formRep.lote_id} onChange={v => setFormRep(p=>({...p, lote_id: v}))}
              options={[{value:"",label:"— Sin lote —"}, ...lotes.map(l => ({value: String(l.id), label: `${l.referencia} · $${l.costo_unitario.toLocaleString()}`}))]} />
          </div>
          <div className="flex justify-end gap-2 mt-6">
            <Button variant="secondary" onClick={() => setModalRep(null)}>Cancelar</Button>
            <Button onClick={agregarRepuesto} icon={<Plus size={14} />}>Registrar</Button>
          </div>
        </Modal>
      )}

      {modalLote && (
        <Modal title="Nuevo lote de compra" onClose={() => setModalLote(false)}>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Referencia del lote" value={formLote.referencia} onChange={v => setFormLote(p=>({...p, referencia: v}))} required className="col-span-2" placeholder="LOTE-2026-004" />
            <Select label="Proveedor" value={formLote.proveedor_id} onChange={v => setFormLote(p=>({...p, proveedor_id: v}))}
              options={[{value:"",label:"— Seleccionar —"}, ...proveedores.map(p => ({value: String(p.id), label: p.nombre}))]} />
            <Input label="Fecha de compra" value={formLote.fecha_compra} onChange={v => setFormLote(p=>({...p, fecha_compra: v}))} type="date" />
            <Input label="N° Factura" value={formLote.factura} onChange={v => setFormLote(p=>({...p, factura: v}))} placeholder="F-001" />
            <Input label="Cantidad" value={formLote.cantidad} onChange={v => setFormLote(p=>({...p, cantidad: v}))} type="number" />
            <Input label="Costo unitario ($)" value={formLote.costo_unitario} onChange={v => setFormLote(p=>({...p, costo_unitario: v}))} type="number" className="col-span-2" />
          </div>
          <div className="mt-3 text-xs text-slate-500 bg-slate-50 rounded-xl p-3">
            Precio venta sugerido: <strong>{fmt(parseFloat(formLote.costo_unitario || 0) * (config.factor_instalacion || 1.5))}</strong> (costo × factor {config.factor_instalacion || 1.5})
          </div>
          <div className="flex justify-end gap-2 mt-6">
            <Button variant="secondary" onClick={() => setModalLote(false)}>Cancelar</Button>
            <Button onClick={agregarLote} icon={<Tag size={14} />}>Registrar lote</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// KARDEX PAGE
// ═══════════════════════════════════════════════════════
function Kardex({ user }) {
  const [movs, setMovs] = useState([]);
  const [repuestos, setRepuestos] = useState([]);
  const [filtro, setFiltro] = useState("todos");
  const [loading, setLoading] = useState(true);
  const [modalAjuste, setModalAjuste] = useState(false);
  const [formAjuste, setFormAjuste] = useState({ repuesto_id:"", tipo:"ajuste_entrada", cantidad: 1, motivo:"" });

  const load = async () => {
    const [k, r] = await Promise.all([DB.load("db_kardex",[]), DB.load("db_repuestos",[])]);
    setMovs([...k].sort((a,b) => b.id - a.id)); setRepuestos(r.filter(x => !x.deleted_at)); setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const registrarAjuste = async () => {
    if (!formAjuste.repuesto_id || !formAjuste.motivo.trim() || formAjuste.cantidad <= 0) return;
    const repId = parseInt(formAjuste.repuesto_id);
    const cantidad = parseInt(formAjuste.cantidad);
    const nuevoMov = { id: genId(), repuesto_id: repId, tipo: formAjuste.tipo, cantidad, orden_id: null, usuario_id: user.id, motivo: formAjuste.motivo, created_at: now() };
    const kardex = await DB.load("db_kardex", []);
    await DB.save("db_kardex", [...kardex, nuevoMov]);
    // Actualizar stock
    const reps = await DB.load("db_repuestos", []);
    const delta = formAjuste.tipo === "ajuste_entrada" ? cantidad : -cantidad;
    const repsUp = reps.map(r => r.id === repId ? { ...r, stock: Math.max(0, r.stock + delta) } : r);
    await DB.save("db_repuestos", repsUp);
    setModalAjuste(false);
    setFormAjuste({ repuesto_id:"", tipo:"ajuste_entrada", cantidad: 1, motivo:"" });
    load();
  };

  const filtered = filtro === "todos" ? movs : movs.filter(m => m.tipo === filtro);

  const getRep = (id) => repuestos.find(r => r.id === id);
  const canAjustar = user.rol === "ADM";

  return (
    <div>
      <PageHeader title="Kardex de Inventario" subtitle="Registros inmutables · Fuente de verdad del stock"
        actions={canAjustar && <Button onClick={() => setModalAjuste(true)} variant="warning" icon={<Activity size={14} />}>Registrar ajuste</Button>} />
      <Card className="mb-4 p-4 border-amber-200 bg-amber-50/50">
        <div className="flex items-center gap-2 text-amber-700 text-sm"><Shield size={14} /><span><strong>Kardex inmutable:</strong> Los movimientos no se pueden eliminar ni modificar. Para corregir errores use ajuste_entrada o ajuste_salida con motivo.</span></div>
      </Card>
      <Card>
        <div className="p-4 border-b border-slate-100 flex gap-2 flex-wrap">
          {["todos","entrada","salida","ajuste_entrada","ajuste_salida","perdida"].map(t => (
            <button key={t} onClick={() => setFiltro(t)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${filtro === t ? "bg-indigo-600 text-white" : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
              {t === "todos" ? "Todos" : KARDEX_LABELS[t]}
            </button>
          ))}
        </div>
        <Table loading={loading} data={filtered} columns={[
          { key:"tipo", label:"Tipo", render: v => <Badge className={KARDEX_COLORS[v]}>{KARDEX_LABELS[v]}</Badge> },
          { key:"repuesto_id", label:"Repuesto", render: v => { const r = getRep(v); return r ? <span className="font-mono text-xs font-bold text-slate-700">{r.codigo_interno} <span className="font-normal text-slate-500">{r.tipo} {r.marca} {r.modelo}</span></span> : `ID:${v}`; }},
          { key:"cantidad", label:"Cantidad", render: (v, r) => <span className={`font-bold tabular-nums ${["entrada","ajuste_entrada"].includes(r.tipo) ? "text-emerald-600" : "text-red-600"}`}>{["entrada","ajuste_entrada"].includes(r.tipo) ? "+" : "−"}{v}</span> },
          { key:"motivo", label:"Motivo" },
          { key:"orden_id", label:"Orden", render: v => v ? <span className="font-mono text-xs text-indigo-600">#{v}</span> : "—" },
          { key:"created_at", label:"Fecha y hora", render: v => <span className="text-xs text-slate-500">{new Date(v).toLocaleString("es-CO")}</span> },
        ]} />
      </Card>

      {modalAjuste && (
        <Modal title="Registrar ajuste de inventario" onClose={() => setModalAjuste(false)}>
          <div className="space-y-4">
            <Select label="Repuesto" value={formAjuste.repuesto_id} onChange={v => setFormAjuste(p=>({...p, repuesto_id: v}))}
              options={[{value:"",label:"— Seleccionar repuesto —"}, ...repuestos.map(r => ({value: String(r.id), label: `${r.codigo_interno} - ${r.tipo} ${r.marca} ${r.modelo} (stock: ${r.stock})`}))]} />
            <Select label="Tipo de ajuste" value={formAjuste.tipo} onChange={v => setFormAjuste(p=>({...p, tipo: v}))}
              options={[{value:"ajuste_entrada",label:"Ajuste entrada (+)"},{value:"ajuste_salida",label:"Ajuste salida (−)"},{value:"perdida",label:"Pérdida / Extravío"}]} />
            <Input label="Cantidad" value={formAjuste.cantidad} onChange={v => setFormAjuste(p=>({...p, cantidad: v}))} type="number" hint="Siempre positiva" />
            <Input label="Motivo (obligatorio)" value={formAjuste.motivo} onChange={v => setFormAjuste(p=>({...p, motivo: v}))} placeholder="Ej: Conteo físico, error de ingreso, extravío..." required />
          </div>
          <div className="flex justify-end gap-2 mt-6">
            <Button variant="secondary" onClick={() => setModalAjuste(false)}>Cancelar</Button>
            <Button onClick={registrarAjuste} icon={<Check size={14} />}>Registrar</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// CAJA PAGE
// ═══════════════════════════════════════════════════════
function Caja({ user }) {
  const [caja, setCaja] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalEgreso, setModalEgreso] = useState(false);
  const [modalApertura, setModalApertura] = useState(false);
  const [formEgreso, setFormEgreso] = useState({ concepto:"", monto: 0, metodo:"efectivo" });
  const [formApertura, setFormApertura] = useState({ saldo_inicial: 500000 });

  const load = async () => { const d = await DB.load("db_caja", null); setCaja(d); setLoading(false); };
  useEffect(() => { load(); }, []);
  const saveCaja = async (d) => { setCaja(d); await DB.save("db_caja", d); };

  const abrirCaja = async () => {
    const nueva = { fecha: hoy(), saldo_inicial: parseFloat(formApertura.saldo_inicial) || 0, abierta: true, abierta_por: user.id, movimientos: [] };
    await saveCaja(nueva); setModalApertura(false);
  };

  const registrarEgreso = async () => {
    if (!formEgreso.concepto.trim() || formEgreso.monto <= 0) return;
    const mov = { id: genId(), tipo:"egreso", monto: parseFloat(formEgreso.monto), concepto: formEgreso.concepto, metodo: formEgreso.metodo, usuario_id: user.id, hora: new Date().toLocaleTimeString("es-CO"), fecha: now() };
    await saveCaja({ ...caja, movimientos: [...(caja.movimientos||[]), mov] });
    setModalEgreso(false); setFormEgreso({ concepto:"", monto: 0, metodo:"efectivo" });
  };

  const cerrarCaja = async () => {
    if (!window.confirm("¿Confirmar cierre de caja? Esta operación no puede revertirse.")) return;
    await saveCaja({ ...caja, abierta: false, fecha_cierre: now() });
  };

  if (loading) return <div className="flex items-center justify-center h-64"><RefreshCw size={24} className="animate-spin text-slate-400" /></div>;

  if (!caja || caja.fecha !== hoy()) {
    return (
      <div>
        <PageHeader title="Caja" subtitle={`Hoy: ${hoy()}`} />
        <Card className="p-10 text-center">
          <DollarSign size={40} className="mx-auto text-slate-300 mb-4" />
          <h3 className="font-bold text-slate-700 text-lg mb-2">No hay caja abierta para hoy</h3>
          <p className="text-slate-500 text-sm mb-6">Debe abrir la caja para registrar movimientos del día.</p>
          {["ADM","CON"].includes(user.rol) && <Button onClick={() => setModalApertura(true)} icon={<Lock size={14} />}>Abrir caja del día</Button>}
        </Card>
        {modalApertura && (
          <Modal title="Abrir caja" onClose={() => setModalApertura(false)} size="sm">
            <Input label="Saldo inicial ($)" value={formApertura.saldo_inicial} onChange={v => setFormApertura({saldo_inicial: v})} type="number" />
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="secondary" onClick={() => setModalApertura(false)}>Cancelar</Button>
              <Button onClick={abrirCaja} variant="success">Abrir caja</Button>
            </div>
          </Modal>
        )}
      </div>
    );
  }

  const movs = caja.movimientos || [];
  const ingresos = movs.filter(m => m.tipo === "ingreso").reduce((s, m) => s + m.monto, 0);
  const egresos = movs.filter(m => m.tipo === "egreso").reduce((s, m) => s + m.monto, 0);
  const saldo = caja.saldo_inicial + ingresos - egresos;

  return (
    <div>
      <PageHeader title="Caja" subtitle={`${caja.fecha} · ${caja.abierta ? "🟢 Abierta" : "🔴 Cerrada"}`}
        actions={caja.abierta && ["ADM","CON"].includes(user.rol) && <>
          <Button variant="secondary" onClick={() => setModalEgreso(true)} icon={<TrendingDown size={14} />} size="sm">Registrar egreso</Button>
          <Button variant="danger" onClick={cerrarCaja} icon={<Lock size={14} />} size="sm">Cerrar caja</Button>
        </>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KpiCard title="Saldo apertura" value={fmt(caja.saldo_inicial)} icon={Banknote} color="indigo" />
        <KpiCard title="Ingresos del día" value={fmt(ingresos)} icon={TrendingUp} color="green" />
        <KpiCard title="Egresos del día" value={fmt(egresos)} icon={TrendingDown} color="red" />
        <KpiCard title="Saldo actual" value={fmt(saldo)} icon={DollarSign} color={saldo >= caja.saldo_inicial ? "green" : "amber"} />
      </div>
      <Card>
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="font-bold text-slate-700">Movimientos del día</h3>
          <p className="text-xs text-slate-400 mt-0.5">Fuente de verdad contable · Registros inmutables</p>
        </div>
        <Table data={[...movs].reverse()} columns={[
          { key:"hora", label:"Hora" },
          { key:"tipo", label:"Tipo", render: v => <Badge className={v === "ingreso" ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}>{v === "ingreso" ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}{v}</Badge> },
          { key:"monto", label:"Monto", render: (v, r) => <span className={`font-bold text-base tabular-nums ${r.tipo === "ingreso" ? "text-emerald-700" : "text-red-700"}`}>{r.tipo === "ingreso" ? "+" : "−"}{fmt(v)}</span> },
          { key:"concepto", label:"Concepto" },
          { key:"metodo", label:"Método", render: v => <Badge className="bg-slate-100 text-slate-600 capitalize">{v}</Badge> },
        ]} />
        <div className="px-6 py-4 border-t border-slate-100 flex justify-between items-center">
          <span className="text-sm text-slate-500">Saldo final proyectado</span>
          <span className={`text-xl font-black tabular-nums ${saldo >= 0 ? "text-emerald-700" : "text-red-700"}`}>{fmt(saldo)}</span>
        </div>
      </Card>
      {modalEgreso && (
        <Modal title="Registrar egreso de caja" onClose={() => setModalEgreso(false)} size="sm">
          <div className="space-y-4">
            <Input label="Concepto" value={formEgreso.concepto} onChange={v => setFormEgreso(p=>({...p, concepto: v}))} placeholder="Compra repuestos, gasto operativo..." required />
            <Input label="Monto ($)" value={formEgreso.monto} onChange={v => setFormEgreso(p=>({...p, monto: v}))} type="number" required />
            <Select label="Método" value={formEgreso.metodo} onChange={v => setFormEgreso(p=>({...p, metodo: v}))}
              options={[{value:"efectivo",label:"Efectivo"},{value:"transferencia",label:"Transferencia"},{value:"tarjeta",label:"Tarjeta"},{value:"otros",label:"Otros"}]} />
          </div>
          <div className="flex justify-end gap-2 mt-6">
            <Button variant="secondary" onClick={() => setModalEgreso(false)}>Cancelar</Button>
            <Button variant="danger" onClick={registrarEgreso} icon={<TrendingDown size={14} />}>Registrar egreso</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// REPORTES PAGE
// ═══════════════════════════════════════════════════════
function Reportes({ user }) {
  const [tab, setTab] = useState("financiero");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [ordenes, repuestos, caja, clientes] = await Promise.all([DB.load("db_ordenes",[]), DB.load("db_repuestos",[]), DB.load("db_caja",{}), DB.load("db_clientes",[])]);
      const movs = caja.movimientos || [];
      const ingresos = movs.filter(m => m.tipo === "ingreso").reduce((s, m) => s + m.monto, 0);
      const egresos = movs.filter(m => m.tipo === "egreso").reduce((s, m) => s + m.monto, 0);
      const entregadas = ordenes.filter(o => o.estado === "entregado");
      const activas = ordenes.filter(o => !["entregado","anulado"].includes(o.estado));
      const topReps = repuestos.filter(r => !r.deleted_at).sort((a, b) => (b.stock === a.stock ? b.precio_venta - a.precio_venta : a.stock - b.stock)).slice(0, 5);
      setData({ ingresos, egresos, entregadas: entregadas.length, activas: activas.length, anuladas: ordenes.filter(o => o.estado === "anulado").length, totalOrdenes: ordenes.length, topReps, clientes: clientes.filter(c => !c.deleted_at).length });
      setLoading(false);
    })();
  }, []);

  const tabs = [
    { id: "financiero", label: "Financiero", icon: DollarSign, show: ["ADM","CON","AUD"].includes(user.rol) },
    { id: "operativo", label: "Operativo", icon: Activity, show: true },
    { id: "inventario", label: "Inventario", icon: Package, show: true },
  ].filter(t => t.show);

  if (loading) return <div className="flex items-center justify-center h-64"><RefreshCw size={24} className="animate-spin text-slate-400" /></div>;

  return (
    <div>
      <PageHeader title="Reportes" subtitle={`Datos al ${new Date().toLocaleDateString("es-CO")}`}
        actions={<Button variant="secondary" onClick={async () => {
          const [o, r, c] = await Promise.all([DB.load("db_ordenes",[]), DB.load("db_repuestos",[]), DB.load("db_clientes",[])]);
          if (tab === "operativo") exportCSV(o, [{key:"numero_orden",label:"Orden"},{key:"cliente_nombre",label:"Cliente"},{key:"equipo_marca",label:"Marca"},{key:"equipo_modelo",label:"Modelo"},{key:"estado",label:"Estado"},{key:"fecha_ingreso",label:"Fecha ingreso"}], "ordenes");
          else if (tab === "inventario") exportCSV(r.filter(x=>!x.deleted_at), [{key:"codigo_interno",label:"Código"},{key:"tipo",label:"Tipo"},{key:"marca",label:"Marca"},{key:"modelo",label:"Modelo"},{key:"stock",label:"Stock"},{key:"precio_venta",label:"Precio venta"}], "inventario");
          else exportCSV(c.filter(x=>!x.deleted_at), [{key:"nombre",label:"Nombre"},{key:"telefono",label:"Teléfono"},{key:"email",label:"Email"},{key:"ciudad",label:"Ciudad"}], "clientes");
        }} icon={<Download size={14} />} size="sm">Exportar CSV</Button>} />
      <div className="flex gap-1 mb-6 bg-slate-100 p-1 rounded-2xl w-fit">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${tab === t.id ? "bg-white shadow-sm text-indigo-700" : "text-slate-600 hover:text-slate-900"}`}>
            <t.icon size={14} />{t.label}
          </button>
        ))}
      </div>

      {tab === "financiero" && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <KpiCard title="Ingresos registrados" value={fmt(data.ingresos)} icon={TrendingUp} color="green" />
            <KpiCard title="Egresos del día" value={fmt(data.egresos)} icon={TrendingDown} color="red" />
            <KpiCard title="Flujo neto" value={fmt(data.ingresos - data.egresos)} icon={DollarSign} color={data.ingresos >= data.egresos ? "green" : "red"} />
          </div>
          <Card className="p-5">
            <h3 className="font-bold text-slate-700 mb-4 text-sm uppercase tracking-wide">Distribución de ingresos</h3>
            <div className="relative h-6 bg-slate-100 rounded-full overflow-hidden">
              <div className="absolute top-0 left-0 h-full bg-gradient-to-r from-indigo-500 to-indigo-400 rounded-full transition-all"
                style={{ width: `${data.ingresos + data.egresos > 0 ? (data.ingresos / (data.ingresos + data.egresos)) * 100 : 0}%` }} />
            </div>
            <div className="flex justify-between text-xs text-slate-500 mt-2">
              <span>Ingresos: {fmt(data.ingresos)}</span>
              <span>Egresos: {fmt(data.egresos)}</span>
            </div>
          </Card>
        </div>
      )}

      {tab === "operativo" && (
        <div className="space-y-4">
          <div className="grid grid-cols-4 gap-4">
            <KpiCard title="Total órdenes" value={data.totalOrdenes} icon={ClipboardList} color="indigo" />
            <KpiCard title="Entregadas" value={data.entregadas} icon={CheckCircle} color="green" />
            <KpiCard title="En proceso" value={data.activas} icon={Clock} color="amber" />
            <KpiCard title="Anuladas" value={data.anuladas} icon={XCircle} color="red" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <KpiCard title="Total clientes" value={data.clientes} icon={Users} color="violet" />
            <Card className="p-5">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Tasa de cierre</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {data.totalOrdenes > 0 ? Math.round((data.entregadas / data.totalOrdenes) * 100) : 0}%
              </p>
              <p className="text-xs text-slate-400 mt-0.5">Órdenes entregadas / total</p>
            </Card>
          </div>
        </div>
      )}

      {tab === "inventario" && (
        <Card className="p-5">
          <h3 className="font-bold text-slate-700 mb-4 text-sm uppercase tracking-wide">Top repuestos — Stock crítico</h3>
          {data.topReps.length === 0
            ? <p className="text-slate-400 text-center py-6">Sin repuestos registrados</p>
            : <div className="space-y-3">
              {data.topReps.map(r => (
                <div key={r.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-indigo-200 transition">
                  <div>
                    <p className="text-sm font-bold text-slate-800"><span className="font-mono text-xs text-indigo-600 mr-2">{r.codigo_interno}</span>{r.tipo} {r.marca} {r.modelo}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{r.ubicacion} · {fmt(r.precio_venta)}</p>
                  </div>
                  <div className="text-right">
                    <span className={`text-xl font-black tabular-nums ${(r.stock - r.stock_reservado) <= 2 ? "text-red-600" : "text-emerald-600"}`}>{r.stock - r.stock_reservado}</span>
                    <p className="text-xs text-slate-400">disponible</p>
                  </div>
                </div>
              ))}
            </div>
          }
        </Card>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// CONFIGURACIÓN PAGE
// ═══════════════════════════════════════════════════════
function Configuracion({ user }) {
  const [tab, setTab] = useState("taller");
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [taller, setTaller] = useState({});
  const [config, setConfig] = useState({});
  const [usuarios, setUsuarios] = useState([]);
  const [modalUser, setModalUser] = useState(null);
  const [formUser, setFormUser] = useState({ nombre:"", email:"", rol:"TEC", password:"" });

  const load = async () => {
    const [ct, cfg, u] = await Promise.all([DB.load("db_config_taller",{}), DB.load("db_config",{}), DB.load("db_usuarios",[])]);
    setTaller(ct); setConfig(cfg); setUsuarios(u); setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const guardar = async () => {
    await DB.save("db_config_taller", taller);
    await DB.save("db_config", config);
    setSaved(true); setTimeout(() => setSaved(false), 2500);
  };

  const crearUsuario = async () => {
    if (!formUser.nombre || !formUser.email || !formUser.password) return;
    const existe = usuarios.find(u => u.email === formUser.email);
    if (existe) { alert("El email ya está registrado."); return; }
    const nuevo = { id: genId(), nombre: formUser.nombre, email: formUser.email, password: formUser.password, rol: formUser.rol, activo: 1, intentos_login: 0, bloqueado_hasta: null, created_at: now() };
    const updated = [...usuarios, nuevo];
    await DB.save("db_usuarios", updated); setUsuarios(updated); setModalUser(null);
  };

  const toggleActivo = async (id) => {
    const admActivos = usuarios.filter(u => u.rol === "ADM" && u.activo === 1).length;
    const target = usuarios.find(u => u.id === id);
    if (target?.rol === "ADM" && target?.activo === 1 && admActivos <= 1) { alert("No se puede desactivar el único administrador."); return; }
    const updated = usuarios.map(u => u.id === id ? { ...u, activo: u.activo ? 0 : 1 } : u);
    await DB.save("db_usuarios", updated); setUsuarios(updated);
  };

  if (loading) return <div className="flex items-center justify-center h-64"><RefreshCw size={24} className="animate-spin text-slate-400" /></div>;

  const tabs = [
    { id:"taller", label:"Datos del Taller", icon: Building2 },
    { id:"operacion", label:"Operación", icon: Settings },
    { id:"algoritmo", label:"Algoritmo FEFO+", icon: Zap },
    { id:"seguridad", label:"Seguridad", icon: Shield },
    { id:"usuarios", label:"Usuarios", icon: Users },
  ];

  return (
    <div>
      <PageHeader title="Configuración" subtitle="Sólo ADM"
        actions={<>
          {saved && <div className="flex items-center gap-2 text-emerald-600 text-sm font-semibold"><CheckCircle size={15} />Guardado</div>}
          <Button onClick={guardar} icon={<Save size={14} />}>Guardar cambios</Button>
        </>} />
      <div className="flex gap-6">
        <div className="w-52 flex-shrink-0">
          <Card className="p-2">
            <nav className="space-y-0.5">
              {tabs.map(t => (
                <button key={t.id} onClick={() => setTab(t.id)} className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition ${tab === t.id ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100"}`}>
                  <t.icon size={15} />{t.label}
                </button>
              ))}
            </nav>
          </Card>
        </div>
        <div className="flex-1 min-w-0">
          {tab === "taller" && (
            <Card className="p-6">
              <h3 className="font-bold text-slate-800 mb-5">Datos del Taller</h3>
              <div className="grid grid-cols-2 gap-4">
                <Input label="Nombre del taller" value={taller.nombre_taller} onChange={v => setTaller(p=>({...p, nombre_taller: v}))} required className="col-span-2" />
                <Input label="NIT / RUT" value={taller.nit_rut} onChange={v => setTaller(p=>({...p, nit_rut: v}))} />
                <Input label="Propietario" value={taller.propietario} onChange={v => setTaller(p=>({...p, propietario: v}))} />
                <Input label="Dirección" value={taller.direccion} onChange={v => setTaller(p=>({...p, direccion: v}))} />
                <Input label="Ciudad" value={taller.ciudad} onChange={v => setTaller(p=>({...p, ciudad: v}))} />
                <Input label="Teléfono" value={taller.telefono} onChange={v => setTaller(p=>({...p, telefono: v}))} />
                <Input label="WhatsApp" value={taller.whatsapp} onChange={v => setTaller(p=>({...p, whatsapp: v}))} />
                <Input label="Email" value={taller.email} onChange={v => setTaller(p=>({...p, email: v}))} type="email" className="col-span-2" />
                <Input label="Slogan" value={taller.slogan} onChange={v => setTaller(p=>({...p, slogan: v}))} className="col-span-2" />
              </div>
            </Card>
          )}

          {tab === "operacion" && (
            <Card className="p-6">
              <h3 className="font-bold text-slate-800 mb-5">Parámetros Operativos</h3>
              <div className="grid grid-cols-2 gap-4">
                <Input label="Factor instalación (×)" value={config.factor_instalacion} onChange={v => setConfig(p=>({...p, factor_instalacion: parseFloat(v)}))} type="number" hint="Multiplica el costo del lote para el precio de venta" />
                <Input label="Stock mínimo global" value={config.stock_minimo_global} onChange={v => setConfig(p=>({...p, stock_minimo_global: parseInt(v)}))} type="number" hint="Alerta cuando el disponible cae por debajo" />
                <Input label="Plazo recogida (días)" value={config.plazo_recogida_dias} onChange={v => setConfig(p=>({...p, plazo_recogida_dias: parseInt(v)}))} type="number" />
                <Input label="Garantía taller (días)" value={config.garantia_taller_dias} onChange={v => setConfig(p=>({...p, garantia_taller_dias: parseInt(v)}))} type="number" />
                <Input label="Duración reserva (horas)" value={config.reserva_duracion_horas} onChange={v => setConfig(p=>({...p, reserva_duracion_horas: parseInt(v)}))} type="number" />
                <div />
                <Input label="Prefijo código repuesto" value={config.formato_codigo_repuesto} onChange={v => setConfig(p=>({...p, formato_codigo_repuesto: v}))} hint={`Ej: ${config.formato_codigo_repuesto || "RQ"} → ${config.formato_codigo_repuesto || "RQ"}000001`} />
                <Input label="Prefijo número de orden" value={config.formato_codigo_orden} onChange={v => setConfig(p=>({...p, formato_codigo_orden: v}))} hint={`Ej: ${config.formato_codigo_orden || "ORD"} → ${config.formato_codigo_orden || "ORD"}-20260502-00001`} />
              </div>
            </Card>
          )}

          {tab === "algoritmo" && (
            <Card className="p-6">
              <h3 className="font-bold text-slate-800 mb-1">Algoritmo FEFO+ de Asignación de Repuestos</h3>
              <p className="text-sm text-slate-500 mb-5">Selecciona cómo el sistema elige el mejor repuesto disponible al asignarlo a una orden.</p>
              <div className="grid grid-cols-2 gap-4">
                <Select label="Algoritmo de asignación" value={config.algoritmo_asignacion} onChange={v => setConfig(p=>({...p, algoritmo_asignacion: v}))} className="col-span-2"
                  options={[{value:"fefo",label:"FEFO puro — Primero el que vence antes"},{value:"fefo_costo",label:"FEFO + Costo — Combina vencimiento y costo de reposición"}]} />
                <Input label="Días garantía VERDE (>)" value={config.dias_garantia_verde} onChange={v => setConfig(p=>({...p, dias_garantia_verde: parseInt(v)}))} type="number" hint="Repuestos con más días → semáforo verde" />
                <Input label="Días garantía AMARILLO (>)" value={config.dias_garantia_amarillo} onChange={v => setConfig(p=>({...p, dias_garantia_amarillo: parseInt(v)}))} type="number" hint="Advertencia al asignar" />
                {config.algoritmo_asignacion === "fefo_costo" && <>
                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1.5">Peso: fecha de vencimiento ({Math.round((config.ponderacion_fecha || 0.7) * 100)}%)</label>
                    <input type="range" min="0" max="1" step="0.05" value={config.ponderacion_fecha || 0.7}
                      onChange={e => setConfig(p => ({ ...p, ponderacion_fecha: parseFloat(e.target.value), ponderacion_costo: Math.round((1 - parseFloat(e.target.value)) * 100) / 100 }))}
                      className="w-full accent-indigo-600" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1.5">Peso: costo de reposición ({Math.round((config.ponderacion_costo || 0.3) * 100)}%)</label>
                    <input type="range" min="0" max="1" step="0.05" value={config.ponderacion_costo || 0.3}
                      onChange={e => setConfig(p => ({ ...p, ponderacion_costo: parseFloat(e.target.value), ponderacion_fecha: Math.round((1 - parseFloat(e.target.value)) * 100) / 100 }))}
                      className="w-full accent-indigo-600" />
                  </div>
                </>}
                <div className="col-span-2 flex items-center gap-3">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" checked={config.permitir_asignacion_vencido || false} onChange={e => setConfig(p=>({...p, permitir_asignacion_vencido: e.target.checked}))} className="sr-only peer" />
                    <div className="w-10 h-6 bg-slate-200 peer-checked:bg-indigo-600 rounded-full transition-all after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-4"></div>
                  </label>
                  <span className="text-sm font-medium text-slate-700">Permitir asignar repuestos con garantía vencida (solo ADM)</span>
                </div>
              </div>
            </Card>
          )}

          {tab === "seguridad" && (
            <Card className="p-6">
              <h3 className="font-bold text-slate-800 mb-5">Seguridad de acceso</h3>
              <div className="grid grid-cols-2 gap-4">
                <Input label="Intentos máximos de login" value={config.intentos_maximos_login} onChange={v => setConfig(p=>({...p, intentos_maximos_login: parseInt(v)}))} type="number" hint="1–10 intentos" />
                <Input label="Tiempo de bloqueo (min)" value={config.tiempo_bloqueo_minutos} onChange={v => setConfig(p=>({...p, tiempo_bloqueo_minutos: parseInt(v)}))} type="number" hint="1–1440 minutos" />
              </div>
              <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2.5">
                <AlertTriangle size={15} className="text-amber-600 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-amber-700">Las contraseñas se almacenan en la base de datos local del navegador. Para uso en producción, implementar bcrypt y Electron con SQLite cifrado.</p>
              </div>
            </Card>
          )}

          {tab === "usuarios" && (
            <div>
              <div className="flex justify-end mb-4">
                <Button onClick={() => { setFormUser({ nombre:"", email:"", rol:"TEC", password:"" }); setModalUser("nuevo"); }} icon={<Plus size={14} />}>Crear usuario</Button>
              </div>
              <Card>
                <Table data={usuarios} columns={[
                  { key:"nombre", label:"Nombre" },
                  { key:"email", label:"Email" },
                  { key:"rol", label:"Rol", render: v => <Badge className={ROL_COLORS[v]}>{ROL_LABELS[v]}</Badge> },
                  { key:"activo", label:"Estado", render: v => v ? <Badge className="bg-emerald-100 text-emerald-700"><Check size={10} />Activo</Badge> : <Badge className="bg-slate-100 text-slate-500">Inactivo</Badge> },
                  { key:"_", label:"", render: (_, row) => (
                    <div className="flex gap-1">
                      <button onClick={() => toggleActivo(row.id)} className={`p-1.5 rounded-lg hover:bg-slate-100 transition ${row.activo ? "text-emerald-600" : "text-slate-400"}`}>{row.activo ? <Unlock size={13} /> : <Lock size={13} />}</button>
                    </div>
                  )}
                ]} />
              </Card>
              {modalUser === "nuevo" && (
                <Modal title="Crear usuario" onClose={() => setModalUser(null)} size="sm">
                  <div className="space-y-4">
                    <Input label="Nombre completo" value={formUser.nombre} onChange={v => setFormUser(p=>({...p, nombre: v}))} required />
                    <Input label="Correo electrónico" value={formUser.email} onChange={v => setFormUser(p=>({...p, email: v}))} type="email" required />
                    <Input label="Contraseña" value={formUser.password} onChange={v => setFormUser(p=>({...p, password: v}))} type="password" required hint="Mínimo 6 caracteres" />
                    <Select label="Rol" value={formUser.rol} onChange={v => setFormUser(p=>({...p, rol: v}))}
                      options={Object.entries(ROL_LABELS).map(([v,l]) => ({value: v, label: l}))} />
                    <div className="p-3 bg-blue-50 rounded-xl text-xs text-blue-700"><Info size={12} className="inline mr-1" />El usuario podrá iniciar sesión inmediatamente con estas credenciales.</div>
                  </div>
                  <div className="flex gap-2 mt-6">
                    <Button variant="secondary" className="flex-1 justify-center" onClick={() => setModalUser(null)}>Cancelar</Button>
                    <Button className="flex-1 justify-center" onClick={crearUsuario} icon={<Save size={14} />}>Crear usuario</Button>
                  </div>
                </Modal>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// PAGOS — Registrar pagos en órdenes y vincular a caja
// ═══════════════════════════════════════════════════════
function ModalPago({ orden, user, onClose, onPaid }) {
  const [monto, setMonto] = useState("");
  const [metodo, setMetodo] = useState("efectivo");
  const [notas, setNotas] = useState("");
  const [err, setErr] = useState("");

  const calcularTotal = (o) => {
    const repTotal = (o.repuestos_asignados || []).reduce((s, r) => s + r.valor_unitario * r.cantidad, 0);
    return (o.valor_mano_obra + repTotal) * (1 - (o.descuento || 0) / 100);
  };

  const total = calcularTotal(orden);
  const saldoPendiente = total - (orden.pagado || 0);

  const registrar = async () => {
    const m = parseFloat(monto);
    if (!m || m <= 0) { setErr("El monto debe ser mayor a 0."); return; }
    if (m > saldoPendiente + 0.01) { setErr(`El monto supera el saldo pendiente (${fmt(saldoPendiente)}).`); return; }

    const pago = { id: genId(), orden_id: orden.id, monto: m, metodo, notas, usuario_id: user.id, fecha: now() };

    // Guardar pago
    const pagos = await DB.load("db_pagos", []);
    await DB.save("db_pagos", [...pagos, pago]);

    // Actualizar pagado en orden
    const ordenes = await DB.load("db_ordenes", []);
    const nuevoPagado = (orden.pagado || 0) + m;
    const ordenesUp = ordenes.map(o => o.id === orden.id ? { ...o, pagado: nuevoPagado } : o);
    await DB.save("db_ordenes", ordenesUp);

    // Registrar en caja si está abierta y es efectivo/tarjeta/transferencia
    const caja = await DB.load("db_caja", null);
    if (caja && caja.abierta && caja.fecha === hoy()) {
      const mov = {
        id: genId(), tipo: "ingreso", monto: m,
        concepto: `Pago orden ${orden.numero_orden}`,
        metodo, referencia: `pago:${pago.id}`,
        usuario_id: user.id, hora: new Date().toLocaleTimeString("es-CO"), fecha: now()
      };
      await DB.save("db_caja", { ...caja, movimientos: [...(caja.movimientos || []), mov] });
    }

    onPaid(nuevoPagado);
    onClose();
  };

  return (
    <Modal title={`Registrar pago — ${orden.numero_orden}`} onClose={onClose} size="sm">
      <div className="mb-4 p-3 bg-slate-50 rounded-xl text-sm">
        <div className="flex justify-between"><span className="text-slate-500">Total orden:</span><span className="font-bold">{fmt(total)}</span></div>
        <div className="flex justify-between mt-1"><span className="text-slate-500">Ya pagado:</span><span className="font-semibold text-emerald-600">{fmt(orden.pagado || 0)}</span></div>
        <div className="flex justify-between mt-1 pt-1 border-t border-slate-200"><span className="font-bold text-slate-700">Saldo pendiente:</span><span className="font-black text-indigo-700 text-base">{fmt(saldoPendiente)}</span></div>
      </div>
      <div className="space-y-4">
        <Input label="Monto a pagar ($)" value={monto} onChange={setMonto} type="number" hint={`Máximo: ${fmt(saldoPendiente)}`} />
        <Select label="Método de pago" value={metodo} onChange={setMetodo}
          options={[{value:"efectivo",label:"Efectivo"},{value:"tarjeta",label:"Tarjeta"},{value:"transferencia",label:"Transferencia"},{value:"otros",label:"Otros"}]} />
        <Input label="Notas (opcional)" value={notas} onChange={setNotas} placeholder="Observaciones..." />
      </div>
      {err && <div className="mt-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2 flex items-center gap-2"><AlertCircle size={13} />{err}</div>}
      <div className="flex gap-2 mt-6">
        <Button variant="secondary" className="flex-1 justify-center" onClick={onClose}>Cancelar</Button>
        <Button variant="success" className="flex-1 justify-center" onClick={registrar} icon={<CreditCard size={14} />}>Registrar pago</Button>
      </div>
    </Modal>
  );
}

// ═══════════════════════════════════════════════════════
// MOTOR DE SUGERENCIAS INTELIGENTES
// ═══════════════════════════════════════════════════════
async function generateSuggestions() {
  const [ordenes, repuestos, lotes, clientes, caja, config] = await Promise.all([
    DB.load("db_ordenes",[]), DB.load("db_repuestos",[]),
    DB.load("db_lotes",[]), DB.load("db_clientes",[]),
    DB.load("db_caja",{}), DB.load("db_config",{})
  ]);

  const sugerencias = [];
  const stockMin = config.stock_minimo_global || 2;
  const diasVerde = config.dias_garantia_verde || 45;
  const diasAmarillo = config.dias_garantia_amarillo || 15;
  const now_d = new Date();

  // 1. Stock bajo mínimo
  repuestos.filter(r => !r.deleted_at && (r.stock - r.stock_reservado) <= stockMin).forEach(r => {
    sugerencias.push({
      id: `stock_${r.id}`, modulo: "Inventario", severidad: "alta",
      titulo: `Stock crítico: ${r.codigo_interno}`,
      descripcion: `${r.tipo} ${r.marca} ${r.modelo} tiene ${r.stock - r.stock_reservado} unidades disponibles (mínimo: ${stockMin}).`,
      accion: "Ver inventario", icono: "📦"
    });
  });

  // 2. Repuestos sin movimiento en 90 días (inventario muerto)
  const kardex = await DB.load("db_kardex", []);
  repuestos.filter(r => !r.deleted_at && r.stock > 0).forEach(r => {
    const ultMov = kardex.filter(k => k.repuesto_id === r.id && k.tipo === "salida").sort((a, b) => b.id - a.id)[0];
    if (!ultMov) {
      sugerencias.push({
        id: `dead_${r.id}`, modulo: "Inventario", severidad: "media",
        titulo: `Inventario muerto: ${r.codigo_interno}`,
        descripcion: `${r.tipo} ${r.marca} ${r.modelo} nunca ha tenido salidas. Considera moverlo o devolverlo al proveedor.`,
        accion: "Ver kardex", icono: "💤"
      });
    } else {
      const diasSinMov = Math.ceil((now_d - new Date(ultMov.created_at)) / (1000 * 3600 * 24));
      if (diasSinMov > 90) {
        sugerencias.push({
          id: `slow_${r.id}`, modulo: "Inventario", severidad: "baja",
          titulo: `Baja rotación: ${r.codigo_interno}`,
          descripcion: `Sin salidas en ${diasSinMov} días. Evalúa la demanda de ${r.tipo} ${r.marca} ${r.modelo}.`,
          accion: "Ver kardex", icono: "📉"
        });
      }
    }
  });

  // 3. Garantías de proveedor próximas a vencer
  repuestos.filter(r => !r.deleted_at && r.stock > 0).forEach(r => {
    const lote = lotes.find(l => l.id === r.lote_id);
    if (!lote) return;
    const vence = new Date(new Date(lote.fecha_compra).getTime() + 180 * 86400000);
    const dias = Math.ceil((vence - now_d) / (1000 * 3600 * 24));
    if (dias > 0 && dias <= diasAmarillo) {
      sugerencias.push({
        id: `garantia_${r.id}`, modulo: "Inventario", severidad: "alta",
        titulo: `Garantía vence pronto: ${r.codigo_interno}`,
        descripcion: `La garantía del proveedor para ${r.tipo} ${r.marca} ${r.modelo} vence en ${dias} días (lote: ${lote.referencia}).`,
        accion: "Ver inventario", icono: "⏰"
      });
    } else if (dias <= 0) {
      sugerencias.push({
        id: `garantia_vencida_${r.id}`, modulo: "Inventario", severidad: "alta",
        titulo: `Garantía VENCIDA: ${r.codigo_interno}`,
        descripcion: `La garantía del proveedor venció hace ${Math.abs(dias)} días para ${r.tipo} ${r.marca} ${r.modelo}.`,
        accion: "Ver inventario", icono: "🚨"
      });
    }
  });

  // 4. Órdenes estancadas (>48h sin avanzar)
  ordenes.filter(o => !o.deleted_at && !["entregado","anulado"].includes(o.estado)).forEach(o => {
    const horasSinCambio = (now_d - new Date(o.created_at)) / (1000 * 3600);
    if (horasSinCambio > 48) {
      sugerencias.push({
        id: `orden_${o.id}`, modulo: "Órdenes", severidad: "media",
        titulo: `Orden estancada: ${o.numero_orden}`,
        descripcion: `La orden de ${o.equipo_marca} ${o.equipo_modelo} lleva ${Math.floor(horasSinCambio)} horas en estado "${ESTADO_LABELS[o.estado]}" sin avanzar.`,
        accion: "Ver órdenes", icono: "🔴"
      });
    }
  });

  // 5. Órdenes listas sin pagar
  ordenes.filter(o => !o.deleted_at && o.estado === "listo").forEach(o => {
    const repTotal = (o.repuestos_asignados || []).reduce((s, r) => s + r.valor_unitario * r.cantidad, 0);
    const total = (o.valor_mano_obra + repTotal) * (1 - (o.descuento || 0) / 100);
    const pendiente = total - (o.pagado || 0);
    if (pendiente > 0) {
      sugerencias.push({
        id: `pago_${o.id}`, modulo: "Caja", severidad: "media",
        titulo: `Orden lista sin pagar: ${o.numero_orden}`,
        descripcion: `${o.cliente_nombre} — ${o.equipo_marca} ${o.equipo_modelo}. Saldo pendiente: ${fmt(pendiente)}.`,
        accion: "Ver órdenes", icono: "💰"
      });
    }
  });

  // 6. Caja no abierta hoy
  if (!caja || caja.fecha !== hoy()) {
    sugerencias.push({
      id: "caja_cerrada", modulo: "Caja", severidad: "alta",
      titulo: "Caja no abierta hoy",
      descripcion: "No se ha abierto la caja del día. Los pagos registrados no se vincularán a movimientos contables.",
      accion: "Ir a caja", icono: "🏦"
    });
  }

  return sugerencias.sort((a, b) => {
    const ord = { alta: 0, media: 1, baja: 2 };
    return ord[a.severidad] - ord[b.severidad];
  });
}

function SugerenciasPanel({ user, onNavigate }) {
  const [sugerencias, setSugerencias] = useState([]);
  const [loading, setLoading] = useState(true);

  const reload = async () => {
    setLoading(true);
    const s = await generateSuggestions();
    setSugerencias(s); setLoading(false);
  };

  useEffect(() => { reload(); }, []);

  const SEV_COLORS = { alta: "border-l-red-500 bg-red-50/50", media: "border-l-amber-500 bg-amber-50/50", baja: "border-l-slate-300 bg-slate-50/50" };
  const SEV_BADGES = { alta: "bg-red-100 text-red-700", media: "bg-amber-100 text-amber-700", baja: "bg-slate-100 text-slate-600" };

  const modulos = [...new Set(sugerencias.map(s => s.modulo))];

  return (
    <div>
      <PageHeader title="Motor de Sugerencias" subtitle="Análisis automático de datos — Actualización en tiempo real"
        actions={<Button onClick={reload} variant="secondary" icon={<RefreshCw size={14} />}>Actualizar</Button>} />

      {loading
        ? <div className="flex items-center justify-center h-48 text-slate-400"><RefreshCw size={24} className="animate-spin mr-2" />Analizando datos...</div>
        : sugerencias.length === 0
        ? (
          <Card className="p-12 text-center">
            <CheckCircle size={40} className="mx-auto text-emerald-400 mb-4" />
            <h3 className="font-bold text-slate-700 text-lg">¡Todo en orden!</h3>
            <p className="text-slate-500 text-sm mt-1">No se encontraron alertas ni sugerencias de mejora en este momento.</p>
          </Card>
        )
        : (
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-4">
              {[["alta","Alertas críticas","red"],["media","Advertencias","amber"],["baja","Sugerencias","slate"]].map(([sev, label, color]) => (
                <Card key={sev} className={`p-4 border-l-4 border-l-${color}-500`}>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
                  <p className="text-3xl font-black text-slate-900 mt-1">{sugerencias.filter(s => s.severidad === sev).length}</p>
                </Card>
              ))}
            </div>

            {modulos.map(mod => (
              <div key={mod}>
                <h3 className="font-bold text-slate-600 text-xs uppercase tracking-wider mb-3 flex items-center gap-2">
                  <span className="w-4 h-px bg-slate-300 inline-block"></span>{mod}<span className="flex-1 h-px bg-slate-200 inline-block"></span>
                </h3>
                <div className="space-y-2">
                  {sugerencias.filter(s => s.modulo === mod).map(s => (
                    <div key={s.id} className={`border border-slate-200 border-l-4 rounded-xl p-4 ${SEV_COLORS[s.severidad]}`}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 flex-1">
                          <span className="text-xl">{s.icono}</span>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-semibold text-slate-800 text-sm">{s.titulo}</p>
                              <Badge className={SEV_BADGES[s.severidad]}>{s.severidad}</Badge>
                            </div>
                            <p className="text-xs text-slate-600">{s.descripcion}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )
      }
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// CSV EXPORT UTILITY
// ═══════════════════════════════════════════════════════
function exportCSV(data, columns, filename) {
  const escape = v => {
    if (v == null) return "";
    const s = String(v);
    return s.includes(",") || s.includes('"') || s.includes("\n") ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const header = columns.map(c => escape(c.label)).join(",");
  const rows = data.map(row => columns.map(c => escape(c.render ? c.render(row[c.key], row) : row[c.key])).join(","));
  const csv = [header, ...rows].join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `${filename}_${hoy()}.csv`; a.click();
  URL.revokeObjectURL(url);
}

// ═══════════════════════════════════════════════════════
// NAVIGATION
// ═══════════════════════════════════════════════════════
const NAV = [
  { id:"dashboard", label:"Dashboard", icon: LayoutDashboard, roles:["ADM","CON","TEC","REC","AUD"] },
  { id:"clientes", label:"Clientes", icon: Users, roles:["ADM","CON","TEC","REC","AUD"] },
  { id:"ordenes", label:"Órdenes", icon: ClipboardList, roles:["ADM","CON","TEC","REC","AUD"] },
  { id:"inventario", label:"Inventario", icon: Package, roles:["ADM","CON","TEC","REC","AUD"] },
  { id:"kardex", label:"Kardex", icon: BookOpen, roles:["ADM","CON","TEC","REC","AUD"] },
  { id:"caja", label:"Caja", icon: DollarSign, roles:["ADM","CON"] },
  { id:"reportes", label:"Reportes", icon: BarChart3, roles:["ADM","CON","TEC","REC","AUD"] },
  { id:"sugerencias", label:"Sugerencias IA", icon: Zap, roles:["ADM","CON"] },
  { id:"config", label:"Configuración", icon: Settings, roles:["ADM"] },
];

function AppLayout({ user, onLogout }) {
  const [page, setPage] = useState("dashboard");
  const [open, setOpen] = useState(true);
  const items = NAV.filter(n => n.roles.includes(user.rol));
  const PAGES = {
    dashboard: <Dashboard user={user} />,
    clientes: <Clientes user={user} />,
    ordenes: <Ordenes user={user} />,
    inventario: <Inventario user={user} />,
    kardex: <Kardex user={user} />,
    caja: <Caja user={user} />,
    reportes: <Reportes user={user} />,
    sugerencias: <SugerenciasPanel user={user} onNavigate={setPage} />,
    config: <Configuracion user={user} />,
  };
  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden" style={{ fontFamily:"'DM Sans', system-ui, sans-serif" }}>
      <aside className="flex-shrink-0 bg-slate-900 flex flex-col transition-all duration-200" style={{ width: open ? 230 : 64 }}>
        <div className="h-14 flex items-center px-4 border-b border-slate-700/50 flex-shrink-0">
          <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center flex-shrink-0"><Wrench size={16} className="text-white" /></div>
          {open && <span className="ml-3 font-black text-white text-base tracking-tight">TallerPro</span>}
        </div>
        <nav className="flex-1 py-3 px-2 overflow-y-auto">
          {items.map(item => (
            <button key={item.id} onClick={() => setPage(item.id)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl mb-0.5 transition-colors text-left ${page === item.id ? "bg-indigo-600 text-white" : "text-slate-400 hover:bg-slate-800 hover:text-white"}`}>
              <item.icon size={18} className="flex-shrink-0" />
              {open && <span className="text-sm font-medium truncate">{item.label}</span>}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-slate-700/50 flex-shrink-0">
          <div className={`flex items-center gap-3 ${open ? "" : "justify-center"}`}>
            <div className="w-8 h-8 bg-indigo-700 rounded-lg flex items-center justify-center flex-shrink-0 text-white font-bold text-sm">{user.nombre[0]}</div>
            {open && (
              <div className="flex-1 min-w-0">
                <p className="text-white text-xs font-semibold truncate">{user.nombre}</p>
                <p className={`text-xs px-1.5 py-0.5 rounded font-bold w-fit mt-0.5 ${ROL_COLORS[user.rol]}`}>{ROL_LABELS[user.rol]}</p>
              </div>
            )}
            {open && <button onClick={onLogout} className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white flex-shrink-0 transition"><LogOut size={14} /></button>}
          </div>
        </div>
      </aside>
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-14 bg-white border-b border-slate-200 flex items-center px-5 gap-4 flex-shrink-0 shadow-sm">
          <button onClick={() => setOpen(!open)} className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-500 transition"><Menu size={18} /></button>
          <div className="flex-1" />
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold"><div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />Modo Local · Offline</div>
            <button onClick={onLogout} className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-slate-100 text-slate-600 text-sm font-medium transition">
              <LogOut size={14} /><span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6">{PAGES[page]}</main>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// ROOT
// ═══════════════════════════════════════════════════════
export default function App() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    initDB().then(() => setReady(true));
  }, []);

  if (!ready) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900" style={{ fontFamily:"'DM Sans', system-ui, sans-serif" }}>
      <div className="text-center">
        <div className="w-16 h-16 bg-indigo-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl"><Wrench size={30} className="text-white" /></div>
        <p className="text-white font-bold text-lg">TallerPro</p>
        <p className="text-slate-400 text-sm mt-1">Inicializando base de datos local...</p>
        <div className="flex justify-center mt-4"><RefreshCw size={20} className="animate-spin text-indigo-400" /></div>
      </div>
    </div>
  );

  return user
    ? <AppLayout user={user} onLogout={() => setUser(null)} />
    : <LoginPage onLogin={setUser} />;
}
