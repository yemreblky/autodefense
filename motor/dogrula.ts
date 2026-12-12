// Çalıştırma: node motor/dogrula.ts
// Uç senaryoları, hatalı verileri ve rastgele girdileri sınar; ölçülen sonuçları ve duyarlılık taramasını yazar.
import { readFileSync, writeFileSync } from "node:fs";
import { hesapla, degistir } from "./referans-motor.ts";

const yol = (f: string) => new URL(`../veriler/${f}`, import.meta.url);
const oku = (f: string) => JSON.parse(readFileSync(yol(f), "utf8"));
const veri = oku("senaryo-3-entegre-verisi.json"), genis = oku("senaryo-3-genisletilmis.json"), kurallar = oku("kurallar.json");
let hata = 0;
const bildir = (m: string) => { hata++; if (hata <= 40) console.log("  ✗", m); };
const onerilenPlan = (r: any) => r.planlar.find((p: any) => p.id === r.onerilen);
const ozet = (r: any) => { const p = onerilenPlan(r); return { krizSeviyesi: r.krizEskalasyonu.seviye, onerilen: r.onerilen, gecerli: p.gecerli ? 1 : 0, korunanStratejik: p.korunanStratejik, ekHarcama: p.ekHarcama, planSonrasiSeviye: p.planSonrasiEskalasyon.seviye }; };
const olculen = (r: any) => {
  const p = onerilenPlan(r);
  return { mudahalesizMaliyet: r.mudahalesizMaliyet, planMaliyetleri: Object.fromEntries(r.planlar.map((x: any) => [x.id, x.uygulanabilir ? x.toplamMaliyet : null])), kuralId: r.eskalasyon.kuralId, planSonrasiKural: p.planSonrasiEskalasyon.kuralId,
    gorevler: p.gorevler.filter((g: any) => g.gecikme || g.kapsam !== "TAM").map((g: any) => `${g.id}: ${g.kapsam}${g.gecikme ? ` +${g.gecikme} sa` : ""}${g.toleransAsimi ? " (tolerans aşıldı)" : ""}`) };
};

// 1) Plandaki referans değerler
const ref: [string, any, number, number][] = [["Başlangıç", {}, 296000, 75500], ["HUB-1 16 sa", { "SUP-HUB-1.delay_hours": 16 }, 551000, 115700],
  ...veri.stress_test_presets.map((t: any, i: number) => [t.id, t.changes, [636000, 322500, 436200][i], [129900, 75500, 105700][i]])];
for (const [ad, c, m, b] of ref) {
  const r = hesapla(veri, kurallar, c);
  if (r.mudahalesizMaliyet !== m || r.planlar[1].toplamMaliyet !== b) bildir(`${ad}: ${r.mudahalesizMaliyet} / ${r.planlar[1].toplamMaliyet}`);
}
console.log(`Referans değerler: ${ref.length}`);

// 2) Uç senaryolar
const uc = oku("uc-senaryolar.json");
for (const s of uc.senaryolar) {
  const r = hesapla(veri, kurallar, s.changes), o = ozet(r);
  if (JSON.stringify(o) !== JSON.stringify(s.beklenen)) bildir(`${s.id} ${s.name}\n     beklenen ${JSON.stringify(s.beklenen)}\n     çıkan    ${JSON.stringify(o)}\n     ${olculen(r).gorevler.join(", ")}`);
  s.olculen = olculen(r);
}
writeFileSync(yol("uc-senaryolar.json"), JSON.stringify(uc, null, 1) + "\n");
console.log(`Uç senaryolar: ${uc.senaryolar.length}`);

// 3) Hatalı veri
const hv = oku("hatali-veri-testleri.json");
for (const t of hv) { const r = hesapla(veri, kurallar, t.changes); if (!r.hatalar.includes(t.beklenenHata)) bildir(`${t.id}: ${r.hatalar}`); }
console.log(`Hatalı veri: ${hv.length}`);

// 4) Her sonuçta doğru olması gerekenler
function denetle(v: any, c: any, ad: string) {
  const r = hesapla(v, kurallar, c);
  if (r.hatalar.length) return bildir(`${ad}: ${r.hatalar}`), r;
  const d = degistir(v, c), M = new Map<string, any>(d.frontline_missions.map((m: any) => [m.mission_id, m]));
  for (const p of r.planlar) {
    if (!p.uygulanabilir) continue;
    const et = `${ad} plan ${p.id}`, G = new Map<string, any>(p.gorevler.map((g: any) => [g.id, g]));
    const yap = p.gorevler.filter((g: any) => g.baslangic !== null);
    for (const h of d.supply_hubs) { // hiçbir saatte gelenden fazla stok kullanılmaz
      for (const t of new Set<number>(yap.map((g: any) => g.baslangic))) {
        let gelen = d.local_buffer_inventory[h.supply_id];
        if (h.planned_delivery_hour + h.delay_hours <= t) gelen += Math.floor(h.planned_units * h.delivered_ratio + 1e-9);
        const a = p.havaIkmalleri.find((x: any) => x.hub === h.supply_id);
        if (a && a.varisSaati <= t) gelen += a.birim;
        const giden = yap.filter((g: any) => g.baslangic <= t && M.get(g.id).depends_on_supply === h.supply_id).reduce((x: number, g: any) => x + g.birim, 0);
        if (giden > gelen) bildir(`${et}: ${h.supply_id} ${t}. saatte ${giden} > ${gelen}`);
      }
    }
    for (const k of d.shared_teams) for (const g of yap) if (M.get(g.id).shared_team === k.team_id) {
      const ayni = yap.filter((x: any) => M.get(x.id).shared_team === k.team_id && x.baslangic <= g.baslangic! && x.baslangic + M.get(x.id).duration_hours > g.baslangic!).length;
      if (ayni > k.max_concurrent_missions) bildir(`${et}: ${k.team_id} çakışıyor`);
    }
    for (const g of yap) {
      const m = M.get(g.id);
      if (g.gecikme < 0 || g.baslangic + m.duration_hours > d.planning_horizon_hours) bildir(`${et}: ${g.id} zamanı hatalı`);
      for (const x of m.downstream_dependent_missions) { const y = G.get(x); if (y.baslangic !== null && y.baslangic < g.baslangic + m.duration_hours) bildir(`${et}: ${x} öncülünden önce başlıyor`); }
    }
    for (const g of p.gorevler) {
      if (g.baslangic === null) for (const x of M.get(g.id).downstream_dependent_missions) if (G.get(x).baslangic !== null) bildir(`${et}: ${x} öncülsüz çalışıyor`);
      if (g.kapsam === "IPTAL" && !M.get(g.id).can_be_cancelled) bildir(`${et}: ${g.id} iptal edilemez`);
    }
    if (!Number.isFinite(p.toplamMaliyet)) bildir(`${et}: maliyet sayı değil`);
  }
  const [A, , C] = r.planlar, o = onerilenPlan(r);
  if (A.korunanStratejik < C.korunanStratejik || o.korunanStratejik < Math.max(...r.planlar.map((p: any) => p.korunanStratejik))) bildir(`${ad}: daha çok stratejik koruyan plan atlandı`);
  if (r.eskalasyon.seviye < r.krizEskalasyonu.seviye || r.eskalasyon.seviye < o.planSonrasiEskalasyon.seviye) bildir(`${ad}: seviye düşük`);
  for (const x of Object.values(r.kpi)) if (x !== null && !Number.isFinite(x as number)) bildir(`${ad}: KPI sayı değil`);
  return r;
}

// Duyarlılık taraması: HUB-1 gecikme 0–36 sa × teslimat %0–100
const csv = ["gecikme_sa;teslimat_yuzde;kriz_seviyesi;onerilen;gecerli;korunan_stratejik;mudahalesiz_maliyet_usd;onerilen_maliyet_usd;ek_harcama_usd"];
for (let g = 0; g <= 36; g++) for (let y = 0; y <= 100; y += 10) {
  const r = denetle(veri, { "SUP-HUB-1.delay_hours": g, "SUP-HUB-1.delivered_ratio": y / 100 }, `tarama ${g}sa %${y}`), p = onerilenPlan(r);
  csv.push([g, y, r.krizEskalasyonu.seviye, r.onerilen, p.gecerli ? 1 : 0, p.korunanStratejik, r.mudahalesizMaliyet, p.toplamMaliyet, p.ekHarcama].join(";"));
}
writeFileSync(yol("duyarlilik-hub1.csv"), "﻿" + csv.join("\n") + "\n");
console.log(`Duyarlılık taraması: ${csv.length - 1}`);

// Geniş set ve rastgele girdiler (sabit tohum: her çalıştırmada aynı)
let tohum = 20261212;
const rnd = (a: number, b: number) => { tohum = (tohum * 1103515245 + 12345) % 2147483648; return a + (tohum % (b - a + 1)); };
let enUzun = 0;
for (const t of genis.stress_test_presets) {
  const b = performance.now(), r = denetle(genis, t.changes, t.id), sure = performance.now() - b;
  console.log(`  ${t.id} ${JSON.stringify(ozet(r))} ${JSON.stringify(olculen(r))} ${r.denenenBilesim} bileşim, ${sure.toFixed(0)} ms`);
}
const ADET = Number(process.argv[2] ?? 1000);
for (let i = 0; i < ADET; i++) {
  const c: Record<string, any> = { max_rebalancing_budget_usd: rnd(0, 100) * 1000, karar_saati: rnd(0, 12) };
  for (const h of ["SUP-HUB-1", "SUP-HUB-2", "SUP-HUB-3"]) {
    c[`${h}.delay_hours`] = rnd(0, 36); c[`${h}.delivered_ratio`] = rnd(0, 100) / 100; c[`local_buffer_inventory.${h}`] = rnd(0, 60);
    if (rnd(0, 3) === 0) c[`${h}.emergency_airlift_available`] = false;
  }
  for (const t of ["TEAM-ALPHA", "TEAM-BRAVO", "TEAM-CHARLIE"]) c[`${t}.max_concurrent_missions`] = [0, 1, 1, 1, 2][rnd(0, 4)];
  c[`MSN-0${rnd(1, 8)}.duration_hours`] = rnd(1, 20);
  const b = performance.now(); denetle(i % 20 === 0 ? genis : veri, c, `rastgele ${i}`); if (i % 20) enUzun = Math.max(enUzun, performance.now() - b);
}
console.log(`Rastgele girdi: ${ADET} (8 görevde en uzun hesap ${enUzun.toFixed(0)} ms)`);
console.log(hata ? `SONUÇ: ${hata} sapma` : "SONUÇ: hepsi geçti");
process.exitCode = hata ? 1 : 0;
