// @ts-nocheck
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  TrendingUp, Award, Scale, Sliders, ShieldAlert, BookOpen,
  Sun, Moon, HelpCircle, Search, Download, X, Check, ChevronRight,
  AlertTriangle, Info, Sparkles, ArrowUpDown, ArrowUp, ArrowDown,
  Target, Layers, Activity, Plus, Play, Compass, Wallet,
  BarChart3, CheckCircle2, XCircle, Zap, Menu
} from 'lucide-react';

/* ============================================================================
   1. DATOS VERIFICADOS DE LAS 18 FIRMAS (AGO-2026) Y BASE DE CONOCIMIENTO
   ============================================================================ */
const DAYS = 21;

const RAW_FIRMS = [
  {
    name: "MFF Builder", cost: 63, entry: 63, reset: 63, act: 0, tgt: 2000, dd: 2000,
    cons: null, dll: 1000, dllType: "soft", minDays: 1, lock: null, er: 1000, R: 2.0,
    PA: 45.68, PB: 50.00, trB: 1.67, cta: "50K", onight: "Sí", ddTipo: "EOD trailing",
    payout: {
      split: "80%", cad: "cada 48 h (2+ días operados/ciclo)", min: "$500",
      maxReq: "$2.000/ciclo", buf: "$2.100 (+$500 netos 1er)", consF: "50%/ciclo",
      nota: "Máx 5 payouts sim → transición a live (daily, 80/20, DLL $1.000)"
    },
    funded: { dd: 2000, buffer: 2100, step: 500, min_w: 500, cap: 2000, frac: 1, split: 0.80, maxp: 5, lift: 0, days: 2, trailing: true, lock: null, payoutFloor: null }
  },
  {
    name: "Tradeify GROWTH", cost: 145, entry: 145, reset: 95, act: 0, tgt: 3000, dd: 2000,
    cons: null, dll: 1250, dllType: "soft", minDays: 1, lock: null, er: 1000, R: 3.0,
    PA: 33.20, PB: 40.00, trB: 1.71, cta: "50K", onight: "No", ddTipo: "EOD trailing (ejecutado realtime intradía)",
    payout: {
      split: "90%", cad: "5 días ganadores >$150 + balance ≥$53.000", min: "$500",
      maxReq: "tiers: $1.500→$2.000→$2.500→$3.000+", buf: "no (balance mín.)", consF: "35%",
      nota: "4 payouts → revisión live; auto-live al llegar a $80k pagados"
    },
    funded: { dd: 2000, buffer: 3000, step: 750, min_w: 500, cap: 2000, frac: 1, split: 0.90, maxp: 4, lift: 0, days: 5, trailing: true, lock: null, payoutFloor: null },
    xfa: { dd: 2000, min: 150, cap: 2000, frac: 1, split: 0.90, lock: 0, floor: 0, bgs: true, trail: true }
  },
  {
    name: "Alpha Zero", cost: 119, entry: 119, reset: 109, act: 0, tgt: 3000, dd: 2000,
    cons: null, dll: 1000, dllType: "soft", minDays: 1, lock: null, er: 1000, R: 3.0,
    PA: 33.20, PB: 40.00, trB: 1.75, cta: "50K", onight: "Sí", ddTipo: "EOD trailing (balance o equity flotante)",
    payout: {
      split: "90%", cad: "5 días ganadores ≥$200; hasta 4 requests/mes", min: "$200",
      maxReq: "50% profit, máx $1.500 (50K)", buf: "no (MLL no baja)", consF: "40% entre requests",
      nota: "Scaling rule en qualified; news ±2 min"
    },
    funded: { dd: 2000, buffer: 0, step: 1000, min_w: 200, cap: 1500, frac: 0.5, split: 0.90, maxp: 0, lift: 0, days: 5, trailing: true, lock: null, payoutFloor: null },
    xfa: { dd: 2000, min: 200, cap: 1500, frac: 0.5, split: 0.90, lock: null, floor: null, bgs: false, trail: true }
  },
  {
    name: "FundedNext Rapid PRO", cost: 150, entry: 150, reset: 118, act: 0, tgt: 3000, dd: 2000,
    cons: null, dll: null, dllType: "none", minDays: 1, lock: 100, er: 2000, R: 1.5,
    PA: 40.00, PB: 40.00, trB: 1.00, cta: "50K", onight: "No", ddTipo: "EOD trailing",
    payout: {
      split: "90%", cad: "cada 3 días", min: "$250",
      maxReq: "$1.200/ciclo (50K)", buf: "no", consF: "40%",
      nota: "⚠ LEGACY: sin compras ni resets desde 10-jul-2026 · concluye tras el 5º reward"
    },
    funded: { dd: 2000, buffer: 0, step: 1200, min_w: 250, cap: 1200, frac: 1, split: 0.90, maxp: 5, lift: 0, days: 3, trailing: true, lock: 100, payoutFloor: null }
  },
  {
    name: "MFF Rapid", cost: 79, entry: 79, reset: 79, act: 0, tgt: 3000, dd: 2000,
    cons: 0.5, dll: null, dllType: "none", minDays: 2, lock: null, er: 1500, R: 1.0,
    PA: 32.65, PB: 32.65, trB: 1.57, cta: "50K", onight: "Sí", ddTipo: "EOD trailing",
    payout: {
      split: "90%", cad: "cada 24 h (desde 24 h tras 1er trade)", min: "$500",
      maxReq: "sin cap", buf: "$2.100", consF: "—",
      nota: "Sim ilimitada; ~80% aprobación instantánea"
    },
    funded: { dd: 2000, buffer: 2100, step: 500, min_w: 500, cap: 0, frac: 1, split: 0.90, maxp: 0, lift: 0, days: 1, trailing: true, lock: null, payoutFloor: null }
  },
  {
    name: "Topstep Std", cost: 198, entry: 49, reset: 49, act: 149, tgt: 3000, dd: 2000,
    cons: 0.5, dll: null, dllType: "none", minDays: 2, lock: null, er: 1500, R: 1.0,
    PA: 32.65, PB: 32.65, trB: 1.57, cta: "50K", onight: "No", ddTipo: "EOD trailing",
    payout: {
      split: "90%", cad: "5 winning days $150+ / ciclo", min: "$125",
      maxReq: "50% balance, cap $2.000 (×2 si DLL en checkout)", buf: "trailing EOD → lock $0 · tras payout piso = saldo", consF: "—",
      nota: "Path Consistency alternativo: 3 días + 40%, cap $3.000 · LFA live rara (~0,71%)"
    },
    funded: { dd: 2000, buffer: 0, step: 750, min_w: 150, cap: 2000, frac: 0.5, split: 0.90, maxp: 0, lift: 0, days: 5, trailing: true, lock: 0, payoutFloor: 0 },
    xfa: { dd: 2000, min: 150, cap: 2000, frac: 0.5, split: 0.90, lock: 0, floor: 0, bgs: true, trail: true }
  },
  {
    name: "MFF Pro", cost: 114, entry: 114, reset: 114, act: 0, tgt: 3000, dd: 2000,
    cons: 0.5, dll: null, dllType: "none", minDays: 2, lock: null, er: 2000, R: 0.75,
    PA: 32.65, PB: 32.65, trB: 1.57, cta: "50K", onight: "Sí", ddTipo: "EOD trailing",
    payout: {
      split: "80%", cad: "cada 14 días naturales", min: "$1.000",
      maxReq: "hasta $100.000/usuario", buf: "$2.100 (early-exit 60%)", consF: "—",
      nota: "Único con retiro anticipado dentro del buffer (60%, mín $1.000)"
    },
    funded: { dd: 2000, buffer: 2100, step: 1000, min_w: 1000, cap: 0, frac: 1, split: 0.80, maxp: 0, lift: 0, days: 14, trailing: true, lock: null, payoutFloor: null }
  },
  {
    name: "Topstep No-Act", cost: 95, entry: 95, reset: 95, act: 0, tgt: 3000, dd: 2000,
    cons: 0.5, dll: null, dllType: "none", minDays: 2, lock: null, er: 1500, R: 1.0,
    PA: 32.65, PB: 32.65, trB: 1.57, cta: "50K", onight: "No", ddTipo: "EOD trailing",
    payout: {
      split: "90%", cad: "5 winning days $150+ / ciclo", min: "$125",
      maxReq: "50% balance, cap $2.000 (×2 si DLL en checkout)", buf: "trailing EOD → lock $0 · tras payout piso = saldo", consF: "—",
      nota: "Path Consistency: cap $3.000"
    },
    funded: { dd: 2000, buffer: 0, step: 750, min_w: 150, cap: 2000, frac: 0.5, split: 0.90, maxp: 0, lift: 0, days: 5, trailing: true, lock: 0, payoutFloor: 0 },
    xfa: { dd: 2000, min: 150, cap: 2000, frac: 0.5, split: 0.90, lock: 0, floor: 0, bgs: true, trail: true }
  },
  {
    name: "Tradeify SELECT", cost: 165, entry: 165, reset: 95, act: 0, tgt: 3000, dd: 2000,
    cons: 0.4, dll: null, dllType: "none", minDays: 3, lock: null, er: 1000, R: 1.0,
    PA: 29.63, PB: 30.05, trB: 2.02, cta: "50K", onight: "No", ddTipo: "EOD trailing",
    payout: {
      split: "90%", cad: "Flex: cada 5 winning days · Daily: diaria", min: "$250 (Daily)",
      maxReq: "Flex $3.000 (50K) · Daily $1.000 (regla 2×)", buf: "Daily: $2.100 · Flex: no", consF: "—",
      nota: "Elegir path al activar · DLL $1.000 solo en Daily · sin consistencia funded"
    },
    funded: { dd: 2000, buffer: 0, step: 750, min_w: 250, cap: 3000, frac: 1, split: 0.90, maxp: 0, lift: 0, days: 5, trailing: true, lock: 0, payoutFloor: null },
    xfa: { dd: 2000, min: 250, cap: 3000, frac: 1, split: 0.90, lock: 0, floor: 0, bgs: true, trail: true }
  },
  {
    name: "FundedNext Flex", cost: 134, entry: 134, reset: 78, act: 0, tgt: 2500, dd: 1500,
    cons: 0.4, dll: null, dllType: "none", minDays: 3, lock: 100, er: 1500, R: 0.5,
    PA: 28.50, PB: 27.00, trB: 1.96, cta: "50K", onight: "No", ddTipo: "EOD trailing",
    payout: {
      split: "95%", cad: "cada 5 Benchmark Days ($200/día)", min: "$250",
      maxReq: "50% profit, máx $1.500/ciclo (50K)", buf: "no", consF: "—",
      nota: "MLL se fija en start+$100 tras el 1er retiro · camino live desde el 5º"
    },
    funded: { dd: 1500, buffer: 0, step: 1000, min_w: 250, cap: 1500, frac: 0.5, split: 0.95, maxp: 0, lift: 100, days: 5, trailing: true, lock: 100, payoutFloor: null },
    xfa: { dd: 1500, min: 200, cap: 1500, frac: 0.5, split: 0.95, lock: 100, floor: null, bgs: false, trail: true }
  },
  {
    name: "Topstep 100K Std", cost: 248, entry: 99, reset: 99, act: 149, tgt: 6000, dd: 3000,
    cons: 0.5, dll: null, dllType: "none", minDays: 2, lock: null, er: 1500, R: 2.0,
    PA: 21.60, PB: 25.00, trB: 1.50, cta: "100K", onight: "No", ddTipo: "EOD trailing",
    payout: {
      split: "90%", cad: "5 winning days $150+ / ciclo", min: "$125",
      maxReq: "50% balance, cap $3.000 (×2 si DLL)", buf: "trailing EOD → lock $0 · tras payout piso = saldo", consF: "—",
      nota: "Consistency path: cap $4.000"
    },
    funded: { dd: 3000, buffer: 0, step: 750, min_w: 150, cap: 3000, frac: 0.5, split: 0.90, maxp: 0, lift: 0, days: 5, trailing: true, lock: 0, payoutFloor: 0 },
    xfa: { dd: 3000, min: 150, cap: 3000, frac: 0.5, split: 0.90, lock: 0, floor: 0, bgs: true, trail: true }
  },
  {
    name: "Topstep 50K RTA", cost: 85, entry: 85, reset: 95, act: 0, tgt: 3000, dd: 2000,
    cons: 0.5, dll: 1000, dllType: "soft", minDays: 2, lock: null, er: 1500, R: 1.0,
    PA: 32.65, PB: 31.29, trB: 3.11, cta: "50K", onight: "No", ddTipo: "EOD trailing",
    payout: {
      split: "90%", cad: "5 winning days $150+ / ciclo", min: "$125",
      maxReq: "50% balance, cap $4.000 (DLL checkout duplica)", buf: "trailing EOD → lock $0 · tras payout piso = saldo", consF: "—",
      nota: "RTA: DLL $1.000 soft en eval y fondeada · modelo usa Std×2=$4.000"
    },
    funded: { dd: 2000, buffer: 0, step: 750, min_w: 150, cap: 4000, frac: 0.5, split: 0.90, maxp: 0, lift: 0, days: 5, trailing: true, lock: 0, payoutFloor: 0 },
    xfa: { dd: 2000, min: 150, cap: 4000, frac: 0.5, split: 0.90, lock: 0, floor: 0, bgs: true, trail: true }
  },
  {
    name: "TakeProfit PRO 50K", cost: 85, entry: 85, reset: 0, act: 0, tgt: 3000, dd: 2000,
    cons: null, dll: null, dllType: "none", minDays: 3, lock: null, er: 1000, R: 3.0,
    PA: 33.20, PB: 40.00, trB: 1.00, cta: "50K", onight: "Sí", ddTipo: "EOD trailing",
    payout: {
      split: "80% (PRO+ 90%)", cad: "diaria desde día 1 sobre buffer", min: "$0 (fee $50 si ≤$250)",
      maxReq: "sin cap", buf: "sí: start+DD ($52.000)", consF: "—",
      nota: "PRO+ automático desde mar-2026: EOD, sin buffer, 90/10 · proceso ~1 h"
    },
    funded: { dd: 2000, buffer: 2000, step: 100, min_w: 0, cap: 0, frac: 1, split: 0.80, maxp: 0, lift: 0, days: 1, trailing: true, lock: null, payoutFloor: null }
  },
  {
    name: "Earn2Trade TCP 25K", cost: 150, entry: 150, reset: 150, act: 0, tgt: 1750, dd: 1500,
    cons: 0.3, dll: 550, dllType: "hard", minDays: 0, lock: null, er: 350, R: 1.5,
    PA: 30.59, PB: 35.92, trB: 7.19, cta: "25K", onight: "Sí", ddTipo: "EOD trailing (EOD incluye equity abierta)",
    payout: {
      split: "50% <$1.500 · 80% ≥$1.500", cad: "semanal", min: "$100",
      maxReq: "cap LiveSim = target−20%", buf: "no", consF: "—",
      nota: "Sin mínimo de 10 días desde 6-jul-2026 · retirar en bloques grandes optimiza split"
    },
    funded: { dd: 1500, buffer: 0, step: 250, min_w: 100, cap: 0, frac: 1, split: 0.80, maxp: 0, lift: 0, days: 7, trailing: true, lock: null, payoutFloor: null }
  },
  {
    name: "Apex 25K", cost: 57, entry: 57, reset: 80, act: 0, tgt: 1750, dd: 1100,
    cons: null, dll: null, dllType: "none", minDays: 0, lock: null, er: 550, R: 2.0,
    PA: 21.60, PB: 38.60, trB: 1.00, cta: "25K", onight: "No", ddTipo: "INTRADAY trailing en vivo — P real ≤ modelada",
    payout: {
      split: "100%", cad: "semanal (5 días cualificantes ≥$100)", min: "$500",
      maxReq: "ladder creciente por nº payout", buf: "safety net perpetuo: DD+$100 ($26.100)", consF: "50%",
      nota: "Nuevo sistema mar-2026: MÁX 6 payouts y la cuenta cierra"
    },
    funded: { dd: 1100, buffer: 100, step: 500, min_w: 500, cap: 0, frac: 1, split: 1.00, maxp: 6, lift: 0, days: 5, trailing: true, lock: 100, payoutFloor: null }
  },
  {
    name: "5ers Futures 25K", cost: 59, entry: 59, reset: 59, act: 0, tgt: 1500, dd: 1000,
    cons: 0.4, dll: null, dllType: "none", minDays: 1, lock: null, er: 300, R: 2.0,
    PA: 27.09, PB: 30.05, trB: 2.02, cta: "25K", onight: "No", ddTipo: "EOD trailing",
    payout: {
      split: "80%", cad: "ciclos de 7 días (3 días cualificantes)", min: "$100",
      maxReq: "según firms.yaml", buf: "no", consF: "—",
      nota: "Verificar en the5ers.com antes de comprar"
    },
    funded: { dd: 1000, buffer: 0, step: 250, min_w: 100, cap: 0, frac: 1, split: 0.80, maxp: 0, lift: 0, days: 7, trailing: true, lock: null, payoutFloor: null }
  },
  {
    name: "Alpha Advanced", cost: 139, entry: 139, reset: 139, act: 149, tgt: 4000, dd: 1750,
    cons: 0.5, dll: null, dllType: "none", minDays: 2, lock: null, er: 500, R: 2.5,
    PA: 14.02, PB: 21.78, trB: 1.47, cta: "50K", onight: "Sí", ddTipo: "EOD trailing (balance o equity flotante)",
    payout: {
      split: "90%", cad: "cada 5 días ganadores ≥$200", min: "$1.000",
      maxReq: "cap $15.000", buf: "no", consF: "—",
      nota: "Activación $149 al pasar · target eval $4.000 atípico (techo 30.4%) · MLL estática"
    },
    funded: { dd: 1750, buffer: 0, step: 1000, min_w: 1000, cap: 15000, frac: 1, split: 0.90, maxp: 0, lift: 0, days: 5, trailing: true, lock: null, payoutFloor: null },
    xfa: { dd: 1750, min: 200, cap: 15000, frac: 1, split: 0.90, lock: null, floor: null, bgs: false, trail: true }
  },
  {
    name: "Earn2Trade GAU50", cost: 170, entry: 170, reset: 170, act: 139, tgt: 3000, dd: 2000,
    cons: 0.3, dll: 1100, dllType: "hard", minDays: 10, lock: null, er: 550, R: 2.0,
    PA: 23.65, PB: 28.33, trB: 4.60, cta: "50K", onight: "Sí", ddTipo: "EOD trailing (EOD incluye equity abierta)",
    payout: {
      split: "50% <$2.250 · 80% ≥$2.250", cad: "semanal", min: "$100",
      maxReq: "sin cap (LiveSim $50k)", buf: "no", consF: "—",
      nota: "⚠ NEEDS_CHECK min_days (10 vs 1 según fuente) · DLL hard $1.100 · EOD incluye equity flotante"
    },
    funded: { dd: 2000, buffer: 0, step: 350, min_w: 100, cap: 0, frac: 1, split: 0.80, maxp: 0, lift: 0, days: 7, trailing: true, lock: null, payoutFloor: null }
  }
];

const GLOSSARY_ITEMS = [
  { term: "EOD Trailing Drawdown", cat: "Reglas", desc: "El límite de pérdida máxima sube al cierre del día (End of Day) cada vez que logras un nuevo pico de balance. Es mucho más benigno que el trailing intradía en vivo (como Apex), donde un pico flotante no realizado sube tu piso al instante." },
  { term: "DLL Soft vs Hard", cat: "Reglas", desc: "Daily Loss Limit. Si es Soft (p. ej. MFF Builder, Tradeify GROWTH), alcanzarlo solo pausa tu cuenta hasta el día siguiente. Si es Hard (Earn2Trade), quiebra y cierra la evaluación de inmediato." },
  { term: "Consistencia Soft", cat: "Reglas", desc: "Regla que exige que tu mejor día no supere un % del beneficio total (ej. 50% o 40%). Al ser 'soft', pasarte no te expulsa, pero eleva el objetivo necesario para aprobar." },
  { term: "Política A vs Política B (P_A vs P_B)", cat: "Probabilidad", desc: "Política A opera con riesgo y ratio fijos y solo hace rescate all-in si queda atrapada sin margen. Política B (all-in estructural) apuesta todo el margen disponible respetando DLL y cap de consistencia: maximiza la probabilidad exacta en juego justo." },
  { term: "Techo Martingala: DD / (DD + Target)", cat: "Matemática", desc: "En un mercado de esperanza cero (EV = 0, p = 1/(1+R)), ninguna gestión monetaria puede superar esta barrera teórica. Para superarla necesitas ventaja estadística real (edge)." },
  { term: "E[Coste] hasta fondear", cat: "Economía", desc: "Lo que realmente cuesta en promedio conseguir 1 cuenta fondeada persistiendo hasta aprobar: Entrada + Reset × (1−p)/p + Activación, donde p = P_B." },
  { term: "E[W] y Eficiencia η (Fase Fondeada)", cat: "Fondeada", desc: "E[W] es el dinero neto esperado que puedes extraer de la cuenta fondeada antes de reventarla en juego justo (harvest ASAP). η = E[W] / DD mide qué porcentaje del drawdown conviertes en retiros; su techo absoluto es tu Split." },
  { term: "EV* Estructural", cat: "Economía", desc: "EV* = p₁ × E[W] − E[Coste]. Si es positivo (verde), las reglas y tarifas de la firma subvencionan matemáticamente al trader incluso sin edge. Si es negativo, necesitas edge real para compensar el coste del ciclo." },
  { term: "Regla b > S (Multi-retiros XFA)", cat: "Fondeada", desc: "En Topstep y modelos similares, tras el 1er retiro el MLL se congela en $0 (breakeven) y los ciclos siguientes exigen 5 días ganadores y terminar estrictamente por encima del saldo inicial de la fase (b > S)." }
];

const EMPIRICAL_NQ = [
  "Entrada aleatoria al cierre en NQ M5 (2016–2025), TP/SL simétricos ±30 pts (SL gana empates): LONG 52.65% / SHORT 46.98% / pool 49.82% (n = 99.542 muestras).",
  "Tiempo hasta tocar ±30 pts: mediana 24 barras (~2h), media 69 barras (~5.7h), percentil 90 = 173 barras.",
  "Split fuera de muestra (OOS 2023-02-14): TRAIN pool 49.88% vs TEST 49.69% → sin deriva estructural en la simetría.",
  "Breakeven real con fricción (~0.75 pt ida/vuelta sobre 30 pts): WR necesario ≈ 51.2%. El edge debe venir del setup, no de cambiar el ratio.",
  "Con ventaja real demostrada (ej. WR 79% en ratio 1:0.5), las tasas de pase reales suben al rango 37–45%."
];

const CORRECTIONS_2026 = [
  { tone: "bad", text: "MFF Builder: target real confirmado en $2.000 (no $3.000) → lidera el ranking con P_B = 50.0% y $1.26 por punto porcentual." },
  { tone: "bad", text: "Alpha Premium DESCONTINUADO el 12-jul-2026 (tenía consistencia real 50%, no 40%); archivado fuera del ranking." },
  { tone: "warn", text: "FundedNext Rapid original descontinuado 10-jul-2026 → Rapid PRO marcado como LEGACY (sin compras/resets nuevos)." },
  { tone: "warn", text: "Alpha Zero: contratos reales 3/30 micros, reset $109. Alpha Advanced: consistencia real 50%, $139/mes + $149 activación." },
  { tone: "warn", text: "FundedNext Flex: mínimo 3 días, entrada $134, reset $78. Overnight prohibido (flat 3:10 PM CT) en Topstep y FundedNext; permitido en MFFU." },
  { tone: "ok", text: "Tradeify GROWTH: DLL $1.250 soft confirmado oficialmente; Tradeify SELECT sin DLL y con consistencia soft." },
  { tone: "warn", text: "Earn2Trade GAU50: conflicto de fuentes sobre mínimo 10 días; su EOD incluye equity flotante abierta y DLL es hard ($1.100)." }
];

/* ============================================================================
   2. MOTORES MATEMÁTICOS EXACTOS (DP MARKOV · BARRERAS · RUINA GAUSS-SEIDEL)
   ============================================================================ */

/**
 * Motor 1: Solver DP exacto para evaluación de fondeo (cadena de Markov absorbente a 21 días).
 * Target alcanzado es éxito absorbente (los días mínimos restantes se cumplen en plano).
 */
function solveExact(cfg, policy) {
  const tgt = cfg.tgt, dd = cfg.dd;
  const cap = cfg.cons != null ? cfg.tgt * cfg.cons : null;
  const dll = cfg.dllOn && cfg.dll > 0 ? cfg.dll : null;
  const er = cfg.risk, ep = er * cfg.R, p = 1 / (1 + cfg.R);
  const lock = cfg.lock;
  const mP = new Map(), mT = new Map();
  const MAX_MEMO = 85000;
  let coarse = false;

  const flUp = (f, c) => {
    let x = c - dd;
    if (lock != null) x = Math.min(x, lock);
    return Math.max(f, x);
  };

  const keyOf = (d, c, f) => {
    if (coarse) return `${d}|${Math.round(c / 10)}|${Math.round(f / 10)}`;
    return `${d}|${Math.round(c * 4)}|${Math.round(f * 4)}`;
  };

  function P(d, c, f) {
    if (d >= DAYS) return c >= tgt ? 1 : 0;
    if (c >= tgt) return 1;
    const margin = c - f;
    let rr, g, pt;
    if (policy === "A" && margin >= er - 1e-9) {
      rr = er; g = ep; pt = p;
    } else {
      rr = dll != null ? Math.min(margin, dll) : margin;
      g = tgt - c;
      if (cap != null) g = Math.min(g, cap);
      if (g <= 1e-9 || rr <= 1e-9) return 0;
      pt = rr / (rr + g);
    }
    if (mP.size > MAX_MEMO) coarse = true;
    const k = keyOf(d, c, f);
    if (mP.has(k)) return mP.get(k);
    const cw = c + g;
    let rw;
    if (cw <= f) rw = 0;
    else if (cw >= tgt) rw = 1;
    else rw = P(d + 1, cw, flUp(f, cw));
    const cl = c - rr;
    const rl = cl <= f ? 0 : P(d + 1, cl, flUp(f, cl));
    const v = pt * rw + (1 - pt) * rl;
    mP.set(k, v);
    return v;
  }

  function Tr(d, c, f) {
    if (d >= DAYS || c >= tgt) return 0;
    const margin = c - f;
    let rr, g, pt;
    if (policy === "A" && margin >= er - 1e-9) {
      rr = er; g = ep; pt = p;
    } else {
      rr = dll != null ? Math.min(margin, dll) : margin;
      g = tgt - c;
      if (cap != null) g = Math.min(g, cap);
      if (g <= 1e-9 || rr <= 1e-9) return 0;
      pt = rr / (rr + g);
    }
    const k = "T" + keyOf(d, c, f);
    if (mT.has(k)) return mT.get(k);
    const cw = c + g;
    const tw = cw <= f ? 0 : (cw >= tgt ? 0 : Tr(d + 1, cw, flUp(f, cw)));
    const cl = c - rr;
    const tl = cl <= f ? 0 : Tr(d + 1, cl, flUp(f, cl));
    const v = 1 + pt * tw + (1 - pt) * tl;
    mT.set(k, v);
    return v;
  }

  return { P: P(0, 0, -dd) * 100, avgT: Tr(0, 0, -dd) };
}

/**
 * Motor 2: Recursión de barreras exacta en Fase Fondeada (harvest ASAP + One-shot).
 */
function fundedCalc(cfg) {
  const memo = new Map();
  const cap = cfg.cap > 0 ? cfg.cap : Infinity;
  const maxp = cfg.maxp > 0 ? cfg.maxp : Infinity;

  function floorNext(f, high, nNext) {
    if (!cfg.trailing) return f;
    let nf = high - cfg.dd;
    if (cfg.lock != null) nf = Math.min(nf, cfg.lock);
    if (cfg.payoutFloor != null && nNext >= 1) nf = Math.max(nf, cfg.payoutFloor);
    return Math.max(f, nf);
  }

  function rec(b, f, n, depth) {
    if (depth > 80) return { ew: 0, res: b, n: 0 };
    const key = `${Math.round(b * 4)}|${Math.round(f * 4)}|${cfg.maxp > 0 ? n : 0}`;
    if (memo.has(key)) return memo.get(key);
    let res;
    if (n >= maxp) {
      res = { ew: 0, res: b, n: 0 };
    } else {
      const trig = cfg.buffer + Math.max(cfg.step, cfg.min_w);
      const p = trig > f ? (b - f) / (trig - f) : 0;
      const w = Math.min(cap, cfg.frac * trig, trig - cfg.buffer);
      if (p <= 1e-12 || w <= 1e-9 || trig <= f) {
        res = { ew: 0, res: b, n: 0 };
      } else {
        const bNext = trig - w;
        const fNext = floorNext(f, trig, n + 1);
        if (Math.abs(bNext - b) < 1e-6 && Math.abs(fNext - f) < 1e-6) {
          const k = p < 1 - 1e-12 ? p / (1 - p) : 0;
          res = { ew: cfg.split * w * k, res: f, n: k };
        } else {
          const r2 = rec(bNext, fNext, n + 1, depth + 1);
          res = {
            ew: p * (cfg.split * w + r2.ew),
            res: p * r2.res + (1 - p) * f,
            n: p * (1 + r2.n)
          };
        }
      }
    }
    memo.set(key, res);
    return res;
  }

  const r = rec(0, -cfg.dd, 0, 0);
  const trig0 = cfg.buffer + Math.max(cfg.step, cfg.min_w);
  const pAny = trig0 > -cfg.dd ? Math.min(Math.max(cfg.dd / (trig0 + cfg.dd), 0), 1) : 0;
  return {
    ew: r.ew,
    res: r.res,
    n: r.n,
    pAny,
    eta: cfg.dd > 0 ? (r.ew / cfg.dd) * 100 : 0,
    e_days: r.n * (cfg.days || 1)
  };
}

function fundedOneShot(cfg) {
  const cap = cfg.cap > 0 ? cfg.cap : Infinity;
  const f = -cfg.dd;
  const trig = cfg.buffer + cfg.dd;
  const w = Math.min(cap, cfg.frac * trig, trig - cfg.buffer);
  if (w <= 1e-9 || trig <= f) return { ew: 0, pAny: 0 };
  const p = (0 - f) / (trig - f);
  return { ew: p * cfg.split * w, pAny: p };
}

/**
 * Motor 3: DP exacta día-a-día para 1er retiro XFA y cadena de hasta N=15 retiros (familia R-1:1).
 */
function xfaFirstDP(T, cfg) {
  const memo = new Map();
  const winsReq = cfg.wins || 5;
  const floorOf = peak => {
    if (!cfg.trail) return -cfg.dd;
    const b0 = Math.max(-cfg.dd, peak - cfg.dd);
    return cfg.lock == null ? b0 : Math.min(b0, cfg.lock);
  };

  function rec(wins, b, peak) {
    if (wins >= winsReq) {
      const w = Math.min(cfg.frac * b, cfg.cap);
      return { ew: cfg.split * w, p: 1 };
    }
    const f = floorOf(peak);
    const key = `${wins}|${Math.round(b * 2)}|${Math.round(peak * 2)}`;
    if (memo.has(key)) return memo.get(key);
    const r = wins === 0 ? b - f : cfg.min;
    const g = wins === 0 ? T : cfg.min;
    let res;
    if (r <= 1e-9 || g <= 1e-9) {
      res = { ew: 0, p: 0 };
    } else {
      const p = r / (r + g);
      const bw = b + g;
      const pk = Math.max(peak, bw);
      const w1 = rec(wins + 1, bw, pk);
      const bl = b - r;
      const l1 = bl <= f + 1e-9 ? { ew: 0, p: 0 } : rec(wins, bl, peak);
      res = { ew: p * w1.ew + (1 - p) * l1.ew, p: p * w1.p + (1 - p) * l1.p };
    }
    memo.set(key, res);
    return res;
  }

  const r = rec(0, 0, 0);
  return { p: r.p, ew: r.ew, w: r.p > 0 ? r.ew / r.p : 0 };
}

function dosRetirosDP(T, moda, Nmax, cfg) {
  const winsReq = cfg.wins || 5;
  Nmax = Math.max(1, Math.min(15, Math.round(Nmax)));
  const memo = new Map();
  const floorOf = peak => {
    if (!cfg.trail) return -cfg.dd;
    const b0 = Math.max(-cfg.dd, peak - cfg.dd);
    return cfg.lock == null ? b0 : Math.min(b0, cfg.lock);
  };
  const pkPost = pk => (cfg.floor != null ? cfg.dd + cfg.floor : pk);

  function rec(wins, b, peak, phase, sStart) {
    if (wins > winsReq) wins = winsReq;
    const key = `${phase}|${wins}|${Math.round(b * 2)}|${Math.round(peak * 2)}|${Math.round(sStart * 2)}|${moda}`;
    if (memo.has(key)) return memo.get(key);
    const f = floorOf(peak);
    const puede = wins >= winsReq && (phase === 1 || !cfg.bgs || b > sStart + 1e-9);
    let res;

    if (puede) {
      const gross = Math.min(cfg.frac * b, cfg.cap);
      const net = cfg.split * gross;
      if (phase >= Nmax) {
        const probs = Array(Nmax).fill(1);
        const ewk = Array(Nmax).fill(0);
        ewk[phase - 1] = net;
        res = { ew: net, probs, ewk };
      } else {
        const s = rec(0, b - gross, pkPost(peak), phase + 1, b - gross);
        const probs = s.probs.map((v, i) => (i < phase ? 1 : v));
        const ewk = s.ewk.map((v, i) => (i === phase - 1 ? net : (i < phase - 1 ? 0 : v)));
        res = { ew: net + s.ew, probs, ewk };
      }
    } else if (cfg.bgs && wins >= winsReq && phase >= 2) {
      // Forma cerrada de ruina del jugador para cruzar sStart + win_min
      const cross = sStart + cfg.min;
      const pCross = cross > 0 ? Math.min(Math.max(b / cross, 0), 1) : 0;
      const wnetC = cfg.split * Math.min(cfg.frac * cross, cfg.cap);
      const post = cross - wnetC / cfg.split;
      let ew = pCross * wnetC;
      let probs = Array(Nmax).fill(0);
      let ewk = Array(Nmax).fill(0);
      if (phase < Nmax) {
        const s = rec(0, post, pkPost(post), phase + 1, post);
        ew += pCross * s.ew;
        probs = s.probs.map((v, i) => (i < phase - 1 ? 1 : (i === phase - 1 ? pCross : pCross * v)));
        ewk = s.ewk.map((v, i) => (i === phase - 1 ? pCross * wnetC : (i < phase - 1 ? 0 : pCross * v)));
      } else {
        probs[phase - 1] = pCross;
        ewk[phase - 1] = pCross * wnetC;
      }
      res = { ew, probs, ewk };
    } else {
      let r, g;
      if (phase === 1) {
        if (wins === 0) { r = b - f; g = T; }
        else { r = cfg.min; g = cfg.min; }
      } else {
        if (moda === "allin") { r = b - f; g = cfg.min; }
        else { r = cfg.min; g = cfg.min; }
      }
      if (r <= 1e-9 || g <= 1e-9) {
        res = { ew: 0, probs: Array(Nmax).fill(0), ewk: Array(Nmax).fill(0) };
      } else {
        const p = r / (r + g);
        const bw = b + g;
        const pk = Math.max(peak, bw);
        const w = rec(wins + 1, bw, pk, phase, sStart);
        const bl = b - r;
        const l = bl <= f + 1e-9
          ? { ew: 0, probs: Array(Nmax).fill(0), ewk: Array(Nmax).fill(0) }
          : rec(wins, bl, peak, phase, sStart);
        const probs = [], ewk = [];
        for (let i = 0; i < Nmax; i++) {
          probs.push(p * w.probs[i] + (1 - p) * l.probs[i]);
          ewk.push(p * w.ewk[i] + (1 - p) * l.ewk[i]);
        }
        res = { ew: p * w.ew + (1 - p) * l.ew, probs, ewk };
      }
    }
    memo.set(key, res);
    return res;
  }

  const f1 = xfaFirstDP(T, cfg);
  const tot = rec(0, 0, 0, 1, 0);
  return { p1: f1.p, ew1: f1.ew, probs: tot.probs, ewk: tot.ewk, ewTot: tot.ew };
}

/**
 * Motor 4: Riesgo de Ruina exacto (Gauss-Seidel indefinido + capas finitas a X intentos).
 */
function ruinInfinite(pCycle, prize, cost) {
  const u = 25;
  const down = Math.max(1, Math.round(cost / u));
  const up = Math.round((prize - cost) / u);
  const n = Math.floor(30000 / u);
  const F = new Float64Array(n + 1);
  if (up <= 0 || pCycle * prize <= cost) {
    F.fill(1);
    return { u, n, F };
  }
  for (let b = 0; b < Math.min(down, n + 1); b++) F[b] = 1;
  for (let it = 0; it < 900; it++) {
    let delta = 0;
    for (let b = n; b >= down; b--) {
      const hi = b + up;
      const v = pCycle * (hi > n ? 0 : F[hi]) + (1 - pCycle) * F[b - down];
      const d = Math.abs(v - F[b]);
      if (d > delta) delta = d;
      F[b] = v;
    }
    if (delta < 1e-6) break;
  }
  return { u, n, F };
}

function ruinFinite(pCycle, prize, cost, X) {
  const u = 25;
  const down = Math.max(1, Math.round(cost / u));
  const up = Math.round((prize - cost) / u);
  const n = Math.floor(30000 / u);
  const Xl = Math.max(1, Math.min(Math.round(X), 350));
  let cur = new Float64Array(n + 1);
  for (let b = 0; b < Math.min(down, n + 1); b++) cur[b] = 1;
  for (let c = 1; c <= Xl; c++) {
    const nxt = new Float64Array(n + 1);
    for (let b = 0; b < Math.min(down, n + 1); b++) nxt[b] = 1;
    for (let b = down; b <= n; b++) {
      const hi = b + up;
      const wv = hi > n ? 0 : (hi < down ? 1 : cur[hi]);
      nxt[b] = pCycle * wv + (1 - pCycle) * cur[b - down];
    }
    cur = nxt;
  }
  return { u, n, F: cur };
}

function ruinAt(arr, bankroll) {
  const i = Math.max(0, Math.min(arr.n, Math.round(bankroll / arr.u)));
  return arr.F[i];
}

function findMinBankroll(arr, threshold) {
  if (arr.F[arr.n] >= threshold) return null;
  for (let i = 0; i <= arr.n; i++) {
    if (arr.F[i] < threshold) return i * arr.u;
  }
  return null;
}

/* ============================================================================
   3. ENRIQUECIMIENTO DE FIRMAS Y UTILIDADES DE FORMATO
   ============================================================================ */

   const ENRICHED_FIRMS = RAW_FIRMS.map((f, idx) => {
  const p = f.PB / 100;
  const eFails = (1 - p) / p;
  const eCost = Math.round(f.entry + f.reset * eFails + f.act);
  const medAttempts = Math.ceil(Math.log(0.5) / Math.log(1 - p));
  const p90Attempts = Math.ceil(Math.log(0.1) / Math.log(1 - p));
  const costP90 = Math.round(f.cost + (p90Attempts - 1) * f.reset + f.act);
  const usdPerPp = f.cost / f.PB;
  const theoCeiling = (f.dd / (f.dd + f.tgt)) * 100;
  const dpA = solveExact({
    tgt: f.tgt, dd: f.dd, minDays: f.minDays, cons: f.cons,
    dll: f.dll, dllOn: f.dll != null, dllType: f.dllType,
    lock: f.lock, risk: f.er, R: f.R
  }, "A");
  const fd = fundedCalc(f.funded);
  const ew = Math.round(fd.ew);
  const ev = Math.round(p * fd.ew - eCost);
  const evCeil = Math.round(p * f.funded.dd - eCost);
  const isLegacy = f.payout.nota.includes("LEGACY");
  const isIntraday = f.ddTipo.toUpperCase().includes("INTRADAY");
  const hasHardDll = f.dllType === "hard";
  const needsCheck = f.payout.nota.includes("NEEDS_CHECK");

  return {
    ...f,
    idx,
    eFails,
    eCost,
    medAttempts,
    p90Attempts,
    costP90,
    usdPerPp,
    theoCeiling,
    trA: dpA.avgT,
    deltaBA: f.PB - f.PA,
    bestPolicy: f.PB >= f.PA ? "B" : "A",
    attemptsPerPass: 1 / p,
    ew,
    ewExact: fd.ew,
    pAny: +(fd.pAny * 100).toFixed(1),
    nRet: +fd.n.toFixed(2),
    eta: +fd.eta.toFixed(1),
    residual: Math.round(fd.res),
    eDays: Math.round(fd.e_days),
    ev,
    evCeil,
    isLegacy,
    isIntraday,
    hasHardDll,
    needsCheck
  };
});

const XFA_FIRMS = ENRICHED_FIRMS.filter(f => Boolean(f.xfa));

const fmtMoney = (v, signed = false) => {
  const n = Math.round(v);
  const abs = Math.abs(n).toLocaleString("es-ES");
  if (n < 0) return `−$${abs}`;
  if (signed && n > 0) return `+$${abs}`;
  return `$${abs}`;
};

const fmtPct = (v, dec = 1) => `${Number(v).toFixed(dec)}%`;

function exportCSV(filename, headers, rows) {
  try {
    const esc = val => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const lines = [headers.map(esc).join(";"), ...rows.map(r => r.map(esc).join(";"))];
    const blob = new Blob(["\ufeff" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(url);
      a.remove();
    }, 400);
    return true;
  } catch {
    return false;
  }
}

/* ============================================================================
   4. COMPONENTES DE GRÁFICOS SVG NÍTIDOS E INTERACTIVOS
   ============================================================================ */

/**
 * Mapa Estratégico de Dispersión (SVG):
 * Eje X = Coste esperado hasta fondear ($), Eje Y = P_B (%) o EV* ($).
 * Tamaño de burbuja = E[W] fondeada. Color = EV* positivo / neutro / negativo.
 */
function StrategicScatterChart({ firms, yMetric, onSelectFirm, dark }) {
  const [hovered, setHovered] = useState(null);
  const W = 760, H = 360;
  const pad = { l: 58, r: 28, t: 26, b: 48 };
  const plotW = W - pad.l - pad.r;
  const plotH = H - pad.t - pad.b;

  const maxCost = Math.max(700, ...firms.map(f => f.eCost)) * 1.07;
  const minCost = 0;

  const yVals = firms.map(f => (yMetric === "PB" ? f.PB : f.ev));
  const minY = yMetric === "PB" ? 15 : Math.min(-250, Math.min(...yVals) - 80);
  const maxY = yMetric === "PB" ? 56 : Math.max(450, Math.max(...yVals) + 90);
  const maxEw = Math.max(...firms.map(f => f.ew), 1500);

  const sx = v => pad.l + ((v - minCost) / (maxCost - minCost)) * plotW;
  const sy = v => pad.t + plotH - ((v - minY) / (maxY - minY)) * plotH;
  const sr = ew => 7 + Math.sqrt(Math.max(ew, 200) / maxEw) * 14;

  const xTicks = [0, 150, 300, 450, 600, 750, 900].filter(t => t <= maxCost);
  const yTicks = yMetric === "PB"
    ? [20, 25, 30, 35, 40, 45, 50, 55]
    : [-400, -200, 0, 200, 400, 600].filter(t => t >= minY && t <= maxY);

  const gridStroke = dark ? "rgba(148,163,184,0.13)" : "rgba(15,23,42,0.09)";
  const textFill = dark ? "#94a3b8" : "#64748b";
  const goldXEnd = sx(Math.min(280, maxCost));
  const goldYEnd = sy(yMetric === "PB" ? 35 : 150);

  return (
    <div className="relative w-full select-none">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto overflow-visible">
        {/* Zona Oro: barata y alta probabilidad / EV* */}
        <rect
          x={pad.l}
          y={pad.t}
          width={Math.max(0, goldXEnd - pad.l)}
          height={Math.max(0, goldYEnd - pad.t)}
          rx="10"
          fill={dark ? "rgba(16,185,129,0.09)" : "rgba(16,185,129,0.08)"}
          stroke={dark ? "rgba(16,185,129,0.3)" : "rgba(5,150,105,0.28)"}
          strokeDasharray="4 4"
        />
        <text
          x={pad.l + 10}
          y={pad.t + 17}
          fontSize="10.5"
          fontWeight="700"
          fill={dark ? "#34d399" : "#059669"}
        >
          ★ ZONA ORO: barata y {yMetric === "PB" ? "probable" : "con EV* alto"}
        </text>

        {/* Grid horizontal */}
        {yTicks.map(t => (
          <g key={t}>
            <line
              x1={pad.l} y1={sy(t)} x2={W - pad.r} y2={sy(t)}
              stroke={t === 0 && yMetric === "EV" ? (dark ? "#64748b" : "#94a3b8") : gridStroke}
              strokeDasharray={t === 0 && yMetric === "EV" ? "5 4" : undefined}
              strokeWidth={t === 0 && yMetric === "EV" ? 1.5 : 1}
            />
            <text x={pad.l - 9} y={sy(t) + 3.5} textAnchor="end" fontSize="10.5" fill={textFill} className="tabular-nums">
              {yMetric === "PB" ? `${t}%` : fmtMoney(t, true)}
            </text>
          </g>
        ))}

        {/* Grid vertical */}
        {xTicks.map(t => (
          <g key={t}>
            <line x1={sx(t)} y1={pad.t} x2={sx(t)} y2={H - pad.b} stroke={gridStroke} />
            <text x={sx(t)} y={H - pad.b + 18} textAnchor="middle" fontSize="10.5" fill={textFill} className="tabular-nums">
              ${t}
            </text>
          </g>
        ))}

        {/* Etiquetas de ejes */}
        <text x={pad.l + plotW / 2} y={H - 8} textAnchor="middle" fontSize="11" fontWeight="600" fill={textFill}>
          ← Más barata · Coste esperado hasta fondear ($) · Más cara →
        </text>
        <text
          x={14} y={pad.t + plotH / 2}
          textAnchor="middle" fontSize="11" fontWeight="600" fill={textFill}
          transform={`rotate(-90 14 ${pad.t + plotH / 2})`}
        >
          {yMetric === "PB" ? "Probabilidad exacta P_B (%)" : "Esperanza estructural EV* ($)"}
        </text>

        {/* Burbujas */}
        {firms.map(f => {
          const cx = sx(f.eCost);
          const cy = sy(yMetric === "PB" ? f.PB : f.ev);
          const r = sr(f.ew);
          const isHov = hovered?.name === f.name;
          const color = f.ev > 0 ? "#10b981" : (f.ev >= -100 ? "#f59e0b" : "#f43f5e");
          const showLabel = isHov || ["MFF Builder", "TakeProfit PRO 50K", "MFF Rapid", "Topstep No-Act", "Tradeify SELECT", "Topstep 100K Std", "Alpha Advanced"].includes(f.name);

          return (
            <g
              key={f.name}
              className="cursor-pointer transition-opacity"
              opacity={hovered && !isHov ? 0.45 : 1}
              onMouseEnter={() => setHovered(f)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => onSelectFirm(f)}
            >
              {isHov && (
                <circle cx={cx} cy={cy} r={r + 5} fill="none" stroke={color} strokeWidth="2" opacity="0.7" />
              )}
              <circle
                cx={cx} cy={cy} r={r}
                fill={color}
                fillOpacity={f.isLegacy || f.isIntraday ? 0.35 : 0.72}
                stroke={isHov ? (dark ? "#ffffff" : "#0f172a") : color}
                strokeWidth={isHov ? 2.2 : 1.5}
                strokeDasharray={f.isLegacy || f.isIntraday ? "3 2" : undefined}
              />
              {showLabel && (
                <text
                  x={cx}
                  y={cy - r - 5}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight={isHov ? "700" : "600"}
                  fill={dark ? "#e2e8f0" : "#1e293b"}
                  style={{ pointerEvents: "none" }}
                >
                  {f.name.replace("Earn2Trade ", "E2T ").replace("FundedNext ", "FN ")}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Tooltip flotante */}
      {hovered && (
        <div
          className={`pointer-events-none absolute top-3 right-3 z-20 w-64 rounded-xl border p-3 shadow-xl backdrop-blur-md text-xs ${
            dark ? "bg-slate-900/95 border-slate-700 text-slate-100" : "bg-white/95 border-slate-200 text-slate-800"
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="font-bold text-sm">{hovered.name}</span>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-sky-500/15 text-sky-400">{hovered.cta}</span>
          </div>
          <div className="grid grid-cols-2 gap-y-1 gap-x-2 tabular-nums">
            <span className="opacity-65">P_B exacta:</span>
            <span className="text-right font-bold text-emerald-400">{fmtPct(hovered.PB, 2)}</span>
            <span className="opacity-65">E[Coste]:</span>
            <span className="text-right font-bold">{fmtMoney(hovered.eCost)}</span>
            <span className="opacity-65">E[W] fondeada:</span>
            <span className="text-right font-bold">{fmtMoney(hovered.ew)}</span>
            <span className="opacity-65">EV* estructural:</span>
            <span className={`text-right font-bold ${hovered.ev > 0 ? "text-emerald-400" : "text-rose-400"}`}>
              {fmtMoney(hovered.ev, true)}
            </span>
          </div>
          {(hovered.isLegacy || hovered.isIntraday || hovered.hasHardDll) && (
            <div className="mt-2 pt-1.5 border-t border-amber-500/20 text-[10.5px] text-amber-400">
              {hovered.isLegacy && "⚠ Legacy (sin compras nuevas) "}
              {hovered.isIntraday && "⚠ Trailing intradía en vivo "}
              {hovered.hasHardDll && "⚠ DLL Hard "}
            </div>
          )}
          <div className="mt-2 text-[10px] opacity-60">Clic para abrir Radiografía completa →</div>
        </div>
      )}
    </div>
  );
}

/**
 * Gráfica SVG Interactiva: P_A(riesgo) vs P_B all-in vs Techo Martingala.
 */
function EvalSweepChart({ points, pB, theo, currentRisk, dark }) {
  const [hoverIdx, setHoverIdx] = useState(null);
  const W = 680, H = 265;
  const pad = { l: 48, r: 22, t: 22, b: 38 };
  const plotW = W - pad.l - pad.r;
  const plotH = H - pad.t - pad.b;

  if (!points.length) return null;
  const maxX = points[points.length - 1].x;
  const maxY = Math.max(theo + 4, pB + 4, ...points.map(p => p.P)) + 2;

  const sx = x => pad.l + (x / maxX) * plotW;
  const sy = y => pad.t + plotH - (y / maxY) * plotH;

  const pathD = points.map((p, i) => `${i === 0 ? "M" : "L"}${sx(p.x).toFixed(1)},${sy(p.P).toFixed(1)}`).join(" ");
  const areaD = `${pathD} L${sx(maxX).toFixed(1)},${sy(0).toFixed(1)} L${sx(points[0].x).toFixed(1)},${sy(0).toFixed(1)} Z`;

  const handleMove = e => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = ((e.clientX - rect.left) / rect.width) * W;
    let best = 0, bd = Infinity;
    points.forEach((p, i) => {
      const d = Math.abs(sx(p.x) - rx);
      if (d < bd) { bd = d; best = i; }
    });
    setHoverIdx(best);
  };

  const active = hoverIdx != null ? points[hoverIdx] : null;
  const curPt = points.reduce((a, p) => (Math.abs(p.x - currentRisk) < Math.abs(a.x - currentRisk) ? p : a), points[0]);
  const gridStroke = dark ? "rgba(148,163,184,0.13)" : "rgba(15,23,42,0.09)";
  const textFill = dark ? "#94a3b8" : "#64748b";

  return (
    <div className="relative w-full select-none">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto cursor-crosshair"
        onMouseMove={handleMove}
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id="evalAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {[0, 10, 20, 30, 40, 50, 60].filter(v => v <= maxY).map(g => (
          <g key={g}>
            <line x1={pad.l} y1={sy(g)} x2={W - pad.r} y2={sy(g)} stroke={gridStroke} />
            <text x={pad.l - 8} y={sy(g) + 3.5} textAnchor="end" fontSize="10" fill={textFill} className="tabular-nums">{g}%</text>
          </g>
        ))}

        {[0, 0.25, 0.5, 0.75, 1].map(t => {
          const v = Math.round(maxX * t);
          return (
            <text key={t} x={sx(v)} y={H - 12} textAnchor="middle" fontSize="10" fill={textFill} className="tabular-nums">
              ${v}
            </text>
          );
        })}

        {/* Techo teórico */}
        <line x1={pad.l} y1={sy(theo)} x2={W - pad.r} y2={sy(theo)} stroke={textFill} strokeDasharray="5 4" strokeWidth="1.4" />
        <text x={W - pad.r - 4} y={sy(theo) - 5} textAnchor="end" fontSize="10" fontWeight="600" fill={textFill}>
          Techo martingala {theo.toFixed(1)}%
        </text>

        {/* Línea P_B */}
        <line x1={pad.l} y1={sy(pB)} x2={W - pad.r} y2={sy(pB)} stroke="#10b981" strokeWidth="2.2" />
        <text x={pad.l + 6} y={sy(pB) - 6} fontSize="10.5" fontWeight="700" fill="#10b981">
          Política B (All-in) {pB.toFixed(1)}%
        </text>

        {/* Área y curva P_A */}
        <path d={areaD} fill="url(#evalAreaGrad)" />
        <path d={pathD} fill="none" stroke="#38bdf8" strokeWidth="2.4" strokeLinejoin="round" />

        {/* Marcador del riesgo actual */}
        <line x1={sx(curPt.x)} y1={pad.t} x2={sx(curPt.x)} y2={H - pad.b} stroke="#a78bfa" strokeDasharray="3 3" strokeWidth="1.3" />
        <circle cx={sx(curPt.x)} cy={sy(curPt.P)} r="5" fill="#a78bfa" stroke={dark ? "#0f172a" : "#fff"} strokeWidth="2" />

        {/* Crosshair hover */}
        {active && (
          <g>
            <line x1={sx(active.x)} y1={pad.t} x2={sx(active.x)} y2={H - pad.b} stroke={dark ? "#cbd5e1" : "#334155"} strokeWidth="1" opacity="0.6" />
            <circle cx={sx(active.x)} cy={sy(active.P)} r="5.5" fill="#38bdf8" stroke="#fff" strokeWidth="2" />
          </g>
        )}
      </svg>

      {active && (
        <div
          className={`pointer-events-none absolute top-2 right-3 rounded-lg border px-3 py-2 text-xs shadow-lg tabular-nums ${
            dark ? "bg-slate-900/95 border-slate-700 text-slate-100" : "bg-white/95 border-slate-200 text-slate-800"
          }`}
        >
          <div className="font-bold text-sky-400">Riesgo plan A: ${active.x}</div>
          <div>P_A: <span className="font-bold">{active.P.toFixed(2)}%</span> · P_B: <span className="font-bold text-emerald-400">{pB.toFixed(2)}%</span></div>
          <div className="opacity-70">Δ vs All-in: {(pB - active.P >= 0 ? "+" : "")}{(pB - active.P).toFixed(2)} pp</div>
        </div>
      )}
    </div>
  );
}

/**
 * Gráfica SVG Interactiva: E[W](step) en Fase Fondeada.
 */
function FundedStepChart({ points, techo, currentStep, dark }) {
  const [hoverIdx, setHoverIdx] = useState(null);
  const W = 680, H = 250;
  const pad = { l: 54, r: 22, t: 22, b: 36 };
  const plotW = W - pad.l - pad.r;
  const plotH = H - pad.t - pad.b;

  if (!points.length) return null;
  const maxX = Math.max(100, points[points.length - 1].x);
  const maxY = Math.max(techo, ...points.map(p => p.ew)) * 1.12 + 50;

  const sx = x => pad.l + (x / maxX) * plotW;
  const sy = y => pad.t + plotH - (y / maxY) * plotH;

  const pathD = points.map((p, i) => `${i === 0 ? "M" : "L"}${sx(p.x).toFixed(1)},${sy(p.ew).toFixed(1)}`).join(" ");
  const curPt = points.reduce((a, p) => (Math.abs(p.x - currentStep) < Math.abs(a.x - currentStep) ? p : a), points[0]);
  const active = hoverIdx != null ? points[hoverIdx] : null;
  const gridStroke = dark ? "rgba(148,163,184,0.13)" : "rgba(15,23,42,0.09)";
  const textFill = dark ? "#94a3b8" : "#64748b";
  const yStep = Math.max(250, Math.round(maxY / 5 / 250) * 250);
  const yTicks = [];
  for (let v = 0; v <= maxY; v += yStep) yTicks.push(v);

  const handleMove = e => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = ((e.clientX - rect.left) / rect.width) * W;
    let best = 0, bd = Infinity;
    points.forEach((p, i) => {
      const d = Math.abs(sx(p.x) - rx);
      if (d < bd) { bd = d; best = i; }
    });
    setHoverIdx(best);
  };

  return (
    <div className="relative w-full select-none">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto cursor-crosshair" onMouseMove={handleMove} onMouseLeave={() => setHoverIdx(null)}>
        {yTicks.map(v => (
          <g key={v}>
            <line x1={pad.l} y1={sy(v)} x2={W - pad.r} y2={sy(v)} stroke={gridStroke} />
            <text x={pad.l - 8} y={sy(v) + 3.5} textAnchor="end" fontSize="10" fill={textFill} className="tabular-nums">
              ${v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}
            </text>
          </g>
        ))}
        {[0, 0.25, 0.5, 0.75, 1].map(t => {
          const v = Math.round(maxX * t);
          return <text key={t} x={sx(v)} y={H - 10} textAnchor="middle" fontSize="10" fill={textFill} className="tabular-nums">${v}</text>;
        })}

        <line x1={pad.l} y1={sy(techo)} x2={W - pad.r} y2={sy(techo)} stroke={textFill} strokeDasharray="5 4" strokeWidth="1.4" />
        <text x={W - pad.r - 4} y={sy(techo) - 5} textAnchor="end" fontSize="10" fontWeight="600" fill={textFill}>
          Techo split·DD ({fmtMoney(techo)})
        </text>

        <path d={pathD} fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx={sx(curPt.x)} cy={sy(curPt.ew)} r="5.5" fill="#38bdf8" stroke={dark ? "#0f172a" : "#fff"} strokeWidth="2" />

        {active && (
          <g>
            <line x1={sx(active.x)} y1={pad.t} x2={sx(active.x)} y2={H - pad.b} stroke={textFill} strokeDasharray="3 3" />
            <circle cx={sx(active.x)} cy={sy(active.ew)} r="5.5" fill="#10b981" stroke="#fff" strokeWidth="2" />
          </g>
        )}
      </svg>

      {active && (
        <div className={`pointer-events-none absolute top-2 right-3 rounded-lg border px-3 py-1.5 text-xs shadow-lg tabular-nums ${
          dark ? "bg-slate-900/95 border-slate-700 text-slate-100" : "bg-white/95 border-slate-200 text-slate-800"
        }`}>
          Step <b>${active.x}</b> → E[W] <b className="text-emerald-400">{fmtMoney(active.ew)}</b>
        </div>
      )}
    </div>
  );
}

/**
 * Gráfica SVG Interactiva: EV acumulado vs N retiros (Molino 1:1 vs All-in).
 */
function MultiPayoutChart({ molinoSeries, allinSeries, selectedN, dark }) {
  const [hoverN, setHoverN] = useState(null);
  const W = 680, H = 235;
  const pad = { l: 54, r: 22, t: 20, b: 34 };
  const plotW = W - pad.l - pad.r;
  const plotH = H - pad.t - pad.b;

  const allVals = [0, ...molinoSeries, ...allinSeries];
  const minY = Math.min(...allVals) - 40;
  const maxY = Math.max(...allVals) + 60;

  const sx = n => pad.l + ((n - 1) / 9) * plotW;
  const sy = v => pad.t + plotH - ((v - minY) / (maxY - minY)) * plotH;

  const pathOf = arr => arr.map((v, i) => `${i === 0 ? "M" : "L"}${sx(i + 1).toFixed(1)},${sy(v).toFixed(1)}`).join(" ");
  const gridStroke = dark ? "rgba(148,163,184,0.13)" : "rgba(15,23,42,0.09)";
  const textFill = dark ? "#94a3b8" : "#64748b";
  const yStep = Math.max(100, Math.round((maxY - minY) / 5 / 100) * 100);
  const yTicks = [];
  for (let v = Math.ceil(minY / yStep) * yStep; v <= maxY; v += yStep) yTicks.push(v);

  return (
    <div className="relative w-full select-none">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
        {yTicks.map(v => (
          <g key={v}>
            <line
              x1={pad.l} y1={sy(v)} x2={W - pad.r} y2={sy(v)}
              stroke={v === 0 ? (dark ? "#64748b" : "#94a3b8") : gridStroke}
              strokeDasharray={v === 0 ? "4 4" : undefined}
            />
            <text x={pad.l - 8} y={sy(v) + 3.5} textAnchor="end" fontSize="10" fill={textFill} className="tabular-nums">
              {fmtMoney(v, true)}
            </text>
          </g>
        ))}

        {/* Línea vertical N seleccionado */}
        {selectedN <= 10 && (
          <line x1={sx(selectedN)} y1={pad.t} x2={sx(selectedN)} y2={H - pad.b} stroke="#a78bfa" strokeDasharray="3 3" strokeWidth="1.4" />
        )}

        <path d={pathOf(allinSeries)} fill="none" stroke="#38bdf8" strokeWidth="2.2" />
        <path d={pathOf(molinoSeries)} fill="none" stroke="#10b981" strokeWidth="2.6" />

        {molinoSeries.map((vm, i) => {
          const n = i + 1;
          const va = allinSeries[i];
          const isH = hoverN === n;
          return (
            <g
              key={n}
              className="cursor-pointer"
              onMouseEnter={() => setHoverN(n)}
              onMouseLeave={() => setHoverN(null)}
            >
              <rect x={sx(n) - 18} y={pad.t} width="36" height={plotH} fill="transparent" />
              <circle cx={sx(n)} cy={sy(va)} r={isH ? 5.5 : 3.5} fill="#38bdf8" />
              <circle cx={sx(n)} cy={sy(vm)} r={isH ? 6 : 4} fill="#10b981" stroke={dark ? "#0f172a" : "#fff"} strokeWidth="1.5" />
              <text x={sx(n)} y={H - 10} textAnchor="middle" fontSize="10.5" fontWeight={n === selectedN ? "700" : "400"} fill={n === selectedN ? "#a78bfa" : textFill}>
                {n}
              </text>
            </g>
          );
        })}
      </svg>

      {hoverN != null && (
        <div className={`pointer-events-none absolute top-2 right-3 rounded-lg border px-3 py-2 text-xs shadow-lg tabular-nums ${
          dark ? "bg-slate-900/95 border-slate-700 text-slate-100" : "bg-white/95 border-slate-200 text-slate-800"
        }`}>
          <div className="font-bold mb-0.5">Hasta {hoverN} retiros</div>
          <div className="text-emerald-400">Molino 1:1: <b>{fmtMoney(molinoSeries[hoverN - 1], true)}</b></div>
          <div className="text-sky-400">All-in: <b>{fmtMoney(allinSeries[hoverN - 1], true)}</b></div>
        </div>
      )}
    </div>
  );
}

/**
 * Gráfica SVG Interactiva: P(ruina) vs Bankroll ($0 a $15.000) con marcador del bankroll actual.
 */

function RuinCurveChart({ infArr, finArr, currentBankroll, X, dark }) {
  const [hoverB, setHoverB] = useState(null);
  const W = 720, H = 285;
  const pad = { l: 48, r: 22, t: 22, b: 40 };
  const plotW = W - pad.l - pad.r;
  const plotH = H - pad.t - pad.b;
  const bMax = 15000;

  const sx = b => pad.l + (Math.min(b, bMax) / bMax) * plotW;
  const sy = p => pad.t + plotH - (p / 100) * plotH;

  const steps = [];
  for (let b = 0; b <= bMax; b += 150) steps.push(b);

  const infPath = steps.map((b, i) => `${i === 0 ? "M" : "L"}${sx(b).toFixed(1)},${sy(ruinAt(infArr, b) * 100).toFixed(1)}`).join(" ");
  const finPath = steps.map((b, i) => `${i === 0 ? "M" : "L"}${sx(b).toFixed(1)},${sy(ruinAt(finArr, b) * 100).toFixed(1)}`).join(" ");

  const curInf = ruinAt(infArr, currentBankroll) * 100;
  const curFin = ruinAt(finArr, currentBankroll) * 100;
  const gridStroke = dark ? "rgba(148,163,184,0.13)" : "rgba(15,23,42,0.09)";
  const textFill = dark ? "#94a3b8" : "#64748b";

  const handleMove = e => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = ((e.clientX - rect.left) / rect.width) * W;
    const rawB = ((rx - pad.l) / plotW) * bMax;
    setHoverB(Math.max(0, Math.min(bMax, Math.round(rawB / 100) * 100)));
  };

  return (
    <div className="relative w-full select-none">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto cursor-crosshair" onMouseMove={handleMove} onMouseLeave={() => setHoverB(null)}>
        {/* Zona segura < 5% */}
        <rect
          x={pad.l} y={sy(5)} width={plotW} height={sy(0) - sy(5)}
          fill={dark ? "rgba(16,185,129,0.12)" : "rgba(16,185,129,0.1)"}
        />
        <text x={W - pad.r - 6} y={sy(5) - 4} textAnchor="end" fontSize="9.5" fontWeight="700" fill="#10b981">
          Zona segura (&lt;5% ruina)
        </text>

        {[0, 25, 50, 75, 100].map(g => (
          <g key={g}>
            <line x1={pad.l} y1={sy(g)} x2={W - pad.r} y2={sy(g)} stroke={gridStroke} />
            <text x={pad.l - 8} y={sy(g) + 3.5} textAnchor="end" fontSize="10" fill={textFill} className="tabular-nums">{g}%</text>
          </g>
        ))}

        {[0, 3000, 6000, 9000, 12000, 15000].map(b => (
          <g key={b}>
            <line x1={sx(b)} y1={pad.t} x2={sx(b)} y2={H - pad.b} stroke={gridStroke} />
            <text x={sx(b)} y={H - 14} textAnchor="middle" fontSize="10" fill={textFill} className="tabular-nums">
              ${b === 0 ? "0" : `${b / 1000}k`}
            </text>
          </g>
        ))}

        {/* Curvas */}
        <path d={finPath} fill="none" stroke="#f59e0b" strokeWidth="2.2" strokeDasharray="6 3" />
        <path d={infPath} fill="none" stroke="#38bdf8" strokeWidth="2.6" />

        {/* Línea vertical tu bankroll */}
        <line x1={sx(currentBankroll)} y1={pad.t} x2={sx(currentBankroll)} y2={H - pad.b} stroke="#a78bfa" strokeWidth="2" strokeDasharray="4 3" />
        <circle cx={sx(currentBankroll)} cy={sy(curInf)} r="5.5" fill="#38bdf8" stroke="#fff" strokeWidth="2" />
        <circle cx={sx(currentBankroll)} cy={sy(curFin)} r="4.5" fill="#f59e0b" stroke="#fff" strokeWidth="1.5" />
        <text
          x={Math.min(W - pad.r - 45, Math.max(pad.l + 45, sx(currentBankroll)))}
          y={pad.t - 6}
          textAnchor="middle" fontSize="10" fontWeight="700" fill="#a78bfa"
        >
          Tu bankroll: {fmtMoney(currentBankroll)}
        </text>

        {/* Crosshair hover */}
        {hoverB != null && (
          <g>
            <line x1={sx(hoverB)} y1={pad.t} x2={sx(hoverB)} y2={H - pad.b} stroke={textFill} strokeWidth="1" opacity="0.5" />
            <circle cx={sx(hoverB)} cy={sy(ruinAt(infArr, hoverB) * 100)} r="5" fill="#38bdf8" />
          </g>
        )}
      </svg>

      {hoverB != null && (
        <div className={`pointer-events-none absolute top-3 right-3 rounded-lg border px-3 py-2 text-xs shadow-lg tabular-nums ${
          dark ? "bg-slate-900/95 border-slate-700 text-slate-100" : "bg-white/95 border-slate-200 text-slate-800"
        }`}>
          <div className="font-bold mb-0.5">Bankroll {fmtMoney(hoverB)}</div>
          <div className="text-sky-400">Ruina indefinida (∞): <b>{(ruinAt(infArr, hoverB) * 100).toFixed(2)}%</b></div>
          <div className="text-amber-400">Ruina en ≤{X} intentos: <b>{(ruinAt(finArr, hoverB) * 100).toFixed(2)}%</b></div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   5. DRAWER "RADIOGRAFÍA DE FIRMA" Y MODAL "GLOSARIO"
   ============================================================================ */
function FirmDrawer({ firm, dark, onClose, onSimulate, onToggleCompare, inCompare }) {
  if (!firm) return null;
  const effBar = Math.min(100, (firm.eta / (firm.funded.split * 100)) * 100);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className={`relative h-full w-full max-w-xl overflow-y-auto border-l p-5 sm:p-6 shadow-2xl ${
          dark ? "bg-slate-950 border-slate-800 text-slate-100" : "bg-white border-slate-200 text-slate-900"
        }`}
        onClick={e => e.stopPropagation()}
      >
        {/* Cabecera */}
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-500/20">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-sky-500/15 text-sky-400">{firm.cta}</span>
              <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                firm.ev > 0 ? "bg-emerald-500/15 text-emerald-400" : "bg-rose-500/15 text-rose-400"
              }`}>
                EV* {fmtMoney(firm.ev, true)}
              </span>
              {firm.isLegacy && <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-400">⚠ Legacy</span>}
              {firm.isIntraday && <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/15 text-rose-400">⚠ Trailing Intradía</span>}
              {firm.hasHardDll && <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/15 text-rose-400">⚠ DLL Hard</span>}
            </div>
            <h3 className="text-2xl font-extrabold tracking-tight">{firm.name}</h3>
            <p className={`text-xs mt-0.5 ${dark ? "text-slate-400" : "text-slate-500"}`}>
              Radiografía exacta (DP cadena de Markov · juego justo p = 1/(1+R))
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Cerrar radiografía"
            className={`p-2 rounded-lg border transition ${dark ? "border-slate-800 hover:bg-slate-800" : "border-slate-200 hover:bg-slate-100"}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Flujo en 4 pasos */}
        <div className="space-y-4 my-5">
          {/* Paso 1: Evaluación */}
          <div className={`rounded-xl border p-4 ${dark ? "bg-slate-900/70 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-sky-400">Paso 1 · Evaluación</span>
              <span className="text-xs font-semibold opacity-75">Aprox. 1 de cada {firm.attemptsPerPass.toFixed(1)} intentos</span>
            </div>
            <div className="grid grid-cols-3 gap-2 my-2 tabular-nums">
              <div className={`p-2.5 rounded-lg ${dark ? "bg-slate-950" : "bg-white border border-slate-200"}`}>
                <div className="text-[11px] opacity-65">P_B (All-in)</div>
                <div className="text-lg font-extrabold text-emerald-400">{fmtPct(firm.PB, 2)}</div>
              </div>
              <div className={`p-2.5 rounded-lg ${dark ? "bg-slate-950" : "bg-white border border-slate-200"}`}>
                <div className="text-[11px] opacity-65">P_A (Fijo)</div>
                <div className="text-lg font-extrabold text-sky-400">{fmtPct(firm.PA, 2)}</div>
              </div>
              <div className={`p-2.5 rounded-lg ${dark ? "bg-slate-950" : "bg-white border border-slate-200"}`}>
                <div className="text-[11px] opacity-65">Techo justo</div>
                <div className="text-lg font-bold opacity-80">{fmtPct(firm.theoCeiling, 1)}</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs mt-2.5">
              <div><span className="opacity-60">Target / DD:</span> <b className="tabular-nums">${firm.tgt.toLocaleString("es-ES")} / ${firm.dd.toLocaleString("es-ES")}</b></div>
              <div><span className="opacity-60">Consistencia:</span> <b>{firm.cons ? `${Math.round(firm.cons * 100)}% (soft)` : "Sin regla"}</b></div>
              <div><span className="opacity-60">DLL:</span> <b>{firm.dll ? `$${firm.dll} (${firm.dllType})` : "Sin DLL"}</b></div>
              <div><span className="opacity-60">Días mín / Overnight:</span> <b>{firm.minDays}d · {firm.onight}</b></div>
            </div>
            <div className="mt-2 text-[11.5px] opacity-75">Mecánica DD: {firm.ddTipo}</div>
          </div>

          {/* Paso 2: Bolsillo Real */}
          <div className={`rounded-xl border p-4 ${dark ? "bg-slate-900/70 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-violet-400">Paso 2 · Bolsillo real hasta fondear</span>
              <span className="text-xs font-semibold tabular-nums opacity-75">${firm.usdPerPp.toFixed(2)} / pp</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs mb-3 tabular-nums">
              <span className={`px-2 py-1 rounded-md ${dark ? "bg-slate-950" : "bg-white border border-slate-200"}`}>Entrada: <b>${firm.entry}</b></span>
              <span className="opacity-40">+</span>
              <span className={`px-2 py-1 rounded-md ${dark ? "bg-slate-950" : "bg-white border border-slate-200"}`}>Reset: <b>${firm.reset}</b> × {firm.eFails.toFixed(2)} fallos</span>
              {firm.act > 0 && (
                <>
                  <span className="opacity-40">+</span>
                  <span className={`px-2 py-1 rounded-md ${dark ? "bg-slate-950" : "bg-white border border-slate-200"}`}>Activación: <b>${firm.act}</b></span>
                </>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2.5 tabular-nums">
              <div className={`p-2.5 rounded-lg ${dark ? "bg-slate-950" : "bg-white border border-slate-200"}`}>
                <div className="text-[11px] opacity-65">Coste esperado medio</div>
                <div className="text-xl font-extrabold text-violet-400">{fmtMoney(firm.eCost)}</div>
                <div className="text-[11px] opacity-60">Mediana: {firm.medAttempts} {firm.medAttempts === 1 ? "intento" : "intentos"}</div>
              </div>
              <div className={`p-2.5 rounded-lg ${dark ? "bg-slate-950" : "bg-white border border-slate-200"}`}>
                <div className="text-[11px] opacity-65">Escenario pesimista (p90)</div>
                <div className="text-xl font-extrabold text-amber-400">{fmtMoney(firm.costP90)}</div>
                <div className="text-[11px] opacity-60">Hasta {firm.p90Attempts} intentos</div>
              </div>
            </div>
          </div>

          {/* Paso 3: Cuenta Fondeada */}
          <div className={`rounded-xl border p-4 ${dark ? "bg-slate-900/70 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Paso 3 · Cuenta fondeada y retiros</span>
              <span className="text-xs font-bold text-emerald-400">Split {firm.payout.split}</span>
            </div>
            <div className="grid grid-cols-3 gap-2 mb-3 tabular-nums">
              <div className={`p-2 rounded-lg ${dark ? "bg-slate-950" : "bg-white border border-slate-200"}`}>
                <div className="text-[11px] opacity-65">E[W] esperada</div>
                <div className="text-lg font-extrabold text-emerald-400">{fmtMoney(firm.ew)}</div>
              </div>
              <div className={`p-2 rounded-lg ${dark ? "bg-slate-950" : "bg-white border border-slate-200"}`}>
                <div className="text-[11px] opacity-65">P(≥1 retiro)</div>
                <div className="text-lg font-bold">{firm.pAny}%</div>
              </div>
              <div className={`p-2 rounded-lg ${dark ? "bg-slate-950" : "bg-white border border-slate-200"}`}>
                <div className="text-[11px] opacity-65">Eficiencia η</div>
                <div className="text-lg font-bold text-sky-400">{firm.eta}%</div>
              </div>
            </div>
            <div className="mb-2.5">
              <div className="flex justify-between text-[11px] mb-1 tabular-nums">
                <span className="opacity-70">Captura vs techo martingala ({Math.round(firm.funded.split * 100)}% del DD)</span>
                <span className="font-bold">{effBar.toFixed(0)}%</span>
              </div>
              <div className={`h-2 w-full rounded-full overflow-hidden ${dark ? "bg-slate-800" : "bg-slate-200"}`}>
                <div className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400" style={{ width: `${effBar}%` }} />
              </div>
            </div>
            <div className="space-y-1 text-xs">
              <div><span className="opacity-60">Cadencia:</span> <b>{firm.payout.cad}</b></div>
              <div><span className="opacity-60">Mín / Máx:</span> <b>{firm.payout.min} · {firm.payout.maxReq}</b></div>
              <div><span className="opacity-60">Buffer / Consist. funded:</span> <b>{firm.payout.buf} · {firm.payout.consF}</b></div>
              <div className={`mt-2 p-2 rounded-lg text-[11.5px] ${dark ? "bg-slate-950 text-slate-300" : "bg-white border border-slate-200 text-slate-600"}`}>
                {firm.payout.nota}
              </div>
            </div>
          </div>

          {/* Paso 4: Veredicto Estructural */}
          <div className={`rounded-xl border p-4 ${
            firm.ev > 0
              ? (dark ? "bg-emerald-950/30 border-emerald-500/30" : "bg-emerald-50 border-emerald-200")
              : (dark ? "bg-rose-950/25 border-rose-500/30" : "bg-rose-50 border-rose-200")
          }`}>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold uppercase tracking-wider">Paso 4 · Veredicto estructural (EV*)</span>
              <span className={`text-lg font-extrabold tabular-nums ${firm.ev > 0 ? "text-emerald-400" : "text-rose-400"}`}>
                {fmtMoney(firm.ev, true)}
              </span>
            </div>
            <p className="text-xs leading-relaxed opacity-90">
              {firm.ev > 0
                ? `En un mercado totalmente justo (sin edge), las reglas de ${firm.name} generan una esperanza estructural positiva de ${fmtMoney(firm.ev, true)} por ciclo completo (p₁·E[W] = ${fmtMoney((firm.PB / 100) * firm.ew)} frente a ${fmtMoney(firm.eCost)} de coste esperado). El diseño tarifario subvenciona al trader.`
                : `En juego justo (EV = 0), el ciclo completo tiene un coste neto estructural de ${fmtMoney(firm.ev, true)} (p₁·E[W] = ${fmtMoney((firm.PB / 100) * firm.ew)} frente a ${fmtMoney(firm.eCost)} de coste esperado). Necesitas una ventaja estadística real (edge) para volverla rentable.`}
              {firm.isIntraday && " Atención: el trailing intradía en vivo penaliza la probabilidad real frente al modelo EOD."}
            </p>
          </div>
        </div>

        {/* Acciones rápidas */}
        <div className="sticky bottom-0 pt-3 pb-1 border-t border-slate-500/20 flex flex-wrap gap-2.5 bg-inherit">
          <button
            onClick={() => { onSimulate(firm); onClose(); }}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition cursor-pointer"
          >
            <Play className="w-4 h-4" /> Abrir en Simulador
          </button>
          <button
            onClick={() => onToggleCompare(firm.name)}
            className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border font-bold text-xs transition cursor-pointer ${
              inCompare
                ? "border-sky-500 bg-sky-500/15 text-sky-400"
                : (dark ? "border-slate-700 hover:bg-slate-800" : "border-slate-300 hover:bg-slate-100")
            }`}
          >
            {inCompare ? <><Check className="w-4 h-4" /> En el Comparador</> : <><Plus className="w-4 h-4" /> Añadir al Comparador</>}
          </button>
        </div>
      </div>
    </div>
  );
}
function GlossaryModal({ open, onClose, dark }) {
  const [q, setQ] = useState("");
  if (!open) return null;
  const filtered = GLOSSARY_ITEMS.filter(g =>
    (g.term + " " + g.desc + " " + g.cat).toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm" onClick={onClose}>
      <div
        className={`w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl border shadow-2xl overflow-hidden ${
          dark ? "bg-slate-950 border-slate-800 text-slate-100" : "bg-white border-slate-200 text-slate-900"
        }`}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-500/20">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="w-5 h-5 text-sky-400" />
            <div>
              <h3 className="font-bold text-base">Glosario y guía rápida de lectura</h3>
              <p className="text-xs opacity-65">Conceptos clave explicados en lenguaje sencillo</p>
            </div>
          </div>
          <button onClick={onClose} className={`p-2 rounded-lg ${dark ? "hover:bg-slate-800" : "hover:bg-slate-100"}`}>
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="px-5 py-3 border-b border-slate-500/15">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
            <input
              type="search"
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="Buscar término (ej. EOD, DLL, Martingala, EV*, b > S)..."
              className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs outline-none ${
                dark ? "bg-slate-900 border-slate-800 focus:border-sky-500" : "bg-slate-50 border-slate-200 focus:border-sky-500"
              }`}
            />
          </div>
        </div>
        <div className="p-5 overflow-y-auto space-y-3">
          {filtered.map(item => (
            <div key={item.term} className={`rounded-xl border p-3.5 ${dark ? "bg-slate-900/60 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="font-bold text-sm text-sky-400">{item.term}</span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-500/15 opacity-80">{item.cat}</span>
              </div>
              <p className="text-xs leading-relaxed opacity-85">{item.desc}</p>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-8 text-xs opacity-60">No se encontraron términos para «{q}».</div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   6. APLICACIÓN PRINCIPAL
   ============================================================================ */
export default function App() {
  // Tema con persistencia en localStorage
  const [dark, setDark] = useState(() => {
    try {
      const saved = localStorage.getItem("pf50k-theme");
      return saved ? saved === "dark" : true;
    } catch {
      return true;
    }
  });
  useEffect(() => {
    try { localStorage.setItem("pf50k-theme", dark ? "dark" : "light"); } catch {}
  }, [dark]);

  // Navegación principal (6 módulos)
  const [activeTab, setActiveTab] = useState("asistente");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [drawerFirm, setDrawerFirm] = useState(null);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);

  const showToast = useCallback(msg => {
    setToastMsg(msg);
  }, []);
  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 2400);
    return () => clearTimeout(t);
  }, [toastMsg]);

  // Tecla Esc cierra modales/drawer
  useEffect(() => {
    const onKey = e => {
      if (e.key === "Escape") {
        setDrawerFirm(null);
        setGlossaryOpen(false);
        setMobileMenu(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* --- Estado Vista 1: Asistente & Panorama --- */
  const [priority, setPriority] = useState("EV"); // EV | PB | COST | EW
  const [sizeFilter, setSizeFilter] = useState("ALL"); // ALL | 50K | 25K | 100K
  const [reqNoCons, setReqNoCons] = useState(false);
  const [reqOvernight, setReqOvernight] = useState(false);
  const [reqNoAct, setReqNoAct] = useState(false);
  const [hideRisky, setHideRisky] = useState(true);
  const [scatterY, setScatterY] = useState("PB"); // PB | EV

  /* --- Estado Vista 2: Ranking & Explorador --- */
  const [rankQuery, setRankQuery] = useState("");
  const [rankChip, setRankChip] = useState("ALL"); // ALL | 50K | 25K | 100K | EVPOS | NOCONS | NOACT
  const [rankSort, setRankSort] = useState({ col: "PB", dir: -1 });

  /* --- Estado Vista 3: Comparador (hasta 4 firmas) --- */
  const [compareNames, setCompareNames] = useState(["MFF Builder", "TakeProfit PRO 50K", "Topstep No-Act"]);

  const toggleCompare = useCallback(name => {
    setCompareNames(prev => {
      if (prev.includes(name)) {
        showToast(`Quitada del comparador: ${name}`);
        return prev.filter(n => n !== name);
      }
      if (prev.length >= 4) {
        showToast("Máximo 4 firmas en el comparador (quita una primero)");
        return prev;
      }
      showToast(`Añadida al comparador: ${name}`);
      return [...prev, name];
    });
  }, [showToast]);

  /* --- Estado Vista 4: Simulador Dual (Eval + Fondeada + Multi-retiros) --- */
  const [simSubTab, setSimSubTab] = useState("eval"); // eval | funded
  const [simFirmIdx, setSimFirmIdx] = useState(0);
  const [evalCfg, setEvalCfg] = useState(() => {
    const f = ENRICHED_FIRMS[0];
    return {
      tgt: f.tgt, dd: f.dd, minDays: f.minDays, consPct: f.cons ? f.cons * 100 : 0,
      dll: f.dll || 0, dllType: f.dllType === "hard" ? "hard" : "soft",
      lock: f.lock != null ? String(f.lock) : "", risk: f.er, R: f.R
    };
  });

  const [fuFirmIdx, setFuFirmIdx] = useState(0);
  const [fuCfg, setFuCfg] = useState(() => {
    const g = ENRICHED_FIRMS[0].funded;
    return {
      dd: g.dd, buffer: g.buffer, step: g.step, min_w: g.min_w, cap: g.cap || 0,
      fracPct: Math.round(g.frac * 100), splitPct: Math.round(g.split * 100),
      maxp: g.maxp || 0, days: g.days, trailing: g.trailing,
      lock: g.lock != null ? String(g.lock) : "",
      payoutFloor: g.payoutFloor != null ? String(g.payoutFloor) : ""
    };
  });

  const [drFirmName, setDrFirmName] = useState("Topstep No-Act");
  const [drT, setDrT] = useState(2000);
  const [drModa, setDrModa] = useState("11");
  const [drN, setDrN] = useState(4);

  const loadFirmInSimulator = useCallback(firm => {
    setSimFirmIdx(firm.idx);
    setEvalCfg({
      tgt: firm.tgt, dd: firm.dd, minDays: firm.minDays,
      consPct: firm.cons ? Math.round(firm.cons * 100) : 0,
      dll: firm.dll || 0, dllType: firm.dllType === "hard" ? "hard" : "soft",
      lock: firm.lock != null ? String(firm.lock) : "",
      risk: firm.er, R: firm.R
    });
    const g = firm.funded;
    setFuFirmIdx(firm.idx);
    setFuCfg({
      dd: g.dd, buffer: g.buffer, step: g.step, min_w: g.min_w, cap: g.cap || 0,
      fracPct: Math.round(g.frac * 100), splitPct: Math.round(g.split * 100),
      maxp: g.maxp || 0, days: g.days, trailing: g.trailing,
      lock: g.lock != null ? String(g.lock) : "",
      payoutFloor: g.payoutFloor != null ? String(g.payoutFloor) : ""
    });
    if (firm.xfa) setDrFirmName(firm.name);
    setActiveTab("simulador");
    showToast(`Cargada en simulador: ${firm.name}`);
  }, [showToast]);

  /* --- Estado Vista 5: Riesgo de Ruina --- */
  const [ruBank, setRuBank] = useState(3000);
  const [ruX, setRuX] = useState(100);
  const [ruCfgId, setRuCfgId] = useState("topstep-T");
  const [ruCustomT, setRuCustomT] = useState(2000);
  const [rnFirmName, setRnFirmName] = useState("Topstep No-Act");
  const [rnModa, setRnModa] = useState("11");
  const [rnT, setRnT] = useState(2000);
  const [ruSort, setRuSort] = useState({ col: "pInf", dir: 1 });

  /* --- Estado Vista 6: Reglamento, Retiros y Matemática --- */
  const [refSubTab, setRefSubTab] = useState("ev"); // reglas | retiros | ev | mate | metodo
  const [refSearch, setRefSearch] = useState("");
  const [refSort, setRefSort] = useState({ col: "ev", dir: -1 });
  const [customRatio, setCustomRatio] = useState(1.5);

  /* ==========================================================================
     CÁLCULOS MEMOIZADOS
     ========================================================================== */

  // KPIs ejecutivos globales
  const globalKPIs = useMemo(() => {
    const activeFirms = ENRICHED_FIRMS.filter(f => !f.isLegacy);
    const bestPB = [...ENRICHED_FIRMS].sort((a, b) => b.PB - a.PB)[0];
    const bestCost = [...ENRICHED_FIRMS].sort((a, b) => a.eCost - b.eCost)[0];
    const bestEV = [...activeFirms].sort((a, b) => b.ev - a.ev)[0];
    const posEVCount = ENRICHED_FIRMS.filter(f => f.ev > 0).length;
    return { bestPB, bestCost, bestEV, posEVCount };
  }, []);

  // Recomendaciones del Asistente (Vista 1)
  const recommendedFirms = useMemo(() => {
    const list = ENRICHED_FIRMS.filter(f => {
      if (sizeFilter !== "ALL" && f.cta !== sizeFilter) return false;
      if (reqNoCons && f.cons != null) return false;
      if (reqOvernight && f.onight !== "Sí") return false;
      if (reqNoAct && f.act > 0) return false;
      if (hideRisky && (f.isLegacy || f.isIntraday)) return false;
      return true;
    });
    const sorted = [...list].sort((a, b) => {
      if (priority === "EV") return b.ev - a.ev;
      if (priority === "PB") return b.PB - a.PB || a.eCost - b.eCost;
      if (priority === "COST") return a.eCost - b.eCost || b.PB - a.PB;
      return b.ew - a.ew;
    });
    return sorted;
  }, [priority, sizeFilter, reqNoCons, reqOvernight, reqNoAct, hideRisky]);

  // Tabla Ranking filtrada y ordenada (Vista 2)

    const rankedFirms = useMemo(() => {
    return ENRICHED_FIRMS.filter(f => {
      if (rankQuery && !f.name.toLowerCase().includes(rankQuery.toLowerCase())) return false;
      if (rankChip === "50K" && f.cta !== "50K") return false;
      if (rankChip === "25K" && f.cta !== "25K") return false;
      if (rankChip === "100K" && f.cta !== "100K") return false;
      if (rankChip === "EVPOS" && f.ev <= 0) return false;
      if (rankChip === "NOCONS" && f.cons != null) return false;
      if (rankChip === "NOACT" && f.act > 0) return false;
      return true;
    }).sort((a, b) => {
      const va = a[rankSort.col];
      const vb = b[rankSort.col];
      if (typeof va === "string") return va.localeCompare(vb, "es") * rankSort.dir;
      return ((va ?? -1e9) - (vb ?? -1e9)) * rankSort.dir;
    });
  }, [rankQuery, rankChip, rankSort]);

  // Cálculos del Simulador de Evaluación (Vista 4A)
  const evalSim = useMemo(() => {
    const cfg = {
      tgt: Math.max(200, Number(evalCfg.tgt) || 2000),
      dd: Math.max(200, Number(evalCfg.dd) || 2000),
      minDays: Math.max(0, Number(evalCfg.minDays) || 0),
      cons: Number(evalCfg.consPct) > 0 ? Number(evalCfg.consPct) / 100 : null,
      dll: Number(evalCfg.dll) > 0 ? Number(evalCfg.dll) : null,
      dllOn: Number(evalCfg.dll) > 0,
      dllType: evalCfg.dllType,
      lock: evalCfg.lock.trim() === "" ? null : Number(evalCfg.lock),
      risk: Math.max(50, Number(evalCfg.risk) || 500),
      R: Math.max(0.1, Number(evalCfg.R) || 1)
    };
    const invalidHard = cfg.dllOn && cfg.dllType === "hard" && cfg.risk > cfg.dll;
    const A = invalidHard ? { P: 0, avgT: 0 } : solveExact(cfg, "A");
    const B = solveExact(cfg, "B");
    const theo = (cfg.dd / (cfg.dd + cfg.tgt)) * 100;

    // Barrido de curva P_A vs riesgo
    const maxR = Math.min(2500, cfg.dd);
    const stepR = maxR > 1500 ? 100 : 50;
    const sweep = [];
    for (let r = 100; r <= maxR; r += stepR) {
      if (cfg.dllOn && cfg.dllType === "hard" && r > cfg.dll) {
        sweep.push({ x: r, P: 0 });
      } else {
        sweep.push({ x: r, P: solveExact({ ...cfg, risk: r }, "A").P });
      }
    }

    const firm = ENRICHED_FIRMS[simFirmIdx];
    const pB = B.P / 100;
    const pA = A.P / 100;
    const eCostB = pB > 1e-6 ? Math.round(firm.entry + firm.reset * ((1 - pB) / pB) + firm.act) : Infinity;
    const eCostA = pA > 1e-6 ? Math.round(firm.entry + firm.reset * ((1 - pA) / pA) + firm.act) : Infinity;

    return { cfg, invalidHard, A, B, theo, sweep, firm, eCostB, eCostA };
  }, [evalCfg, simFirmIdx]);

  // Cálculos del Simulador de Cuenta Fondeada (Vista 4B)
  const fundedSim = useMemo(() => {
    const cfg = {
      dd: Math.max(200, Number(fuCfg.dd) || 2000),
      buffer: Math.max(0, Number(fuCfg.buffer) || 0),
      step: Math.max(0, Number(fuCfg.step) || 0),
      min_w: Math.max(0, Number(fuCfg.min_w) || 0),
      cap: Math.max(0, Number(fuCfg.cap) || 0),
      frac: Math.min(1, Math.max(0.05, (Number(fuCfg.fracPct) || 100) / 100)),
      split: Math.min(1, Math.max(0.05, (Number(fuCfg.splitPct) || 90) / 100)),
      maxp: Math.max(0, Number(fuCfg.maxp) || 0),
      days: Math.max(1, Number(fuCfg.days) || 1),
      trailing: Boolean(fuCfg.trailing),
      lock: fuCfg.lock.trim() === "" ? null : Number(fuCfg.lock),
      payoutFloor: fuCfg.payoutFloor.trim() === "" ? null : Number(fuCfg.payoutFloor)
    };
    const asap = fundedCalc(cfg);
    const oneShot = fundedOneShot(cfg);
    const capStep = Math.min(cfg.cap > 0 ? cfg.cap : cfg.dd, cfg.dd);
    const capPolicy = fundedCalc({ ...cfg, step: capStep });
    const techo = cfg.split * cfg.dd;

    const maxStep = Math.min(cfg.dd + cfg.buffer, 4000);
    const stepInc = Math.max(100, Math.round(maxStep / 40 / 50) * 50);
    const sweep = [];
    for (let s = 0; s <= maxStep; s += stepInc) {
      sweep.push({ x: s, ew: fundedCalc({ ...cfg, step: s }).ew });
    }
    return { cfg, asap, oneShot, capPolicy, capStep, techo, sweep };
  }, [fuCfg]);

  // Cálculos de Multi-Retiros XFA (Vista 4B)
  const multiPayout = useMemo(() => {
    const firm = XFA_FIRMS.find(f => f.name === drFirmName) || XFA_FIRMS[0];
    const cfg = { ...firm.xfa, wins: 5 };
    const costo = firm.eCost;
    const m = dosRetirosDP(drT, "11", 15, cfg);
    const a = dosRetirosDP(drT, "allin", 15, cfg);

    const rows = [];
    let accM = 0, accA = 0;
    for (let n = 1; n <= 10; n++) {
      accM += m.ewk[n - 1] || 0;
      accA += a.ewk[n - 1] || 0;
      const pM = m.probs[n - 1] || 0;
      const pPrevM = n > 1 ? (m.probs[n - 2] || 0) : 1;
      const pCondM = n > 1 && pPrevM > 0 ? pM / pPrevM : 1;
      const wCondM = pM > 0 ? (m.ewk[n - 1] || 0) / pM : 0;
      const pA = a.probs[n - 1] || 0;
      rows.push({
        n, pM, pCondM, wCondM, accM, evM: accM - costo,
        pA, accA, evA: accA - costo, delta: accM - accA
      });
    }
    return { firm, cfg, costo, m, a, rows };
  }, [drFirmName, drT]);

  // Configuraciones y curvas de Riesgo de Ruina (Vista 5)
  const ruinConfigs = useMemo(() => {
    const list = [];
    const topstepFirm = ENRICHED_FIRMS.find(f => f.name === "Topstep No-Act");
    const customX = xfaFirstDP(ruCustomT, { ...topstepFirm.xfa, wins: 5 });
    list.push({
      id: "topstep-T",
      name: `Topstep No-Act · R(T=$${ruCustomT}) [Personalizable]`,
      p1: topstepFirm.PB / 100,
      pWin: customX.p,
      prize: customX.w,
      cost: 95,
      mode: "XFA Exacto (T personalizado)",
      isCustomTopstep: true
    });
    ENRICHED_FIRMS.forEach(f => {
      const cost = f.reset > 0 ? f.reset : f.entry;
      const pWin = f.pAny / 100;
      const prize = pWin > 0 ? f.ewExact / pWin : 0;
      list.push({
        id: `asap-${f.name}`,
        name: f.name,
        p1: f.PB / 100,
        pWin,
        prize,
        cost,
        mode: "Harvest ASAP (cota sup.)"
      });
      if (f.xfa) {
        const x = xfaFirstDP(2000, { ...f.xfa, wins: 5 });
        list.push({
          id: `xfa-${f.name}`,
          name: `${f.name} · XFA exacto (T=$2.000)`,
          p1: f.PB / 100,
          pWin: x.p,
          prize: x.w,
          cost,
          mode: "Familia R día-a-día"
        });
      }
    });
    return list;
  }, [ruCustomT]);

  const activeRuinCfg = useMemo(
    () => ruinConfigs.find(c => c.id === ruCfgId) || ruinConfigs[0],
    [ruinConfigs, ruCfgId]
  );

  const activeRuinCurves = useMemo(() => {
    const pc = activeRuinCfg.p1 * activeRuinCfg.pWin;
    const inf = ruinInfinite(pc, activeRuinCfg.prize, activeRuinCfg.cost);
    const fin = ruinFinite(pc, activeRuinCfg.prize, activeRuinCfg.cost, ruX);
    const pInf = ruinAt(inf, ruBank);
    const pFin = ruinAt(fin, ruBank);
    const eCycle = activeRuinCfg.pWin * activeRuinCfg.prize - activeRuinCfg.cost / activeRuinCfg.p1;
    const eBankX = ruBank + ruX * (pc * activeRuinCfg.prize - activeRuinCfg.cost);
    const minB5 = findMinBankroll(inf, 0.05);
    const minB1 = findMinBankroll(inf, 0.01);
    return { pc, inf, fin, pInf, pFin, eCycle, eBankX, minB5, minB1 };
  }, [activeRuinCfg, ruBank, ruX]);

  // Tabla comparativa de Ruina (todas las configs en Vista 5)
  const ruinTableRows = useMemo(() => {
    return ruinConfigs.map(c => {
      const pc = c.p1 * c.pWin;
      const inf = ruinInfinite(pc, c.prize, c.cost);
      const fin = ruinFinite(pc, c.prize, c.cost, ruX);
      const pInf = ruinAt(inf, ruBank) * 100;
      const pFin = ruinAt(fin, ruBank) * 100;
      const eCycle = c.pWin * c.prize - c.cost / c.p1;
      const minB5 = findMinBankroll(inf, 0.05);
      return { ...c, pc: pc * 100, pInf, pFin, eCycle, minB5 };
    }).sort((a, b) => {
      const va = a[ruSort.col], vb = b[ruSort.col];
      if (typeof va === "string") return va.localeCompare(vb, "es") * ruSort.dir;
      return ((va ?? 1e9) - (vb ?? 1e9)) * ruSort.dir;
    });
  }, [ruinConfigs, ruBank, ruX, ruSort]);

  // Efecto Cadena N retiros (1, 2, 3, 5, 10 retiros → ∞)
  const chainRuinRows = useMemo(() => {
    const firm = XFA_FIRMS.find(f => f.name === rnFirmName) || XFA_FIRMS[0];
    const p1 = firm.PB / 100;
    const cost = firm.reset > 0 ? firm.reset : firm.entry;
    const dp = dosRetirosDP(rnT, rnModa, 10, { ...firm.xfa, wins: 5 });
    const Ns = [1, 2, 3, 5, 10];
    const sumTo = n => dp.ewk.slice(0, n).reduce((a, b) => a + b, 0);
    return Ns.map(N => {
      const p1er = dp.probs[0] || 0;
      const totalExp = sumTo(N);
      const vCond = p1er > 0 ? totalExp / p1er : 0;
      const pc = p1 * p1er;
      const inf = ruinInfinite(pc, vCond, cost);
      const fin = ruinFinite(pc, vCond, cost, ruX);
      const pInf = ruinAt(inf, ruBank) * 100;
      const pFin = ruinAt(fin, ruBank) * 100;
      const eCycle = totalExp - cost / p1;
      const minB5 = findMinBankroll(inf, 0.05);
      return { N, vCond: Math.round(vCond), totalExp: Math.round(totalExp), eCycle: Math.round(eCycle), pInf, pFin, minB5 };
    });
  }, [rnFirmName, rnModa, rnT, ruBank, ruX]);

  // Comparador: firmas seleccionadas y conclusión automática
  const comparedFirms = useMemo(
    () => compareNames.map(n => ENRICHED_FIRMS.find(f => f.name === n)).filter(Boolean),
    [compareNames]
  );

  const compareVerdict = useMemo(() => {
    if (comparedFirms.length < 2) return null;
    const bestPB = [...comparedFirms].sort((a, b) => b.PB - a.PB)[0];
    const cheapest = [...comparedFirms].sort((a, b) => a.eCost - b.eCost)[0];
    const bestEV = [...comparedFirms].sort((a, b) => b.ev - a.ev)[0];
    const bestEW = [...comparedFirms].sort((a, b) => b.ew - a.ew)[0];
    return { bestPB, cheapest, bestEV, bestEW };
  }, [comparedFirms]);

  // Helpers visuales según tema
  const cardBg = dark ? "bg-slate-900/80 border-slate-800/90" : "bg-white border-slate-200/90 shadow-sm";
  const subCardBg = dark ? "bg-slate-950/70 border-slate-800" : "bg-slate-50 border-slate-200";
  const mutedText = dark ? "text-slate-400" : "text-slate-500";
  const inputCls = dark
    ? "bg-slate-950 border-slate-700/80 text-slate-100 focus:border-sky-500"
    : "bg-slate-50 border-slate-300 text-slate-900 focus:border-sky-600";

  const NAV_ITEMS = [
    { id: "asistente", label: "Asistente & Panorama", short: "Panorama", icon: Compass },
    { id: "ranking", label: "Ranking & Explorador", short: "Ranking", icon: Award },
    { id: "comparador", label: "Comparador Cara a Cara", short: "Comparar", icon: Scale, badge: compareNames.length },
    { id: "simulador", label: "Simulador Exacto", short: "Simulador", icon: Sliders },
    { id: "ruina", label: "Riesgo de Ruina", short: "Ruina", icon: ShieldAlert },
    { id: "referencia", label: "Reglas, EV* y Mate", short: "Reglas", icon: BookOpen }
  ];

  // Semáforo de supervivencia (Vista 5)
  const survivalBadge = useMemo(() => {
    const p = activeRuinCurves.pInf * 100;
    if (activeRuinCurves.eCycle <= 0) {
      return { label: "Ruina Matemática (Deriva ≤ 0)", tone: "rose", desc: "A largo plazo el coste por intento supera la extracción esperada. Ningún bankroll evita la ruina en juego justo sin edge." };
    }
    if (p < 5) {
      return { label: "Supervivencia Segura", tone: "emerald", desc: "Tu bankroll absorbe con holgura las malas rachas estadísticas bajo juego justo (<5% de riesgo de quiebra)." };
    }
    if (p < 20) {
      return { label: "Zona de Precaución", tone: "amber", desc: "Esperanza positiva, pero una mala racha prolongada aún puede agotar tu capital. Considera subir el bankroll o cambiar a cadena multi-retiro." };
    }
    return { label: "Alto Riesgo de Ruina", tone: "rose", desc: "Bankroll insuficiente para la varianza de esta estrategia. Aunque el EV sea positivo, la probabilidad de quebrar antes de despegar es elevada." };
  }, [activeRuinCurves]);

  // Toggle helper para sort de tablas
  const toggleSort = (state, setState, col) => {
    if (state.col === col) setState({ col, dir: -state.dir });
    else setState({ col, dir: col === "name" ? 1 : -1 });
  };

  const SortIcon = ({ active, dir }) => {
    if (!active) return <ArrowUpDown className="w-3 h-3 opacity-35 inline ml-1" />;
    return dir > 0
      ? <ArrowUp className="w-3 h-3 text-sky-400 inline ml-1" />
      : <ArrowDown className="w-3 h-3 text-sky-400 inline ml-1" />;
  };

  /* ==========================================================================
     RENDERIZADO DE LA INTERFAZ
     ========================================================================== */
  return (
    <div className={`min-h-screen transition-colors duration-200 ${
      dark ? "bg-slate-950 text-slate-100" : "bg-slate-100/80 text-slate-900"
    }`}>
      {/* Fondo ambiental sutil */}
      {dark && (
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute -top-40 left-1/4 w-[600px] h-[400px] rounded-full bg-sky-500/[0.06] blur-3xl" />
          <div className="absolute top-1/3 right-0 w-[500px] h-[400px] rounded-full bg-emerald-500/[0.05] blur-3xl" />
        </div>
      )}

      {/* SIDEBAR ESCRITORIO */}
      <aside className={`hidden lg:flex fixed inset-y-0 left-0 z-30 w-64 flex-col border-r px-3.5 py-5 ${
        dark ? "bg-slate-950/90 border-slate-800/90 backdrop-blur-xl" : "bg-white border-slate-200"
      }`}>
        <div className="flex items-center gap-3 px-2 pb-5 mb-4 border-b border-slate-500/15">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-emerald-500 flex items-center justify-center text-slate-950 shadow-lg shadow-sky-500/20">
            <TrendingUp className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <div className="font-extrabold text-sm tracking-tight leading-none">PropFarm 50K</div>
            <div className={`text-[11px] mt-1 ${mutedText}`}>Centro de Decisión DP</div>
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          {NAV_ITEMS.map(item => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  active
                    ? (dark ? "bg-sky-500/15 text-sky-400 border border-sky-500/30" : "bg-sky-50 text-sky-700 border border-sky-200")
                    : (dark ? "text-slate-400 hover:bg-slate-900 hover:text-slate-100 border border-transparent" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent")
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge != null && (
                  <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold tabular-nums ${
                    active ? "bg-sky-500 text-slate-950" : "bg-slate-500/20"
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="pt-4 mt-4 border-t border-slate-500/15 space-y-2">
          <button
            onClick={() => setGlossaryOpen(true)}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
              dark ? "border-slate-800 hover:bg-slate-900 text-slate-300" : "border-slate-200 hover:bg-slate-100 text-slate-700"
            }`}
          >
            <HelpCircle className="w-4 h-4 text-sky-400" />
            Glosario / Cómo leer esto
          </button>
          <div className={`px-2 pt-1 text-[10.5px] leading-relaxed ${mutedText}`}>
            Solver exacto Markov · 18 firmas · Sin Monte Carlo · Modelo EV=0
          </div>
        </div>
      </aside>

      {/* HEADER MÓVIL / TABLET + BARRA SUPERIOR ESCRITORIO */}
      <div className="lg:pl-64 flex flex-col min-h-screen relative">
        <header className={`sticky top-0 z-20 border-b px-4 sm:px-6 lg:px-8 py-3.5 backdrop-blur-md ${
          dark ? "bg-slate-950/80 border-slate-800/80" : "bg-white/85 border-slate-200"
        }`}>
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setMobileMenu(v => !v)}
                className={`lg:hidden p-2 rounded-lg border ${dark ? "border-slate-800" : "border-slate-200"}`}
                aria-label="Menú"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="font-extrabold text-base sm:text-lg tracking-tight truncate">
                    {NAV_ITEMS.find(n => n.id === activeTab)?.label}
                  </h1>
                  <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400">
                    <Sparkles className="w-3 h-3" /> DP Exacta · 18 Firmas
                  </span>
                </div>
                <p className={`text-[11.5px] truncate hidden sm:block ${mutedText}`}>
                  Programación dinámica sobre cadenas de Markov absorbentes · Evaluaciones, fase fondeada y riesgo de ruina
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setGlossaryOpen(true)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                  dark ? "border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-200" : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5 text-sky-400" />
                <span className="hidden sm:inline">Glosario</span>
              </button>
              <button
                onClick={() => setDark(d => !d)}
                aria-label="Cambiar tema"
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                  dark ? "border-slate-800 bg-slate-900 hover:bg-slate-800 text-amber-300" : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                }`}
              >
                {dark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{dark ? "Claro" : "Oscuro"}</span>
              </button>
            </div>
          </div>

          {/* Menú móvil desplegable */}
         {mobileMenu && (
            <div className="lg:hidden mt-3 pt-3 border-t border-slate-500/20 grid grid-cols-2 gap-1.5">
              {NAV_ITEMS.map(item => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => { setActiveTab(item.id); setMobileMenu(false); }}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold ${
                      active ? "bg-sky-500/15 text-sky-400 border border-sky-500/30" : (dark ? "bg-slate-900 text-slate-300" : "bg-slate-100 text-slate-700")
                    }`}
                  >
                    <Icon className="w-4 h-4" /> {item.short}
                  </button>
                );
              })}
            </div>
          )}
        </header>

        {/* CONTENIDO PRINCIPAL */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10">
          <div className="max-w-7xl mx-auto space-y-6">

            {/* ==============================================================
                VISTA 1: ASISTENTE & PANORAMA
                ============================================================== */}
            {activeTab === "asistente" && (
              <>
                {/* 4 KPIs Ejecutivos */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  {[
                    {
                      label: "Mayor probabilidad exacta",
                      value: fmtPct(globalKPIs.bestPB.PB, 1),
                      sub: `${globalKPIs.bestPB.name} · 1 de cada 2 intentos`,
                      accent: "text-emerald-400",
                      bar: "bg-emerald-400",
                      onClick: () => setDrawerFirm(globalKPIs.bestPB)
                    },
                    {
                      label: "Menor coste hasta fondear",
                      value: fmtMoney(globalKPIs.bestCost.eCost),
                      sub: `${globalKPIs.bestCost.name} (promedio geométrico)`,
                      accent: "text-sky-400",
                      bar: "bg-sky-400",
                      onClick: () => setDrawerFirm(globalKPIs.bestCost)
                    },
                    {
                      label: "Mejor esperanza estructural",
                      value: fmtMoney(globalKPIs.bestEV.ev, true),
                      sub: `${globalKPIs.bestEV.name} · en juego justo EV=0`,
                      accent: "text-violet-400",
                      bar: "bg-violet-400",
                      onClick: () => setDrawerFirm(globalKPIs.bestEV)
                    },
                    {
                      label: "Firmas con EV* positivo",
                      value: `${globalKPIs.posEVCount} / ${ENRICHED_FIRMS.length}`,
                      sub: "Reglas que subvencionan al trader sin edge",
                      accent: "text-amber-400",
                      bar: "bg-amber-400",
                      onClick: () => { setActiveTab("referencia"); setRefSubTab("ev"); }
                    }
                  ].map((k, idx) => (
                    <button
                      key={idx}
                      onClick={k.onClick}
                      className={`group relative overflow-hidden rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 cursor-pointer ${cardBg}`}
                    >
                      <div className={`absolute left-0 top-4 bottom-4 w-1 rounded-r-full ${k.bar}`} />
                      <div className={`text-[11px] font-bold uppercase tracking-wider pl-2 ${mutedText}`}>{k.label}</div>
                      <div className={`text-2xl sm:text-3xl font-extrabold tabular-nums tracking-tight my-1.5 pl-2 ${k.accent}`}>{k.value}</div>
                      <div className={`text-xs pl-2 flex items-center justify-between ${mutedText}`}>
                        <span className="truncate">{k.sub}</span>
                        <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-0 group-hover:opacity-100 transition" />
                      </div>
                    </button>
                  ))}
                </div>

                {/* Asistente "¿Qué firma elijo?" */}
                <section className={`rounded-2xl border p-5 ${cardBg}`}>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-500/15">
                    <div>
                      <h2 className="text-base sm:text-lg font-extrabold flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-sky-400" />
                        Asistente: ¿qué cuenta de fondeo encaja mejor contigo?
                      </h2>
                      <p className={`text-xs mt-0.5 ${mutedText}`}>
                        Ajusta tu prioridad y requisitos; el motor clasifica las 18 firmas con probabilidades exactas y te explica por qué gana cada una.
                      </p>
                    </div>
                    <span className={`text-xs font-semibold px-3 py-1 rounded-full self-start ${dark ? "bg-slate-800 text-slate-300" : "bg-slate-100 text-slate-700"}`}>
                      {recommendedFirms.length} candidatas cumplen tus filtros
                    </span>
                  </div>

                  {/* Controles de perfil */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 my-4">
                    <div className="lg:col-span-5">
                      <label className={`block text-[11px] font-bold uppercase tracking-wider mb-1.5 ${mutedText}`}>¿Qué priorizas?</label>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { id: "EV", label: "Mejor EV* (coste/riesgo)" },
                          { id: "PB", label: "Más fácil de pasar (P_B)" },
                          { id: "COST", label: "Más barata hasta fondear" },
                          { id: "EW", label: "Mayor extracción E[W]" }
                        ].map(opt => (
                          <button
                            key={opt.id}
                            onClick={() => setPriority(opt.id)}
                            className={`px-3 py-2 rounded-xl border text-xs font-semibold text-left transition cursor-pointer ${
                              priority === opt.id
                                ? "border-sky-500 bg-sky-500/15 text-sky-400"
                                : (dark ? "border-slate-800 bg-slate-950/60 hover:border-slate-700" : "border-slate-200 bg-slate-50 hover:border-slate-300")
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="lg:col-span-3">
                      <label className={`block text-[11px] font-bold uppercase tracking-wider mb-1.5 ${mutedText}`}>Tamaño de cuenta</label>
                      <div className="grid grid-cols-4 gap-1.5">
                        {["ALL", "50K", "25K", "100K"].map(sz => (
                          <button
                            key={sz}
                            onClick={() => setSizeFilter(sz)}
                            className={`py-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
                              sizeFilter === sz
                                ? "border-emerald-500 bg-emerald-500/15 text-emerald-400"
                                : (dark ? "border-slate-800 bg-slate-950/60 hover:border-slate-700" : "border-slate-200 bg-slate-50")
                            }`}
                          >
                            {sz === "ALL" ? "Todas" : sz}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="lg:col-span-4">
                      <label className={`block text-[11px] font-bold uppercase tracking-wider mb-1.5 ${mutedText}`}>Requisitos obligatorios</label>
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { active: reqNoCons, toggle: () => setReqNoCons(v => !v), label: "Sin consistencia" },
                          { active: reqOvernight, toggle: () => setReqOvernight(v => !v), label: "Permite Overnight" },
                          { active: reqNoAct, toggle: () => setReqNoAct(v => !v), label: "Sin activación" },
                          { active: hideRisky, toggle: () => setHideRisky(v => !v), label: "Ocultar Legacy/Intraday" }
                        ].map(ch => (
                          <button
                            key={ch.label}
                            onClick={ch.toggle}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11.5px] font-semibold transition cursor-pointer ${
                              ch.active
                                ? "border-violet-500 bg-violet-500/15 text-violet-400"
                                : (dark ? "border-slate-800 bg-slate-950/60 text-slate-400" : "border-slate-200 bg-slate-50 text-slate-600")
                            }`}
                          >
                            {ch.active && <Check className="w-3 h-3" />}
                            {ch.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Top 3 Tarjetas Recomendadas */}
                                    {recommendedFirms.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">
                      {recommendedFirms.slice(0, 3).map((f, rank) => {
                        const medals = [
                          { badge: "#1 Recomendada", ring: "border-emerald-500/50", badgeBg: "bg-emerald-500 text-slate-950" },
                          { badge: "#2 Alternativa", ring: "border-sky-500/40", badgeBg: "bg-sky-500/20 text-sky-400" },
                          { badge: "#3 En el podio", ring: "border-violet-500/35", badgeBg: "bg-violet-500/20 text-violet-400" }
                        ][rank];
                        const inCmp = compareNames.includes(f.name);
                        const reasons = [
                          `Pasa 1 de cada ${f.attemptsPerPass.toFixed(1)} intentos (${fmtPct(f.PB, 1)})`,
                          `Coste real ~${fmtMoney(f.eCost)}`,
                          f.cons == null ? "Sin consistencia en eval" : `Consistencia ${Math.round(f.cons * 100)}% soft`,
                          f.ev > 0 ? `EV* positivo (${fmtMoney(f.ev, true)})` : `Extracción E[W] ${fmtMoney(f.ew)}`
                        ];
                        return (
                          <div key={f.name} className={`rounded-2xl border p-4 flex flex-col justify-between transition hover:shadow-lg ${subCardBg} ${medals.ring}`}>
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-2">
                                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${medals.badgeBg}`}>{medals.badge}</span>
                                <span className="text-[11px] font-bold opacity-70">{f.cta} · Split {f.payout.split}</span>
                              </div>
                              <h3 className="text-lg font-extrabold tracking-tight">{f.name}</h3>
                              <p className={`text-xs mt-1.5 leading-relaxed ${mutedText}`}>
                                {reasons.join(" · ")}.
                              </p>

                              <div className="grid grid-cols-3 gap-2 my-3.5 tabular-nums">
                                <div className={`p-2 rounded-lg text-center ${dark ? "bg-slate-900" : "bg-white border border-slate-200"}`}>
                                  <div className="text-[10px] opacity-60">P_B</div>
                                  <div className="font-extrabold text-sm text-emerald-400">{fmtPct(f.PB, 1)}</div>
                                </div>
                                <div className={`p-2 rounded-lg text-center ${dark ? "bg-slate-900" : "bg-white border border-slate-200"}`}>
                                  <div className="text-[10px] opacity-60">E[Coste]</div>
                                  <div className="font-extrabold text-sm">{fmtMoney(f.eCost)}</div>
                                </div>
                                <div className={`p-2 rounded-lg text-center ${dark ? "bg-slate-900" : "bg-white border border-slate-200"}`}>
                                  <div className="text-[10px] opacity-60">EV*</div>
                                  <div className={`font-extrabold text-sm ${f.ev > 0 ? "text-emerald-400" : "text-rose-400"}`}>{fmtMoney(f.ev, true)}</div>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 pt-2 border-t border-slate-500/15">
                              <button
                                onClick={() => setDrawerFirm(f)}
                                className="flex-1 px-2.5 py-2 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-400 font-bold text-[11.5px] transition cursor-pointer"
                              >
                                Ver ficha
                              </button>
                              <button
                                onClick={() => toggleCompare(f.name)}
                                className={`px-2.5 py-2 rounded-lg border text-[11.5px] font-bold transition cursor-pointer ${
                                  inCmp ? "border-emerald-500 text-emerald-400 bg-emerald-500/10" : (dark ? "border-slate-700 hover:bg-slate-800" : "border-slate-300 hover:bg-slate-100")
                                }`}
                              >
                                {inCmp ? "✓ Cmp" : "+ Cmp"}
                              </button>
                              <button
                                onClick={() => loadFirmInSimulator(f)}
                                className={`px-2.5 py-2 rounded-lg border text-[11.5px] font-bold transition cursor-pointer ${
                                  dark ? "border-slate-700 hover:bg-slate-800" : "border-slate-300 hover:bg-slate-100"
                                }`}
                              >
                                Simular
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-slate-500/30 p-8 text-center text-xs opacity-75">
                      Ninguna firma cumple todos los filtros a la vez. Desactiva alguno de los requisitos para ver recomendaciones.
                    </div>
                  )}
                </section>

                {/* Mapa Estratégico de Dispersión */}
                <section className={`rounded-2xl border p-5 ${cardBg}`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                    <div>
                      <h2 className="text-base sm:text-lg font-extrabold flex items-center gap-2">
                        <Target className="w-5 h-5 text-emerald-400" />
                        Mapa estratégico interactivo (las 18 firmas de un vistazo)
                      </h2>
                      <p className={`text-xs mt-0.5 ${mutedText}`}>
                        Arriba a la izquierda = mejor equilibrio. Tamaño de burbuja = extracción esperada E[W]. Haz clic en cualquier burbuja para abrir su radiografía.
                      </p>
                    </div>
                    <div className={`inline-flex p-1 rounded-xl border ${dark ? "bg-slate-950 border-slate-800" : "bg-slate-100 border-slate-200"}`}>
                      <button
                        onClick={() => setScatterY("PB")}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                          scatterY === "PB" ? "bg-sky-500 text-slate-950" : mutedText
                        }`}
                      >
                        Eje Y: Prob. P_B
                      </button>
                      <button
                        onClick={() => setScatterY("EV")}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                          scatterY === "EV" ? "bg-emerald-500 text-slate-950" : mutedText
                        }`}
                      >
                        Eje Y: EV* ($)
                      </button>
                    </div>
                  </div>

                  <StrategicScatterChart
                    firms={ENRICHED_FIRMS}
                    yMetric={scatterY}
                    onSelectFirm={f => setDrawerFirm(f)}
                    dark={dark}
                  />

                  <div className={`flex flex-wrap items-center gap-4 mt-3 pt-3 border-t border-slate-500/15 text-[11px] ${mutedText}`}>
                    <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" /> EV* &gt; $0 (subvención estructural)</span>
                    <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-amber-500 inline-block" /> EV* entre −$100 y $0</span>
                    <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-rose-500 inline-block" /> EV* &lt; −$100</span>
                    <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full border border-dashed border-slate-400 inline-block" /> Borde punteado = Legacy o Trailing intradía</span>
                  </div>
                </section>
              </>
            )}

            {/* ==============================================================
                VISTA 2: RANKING & EXPLORADOR
                ============================================================== */}
            {activeTab === "ranking" && (
              <section className={`rounded-2xl border p-5 ${cardBg}`}>
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
                  <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
                    <input
                      type="search"
                      value={rankQuery}
                      onChange={e => setRankQuery(e.target.value)}
                      placeholder="Buscar firma por nombre..."
                      className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs outline-none ${inputCls}`}
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[
                      { id: "ALL", label: "Todas (18)" },
                      { id: "50K", label: "50K" },
                      { id: "25K", label: "25K" },
                      { id: "100K", label: "100K" },
                      { id: "EVPOS", label: "EV* > 0" },
                      { id: "NOCONS", label: "Sin consistencia" },
                      { id: "NOACT", label: "Sin activación" }
                    ].map(c => (
                      <button
                        key={c.id}
                        onClick={() => setRankChip(c.id)}
                        className={`px-2.5 py-1.5 rounded-lg border text-[11.5px] font-semibold transition cursor-pointer ${
                          rankChip === c.id
                            ? "border-sky-500 bg-sky-500/15 text-sky-400"
                            : (dark ? "border-slate-800 bg-slate-950/60 text-slate-400 hover:text-slate-200" : "border-slate-200 bg-slate-50 text-slate-600")
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                    <button
                      onClick={() => {
                        const ok = exportCSV(
                          "propfarm-50k-ranking.csv",
                          ["Firma", "Cuenta", "Coste", "Target", "DD", "Consist", "DLL", "P_A %", "P_B %", "E[Coste]", "E[W]", "EV*"],
                          rankedFirms.map(f => [f.name, f.cta, f.cost, f.tgt, f.dd, f.cons ? `${Math.round(f.cons * 100)}%` : "-", f.dll || "-", f.PA, f.PB, f.eCost, f.ew, f.ev])
                        );
                        showToast(ok ? "Exportado: propfarm-50k-ranking.csv" : "No se pudo exportar CSV");
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11.5px] font-bold transition cursor-pointer ${
                        dark ? "border-slate-700 hover:bg-slate-800" : "border-slate-300 hover:bg-slate-100"
                      }`}
                    >
                      <Download className="w-3.5 h-3.5" /> CSV
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-500/20">
                  <table className="w-full text-xs border-collapse tabular-nums">
                    <thead className={dark ? "bg-slate-950/90 text-slate-400" : "bg-slate-100 text-slate-600"}>
                      <tr className="text-[10.5px] uppercase tracking-wider">
                        <th className="py-3 px-3 text-left">#</th>
                        <th className="py-3 px-3 text-left cursor-pointer hover:text-sky-400" onClick={() => toggleSort(rankSort, setRankSort, "name")}>
                          Firma <SortIcon active={rankSort.col === "name"} dir={rankSort.dir} />
                        </th>
                        <th className="py-3 px-3 text-right cursor-pointer hover:text-sky-400" onClick={() => toggleSort(rankSort, setRankSort, "cost")}>
                          Entrada <SortIcon active={rankSort.col === "cost"} dir={rankSort.dir} />
                        </th>
                        <th className="py-3 px-3 text-right">Target / DD</th>
                        <th className="py-3 px-3 text-right cursor-pointer hover:text-sky-400" onClick={() => toggleSort(rankSort, setRankSort, "PA")}>
                          P_A % <SortIcon active={rankSort.col === "PA"} dir={rankSort.dir} />
                        </th>
                        <th className="py-3 px-3 text-right cursor-pointer hover:text-sky-400" onClick={() => toggleSort(rankSort, setRankSort, "PB")}>
                          P_B % (Exacta) <SortIcon active={rankSort.col === "PB"} dir={rankSort.dir} />
                        </th>
                        <th className="py-3 px-3 text-right cursor-pointer hover:text-sky-400" onClick={() => toggleSort(rankSort, setRankSort, "eCost")}>
                          E[Coste] <SortIcon active={rankSort.col === "eCost"} dir={rankSort.dir} />
                        </th>
                        <th className="py-3 px-3 text-right cursor-pointer hover:text-sky-400" onClick={() => toggleSort(rankSort, setRankSort, "ew")}>
                          E[W] Fondeada <SortIcon active={rankSort.col === "ew"} dir={rankSort.dir} />
                        </th>
                        <th className="py-3 px-3 text-right cursor-pointer hover:text-sky-400" onClick={() => toggleSort(rankSort, setRankSort, "ev")}>
                          EV* <SortIcon active={rankSort.col === "ev"} dir={rankSort.dir} />
                        </th>
                        <th className="py-3 px-3 text-center">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-500/15">
                      {rankedFirms.map((f, i) => {
                        const inCmp = compareNames.includes(f.name);
                        return (
                          <tr
                            key={f.name}
                            onClick={() => setDrawerFirm(f)}
                            className={`cursor-pointer transition ${
                              dark ? "hover:bg-sky-500/[0.08]" : "hover:bg-sky-50"
                            }`}
                          >
                            <td className="py-3 px-3 font-bold opacity-60">{i + 1}</td>
                            <td className="py-3 px-3 text-left">
                              <div className="font-bold flex items-center gap-1.5 flex-wrap">
                                <span>{f.name}</span>
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-500/15 opacity-75">{f.cta}</span>
                                {f.isLegacy && <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/15 text-amber-400">Legacy</span>}
                                {f.isIntraday && <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-500/15 text-rose-400">Intraday</span>}
                                {f.hasHardDll && <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-500/15 text-rose-400">DLL Hard</span>}
                              </div>
                              <div className={`text-[10.5px] mt-0.5 ${mutedText}`}>
                                {f.cons ? `Consist. ${Math.round(f.cons * 100)}%` : "Sin consist."} · {f.dll ? `DLL $${f.dll}` : "Sin DLL"} · Min {f.minDays}d · {f.onight === "Sí" ? "Overnight ✓" : "Sin overnight"}
                              </div>
                            </td>
                            <td className="py-3 px-3 text-right font-semibold">${f.cost}</td>
                            <td className="py-3 px-3 text-right opacity-80">${f.tgt}/${f.dd}</td>
                            <td className="py-3 px-3 text-right font-semibold opacity-80">{f.PA.toFixed(2)}%</td>
                            <td className="py-3 px-3 text-right">
                              <div className="inline-flex flex-col items-end w-24">
                                <span className={`font-extrabold ${f.PB >= 38 ? "text-emerald-400" : f.PB >= 28 ? "text-amber-400" : "text-rose-400"}`}>
                                  {f.PB.toFixed(2)}%
                                </span>
                                <div className={`w-full h-1.5 rounded-full mt-1 overflow-hidden ${dark ? "bg-slate-800" : "bg-slate-200"}`}>
                                  <div className="h-full rounded-full bg-emerald-400" style={{ width: `${(f.PB / 50) * 100}%` }} />
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-3 text-right font-bold">
                              <span className={f.eCost <= 220 ? "text-emerald-400" : f.eCost <= 350 ? "text-amber-400" : "text-rose-400"}>
                                {fmtMoney(f.eCost)}
                              </span>
                              <div className="text-[10px] font-normal opacity-60">p90: {fmtMoney(f.costP90)}</div>
                            </td>
                            <td className="py-3 px-3 text-right font-semibold text-sky-400">
                              {fmtMoney(f.ew)}
                              <div className="text-[10px] font-normal opacity-60">η {f.eta}%</div>
                            </td>
                            <td className="py-3 px-3 text-right">
                              <span className={`inline-block px-2 py-0.5 rounded-md font-extrabold ${
                                f.ev > 0 ? "bg-emerald-500/15 text-emerald-400" : "bg-rose-500/15 text-rose-400"
                              }`}>
                                {fmtMoney(f.ev, true)}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-center" onClick={e => e.stopPropagation()}>
                              <div className="inline-flex items-center gap-1">
                                <button
                                  onClick={() => toggleCompare(f.name)}
                                  title="Añadir o quitar del comparador"
                                  className={`px-2 py-1 rounded-lg border text-[11px] font-bold transition cursor-pointer ${
                                    inCmp ? "border-sky-500 bg-sky-500/15 text-sky-400" : (dark ? "border-slate-700 hover:bg-slate-800" : "border-slate-300 hover:bg-slate-100")
                                  }`}
                                >
                                  {inCmp ? "✓" : "+"} Cmp
                                </button>
                                <button
                                  onClick={() => loadFirmInSimulator(f)}
                                  title="Cargar en Simulador"
                                  className={`px-2 py-1 rounded-lg border text-[11px] font-bold transition cursor-pointer ${
                                    dark ? "border-slate-700 hover:bg-slate-800" : "border-slate-300 hover:bg-slate-100"
                                  }`}
                                >
                                  Sim
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className={`mt-3 flex flex-wrap items-center justify-between gap-2 text-xs ${mutedText}`}>
                  <span>Mostrando {rankedFirms.length} de {ENRICHED_FIRMS.length} firmas · Haz clic en cualquier fila para abrir su <b>Radiografía completa</b>.</span>
                  <span>Excluida del ranking: <b className="text-amber-400">Alpha Premium</b> (descontinuada 12-jul-2026).</span>
                </div>
              </section>
            )}

            {/* ==============================================================
                VISTA 3: COMPARADOR CARA A CARA
                ============================================================== */}
            {activeTab === "comparador" && (
              <>
                <section className={`rounded-2xl border p-5 ${cardBg}`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                    <div>
                      <h2 className="text-base sm:text-lg font-extrabold flex items-center gap-2">
                        <Scale className="w-5 h-5 text-sky-400" />
                        Selector visual de firmas (máx. 4 en paralelo)
                      </h2>
                      <p className={`text-xs mt-0.5 ${mutedText}`}>Pulsa los chips para activar o desactivar firmas del duelo cara a cara.</p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        onClick={() => setCompareNames([...ENRICHED_FIRMS].filter(f => !f.isLegacy).sort((a, b) => b.ev - a.ev).slice(0, 3).map(f => f.name))}
                        className="px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-400 text-xs font-bold hover:bg-emerald-500/25 transition cursor-pointer"
                      >
                        Top 3 por EV*
                      </button>
                      <button
                        onClick={() => setCompareNames([...ENRICHED_FIRMS].sort((a, b) => b.PB - a.PB).slice(0, 3).map(f => f.name))}
                        className="px-3 py-1.5 rounded-lg bg-sky-500/15 text-sky-400 text-xs font-bold hover:bg-sky-500/25 transition cursor-pointer"
                      >
                        Top 3 por P_B
                      </button>
                      <button
                        onClick={() => setCompareNames([...ENRICHED_FIRMS].sort((a, b) => a.eCost - b.eCost).slice(0, 3).map(f => f.name))}
                        className="px-3 py-1.5 rounded-lg bg-violet-500/15 text-violet-400 text-xs font-bold hover:bg-violet-500/25 transition cursor-pointer"
                      >
                        Top 3 más baratas
                      </button>
                      <button
                        onClick={() => setCompareNames([])}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${dark ? "border-slate-700 hover:bg-slate-800" : "border-slate-300 hover:bg-slate-100"}`}
                      >
                        Vaciar
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {ENRICHED_FIRMS.map(f => {
                      const selected = compareNames.includes(f.name);
                      return (
                        <button
                          key={f.name}
                          onClick={() => toggleCompare(f.name)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                            selected
                              ? "border-sky-500 bg-sky-500/20 text-sky-300 shadow-sm"
                              : (dark ? "border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200" : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300")
                          }`}
                        >
                          {selected && <Check className="w-3.5 h-3.5 text-sky-400" />}
                          <span>{f.name}</span>
                          <span className="opacity-60 tabular-nums">{fmtPct(f.PB, 0)}</span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {comparedFirms.length > 0 ? (
                  <>
                    {/* Veredicto automático */}
                    {compareVerdict && (
                      <div className={`rounded-2xl border p-4 flex items-start gap-3 ${
                        dark ? "bg-emerald-950/25 border-emerald-500/30" : "bg-emerald-50 border-emerald-200"
                      }`}>
                        <Sparkles className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                        <div className="text-xs leading-relaxed">
                          <div className="font-extrabold text-sm text-emerald-400 mb-1">Conclusión rápida del duelo</div>
                          <p>
                            En probabilidad pura lidera <b>{compareVerdict.bestPB.name}</b> ({fmtPct(compareVerdict.bestPB.PB, 2)}).
                            Para llegar fondeado gastando lo mínimo gana <b>{compareVerdict.cheapest.name}</b> ({fmtMoney(compareVerdict.cheapest.eCost)} de coste esperado).
                            En extracción una vez fondeado destaca <b>{compareVerdict.bestEW.name}</b> ({fmtMoney(compareVerdict.bestEW.ew)}).
                            Considerando el ciclo completo en juego justo, el mejor equilibrio matemático (EV*) es <b>{compareVerdict.bestEV.name}</b> ({fmtMoney(compareVerdict.bestEV.ev, true)}).
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Barras comparativas visuales */}
                    <section className={`rounded-2xl border p-5 ${cardBg}`}>
                      <h3 className="font-bold text-sm mb-4 flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-sky-400" /> Comparativa visual de las 4 métricas clave
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {[
                          { label: "Probabilidad exacta P_B (%)", key: "PB", max: 55, fmt: v => fmtPct(v, 1), color: "bg-emerald-400" },
                          { label: "Coste esperado hasta fondear (menor es mejor)", key: "eCost", max: Math.max(...comparedFirms.map(f => f.eCost), 400), fmt: v => fmtMoney(v), color: "bg-violet-400" },
                          { label: "Extracción fondeada E[W] ($)", key: "ew", max: Math.max(...comparedFirms.map(f => f.ew), 1500), fmt: v => fmtMoney(v), color: "bg-sky-400" },
                          { label: "Esperanza estructural EV* ($)", key: "ev", max: Math.max(...comparedFirms.map(f => Math.abs(f.ev)), 300), fmt: v => fmtMoney(v, true), isSigned: true }
                        ].map(metric => (
                          <div key={metric.key} className={`rounded-xl border p-3.5 ${subCardBg}`}>
                            <div className={`text-xs font-bold mb-3 ${mutedText}`}>{metric.label}</div>
                            <div className="space-y-2.5 tabular-nums">
                              {comparedFirms.map(f => {
                                const val = f[metric.key];
                                const pct = Math.min(100, (Math.abs(val) / (metric.max || 1)) * 100);
                                const barColor = metric.isSigned ? (val >= 0 ? "bg-emerald-400" : "bg-rose-400") : metric.color;
                                return (
                                  <div key={f.name}>
                                    <div className="flex justify-between text-xs mb-1">
                                      <span className="font-semibold truncate pr-2">{f.name}</span>
                                      <span className="font-extrabold">{metric.fmt(val)}</span>
                                    </div>
                                    <div className={`h-2 rounded-full overflow-hidden ${dark ? "bg-slate-800" : "bg-slate-200"}`}>
                                      <div className={`h-full rounded-full transition-all duration-300 ${barColor}`} style={{ width: `${pct}%` }} />
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>

                    {/* Tabla cara a cara con ganadores en verde */}
                    <section className={`rounded-2xl border p-5 ${cardBg}`}>
                      <div className="overflow-x-auto rounded-xl border border-slate-500/20">
                        <table className="w-full text-xs border-collapse tabular-nums">
                          <thead className={dark ? "bg-slate-950" : "bg-slate-100"}>
                            <tr>
                              <th className="py-3 px-4 text-left uppercase text-[10.5px] opacity-65">Métrica</th>
                              {comparedFirms.map(f => (
                                <th key={f.name} className="py-3 px-4 text-center">
                                  <div className="font-extrabold text-sm">{f.name}</div>
                                  <div className={`text-[11px] font-normal ${mutedText}`}>{f.cta} · Entrada ${f.cost}</div>
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-500/15">
                            {[
                              { label: "Precio entrada", get: f => f.cost, fmt: f => `$${f.cost}`, best: "min" },
                              { label: "Reset / Activación", get: f => f.reset + f.act, fmt: f => `$${f.reset} / ${f.act ? `$${f.act}` : "—"}`, best: "min" },
                              { label: "Target / Max Loss DD", get: f => f.dd / (f.dd + f.tgt), fmt: f => `$${f.tgt} / $${f.dd}`, best: "max" },
                              { label: "Consistencia eval.", get: f => (f.cons == null ? 1 : f.cons), fmt: f => (f.cons ? `${Math.round(f.cons * 100)}%` : "Sin regla"), best: "max" },
                              { label: "DLL", get: f => (f.dll == null ? 1e9 : f.dll), fmt: f => (f.dll ? `$${f.dll} (${f.dllType})` : "Sin DLL"), best: "max" },
                              { label: "Días mínimos", get: f => f.minDays, fmt: f => `${f.minDays} días`, best: "min" },
                              { label: "Overnight", get: f => (f.onight === "Sí" ? 1 : 0), fmt: f => f.onight, best: "max" },
                              { label: "P_A (Fijo + rescate)", get: f => f.PA, fmt: f => fmtPct(f.PA, 2), best: "max" },
                              { label: "P_B (All-in exacta)", get: f => f.PB, fmt: f => fmtPct(f.PB, 2), best: "max" },
                              { label: "Trades hasta resolución", get: f => f.trB, fmt: f => `${f.trB.toFixed(2)}`, best: "min" },
                              { label: "E[Coste] hasta fondear", get: f => f.eCost, fmt: f => fmtMoney(f.eCost), best: "min" },
                              { label: "Coste pesimista (p90)", get: f => f.costP90, fmt: f => fmtMoney(f.costP90), best: "min" },
                              { label: "Split fondeada", get: f => f.funded.split, fmt: f => f.payout.split, best: "max" },
                              { label: "E[W] extracción esperada", get: f => f.ew, fmt: f => fmtMoney(f.ew), best: "max" },
                              { label: "Eficiencia η (E[W]/DD)", get: f => f.eta, fmt: f => `${f.eta}%`, best: "max" },
                              { label: "EV* estructural", get: f => f.ev, fmt: f => fmtMoney(f.ev, true), best: "max" }
                            ].map(row => {
                              const vals = comparedFirms.map(row.get);
                              const targetVal = row.best === "min" ? Math.min(...vals) : Math.max(...vals);
                              const uniqueWin = vals.filter(v => v === targetVal).length === 1;
                              return (
                                <tr key={row.label}>
                                  <td className={`py-2.5 px-4 font-semibold ${mutedText}`}>{row.label}</td>
                                  {comparedFirms.map((f, idx) => {
                                    const win = uniqueWin && vals[idx] === targetVal;
                                    return (
                                      <td
                                        key={f.name}
                                        className={`py-2.5 px-4 text-center font-semibold ${
                                          win ? "bg-emerald-500/15 text-emerald-400 font-extrabold" : ""
                                        }`}
                                      >
                                        {row.fmt(f)}
                                      </td>
                                    );
                                  })}
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </section>
                  </>
                ) : (
                  <div className={`rounded-2xl border border-dashed p-12 text-center ${cardBg}`}>
                    <Scale className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <div className="font-bold text-sm">Selecciona al menos 1 firma arriba para comenzar</div>
                  </div>
                )}
              </>
            )}

            {/* ==============================================================
                VISTA 4: SIMULADOR EXACTO (EVALUACIÓN + FONDEADA + MULTI-RETIROS)
                ============================================================== */}
            {activeTab === "simulador" && (
              <>
                <div className={`inline-flex p-1 rounded-xl border ${dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}>
                  <button
                    onClick={() => setSimSubTab("eval")}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                      simSubTab === "eval" ? "bg-sky-500 text-slate-950" : mutedText
                    }`}
                  >
                    1. Evaluación (DP Markov)
                  </button>
                  <button
                    onClick={() => setSimSubTab("funded")}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                      simSubTab === "funded" ? "bg-emerald-500 text-slate-950" : mutedText
                    }`}
                  >
                    2. Cuenta Fondeada & Multi-Retiros XFA
                  </button>
                </div>

                {/* --- SUB-PESTAÑA 4A: EVALUACIÓN --- */}                
{simSubTab === "eval" && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    {/* Panel izquierdo: controles de evaluación */}
                    <div className={`lg:col-span-5 rounded-2xl border p-5 space-y-4 ${cardBg}`}>
                      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-500/15">
                        <div>
                          <h2 className="font-extrabold text-base flex items-center gap-2">
                            <Sliders className="w-4 h-4 text-sky-400" />
                            Parámetros de evaluación
                          </h2>
                          <p className={`text-[11.5px] ${mutedText}`}>Recálculo DP exacto en tiempo real (21 días · EV=0)</p>
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/15 text-sky-400">
                          DP Markov
                        </span>
                      </div>

                      <div>
                        <label className={`block text-[11px] font-bold uppercase tracking-wider mb-1.5 ${mutedText}`}>
                          Cargar preset de firma
                        </label>
                        <select
                          value={simFirmIdx}
                          onChange={e => {
                            const idx = Number(e.target.value);
                            const f = ENRICHED_FIRMS[idx];
                            setSimFirmIdx(idx);
                            setEvalCfg({
                              tgt: f.tgt, dd: f.dd, minDays: f.minDays,
                              consPct: f.cons ? Math.round(f.cons * 100) : 0,
                              dll: f.dll || 0,
                              dllType: f.dllType === "hard" ? "hard" : "soft",
                              lock: f.lock != null ? String(f.lock) : "",
                              risk: f.er, R: f.R
                            });
                          }}
                          className={`w-full px-3 py-2 rounded-xl border text-xs font-semibold outline-none ${inputCls}`}
                        >
                          {ENRICHED_FIRMS.map(f => (
                            <option key={f.name} value={f.idx}>
                              {f.name} ({f.cta}) · ${f.cost} · P_B {f.PB.toFixed(1)}%
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Reglas estructurales */}
                      <div className="grid grid-cols-3 gap-2.5">
                        <div>
                          <label className={`block text-[11px] font-semibold mb-1 ${mutedText}`}>Target $</label>
                          <input
                            type="number" step="100" min="200"
                            value={evalCfg.tgt}
                            onChange={e => setEvalCfg(c => ({ ...c, tgt: Number(e.target.value) }))}
                            className={`w-full px-2.5 py-2 rounded-xl border text-xs tabular-nums outline-none ${inputCls}`}
                          />
                        </div>
                        <div>
                          <label className={`block text-[11px] font-semibold mb-1 ${mutedText}`}>Max Loss DD $</label>
                          <input
                            type="number" step="100" min="200"
                            value={evalCfg.dd}
                            onChange={e => setEvalCfg(c => ({ ...c, dd: Number(e.target.value) }))}
                            className={`w-full px-2.5 py-2 rounded-xl border text-xs tabular-nums outline-none ${inputCls}`}
                          />
                        </div>
                        <div>
                          <label className={`block text-[11px] font-semibold mb-1 ${mutedText}`}>Días mín</label>
                          <input
                            type="number" min="0" max="20"
                            value={evalCfg.minDays}
                            onChange={e => setEvalCfg(c => ({ ...c, minDays: Number(e.target.value) }))}
                            className={`w-full px-2.5 py-2 rounded-xl border text-xs tabular-nums outline-none ${inputCls}`}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        <div>
                          <label className={`block text-[11px] font-semibold mb-1 ${mutedText}`}>Consist. %</label>
                          <input
                            type="number" step="5" min="0" max="100"
                            value={evalCfg.consPct}
                            onChange={e => setEvalCfg(c => ({ ...c, consPct: Number(e.target.value) }))}
                            className={`w-full px-2.5 py-2 rounded-xl border text-xs tabular-nums outline-none ${inputCls}`}
                          />
                        </div>
                        <div>
                          <label className={`block text-[11px] font-semibold mb-1 ${mutedText}`}>DLL $</label>
                          <input
                            type="number" step="50" min="0"
                            value={evalCfg.dll}
                            onChange={e => setEvalCfg(c => ({ ...c, dll: Number(e.target.value) }))}
                            className={`w-full px-2.5 py-2 rounded-xl border text-xs tabular-nums outline-none ${inputCls}`}
                          />
                        </div>
                        <div>
                          <label className={`block text-[11px] font-semibold mb-1 ${mutedText}`}>Tipo DLL</label>
                          <select
                            value={evalCfg.dllType}
                            onChange={e => setEvalCfg(c => ({ ...c, dllType: e.target.value }))}
                            className={`w-full px-2 py-2 rounded-xl border text-xs outline-none ${inputCls}`}
                          >
                            <option value="soft">Soft</option>
                            <option value="hard">Hard</option>
                          </select>
                        </div>
                        <div>
                          <label className={`block text-[11px] font-semibold mb-1 ${mutedText}`}>Lock +$</label>
                          <input
                            type="number" step="50" placeholder="Sin"
                            value={evalCfg.lock}
                            onChange={e => setEvalCfg(c => ({ ...c, lock: e.target.value }))}
                            className={`w-full px-2.5 py-2 rounded-xl border text-xs tabular-nums outline-none ${inputCls}`}
                          />
                        </div>
                      </div>

                      {/* Sliders interactivos para Plan A */}
                      <div className={`rounded-xl border p-3.5 space-y-3 ${subCardBg}`}>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-sky-400">
                          Gestión de tu Plan Fijo (Política A)
                        </div>
                        <div>
                          <div className="flex items-center justify-between text-xs mb-1 tabular-nums">
                            <span className={mutedText}>Riesgo por trade ($)</span>
                            <span className="font-extrabold text-sky-400">${evalCfg.risk}</span>
                          </div>
                          <input
                            type="range"
                            min="100"
                            max={Math.max(500, Math.min(3000, evalSim.cfg.dd))}
                            step="50"
                            value={evalCfg.risk}
                            onChange={e => setEvalCfg(c => ({ ...c, risk: Number(e.target.value) }))}
                            className="w-full accent-sky-500 cursor-pointer"
                          />
                        </div>
                        <div>
                          <div className="flex items-center justify-between text-xs mb-1 tabular-nums">
                            <span className={mutedText}>Ratio Riesgo : Beneficio (1:R)</span>
                            <span className="font-extrabold text-violet-400">
                              1:{Number(evalCfg.R).toFixed(2)} · WR justo {(100 / (1 + evalSim.cfg.R)).toFixed(1)}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min="0.25"
                            max="4"
                            step="0.05"
                            value={evalCfg.R}
                            onChange={e => setEvalCfg(c => ({ ...c, R: Number(e.target.value) }))}
                            className="w-full accent-violet-500 cursor-pointer"
                          />
                        </div>
                      </div>

                      <div className={`text-[11px] leading-relaxed ${mutedText}`}>
                        <b>Cap diario:</b> {evalSim.cfg.cons != null ? `$${Math.round(evalSim.cfg.cons * evalSim.cfg.tgt)}` : "Sin límite"} ·{" "}
                        <b>Ganancia/trade (Plan A):</b> ${Math.round(evalSim.cfg.risk * evalSim.cfg.R)} ·{" "}
                        <b>Wins netos:</b> {Math.ceil(evalSim.cfg.tgt / (evalSim.cfg.risk * evalSim.cfg.R))}
                      </div>
                    </div>

                    {/* Panel derecho: resultados y curva */}
                    <div className={`lg:col-span-7 rounded-2xl border p-5 space-y-4 ${cardBg}`}>
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-500/15">
                        <div>
                          <h3 className="font-extrabold text-base flex items-center gap-2">
                            <Activity className="w-4 h-4 text-emerald-400" />
                            Resultado exacto y curva P(éxito) vs riesgo
                          </h3>
                          <p className={`text-[11.5px] ${mutedText}`}>
                            Pasa el cursor sobre la curva azul para comparar tu riesgo fijo contra All-in (verde) y el techo teórico.
                          </p>
                        </div>
                        <button
                          onClick={() => setDrawerFirm(evalSim.firm)}
                          className="text-xs font-bold text-sky-400 hover:underline cursor-pointer"
                        >
                          Ver ficha {evalSim.firm.name} →
                        </button>
                      </div>

                      {evalSim.invalidHard ? (
                        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 flex items-start gap-3 text-xs text-rose-300">
                          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                          <div>
                            <div className="font-extrabold text-sm text-rose-400 mb-1">Configuración inválida (DLL Hard)</div>
                            Tu riesgo fijo (${evalSim.cfg.risk}) supera el DLL hard (${evalSim.cfg.dll}). Una sola pérdida quiebra la evaluación de inmediato antes de poder activar el rescate. Reduce el riesgo por debajo de ${evalSim.cfg.dll}.
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 tabular-nums">
                            <div className={`rounded-xl border p-3.5 ${subCardBg}`}>
                              <div className={`text-[11px] font-semibold ${mutedText}`}>P_A (Fijo + rescate)</div>
                              <div className="text-2xl font-extrabold text-sky-400 mt-1">{evalSim.A.P.toFixed(2)}%</div>
                              <div className={`text-[11px] mt-0.5 ${mutedText}`}>{evalSim.A.avgT.toFixed(1)} trades de media</div>
                            </div>
                            <div className={`rounded-xl border p-3.5 ${subCardBg}`}>
                              <div className={`text-[11px] font-semibold ${mutedText}`}>P_B (All-in óptimo)</div>
                              <div className="text-2xl font-extrabold text-emerald-400 mt-1">{evalSim.B.P.toFixed(2)}%</div>
                              <div className={`text-[11px] mt-0.5 ${mutedText}`}>{evalSim.B.avgT.toFixed(1)} trades de media</div>
                            </div>
                            <div className={`rounded-xl border p-3.5 ${subCardBg}`}>
                              <div className={`text-[11px] font-semibold ${mutedText}`}>Techo martingala</div>
                              <div className="text-2xl font-extrabold mt-1 opacity-85">{evalSim.theo.toFixed(1)}%</div>
                              <div className={`text-[11px] mt-0.5 ${mutedText}`}>DD / (DD + Target)</div>
                            </div>
                            <div className={`rounded-xl border p-3.5 ${subCardBg}`}>
                              <div className={`text-[11px] font-semibold ${mutedText}`}>Ventaja B vs A</div>
                              <div className={`text-xl font-extrabold mt-1 ${evalSim.B.P - evalSim.A.P >= 0 ? "text-emerald-400" : "text-sky-400"}`}>
                                {evalSim.B.P - evalSim.A.P >= 0 ? "+" : ""}{(evalSim.B.P - evalSim.A.P).toFixed(2)} pp
                              </div>
                              <div className={`text-[11px] mt-0.5 ${mutedText}`}>
                                Conviene {evalSim.B.P >= evalSim.A.P ? "Política B" : "Política A"}
                              </div>
                            </div>
                            <div className={`rounded-xl border p-3.5 ${subCardBg}`}>
                              <div className={`text-[11px] font-semibold ${mutedText}`}>E[Coste] con Plan B</div>
                              <div className="text-xl font-extrabold text-violet-400 mt-1">
                                {Number.isFinite(evalSim.eCostB) ? fmtMoney(evalSim.eCostB) : "∞"}
                              </div>
                              <div className={`text-[11px] mt-0.5 ${mutedText}`}>Tarifas {evalSim.firm.name}</div>
                            </div>
                            <div className={`rounded-xl border p-3.5 ${subCardBg}`}>
                              <div className={`text-[11px] font-semibold ${mutedText}`}>E[Coste] con tu Plan A</div>
                              <div className="text-xl font-extrabold text-amber-400 mt-1">
                                {Number.isFinite(evalSim.eCostA) ? fmtMoney(evalSim.eCostA) : "∞"}
                              </div>
                              <div className={`text-[11px] mt-0.5 ${mutedText}`}>
                                {Number.isFinite(evalSim.eCostA) && Number.isFinite(evalSim.eCostB)
                                  ? `${evalSim.eCostA - evalSim.eCostB >= 0 ? "+" : ""}${fmtMoney(evalSim.eCostA - evalSim.eCostB)} vs B`
                                  : "—"}
                              </div>
                            </div>
                          </div>

                          <div className={`rounded-xl border p-3 ${subCardBg}`}>
                            <EvalSweepChart
                              points={evalSim.sweep}
                              pB={evalSim.B.P}
                              theo={evalSim.theo}
                              currentRisk={evalSim.cfg.risk}
                              dark={dark}
                            />
                          </div>

                          <div className={`rounded-xl border p-3.5 text-xs leading-relaxed flex items-start gap-2.5 ${
                            dark ? "bg-sky-950/25 border-sky-500/25 text-slate-300" : "bg-sky-50 border-sky-200 text-slate-700"
                          }`}>
                            <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                            <div>
                              <b>Lectura práctica:</b> Con esta geometría, tu plan fijo (${evalSim.cfg.risk} a 1:{evalSim.cfg.R}) tiene un{" "}
                              <b>{evalSim.A.P.toFixed(1)}%</b> de éxito (≈ 1 de cada {evalSim.A.P > 0 ? (100 / evalSim.A.P).toFixed(1) : "∞"} intentos), frente a{" "}
                              <b>{evalSim.B.P.toFixed(1)}%</b> en all-in estructural. Sin edge real ningún esquema supera el techo de{" "}
                              <b>{evalSim.theo.toFixed(1)}%</b>.
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* --- SUB-PESTAÑA 4B: CUENTA FONDEADA & MULTI-RETIROS XFA --- */}
                {simSubTab === "funded" && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                      {/* Controles cuenta fondeada */}
                      <div className={`lg:col-span-5 rounded-2xl border p-5 space-y-4 ${cardBg}`}>
                        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-500/15">
                          <div>
                            <h2 className="font-extrabold text-base flex items-center gap-2">
                              <Wallet className="w-4 h-4 text-emerald-400" />
                              Geometría de cuenta fondeada
                            </h2>
                            <p className={`text-[11.5px] ${mutedText}`}>Recursión de barreras exacta · Harvest ASAP</p>
                          </div>
                        </div>

                        <div>
                          <label className={`block text-[11px] font-bold uppercase tracking-wider mb-1.5 ${mutedText}`}>
                            Preset de firma
                          </label>
                          <select
                            value={fuFirmIdx}
                            onChange={e => {
                              const idx = Number(e.target.value);
                              const g = ENRICHED_FIRMS[idx].funded;
                              setFuFirmIdx(idx);
                              setFuCfg({
                                dd: g.dd, buffer: g.buffer, step: g.step, min_w: g.min_w, cap: g.cap || 0,
                                fracPct: Math.round(g.frac * 100), splitPct: Math.round(g.split * 100),
                                maxp: g.maxp || 0, days: g.days, trailing: g.trailing,
                                lock: g.lock != null ? String(g.lock) : "",
                                payoutFloor: g.payoutFloor != null ? String(g.payoutFloor) : ""
                              });
                            }}
                            className={`w-full px-3 py-2 rounded-xl border text-xs font-semibold outline-none ${inputCls}`}
                          >
                            {ENRICHED_FIRMS.map(f => (
                              <option key={f.name} value={f.idx}>
                                {f.name} · DD ${f.funded.dd} · Split {Math.round(f.funded.split * 100)}%
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="grid grid-cols-3 gap-2.5">
                          <div>
                            <label className={`block text-[11px] font-semibold mb-1 ${mutedText}`}>DD $</label>
                            <input type="number" step="100" value={fuCfg.dd} onChange={e => setFuCfg(c => ({ ...c, dd: Number(e.target.value) }))} className={`w-full px-2.5 py-2 rounded-xl border text-xs tabular-nums outline-none ${inputCls}`} />
                          </div>
                          <div>
                            <label className={`block text-[11px] font-semibold mb-1 ${mutedText}`}>Buffer $</label>
                            <input type="number" step="100" value={fuCfg.buffer} onChange={e => setFuCfg(c => ({ ...c, buffer: Number(e.target.value) }))} className={`w-full px-2.5 py-2 rounded-xl border text-xs tabular-nums outline-none ${inputCls}`} />
                          </div>
                          <div>
                            <label className={`block text-[11px] font-semibold mb-1 ${mutedText}`}>Step/ciclo $</label>
                            <input type="number" step="50" value={fuCfg.step} onChange={e => setFuCfg(c => ({ ...c, step: Number(e.target.value) }))} className={`w-full px-2.5 py-2 rounded-xl border text-xs tabular-nums outline-none ${inputCls}`} />
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2.5">
                          <div>
                            <label className={`block text-[11px] font-semibold mb-1 ${mutedText}`}>Retiro mín $</label>
                            <input type="number" step="50" value={fuCfg.min_w} onChange={e => setFuCfg(c => ({ ...c, min_w: Number(e.target.value) }))} className={`w-full px-2.5 py-2 rounded-xl border text-xs tabular-nums outline-none ${inputCls}`} />
                          </div>
                          <div>
                            <label className={`block text-[11px] font-semibold mb-1 ${mutedText}`}>Cap $ (0=∞)</label>
                            <input type="number" step="100" value={fuCfg.cap} onChange={e => setFuCfg(c => ({ ...c, cap: Number(e.target.value) }))} className={`w-full px-2.5 py-2 rounded-xl border text-xs tabular-nums outline-none ${inputCls}`} />
                          </div>
                          <div>
                            <label className={`block text-[11px] font-semibold mb-1 ${mutedText}`}>Frac retirable %</label>
                            <input type="number" step="5" min="5" max="100" value={fuCfg.fracPct} onChange={e => setFuCfg(c => ({ ...c, fracPct: Number(e.target.value) }))} className={`w-full px-2.5 py-2 rounded-xl border text-xs tabular-nums outline-none ${inputCls}`} />
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2.5">
                          <div>
                            <label className={`block text-[11px] font-semibold mb-1 ${mutedText}`}>Split %</label>
                            <input type="number" step="5" min="10" max="100" value={fuCfg.splitPct} onChange={e => setFuCfg(c => ({ ...c, splitPct: Number(e.target.value) }))} className={`w-full px-2.5 py-2 rounded-xl border text-xs tabular-nums outline-none ${inputCls}`} />
                          </div>
                          <div>
                            <label className={`block text-[11px] font-semibold mb-1 ${mutedText}`}>Máx payouts (0=∞)</label>
                            <input type="number" min="0" value={fuCfg.maxp} onChange={e => setFuCfg(c => ({ ...c, maxp: Number(e.target.value) }))} className={`w-full px-2.5 py-2 rounded-xl border text-xs tabular-nums outline-none ${inputCls}`} />
                          </div>
                          <div>
                            <label className={`block text-[11px] font-semibold mb-1 ${mutedText}`}>Días / ciclo</label>
                            <input type="number" min="1" value={fuCfg.days} onChange={e => setFuCfg(c => ({ ...c, days: Number(e.target.value) }))} className={`w-full px-2.5 py-2 rounded-xl border text-xs tabular-nums outline-none ${inputCls}`} />
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2.5">
                          <div>
                            <label className={`block text-[11px] font-semibold mb-1 ${mutedText}`}>DD Trailing</label>
                            <select
                              value={fuCfg.trailing ? "1" : "0"}
                              onChange={e => setFuCfg(c => ({ ...c, trailing: e.target.value === "1" }))}
                              className={`w-full px-2.5 py-2 rounded-xl border text-xs outline-none ${inputCls}`}
                            >
                              <option value="1">Sí (sube)</option>
                              <option value="0">Estático</option>
                            </select>
                          </div>
                          <div>
                            <label className={`block text-[11px] font-semibold mb-1 ${mutedText}`}>Lock piso $</label>
                            <input type="number" step="50" placeholder="Sin" value={fuCfg.lock} onChange={e => setFuCfg(c => ({ ...c, lock: e.target.value }))} className={`w-full px-2.5 py-2 rounded-xl border text-xs tabular-nums outline-none ${inputCls}`} />
                          </div>
                          <div>
                            <label className={`block text-[11px] font-semibold mb-1 ${mutedText}`}>Post-payout $</label>
                            <input type="number" step="50" placeholder="Sin" value={fuCfg.payoutFloor} onChange={e => setFuCfg(c => ({ ...c, payoutFloor: e.target.value }))} className={`w-full px-2.5 py-2 rounded-xl border text-xs tabular-nums outline-none ${inputCls}`} />
                          </div>
                        </div>
                      </div>

                      {/* Resultados y curva de extracción */}
                      <div className={`lg:col-span-7 rounded-2xl border p-5 space-y-4 ${cardBg}`}>
                        <div>
                          <h3 className="font-extrabold text-base flex items-center gap-2">
                            <Layers className="w-4 h-4 text-emerald-400" />
                            Extracción esperada y comparativa de políticas
                          </h3>
                          <p className={`text-[11.5px] ${mutedText}`}>
                            Techo martingala absoluto: <b>split · DD = {fmtMoney(fundedSim.techo)}</b>. El harvest ASAP suele dominar a esperar al cap o al one-shot.
                          </p>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 tabular-nums">
                          <div className={`rounded-xl border p-3 ${subCardBg}`}>
                            <div className={`text-[10.5px] ${mutedText}`}>E[W] esperada</div>
                            <div className="text-xl font-extrabold text-emerald-400 mt-0.5">{fmtMoney(fundedSim.asap.ew)}</div>
                          </div>
                          <div className={`rounded-xl border p-3 ${subCardBg}`}>
                            <div className={`text-[10.5px] ${mutedText}`}>P(≥1 retiro)</div>
                            <div className="text-xl font-extrabold text-sky-400 mt-0.5">{(fundedSim.asap.pAny * 100).toFixed(1)}%</div>
                          </div>
                          <div className={`rounded-xl border p-3 ${subCardBg}`}>
                            <div className={`text-[10.5px] ${mutedText}`}>E[#retiros]</div>
                            <div className="text-xl font-extrabold mt-0.5">{fundedSim.asap.n.toFixed(2)}</div>
                          </div>
                          <div className={`rounded-xl border p-3 ${subCardBg}`}>
                            <div className={`text-[10.5px] ${mutedText}`}>Captura vs techo</div>
                            <div className="text-xl font-extrabold text-amber-400 mt-0.5">
                              {fundedSim.techo > 0 ? ((fundedSim.asap.ew / fundedSim.techo) * 100).toFixed(0) : 0}%
                            </div>
                          </div>
                        </div>

                        {/* 3 políticas de cosecha */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
                          {[
                            { name: "Regla (ASAP)", ew: fundedSim.asap.ew, p: fundedSim.asap.pAny, desc: "Retira en cuanto se habilita" },
                            { name: "Esperar al Cap", ew: fundedSim.capPolicy.ew, p: fundedSim.capPolicy.pAny, desc: `Espera a step $${Math.round(fundedSim.capStep)}` },
                            { name: "One-Shot", ew: fundedSim.oneShot.ew, p: fundedSim.oneShot.pAny, desc: "Un tiro por el DD entero" }
                          ].map(pol => {
                            const best = pol.ew >= Math.max(fundedSim.asap.ew, fundedSim.capPolicy.ew, fundedSim.oneShot.ew) - 1;
                            return (
                              <div key={pol.name} className={`rounded-xl border p-3 ${best ? "border-emerald-500/50 bg-emerald-500/10" : subCardBg}`}>
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-bold">{pol.name}</span>
                                  {best && <span className="text-[10px] font-extrabold text-emerald-400">Óptima</span>}
                                </div>
                                <div className={`text-lg font-extrabold mt-1 ${best ? "text-emerald-400" : ""}`}>{fmtMoney(pol.ew)}</div>
                                <div className={`text-[11px] mt-0.5 ${mutedText}`}>
                                  P(≥1): {(pol.p * 100).toFixed(1)}% · {pol.desc}
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <div className={`rounded-xl border p-3 ${subCardBg}`}>
                          <FundedStepChart
                            points={fundedSim.sweep}
                            techo={fundedSim.techo}
                            currentStep={fundedSim.cfg.step}
                            dark={dark}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Panel inferior: Cadena Multi-Retiros XFA (Familia R-1:1) */}
                    <section className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-500/15">
                        <div>
                          <h3 className="font-extrabold text-base flex items-center gap-2">
                            <Zap className="w-4 h-4 text-amber-400" />
                            Cadena Multi-Retiros XFA (Familia R-1:1 · DP exacta dos fases)
                          </h3>
                          <p className={`text-xs mt-0.5 ${mutedText}`}>
                            Modela 5 días ganadores por ciclo, reseteo del piso tras el 1er retiro y regla estricta <code>b &gt; S</code> en ciclos siguientes.
                          </p>
                        </div>
                        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-violet-500/15 text-violet-400 self-start">
                          El 80% del valor se concentra en los 3 primeros retiros
                        </span>
                      </div>

                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                        <div>
                          <label className={`block text-[11px] font-bold uppercase mb-1 ${mutedText}`}>Firma XFA</label>
                          <select
                            value={drFirmName}
                            onChange={e => setDrFirmName(e.target.value)}
                            className={`w-full px-3 py-2 rounded-xl border text-xs font-semibold outline-none ${inputCls}`}
                          >
                            {XFA_FIRMS.map(f => <option key={f.name} value={f.name}>{f.name}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className={`block text-[11px] font-bold uppercase mb-1 ${mutedText}`}>Disparo día 1 (T)</label>
                          <select
                            value={drT}
                            onChange={e => setDrT(Number(e.target.value))}
                            className={`w-full px-3 py-2 rounded-xl border text-xs font-semibold tabular-nums outline-none ${inputCls}`}
                          >
                            {[1500, 2000, 2500, 3000].map(v => <option key={v} value={v}>${v.toLocaleString("es-ES")}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className={`block text-[11px] font-bold uppercase mb-1 ${mutedText}`}>Estrategia fase 2+</label>
                          <select
                            value={drModa}
                            onChange={e => setDrModa(e.target.value)}
                            className={`w-full px-3 py-2 rounded-xl border text-xs font-semibold outline-none ${inputCls}`}
                          >
                            <option value="11">Molino 1:1</option>
                            <option value="allin">All-in margen → win_min</option>
                          </select>
                        </div>
                        <div>
                          <label className={`block text-[11px] font-bold uppercase mb-1 ${mutedText}`}>Resaltar retiro N (1–10)</label>
                          <input
                            type="number" min="1" max="10"
                            value={drN}
                            onChange={e => setDrN(Math.max(1, Math.min(10, Number(e.target.value) || 1)))}
                            className={`w-full px-3 py-2 rounded-xl border text-xs font-semibold tabular-nums outline-none ${inputCls}`}
                          />
                        </div>
                      </div>

                      {(() => {
                        const selRow = multiPayout.rows[Math.min(drN, 10) - 1] || multiPayout.rows[0];
                        const activeAcc = drModa === "11" ? selRow.accM : selRow.accA;
                        const activeEv = drModa === "11" ? selRow.evM : selRow.evA;
                        const activeTot15 = drModa === "11" ? multiPayout.m.ewTot : multiPayout.a.ewTot;
                        const saldoCond = Math.round(selRow.wCondM / multiPayout.cfg.split / multiPayout.cfg.frac);
                        return (
                          <>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
                              <div className={`rounded-xl border p-3 ${subCardBg}`}>
                                <div className={`text-[11px] ${mutedText}`}>P(1er retiro)</div>
                                <div className="text-xl font-extrabold text-emerald-400">{(multiPayout.m.probs[0] * 100).toFixed(2)}%</div>
                                <div className={`text-[10.5px] ${mutedText}`}>E[W₁] neto: {fmtMoney(multiPayout.m.ewk[0])}</div>
                              </div>
                              <div className={`rounded-xl border p-3 ${subCardBg}`}>
                                <div className={`text-[11px] ${mutedText}`}>P(retiro #{drN})</div>
                                <div className="text-xl font-extrabold text-sky-400">{(selRow.pM * 100).toFixed(2)}%</div>
                                <div className={`text-[10.5px] ${mutedText}`}>Condicional P({drN}|{drN - 1}): {drN > 1 ? `${(selRow.pCondM * 100).toFixed(1)}%` : "—"}</div>
                              </div>
                              <div className={`rounded-xl border p-3 ${subCardBg}`}>
                                <div className={`text-[11px] ${mutedText}`}>Acumulado hasta #{drN}</div>
                                <div className="text-xl font-extrabold">{fmtMoney(activeAcc)}</div>
                                <div className={`text-[10.5px] ${mutedText}`}>EV vs coste (${multiPayout.costo}): <b className={activeEv >= 0 ? "text-emerald-400" : "text-rose-400"}>{fmtMoney(activeEv, true)}</b></div>
                              </div>
                              <div className={`rounded-xl border p-3 ${subCardBg}`}>
                                <div className={`text-[11px] ${mutedText}`}>EV asintótico (15 retiros)</div>
                                <div className={`text-xl font-extrabold ${activeTot15 - multiPayout.costo >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                                  {fmtMoney(activeTot15 - multiPayout.costo, true)}
                                </div>
                                <div className={`text-[10.5px] ${mutedText}`}>E[total]: {fmtMoney(activeTot15)}</div>
                              </div>
                            </div>

                            <div className={`rounded-xl border p-3 ${subCardBg}`}>
                              <MultiPayoutChart
                                molinoSeries={multiPayout.rows.map(r => r.evM)}
                                allinSeries={multiPayout.rows.map(r => r.evA)}
                                selectedN={drN}
                                dark={dark}
                              />
                              <div className={`flex flex-wrap items-center justify-between gap-2 mt-2 px-1 text-[11px] ${mutedText}`}>
                                <div className="flex items-center gap-4">
                                  <span className="flex items-center gap-1.5"><span className="w-3 h-1 rounded bg-emerald-400 inline-block" /> Molino 1:1</span>
                                  <span className="flex items-center gap-1.5"><span className="w-3 h-1 rounded bg-sky-400 inline-block" /> All-in fase 2+</span>
                                </div>
                                <span>Sesgo de supervivencia en #{drN}: saldo medio al cobrar ≈ <b>{fmtMoney(saldoCond)}</b></span>
                              </div>
                            </div>

                            <div className="overflow-x-auto rounded-xl border border-slate-500/20">
                              <table className="w-full text-xs border-collapse tabular-nums">
                                <thead className={dark ? "bg-slate-950 text-slate-400" : "bg-slate-100 text-slate-600"}>
                                  <tr className="text-[10.5px] uppercase">
                                    <th className="py-2.5 px-3 text-left">N</th>
                                    <th className="py-2.5 px-3 text-right">P(N) 1:1</th>
                                    <th className="py-2.5 px-3 text-right">P(N|N−1)</th>
                                    <th className="py-2.5 px-3 text-right">W_N si cobras</th>
                                    <th className="py-2.5 px-3 text-right">E[Total] 1:1</th>
                                    <th className="py-2.5 px-3 text-right">EV 1:1</th>
                                    <th className="py-2.5 px-3 text-right">E[Total] All-in</th>
                                    <th className="py-2.5 px-3 text-right">EV All-in</th>
                                    <th className="py-2.5 px-3 text-right">Δ (1:1 − All-in)</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-500/15">
                                  {multiPayout.rows.map(r => (
                                    <tr
                                      key={r.n}
                                      onClick={() => setDrN(r.n)}
                                      className={`cursor-pointer transition ${
                                        r.n === drN
                                          ? (dark ? "bg-violet-500/15" : "bg-violet-50")
                                          : (dark ? "hover:bg-slate-800/40" : "hover:bg-slate-50")
                                      }`}
                                    >
                                      <td className="py-2 px-3 font-bold">#{r.n}</td>
                                      <td className="py-2 px-3 text-right font-semibold text-emerald-400">{(r.pM * 100).toFixed(2)}%</td>
                                      <td className="py-2 px-3 text-right">{r.n > 1 ? `${(r.pCondM * 100).toFixed(1)}%` : "—"}</td>
                                      <td className="py-2 px-3 text-right">{fmtMoney(r.wCondM)}</td>
                                      <td className="py-2 px-3 text-right font-semibold">{fmtMoney(r.accM)}</td>
                                      <td className={`py-2 px-3 text-right font-bold ${r.evM >= 0 ? "text-emerald-400" : "text-rose-400"}`}>{fmtMoney(r.evM, true)}</td>
                                      <td className="py-2 px-3 text-right">{fmtMoney(r.accA)}</td>
                                      <td className={`py-2 px-3 text-right font-bold ${r.evA >= 0 ? "text-emerald-400" : "text-rose-400"}`}>{fmtMoney(r.evA, true)}</td>
                                      <td className="py-2 px-3 text-right font-semibold text-amber-400">{fmtMoney(r.delta, true)}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </>
                        );
                      })()}
                    </section>
                  </div>
                )}
              </>
            )}

            {/* ==============================================================
                VISTA 5: RIESGO DE RUINA (BANKROLL REAL)
                ============================================================== */}
            {activeTab === "ruina" && (
              <>
                {/* Controles principales + Semáforo */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                  <section className={`lg:col-span-7 rounded-2xl border p-5 space-y-4 ${cardBg}`}>
                    <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-500/15">
                      <div>
                        <h2 className="font-extrabold text-base flex items-center gap-2">
                          <ShieldAlert className="w-5 h-5 text-sky-400" />
                          Simulador de bankroll real (Gauss-Seidel exacto)
                        </h2>
                        <p className={`text-xs ${mutedText}`}>
                          Ruina = tu capital cae por debajo del coste de un intento y no puedes comprar otra evaluación.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className={`rounded-xl border p-3.5 ${subCardBg}`}>
                        <div className="flex justify-between text-xs mb-1.5 tabular-nums">
                          <span className={mutedText}>Tu bankroll inicial</span>
                          <span className="font-extrabold text-violet-400 text-sm">{fmtMoney(ruBank)}</span>
                        </div>
                        <input
                          type="range" min="200" max="15000" step="100"
                          value={Math.min(15000, ruBank)}
                          onChange={e => setRuBank(Number(e.target.value))}
                          className="w-full accent-violet-500 cursor-pointer mb-2"
                        />
                        <input
                          type="number" step="100" min="0"
                          value={ruBank}
                          onChange={e => setRuBank(Math.max(0, Number(e.target.value) || 0))}
                          className={`w-full px-2.5 py-1.5 rounded-lg border text-xs tabular-nums outline-none ${inputCls}`}
                        />
                      </div>

                      <div className={`rounded-xl border p-3.5 ${subCardBg}`}>
                        <div className="flex justify-between text-xs mb-1.5 tabular-nums">
                          <span className={mutedText}>Horizonte finito (X intentos)</span>
                          <span className="font-extrabold text-amber-400 text-sm">{ruX} intentos</span>
                        </div>
                        <input
                          type="range" min="10" max="300" step="10"
                          value={Math.min(300, ruX)}
                          onChange={e => setRuX(Number(e.target.value))}
                          className="w-full accent-amber-500 cursor-pointer mb-2"
                        />
                        <input
                          type="number" step="10" min="1" max="350"
                          value={ruX}
                          onChange={e => setRuX(Math.max(1, Math.min(350, Number(e.target.value) || 1)))}
                          className={`w-full px-2.5 py-1.5 rounded-lg border text-xs tabular-nums outline-none ${inputCls}`}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                      <div className={activeRuinCfg.isCustomTopstep ? "sm:col-span-8" : "sm:col-span-12"}>
                        <label className={`block text-[11px] font-bold uppercase mb-1 ${mutedText}`}>
                          Firma y estrategia analizada
                        </label>
                        <select
                          value={ruCfgId}
                          onChange={e => setRuCfgId(e.target.value)}
                          className={`w-full px-3 py-2.5 rounded-xl border text-xs font-semibold outline-none ${inputCls}`}
                        >
                          {ruinConfigs.map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                        </select>
                      </div>
                      {activeRuinCfg.isCustomTopstep && (
                        <div className="sm:col-span-4">
                          <label className={`block text-[11px] font-bold uppercase mb-1 ${mutedText}`}>
                            Disparo T día 1 ($)
                          </label>
                          <input
                            type="number" step="100" min="150" max="5000"
                            value={ruCustomT}
                            onChange={e => setRuCustomT(Math.max(150, Math.min(5000, Number(e.target.value) || 2000)))}
                            className={`w-full px-3 py-2.5 rounded-xl border text-xs font-semibold tabular-nums outline-none ${inputCls}`}
                          />
                        </div>
                      )}
                    </div>
                  </section>

                  {/* Semáforo de Supervivencia */}
                  <section className={`lg:col-span-5 rounded-2xl border p-5 flex flex-col justify-between ${
                    survivalBadge.tone === "emerald"
                      ? (dark ? "bg-emerald-950/30 border-emerald-500/35" : "bg-emerald-50 border-emerald-200")
                      : survivalBadge.tone === "amber"
                        ? (dark ? "bg-amber-950/30 border-amber-500/35" : "bg-amber-50 border-amber-200")
                        : (dark ? "bg-rose-950/30 border-rose-500/35" : "bg-rose-50 border-rose-200")
                  }`}>
                    <div>
                      <div className="flex items-center gap-2.5 mb-2">
                        {survivalBadge.tone === "emerald" && <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />}
                        {survivalBadge.tone === "amber" && <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0" />}
                        {survivalBadge.tone === "rose" && <XCircle className="w-6 h-6 text-rose-400 shrink-0" />}
                        <div>
                          <div className="text-[10.5px] font-bold uppercase tracking-wider opacity-75">Diagnóstico de Supervivencia</div>
                          <div className={`text-lg font-extrabold ${
                            survivalBadge.tone === "emerald" ? "text-emerald-400" : survivalBadge.tone === "amber" ? "text-amber-400" : "text-rose-400"
                          }`}>
                            {survivalBadge.label}
                          </div>
                        </div>
                      </div>
                      <p className="text-xs leading-relaxed opacity-90">{survivalBadge.desc}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 mt-4 pt-3 border-t border-slate-500/20 tabular-nums text-xs">
                      <div>
                        <div className="opacity-65 text-[11px]">Bankroll mín. (&lt;5% ruina)</div>
                        <div className="font-extrabold text-base mt-0.5">
                          {activeRuinCurves.minB5 != null ? fmtMoney(activeRuinCurves.minB5) : "Inviable (EV ≤ 0)"}
                        </div>
                      </div>
                      <div>
                        <div className="opacity-65 text-[11px]">Bankroll blindado (&lt;1%)</div>
                        <div className="font-extrabold text-base mt-0.5">
                          {activeRuinCurves.minB1 != null ? fmtMoney(activeRuinCurves.minB1) : "Inviable (EV ≤ 0)"}
                        </div>
                      </div>
                    </div>
                  </section>
                </div>

                {/* 4 KPIs de ruina + Gráfica */}
                <section className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 tabular-nums">
                    <div className={`rounded-xl border p-3.5 ${subCardBg}`}>
                      <div className={`text-[11px] ${mutedText}`}>E[Ciclo completo]</div>
                      <div className={`text-2xl font-extrabold mt-0.5 ${activeRuinCurves.eCycle > 0 ? "text-emerald-400" : "text-rose-400"}`}>
                        {fmtMoney(activeRuinCurves.eCycle, true)}
                      </div>
                      <div className={`text-[10.5px] ${mutedText}`}>Intento ${activeRuinCfg.cost} · Premio {fmtMoney(activeRuinCfg.prize)}</div>
                    </div>
                    <div className={`rounded-xl border p-3.5 ${subCardBg}`}>
                      <div className={`text-[11px] ${mutedText}`}>P(ruina) indefinida (∞)</div>
                      <div className={`text-2xl font-extrabold mt-0.5 ${
                        activeRuinCurves.pInf <= 0.05 ? "text-emerald-400" : activeRuinCurves.pInf <= 0.2 ? "text-amber-400" : "text-rose-400"
                      }`}>
                        {(activeRuinCurves.pInf * 100).toFixed(2)}%
                      </div>
                      <div className={`text-[10.5px] ${mutedText}`}>P(éxito/intento): {(activeRuinCurves.pc * 100).toFixed(2)}%</div>
                    </div>
                    <div className={`rounded-xl border p-3.5 ${subCardBg}`}>
                      <div className={`text-[11px] ${mutedText}`}>P(ruina) en ≤{ruX} intentos</div>
                      <div className={`text-2xl font-extrabold mt-0.5 ${
                        activeRuinCurves.pFin <= 0.05 ? "text-emerald-400" : activeRuinCurves.pFin <= 0.2 ? "text-amber-400" : "text-rose-400"
                      }`}>
                        {(activeRuinCurves.pFin * 100).toFixed(2)}%
                      </div>
                      <div className={`text-[10.5px] ${mutedText}`}>Modo: {activeRuinCfg.mode}</div>
                    </div>
                    <div className={`rounded-xl border p-3.5 ${subCardBg}`}>
                      <div className={`text-[11px] ${mutedText}`}>E[Bankroll] tras {ruX} intentos</div>
                      <div className={`text-2xl font-extrabold mt-0.5 ${activeRuinCurves.eBankX >= ruBank ? "text-emerald-400" : "text-rose-400"}`}>
                        {fmtMoney(activeRuinCurves.eBankX)}
                      </div>
                      <div className={`text-[10.5px] ${mutedText}`}>
                        Variación media: {fmtMoney(activeRuinCurves.eBankX - ruBank, true)}
                      </div>
                    </div>
                  </div>

                  <div className={`rounded-xl border p-3 ${subCardBg}`}>
                    <RuinCurveChart
                      infArr={activeRuinCurves.inf}
                      finArr={activeRuinCurves.fin}
                      currentBankroll={ruBank}
                      X={ruX}
                      dark={dark}
                    />
                    <div className={`flex flex-wrap items-center gap-4 mt-2 px-1 text-[11px] ${mutedText}`}>
                      <span className="flex items-center gap-1.5"><span className="w-3.5 h-1 rounded bg-sky-400 inline-block" /> Jugando indefinidamente (∞)</span>
                      <span className="flex items-center gap-1.5"><span className="w-3.5 h-1 rounded bg-amber-400 inline-block" /> Dentro de ≤{ruX} intentos</span>
                      <span className="flex items-center gap-1.5"><span className="w-3.5 h-1 rounded bg-violet-400 inline-block" /> Tu bankroll ({fmtMoney(ruBank)})</span>
                    </div>
                  </div>
                </section>

                {/* Efecto Cadena N retiros (1 -> ∞) */}
                <section className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-500/15">
                    <div>
                      <h3 className="font-extrabold text-base flex items-center gap-2">
                        <Zap className="w-4 h-4 text-emerald-400" />
                        Efecto Cadena: 1 retiro vs cadena completa (N → ∞)
                      </h3>
                      <p className={`text-xs mt-0.5 ${mutedText}`}>
                        Conservar la cuenta fondeada para cobrar ciclos sucesivos engorda la extracción condicional V(N) y desploma tu riesgo de ruina.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <select
                        value={rnFirmName}
                        onChange={e => setRnFirmName(e.target.value)}
                        className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold outline-none ${inputCls}`}
                      >
                        {XFA_FIRMS.map(f => <option key={f.name} value={f.name}>{f.name}</option>)}
                      </select>
                      <select
                        value={rnT}
                        onChange={e => setRnT(Number(e.target.value))}
                        className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold tabular-nums outline-none ${inputCls}`}
                      >
                        {[1500, 2000, 2500, 3000].map(v => <option key={v} value={v}>T=${v}</option>)}
                      </select>
                      <select
                        value={rnModa}
                        onChange={e => setRnModa(e.target.value)}
                        className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold outline-none ${inputCls}`}
                      >
                        <option value="11">Molino 1:1</option>
                        <option value="allin">All-in</option>
                      </select>
                    </div>
                  </div>

                  {chainRuinRows.length > 0 && (
                    <>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
                        <div className={`rounded-xl border p-3 ${subCardBg}`}>
                          <div className={`text-[11px] ${mutedText}`}>Ruina (solo 1er retiro)</div>
                          <div className={`text-xl font-extrabold ${chainRuinRows[0].pInf <= 5 ? "text-emerald-400" : "text-rose-400"}`}>
                            {chainRuinRows[0].pInf.toFixed(2)}%
                          </div>
                        </div>
                        <div className={`rounded-xl border p-3 ${subCardBg}`}>
                          <div className={`text-[11px] ${mutedText}`}>Ruina (cadena N→∞)</div>
                          <div className={`text-xl font-extrabold ${chainRuinRows[chainRuinRows.length - 1].pInf <= 5 ? "text-emerald-400" : "text-rose-400"}`}>
                            {chainRuinRows[chainRuinRows.length - 1].pInf.toFixed(2)}%
                          </div>
                        </div>
                        <div className={`rounded-xl border p-3 ${subCardBg}`}>
                          <div className={`text-[11px] ${mutedText}`}>V(∞) condicional al éxito</div>
                          <div className="text-xl font-extrabold text-sky-400">
                            {fmtMoney(chainRuinRows[chainRuinRows.length - 1].vCond)}
                          </div>
                        </div>
                        <div className={`rounded-xl border p-3 ${subCardBg}`}>
                          <div className={`text-[11px] ${mutedText}`}>Bankroll &lt;5% (N→∞)</div>
                          <div className="text-xl font-extrabold text-emerald-400">
                            {chainRuinRows[chainRuinRows.length - 1].minB5 != null
                              ? fmtMoney(chainRuinRows[chainRuinRows.length - 1].minB5)
                              : "Inviable"}
                          </div>
                        </div>
                      </div>

                      <div className="overflow-x-auto rounded-xl border border-slate-500/20">
                        <table className="w-full text-xs border-collapse tabular-nums">
                          <thead className={dark ? "bg-slate-950 text-slate-400" : "bg-slate-100 text-slate-600"}>
                            <tr className="text-[10.5px] uppercase">
                              <th className="py-2.5 px-3 text-left">Retiros modelados</th>
                              <th className="py-2.5 px-3 text-right">V(N) condicional</th>
                              <th className="py-2.5 px-3 text-right">E[Extracción]</th>
                              <th className="py-2.5 px-3 text-right">E[Ciclo]</th>
                              <th className="py-2.5 px-3 text-right">P(ruina ∞)</th>
                              <th className="py-2.5 px-3 text-right">P(ruina ≤{ruX})</th>
                              <th className="py-2.5 px-3 text-right">Bankroll &lt;5%</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-500/15">
                            {chainRuinRows.map(r => (
                              <tr key={r.N}>
                                <td className="py-2 px-3 font-bold">{r.N === 10 ? "10 (≈ ∞)" : `${r.N} ${r.N === 1 ? "retiro" : "retiros"}`}</td>
                                <td className="py-2 px-3 text-right font-semibold text-sky-400">{fmtMoney(r.vCond)}</td>
                                <td className="py-2 px-3 text-right">{fmtMoney(r.totalExp)}</td>
                                <td className={`py-2 px-3 text-right font-bold ${r.eCycle > 0 ? "text-emerald-400" : "text-rose-400"}`}>{fmtMoney(r.eCycle, true)}</td>
                                <td className={`py-2 px-3 text-right font-bold ${r.pInf <= 1 ? "text-emerald-400" : r.pInf <= 5 ? "text-amber-400" : "text-rose-400"}`}>{r.pInf.toFixed(2)}%</td>
                                <td className="py-2 px-3 text-right">{r.pFin.toFixed(2)}%</td>
                                <td className="py-2 px-3 text-right font-semibold">{r.minB5 != null ? fmtMoney(r.minB5) : "—"}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}
                </section>

                {/* Tabla comparativa completa de Ruina */}
                <section className={`rounded-2xl border p-5 space-y-3 ${cardBg}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-extrabold text-base">Ranking de supervivencia ({ruinTableRows.length} configuraciones)</h3>
                      <p className={`text-xs ${mutedText}`}>Con bankroll {fmtMoney(ruBank)} y horizonte {ruX} intentos. Haz clic en una fila para graficarla arriba.</p>
                    </div>
                  </div>
                  <div className="overflow-x-auto max-h-[420px] rounded-xl border border-slate-500/20">
                    <table className="w-full text-xs border-collapse tabular-nums">
                      <thead className={`sticky top-0 z-10 ${dark ? "bg-slate-950 text-slate-400" : "bg-slate-100 text-slate-600"}`}>
                        <tr className="text-[10.5px] uppercase">
                          <th className="py-2.5 px-3 text-left cursor-pointer" onClick={() => toggleSort(ruSort, setRuSort, "name")}>
                            Configuración <SortIcon active={ruSort.col === "name"} dir={ruSort.dir} />
                          </th>
                          <th className="py-2.5 px-3 text-right cursor-pointer" onClick={() => toggleSort(ruSort, setRuSort, "cost")}>
                            Coste <SortIcon active={ruSort.col === "cost"} dir={ruSort.dir} />
                          </th>
                          <th className="py-2.5 px-3 text-right">p₁</th>
                          <th className="py-2.5 px-3 text-right">P(win)</th>
                          <th className="py-2.5 px-3 text-right">P(retiro)/int</th>
                          <th className="py-2.5 px-3 text-right">Premio</th>
                          <th className="py-2.5 px-3 text-right cursor-pointer" onClick={() => toggleSort(ruSort, setRuSort, "eCycle")}>
                            E[Ciclo] <SortIcon active={ruSort.col === "eCycle"} dir={ruSort.dir} />
                          </th>
                          <th className="py-2.5 px-3 text-right cursor-pointer" onClick={() => toggleSort(ruSort, setRuSort, "pInf")}>
                            P(ruina ∞) <SortIcon active={ruSort.col === "pInf"} dir={ruSort.dir} />
                          </th>
                          <th className="py-2.5 px-3 text-right cursor-pointer" onClick={() => toggleSort(ruSort, setRuSort, "pFin")}>
                            P(≤{ruX}) <SortIcon active={ruSort.col === "pFin"} dir={ruSort.dir} />
                          </th>
                          <th className="py-2.5 px-3 text-right">Bank &lt;5%</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-500/15">
                        {ruinTableRows.map(r => (
                          <tr
                            key={r.id}
                            onClick={() => setRuCfgId(r.id)}
                            className={`cursor-pointer transition ${
                              r.id === ruCfgId
                                ? (dark ? "bg-sky-500/15" : "bg-sky-50")
                                : (dark ? "hover:bg-slate-800/40" : "hover:bg-slate-50")
                            }`}
                          >
                            <td className="py-2.5 px-3 font-semibold">{r.name}</td>
                            <td className="py-2.5 px-3 text-right">${r.cost}</td>
                            <td className="py-2.5 px-3 text-right">{(r.p1 * 100).toFixed(1)}%</td>
                            <td className="py-2.5 px-3 text-right">{(r.pWin * 100).toFixed(1)}%</td>
                            <td className="py-2.5 px-3 text-right text-amber-400 font-semibold">{r.pc.toFixed(2)}%</td>
                            <td className="py-2.5 px-3 text-right">{fmtMoney(r.prize)}</td>
                            <td className={`py-2.5 px-3 text-right font-bold ${r.eCycle > 0 ? "text-emerald-400" : "text-rose-400"}`}>
                              {fmtMoney(r.eCycle, true)}
                            </td>
                            <td className={`py-2.5 px-3 text-right font-extrabold ${
                              r.pInf <= 5 ? "text-emerald-400" : r.pInf < 99.9 ? "text-amber-400" : "text-rose-400"
                            }`}>
                              {r.pInf.toFixed(2)}%
                            </td>
                            <td className="py-2.5 px-3 text-right">{r.pFin.toFixed(2)}%</td>
                            <td className="py-2.5 px-3 text-right font-semibold">
                              {r.minB5 != null ? fmtMoney(r.minB5) : "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </>
            )}

            {/* ==============================================================
                VISTA 6: REGLAS, RETIROS, EV*, MATEMÁTICA Y METODOLOGÍA
                ============================================================== */}
            {activeTab === "referencia" && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className={`inline-flex flex-wrap p-1 rounded-xl border ${dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}>
                    {[
                      { id: "ev", label: "Esperanza EV*" },
                      { id: "reglas", label: "Reglamento Eval" },
                      { id: "retiros", label: "Reglas de Retiro" },
                      { id: "mate", label: "Matemática & Rachas" },
                      { id: "metodo", label: "Metodología & 2026" }
                    ].map(t => (
                      <button
                        key={t.id}
                        onClick={() => setRefSubTab(t.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                          refSubTab === t.id ? "bg-sky-500 text-slate-950" : mutedText
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  {["ev", "reglas", "retiros"].includes(refSubTab) && (
                    <div className="relative w-full sm:w-64">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
                      <input
                        type="search"
                        value={refSearch}
                        onChange={e => setRefSearch(e.target.value)}
                        placeholder="Filtrar firma..."
                        className={`w-full pl-8 pr-3 py-1.5 rounded-xl border text-xs outline-none ${inputCls}`}
                      />
                    </div>
                  )}
                </div>

                {/* Sub-tab EV* */}
                {refSubTab === "ev" && (
                  <section className={`rounded-2xl border p-5 space-y-3 ${cardBg}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="font-extrabold text-base">Esperanza matemática estructural (EV* en juego justo)</h2>
                        <p className={`text-xs ${mutedText}`}>
                          EV* = p₁ · E[W] − E[Coste]. Verde = el diseño de reglas y tarifas genera esperanza positiva incluso sin edge. Clic en fila = radiografía.
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          const ok = exportCSV(
                            "propfarm-ev-estructural.csv",
                            ["Firma", "Pol", "p1 %", "E[Coste]", "E[W]", "P(>=1) %", "Eta %", "EV*", "Techo"],
                            ENRICHED_FIRMS.map(f => [f.name, f.bestPolicy, f.PB, f.eCost, f.ew, f.pAny, f.eta, f.ev, f.evCeil])
                          );
                          showToast(ok ? "Exportado: propfarm-ev-estructural.csv" : "Error al exportar");
                        }}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                          dark ? "border-slate-700 hover:bg-slate-800" : "border-slate-300 hover:bg-slate-100"
                        }`}
                      >
                        <Download className="w-3.5 h-3.5" /> CSV
                      </button>
                    </div>
                    <div className="overflow-x-auto rounded-xl border border-slate-500/20">
                      <table className="w-full text-xs border-collapse tabular-nums">
                        <thead className={dark ? "bg-slate-950 text-slate-400" : "bg-slate-100 text-slate-600"}>
                          <tr className="text-[10.5px] uppercase">
                            <th className="py-3 px-3 text-left">#</th>
                            <th className="py-3 px-3 text-left cursor-pointer" onClick={() => toggleSort(refSort, setRefSort, "name")}>
                              Firma <SortIcon active={refSort.col === "name"} dir={refSort.dir} />
                            </th>
                            <th className="py-3 px-3 text-center">Política</th>
                            <th className="py-3 px-3 text-right cursor-pointer" onClick={() => toggleSort(refSort, setRefSort, "PB")}>
                              p₁ % <SortIcon active={refSort.col === "PB"} dir={refSort.dir} />
                            </th>
                            <th className="py-3 px-3 text-right cursor-pointer" onClick={() => toggleSort(refSort, setRefSort, "eCost")}>
                              E[Coste] <SortIcon active={refSort.col === "eCost"} dir={refSort.dir} />
                            </th>
                            <th className="py-3 px-3 text-right cursor-pointer" onClick={() => toggleSort(refSort, setRefSort, "ew")}>
                              E[W] Fondeada <SortIcon active={refSort.col === "ew"} dir={refSort.dir} />
                            </th>
                            <th className="py-3 px-3 text-right">P(≥1)</th>
                            <th className="py-3 px-3 text-right">η</th>
                            <th className="py-3 px-3 text-right cursor-pointer" onClick={() => toggleSort(refSort, setRefSort, "ev")}>
                              EV* <SortIcon active={refSort.col === "ev"} dir={refSort.dir} />
                            </th>
                            <th className="py-3 px-3 text-right">Techo</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-500/15">
                          {[...ENRICHED_FIRMS]
                            .filter(f => !refSearch || f.name.toLowerCase().includes(refSearch.toLowerCase()))
                            .sort((a, b) => {
                              const va = a[refSort.col], vb = b[refSort.col];
                              if (typeof va === "string") return va.localeCompare(vb, "es") * refSort.dir;
                              return ((va ?? -1e9) - (vb ?? -1e9)) * refSort.dir;
                            })
                            .map((f, i) => (
                              <tr
                                key={f.name}
                                onClick={() => setDrawerFirm(f)}
                                className={`cursor-pointer transition ${dark ? "hover:bg-sky-500/[0.08]" : "hover:bg-sky-50"}`}
                              >
                                <td className="py-2.5 px-3 opacity-60">{i + 1}</td>
                                <td className="py-2.5 px-3 font-bold">{f.name}</td>
                                <td className="py-2.5 px-3 text-center">
                                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    f.bestPolicy === "B" ? "bg-emerald-500/15 text-emerald-400" : "bg-sky-500/15 text-sky-400"
                                  }`}>
                                    {f.bestPolicy}
                                  </span>
                                </td>
                                <td className="py-2.5 px-3 text-right font-semibold">{f.PB.toFixed(2)}%</td>
                                <td className="py-2.5 px-3 text-right">{fmtMoney(f.eCost)}</td>
                                <td className="py-2.5 px-3 text-right text-sky-400 font-semibold">{fmtMoney(f.ew)}</td>
                                <td className="py-2.5 px-3 text-right">{f.pAny}%</td>
                                <td className="py-2.5 px-3 text-right">{f.eta}%</td>
                                <td className={`py-2.5 px-3 text-right font-extrabold ${f.ev > 0 ? "text-emerald-400" : "text-rose-400"}`}>
                                  {fmtMoney(f.ev, true)}
                                </td>
                                <td className={`py-2.5 px-3 text-right ${mutedText}`}>{fmtMoney(f.evCeil, true)}</td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}

                {/* Sub-tab Reglamento */}
                {refSubTab === "reglas" && (
                  <section className={`rounded-2xl border p-5 space-y-3 ${cardBg}`}>
                    <h2 className="font-extrabold text-base">Reglamento completo de evaluación (verificado ago-2026)</h2>
                    <div className="overflow-x-auto rounded-xl border border-slate-500/20">
                      <table className="w-full text-xs border-collapse tabular-nums">
                        <thead className={dark ? "bg-slate-950 text-slate-400" : "bg-slate-100 text-slate-600"}>
                          <tr className="text-[10.5px] uppercase">
                            <th className="py-3 px-3 text-left">Firma</th>
                            <th className="py-3 px-3 text-center">Cta</th>
                            <th className="py-3 px-3 text-right">Target</th>
                            <th className="py-3 px-3 text-right">Max Loss</th>
                            <th className="py-3 px-3 text-left">Tipo DD</th>
                            <th className="py-3 px-3 text-right">Consist.</th>
                            <th className="py-3 px-3 text-right">DLL</th>
                            <th className="py-3 px-3 text-right">Mín Días</th>
                            <th className="py-3 px-3 text-center">Overnight</th>
                            <th className="py-3 px-3 text-right">Entrada / Reset / Act</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-500/15">
                          {ENRICHED_FIRMS
                            .filter(f => !refSearch || f.name.toLowerCase().includes(refSearch.toLowerCase()))
                            .map(f => (
                              <tr
                                key={f.name}
                                onClick={() => setDrawerFirm(f)}
                                className={`cursor-pointer transition ${dark ? "hover:bg-sky-500/[0.08]" : "hover:bg-sky-50"}`}
                              >
                                <td className="py-2.5 px-3 font-bold">{f.name}</td>
                                <td className="py-2.5 px-3 text-center">{f.cta}</td>
                                <td className="py-2.5 px-3 text-right">${f.tgt.toLocaleString("es-ES")}</td>
                                <td className="py-2.5 px-3 text-right">${f.dd.toLocaleString("es-ES")}</td>
                                <td className="py-2.5 px-3 text-left max-w-xs whitespace-normal leading-snug">{f.ddTipo}</td>
                                <td className="py-2.5 px-3 text-right">{f.cons ? `${Math.round(f.cons * 100)}%` : "—"}</td>
                                <td className={`py-2.5 px-3 text-right ${f.hasHardDll ? "text-rose-400 font-bold" : ""}`}>
                                  {f.dll ? `$${f.dll} ${f.dllType}` : "—"}
                                </td>
                                <td className="py-2.5 px-3 text-right">{f.minDays}</td>
                                <td className={`py-2.5 px-3 text-center font-bold ${f.onight === "Sí" ? "text-emerald-400" : "text-amber-400"}`}>{f.onight}</td>
                                <td className="py-2.5 px-3 text-right">${f.entry} / ${f.reset} / {f.act ? `$${f.act}` : "—"}</td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}

                {/* Sub-tab Reglas de Retiro */}
                {refSubTab === "retiros" && (
                  <section className={`rounded-2xl border p-5 space-y-3 ${cardBg}`}>
                    <h2 className="font-extrabold text-base">Reglas de retiro y payouts en fase fondeada</h2>
                    <div className="overflow-x-auto rounded-xl border border-slate-500/20">
                      <table className="w-full text-xs border-collapse">
                        <thead className={dark ? "bg-slate-950 text-slate-400" : "bg-slate-100 text-slate-600"}>
                          <tr className="text-[10.5px] uppercase">
                            <th className="py-3 px-3 text-left">Firma</th>
                            <th className="py-3 px-3 text-right">Split</th>
                            <th className="py-3 px-3 text-left">Cadencia / requisito</th>
                            <th className="py-3 px-3 text-right">Mín</th>
                            <th className="py-3 px-3 text-left">Tope / request</th>
                            <th className="py-3 px-3 text-left">Buffer</th>
                            <th className="py-3 px-3 text-center">Consist. F</th>
                            <th className="py-3 px-3 text-left">Notas / Path Live</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-500/15">
                          {ENRICHED_FIRMS
                            .filter(f => !refSearch || f.name.toLowerCase().includes(refSearch.toLowerCase()))
                            .map(f => (
                              <tr
                                key={f.name}
                                onClick={() => setDrawerFirm(f)}
                                className={`cursor-pointer transition ${dark ? "hover:bg-sky-500/[0.08]" : "hover:bg-sky-50"}`}
                              >
                                <td className="py-2.5 px-3 font-bold whitespace-nowrap">
                                  {f.name}
                                  {f.isLegacy && <span className="ml-1.5 px-1.5 py-0.5 rounded text-[9.5px] bg-amber-500/15 text-amber-400">legacy</span>}
                                </td>
                                <td className="py-2.5 px-3 text-right font-extrabold text-emerald-400 whitespace-nowrap">{f.payout.split}</td>
                                <td className="py-2.5 px-3 max-w-[200px] leading-snug">{f.payout.cad}</td>
                                <td className="py-2.5 px-3 text-right whitespace-nowrap">{f.payout.min}</td>
                                <td className="py-2.5 px-3 max-w-[180px] leading-snug">{f.payout.maxReq}</td>
                                <td className="py-2.5 px-3 max-w-[180px] leading-snug">{f.payout.buf}</td>
                                <td className="py-2.5 px-3 text-center font-semibold">{f.payout.consF}</td>
                                <td className={`py-2.5 px-3 max-w-[240px] leading-snug ${mutedText}`}>{f.payout.nota}</td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}

                {/* Sub-tab Matemática & Rachas */}
                {refSubTab === "mate" && (
                  <div className="space-y-5">
                    <section className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <h2 className="font-extrabold text-base">Calculadora interactiva de Winrate Breakeven y Rachas</h2>
                          <p className={`text-xs ${mutedText}`}>
                            En juego justo (EV = 0), el acierto mínimo necesario es <code>WR = 1 / (1 + R)</code>. Mueve el ratio para ver cómo cambian las rachas consecutivas.
                          </p>
                        </div>
                        <div className="text-right tabular-nums">
                          <span className="text-xs opacity-65">Ratio seleccionado: </span>
                          <span className="text-lg font-extrabold text-sky-400">1 : {customRatio.toFixed(2)}</span>
                        </div>
                      </div>

                      <input
                        type="range" min="0.2" max="4" step="0.1"
                        value={customRatio}
                        onChange={e => setCustomRatio(Number(e.target.value))}
                        className="w-full accent-sky-500 cursor-pointer"
                      />

                      {(() => {
                        const p = 1 / (1 + customRatio);
                        const wr = p * 100;
                        const wrFric = Math.min(99, wr + 1.5);
                        return (
                          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5 tabular-nums">
                            <div className={`rounded-xl border p-3 ${subCardBg}`}>
                              <div className={`text-[10.5px] ${mutedText}`}>WR Breakeven</div>
                              <div className="text-xl font-extrabold text-emerald-400">{wr.toFixed(1)}%</div>
                            </div>
                            <div className={`rounded-xl border p-3 ${subCardBg}`}>
                              <div className={`text-[10.5px] ${mutedText}`}>Con fricción NQ</div>
                              <div className="text-xl font-extrabold text-amber-400">~{wrFric.toFixed(1)}%</div>
                            </div>
                            {[2, 3, 5, 10].map(n => (
                              <div key={n} className={`rounded-xl border p-3 ${subCardBg}`}>
                                <div className={`text-[10.5px] ${mutedText}`}>{n} wins seguidos (p^{n})</div>
                                <div className="text-lg font-extrabold text-sky-400">
                                  {(Math.pow(p, n) * 100).toFixed(n === 10 ? 4 : 2)}%
                                </div>
                              </div>
                            ))}
                          </div>
                        );
                      })()}
                    </section>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                      <section className={`rounded-2xl border p-5 ${cardBg}`}>
                        <h3 className="font-bold text-sm mb-3">Tabla de referencia por ratio (1:0.2 a 1:3.0)</h3>
                        <div className="overflow-x-auto max-h-80 rounded-xl border border-slate-500/20">
                          <table className="w-full text-xs border-collapse tabular-nums">
                            <thead className={`sticky top-0 ${dark ? "bg-slate-950 text-slate-400" : "bg-slate-100 text-slate-600"}`}>
                              <tr className="text-[10.5px] uppercase">
                                <th className="py-2 px-3 text-left">1:R</th>
                                <th className="py-2 px-3 text-right">WR nec.</th>
                                <th className="py-2 px-3 text-right">p²</th>
                                <th className="py-2 px-3 text-right">p³</th>
                                <th className="py-2 px-3 text-right">p⁵</th>
                                <th className="py-2 px-3 text-right">p¹⁰</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-500/15">
                              {Array.from({ length: 15 }, (_, i) => (i + 1) * 0.2).map(R => {
                                const p = 1 / (1 + R);
                                return (
                                  <tr key={R} className="cursor-pointer hover:bg-sky-500/10" onClick={() => setCustomRatio(Number(R.toFixed(1)))}>
                                    <td className="py-2 px-3 font-bold">1:{R.toFixed(1)}</td>
                                    <td className="py-2 px-3 text-right font-semibold text-emerald-400">{(p * 100).toFixed(2)}%</td>
                                    <td className="py-2 px-3 text-right">{(Math.pow(p, 2) * 100).toFixed(2)}%</td>
                                    <td className="py-2 px-3 text-right">{(Math.pow(p, 3) * 100).toFixed(2)}%</td>
                                    <td className="py-2 px-3 text-right">{(Math.pow(p, 5) * 100).toFixed(2)}%</td>
                                    <td className="py-2 px-3 text-right">{(Math.pow(p, 10) * 100).toFixed(4)}%</td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </section>

                      <section className={`rounded-2xl border p-5 ${cardBg}`}>
                        <h3 className="font-bold text-sm mb-3">Eventos notables y techos estructurales</h3>
                        <div className="space-y-2 text-xs tabular-nums">
                          {[
                            ["2 wins seguidos (1:1)", "25.00%", false],
                            ["3 wins seguidos (1:1)", "12.50%", false],
                            ["5 wins seguidos (1:1)", "3.13%", false],
                            ["10 wins seguidos (1:1)", "0.098% (1 de 1.024)", false],
                            ["Techo martingala 3000 / 2000", "40.00%", true],
                            ["MFF Builder (target $2k / DD $2k)", "50.00%", true],
                            ["Tradeify GROWTH ($1.25k DLL + reintento)", "40.00%", true]
                          ].map(([ev, val, hi]) => (
                            <div key={ev} className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border ${subCardBg}`}>
                              <span>{ev}</span>
                              <span className={`font-extrabold ${hi ? "text-emerald-400" : "text-sky-400"}`}>{val}</span>
                            </div>
                          ))}
                        </div>
                      </section>
                    </div>
                  </div>
                )}

                {/* Sub-tab Metodología, NQ y Correcciones 2026 */}
                {refSubTab === "metodo" && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    <section className={`rounded-2xl border p-5 space-y-3 ${cardBg}`}>
                      <h3 className="font-extrabold text-sm flex items-center gap-2">
                        <Activity className="w-4 h-4 text-sky-400" /> Base empírica NQ 30 pts (M5 2016–2025)
                      </h3>
                      <ul className="space-y-2.5 text-xs leading-relaxed">
                        {EMPIRICAL_NQ.map((txt, i) => (
                          <li key={i} className={`p-3 rounded-xl border ${subCardBg}`}>{txt}</li>
                        ))}
                      </ul>
                    </section>

                    <section className={`rounded-2xl border p-5 space-y-3 ${cardBg}`}>
                      <h3 className="font-extrabold text-sm flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-400" /> Correcciones verificadas (ago-2026)
                      </h3>
                      <ul className="space-y-2 text-xs leading-relaxed">
                        {CORRECTIONS_2026.map((item, i) => (
                          <li key={i} className={`p-3 rounded-xl border flex items-start gap-2.5 ${subCardBg}`}>
                            <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                              item.tone === "bad" ? "bg-rose-400" : item.tone === "warn" ? "bg-amber-400" : "bg-emerald-400"
                            }`} />
                            <span>{item.text}</span>
                          </li>
                        ))}
                      </ul>
                    </section>

                    <section className={`lg:col-span-2 rounded-2xl border p-5 space-y-2.5 ${cardBg}`}>
                      <h3 className="font-extrabold text-sm flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-emerald-400" /> Metodología exacta del motor DP
                      </h3>
                      <div className={`grid grid-cols-1 md:grid-cols-2 gap-3 text-xs leading-relaxed ${mutedText}`}>
                        <div className={`p-3.5 rounded-xl border ${subCardBg}`}>
                          <b className={dark ? "text-slate-100" : "text-slate-900"}>Cero Monte Carlo:</b> Todas las probabilidades de pase, extracción en fase fondeada y riesgo de ruina se calculan mediante programación dinámica exacta sobre cadenas de Markov absorbentes y Gauss-Seidel.
                        </div>
                        <div className={`p-3.5 rounded-xl border ${subCardBg}`}>
                          <b className={dark ? "text-slate-100" : "text-slate-900"}>Premisa EV = 0:</b> Cada operación modela una apuesta justa <code>p = 1/(1+R)</code>. Permite aislar qué tan favorable o punitivo es el reglamento de cada firma sin mezclar sesgos de estrategia.
                        </div>
                        <div className={`p-3.5 rounded-xl border ${subCardBg}`}>
                          <b className={dark ? "text-slate-100" : "text-slate-900"}>Semántica del mínimo de días:</b> Alcanzar el objetivo es un estado absorbente; los días mínimos restantes se completan con micro-lotes de riesgo material nulo.
                        </div>
                        <div className={`p-3.5 rounded-xl border ${subCardBg}`}>
                          <b className={dark ? "text-slate-100" : "text-slate-900"}>Limitaciones:</b> No incluye comisiones, deslizamiento (slippage) ni cambios promocionales posteriores. En cuentas con trailing intradía en vivo (Apex), la probabilidad real es menor o igual a la modelada.
                        </div>
                      </div>
                    </section>
                  </div>
                )}
              </>
            )}

          </div>
        </main>

        {/* FOOTER */}
        <footer className={`border-t px-4 sm:px-6 lg:px-8 py-4 text-[11px] ${
          dark ? "border-slate-800/80 text-slate-400" : "border-slate-200 text-slate-500"
        }`}>
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span><b>PropFarm 50K</b> · Motor DP exacto (Markov + Barreras + Gauss-Seidel) · Datos verificados ago-2026</span>
            <span>Modelo estructural EV=0 sin edge. No constituye asesoramiento financiero.</span>
          </div>
        </footer>
      </div>

      {/* BARRA DE NAVEGACIÓN INFERIOR EN MÓVIL */}
      <nav className={`lg:hidden fixed bottom-0 inset-x-0 z-30 border-t px-1 py-1.5 grid grid-cols-6 backdrop-blur-md ${
        dark ? "bg-slate-950/95 border-slate-800" : "bg-white/95 border-slate-200"
      }`}>
        {NAV_ITEMS.map(item => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-semibold transition ${
                active ? "text-sky-400" : mutedText
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span className="truncate max-w-full">{item.short}</span>
            </button>
          );
        })}
      </nav>

      {/* DRAWER RADIOGRAFÍA + MODAL GLOSARIO */}
      <FirmDrawer
        firm={drawerFirm}
        dark={dark}
        onClose={() => setDrawerFirm(null)}
        onSimulate={loadFirmInSimulator}
        onToggleCompare={toggleCompare}
        inCompare={drawerFirm ? compareNames.includes(drawerFirm.name) : false}
      />

      <GlossaryModal
        open={glossaryOpen}
        onClose={() => setGlossaryOpen(false)}
        dark={dark}
      />

      {/* TOAST DE CONFIRMACIÓN */}
      {toastMsg && (
        <div className={`fixed bottom-16 lg:bottom-6 right-4 sm:right-6 z-50 px-4 py-2.5 rounded-xl border shadow-2xl text-xs font-semibold flex items-center gap-2 ${
          dark ? "bg-slate-900 border-emerald-500/50 text-slate-100" : "bg-white border-emerald-500 text-slate-900"
        }`}>
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}