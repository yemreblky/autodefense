// Çalıştırma: node motor/olcek-testi.ts
// Motoru en küçük olaydan en büyüğüne kadar sınar: para/birim ölçeği, 1-250 görev, sınırlı arama kalitesi, bozuk veri.
import { readFileSync, writeFileSync } from "node:fs";
import { hesapla, degistir, type Sonuc } from "./referans-motor.ts";
import { uret } from "./uretec.ts";

const yol = (f: string) => new URL(`../veriler/${f}`, import.meta.url);
const oku = (f: string) => JSON.parse(readFileSync(yol(f), "utf8"));
const veri = oku("senaryo-3-entegre-verisi.json"), kurallar = oku("kurallar.json");
let hata = 0;
const bildir = (m: string) => { hata++; if (hata <= 30) console.log("  ✗", m); };
const secilen = (r: Sonuc) => r.planlar.find((p) => p.id === r.onerilen)!;

const PARA = ["delay_penalty_per_hour_usd", "cancellation_penalty_usd", "emergency_airlift_cost_usd", "max_rebalancing_budget_usd"];
const BIRIM = ["planned_units", "emergency_airlift_max_units", "required_units", "min_partial_units"];
function carp(v: any, para = 1, birim = 1): any {
  const y = structuredClone(v);
  for (const x of [y, ...y.supply_hubs, ...y.frontline_missions]) { for (const a of PARA) if (a in x) x[a] *= para; for (const a of BIRIM) if (a in x) x[a] *= birim; }
  for (const h in y.local_buffer_inventory) y.local_buffer_inventory[h] *= birim;
  return y;
}

/** Motordan bağımsız denetim: stok, ekip, süre, öncül, sayı ve maliyet tutarlılığı. */
function denetle(d: any, r: Sonuc, ad: string) {
  if (r.hatalar.length) return bildir(`${ad}: ${r.hatalar}`);
  const M = new Map<string, any>(d.frontline_missions.map((m: any) => [m.mission_id, m]));
  for (const p of r.planlar.filter((x) => x.uygulanabilir)) {
    const et = `${ad} plan ${p.id}`, G = new Map(p.gorevler.map((g) => [g.id, g])), yap = p.gorevler.filter((g) => g.baslangic !== null);
    let ceza = 0;
    for (const g of p.gorevler) {
      const m = M.get(g.id);
      ceza += g.baslangic === null ? m.cancellation_penalty_usd : (g.baslangic - m.scheduled_start_hour) * m.delay_penalty_per_hour_usd;
      if (g.baslangic === null) { if (m.downstream_dependent_missions.some((x: string) => G.get(x)!.baslangic !== null)) bildir(`${et}: ${g.id} yapılmadan bağlısı çalışıyor`); continue; }
      if (g.gecikme < 0 || g.baslangic + m.duration_hours > d.planning_horizon_hours) bildir(`${et}: ${g.id} zamanı hatalı`);
      if (g.birim < m.min_partial_units || g.birim > m.required_units) bildir(`${et}: ${g.id} birimi hatalı`);
      if (m.downstream_dependent_missions.some((x: string) => G.get(x)!.baslangic !== null && G.get(x)!.baslangic! < g.baslangic! + m.duration_hours)) bildir(`${et}: ${g.id} bitmeden bağlısı başlıyor`);
    }
    for (const h of d.supply_hubs) {
      const ist = yap.filter((g) => M.get(g.id).depends_on_supply === h.supply_id), hv = p.havaIkmalleri.find((x) => x.hub === h.supply_id);
      for (const g of ist) {
        const t = g.baslangic!, giden = ist.filter((x) => x.baslangic! <= t).reduce((a, x) => a + x.birim, 0);
        const gelen = d.local_buffer_inventory[h.supply_id] + (h.planned_delivery_hour + h.delay_hours <= t ? h.planned_units * h.delivered_ratio : 0) + (hv && hv.varisSaati <= t ? hv.birim : 0);
        if (giden > gelen + 1e-6 + gelen * 1e-12) bildir(`${et}: ${h.supply_id} ${t}. saatte ${giden} > ${gelen}`);
      }
    }
    for (const k of d.shared_teams) {
      const ist = yap.filter((g) => M.get(g.id).shared_team === k.team_id);
      if (ist.some((g) => ist.filter((x) => x.baslangic! <= g.baslangic! && x.baslangic! + M.get(x.id).duration_hours > g.baslangic!).length > k.max_concurrent_missions)) bildir(`${et}: ${k.team_id} çakışıyor`);
    }
    if (Math.abs(ceza - p.cezaMaliyeti) > 1e-6 + ceza * 1e-12 || !Number.isFinite(p.toplamMaliyet)) bildir(`${et}: maliyet ${p.cezaMaliyeti}, beklenen ${ceza}`);
    const pahali = p.toplamMaliyet > r.mudahalesizMaliyet || p.ekHarcama > d.max_rebalancing_budget_usd;
    if (pahali !== p.uyarilar.length > 0) bildir(`${et}: maliyet uyarısı hatalı`);
  }
  if (secilen(r).korunanStratejik < r.planlar[2].korunanStratejik) bildir(`${ad}: öneri, müdahale etmemekten az stratejik görev koruyor`);
  if (Object.values(r.kpi).some((x) => x !== null && !Number.isFinite(x))) bildir(`${ad}: KPI sayı değil`);
}

// 1) Adlandırılmış olaylar
const dosya = oku("olcek-senaryolari.json");
for (const s of dosya.senaryolar) {
  const v = carp(veri, s.carpan?.para, s.carpan?.birim), r = hesapla(v, kurallar, s.changes), d = degistir(v, s.changes), b = s.beklenen;
  denetle(d, r, s.id);
  if (r.hatalar.length) continue;
  const p = secilen(r), cikan: any = { onerilen: r.onerilen, krizSeviyesi: r.krizEskalasyonu.seviye, uyariVar: p.uyarilar.length > 0 };
  for (const a in b) if (b[a] !== cikan[a]) bildir(`${s.id} ${s.name}: ${a} beklenen ${b[a]}, çıkan ${cikan[a]}`);
  s.olculen = { ...cikan, oneriTuru: r.oneriTuru, seviye: r.eskalasyon.seviye, mudahalesizMaliyet: r.mudahalesizMaliyet, planMaliyeti: p.toplamMaliyet, korunanStratejik: p.korunanStratejik, uyarilar: p.uyarilar };
  console.log(`  ${s.id} ${s.name}: ${r.onerilen} ${r.oneriTuru}, seviye ${r.eskalasyon.seviye}, müdahalesiz ${r.mudahalesizMaliyet}, plan ${p.toplamMaliyet}${p.uyarilar.length ? ` ! ${p.uyarilar.join("; ")}` : ""}`);
}
writeFileSync(yol("olcek-senaryolari.json"), JSON.stringify(dosya, null, 1) + "\n");
console.log(`Adlandırılmış olaylar: ${dosya.senaryolar.length}`);

// 2) Bütün paralar veya birimler aynı oranda büyürse karar değişmemeli
const iz = (r: Sonuc) => JSON.stringify([r.onerilen, r.oneriTuru, r.eskalasyon.kuralId, r.planlar.map((p) => p.gorevler.map((g) => [g.baslangic, g.kapsam]))]);
let olcekN = 0;
for (const c of [{}, ...veri.stress_test_presets.map((t: any) => t.changes)]) {
  const asil = hesapla(veri, kurallar, c);
  for (const [p, b] of [[1000, 1], [1e6, 1], [1, 1000], [1, 1e6], [1e6, 1e6]]) {
    const r = hesapla(carp(veri, p, b), kurallar, c); olcekN++;
    if (iz(r) !== iz(asil) || secilen(r).toplamMaliyet !== secilen(asil).toplamMaliyet * p) bildir(`Ölçek ×${p} para, ×${b} birim: karar değişti`);
  }
}
console.log(`Ölçek değişmezliği: ${olcekN}`);

// 3) Boyut: 1'den 250 göreve
for (const [gorev, hub, ekip, adet] of [[1, 1, 1, 50], [3, 1, 1, 50], [8, 3, 3, 50], [16, 4, 4, 30], [30, 5, 5, 20], [60, 8, 8, 10], [120, 12, 12, 5], [250, 20, 20, 2]]) {
  let enUzun = 0, sinirli = 0;
  for (let t = 1; t <= adet; t++) {
    const v = uret(veri, { gorev, hub, ekip, para: [1, 1000, 1e6][t % 3], birim: [1, 100][t % 2], ufuk: 72, tohum: t * 7919, kriz: [20, 60, 100][t % 3] });
    const b = performance.now(), r = hesapla(v, kurallar); enUzun = Math.max(enUzun, performance.now() - b);
    denetle(v, r, `${gorev} görev tohum ${t}`);
    if (r.aramaTuru === "SINIRLI") sinirli++;
  }
  console.log(`  ${gorev} görev: ${adet} senaryo, en uzun ${enUzun.toFixed(0)} ms, sınırlı arama ${sinirli}`);
}

// 4) Sınırlı arama, tam aramanın bulduğuna ne kadar yakın?
let esit = 0, kayipStratejik = 0, fark = 0; const KALITE = Number(process.argv[2] ?? 50);
for (let t = 1; t <= KALITE; t++) {
  const v = uret(veri, { gorev: 8 + (t % 3), hub: 3, ekip: 3, para: 1, birim: 1, ufuk: 48, tohum: t * 104729, kriz: 90 });
  const tam = secilen(hesapla(v, kurallar, {}, Infinity)), sin = secilen(hesapla(v, kurallar, {}, 0));
  if (sin.korunanStratejik < tam.korunanStratejik) kayipStratejik++;
  if (sin.korunanStratejik === tam.korunanStratejik && sin.ihlaller.length === tam.ihlaller.length && sin.toplamMaliyet === tam.toplamMaliyet) esit++;
  else { fark++; if (fark <= 5) console.log(`  fark: tohum ${t} tam ${tam.korunanStratejik}/${tam.ihlaller.length}/${tam.toplamMaliyet} sınırlı ${sin.korunanStratejik}/${sin.ihlaller.length}/${sin.toplamMaliyet}`); }
}
console.log(`Sınırlı arama kalitesi: ${KALITE} senaryonun ${esit} tanesinde tam aramayla aynı, ${kayipStratejik} tanesinde daha az stratejik görev koruyor`);
if (esit < KALITE * 0.95) bildir("Sınırlı arama kalitesi %95'in altında");

// 5) Bozuk veri: her sayısal ve yapısal alana tek tek kötü değer. Motor asla çökmemeli.
const kotu = [null, undefined, NaN, Infinity, -Infinity, -1, 1e300, "6", "", {}, [], true];
let bozuk = 0, reddedilen = 0;
const dene = (v: any, ad: string) => {
  bozuk++;
  try { const r = hesapla(v, kurallar); if (r.hatalar.length) reddedilen++; else if (r.planlar.some((p) => !Number.isFinite(p.toplamMaliyet) || p.toplamMaliyet < 0)) bildir(`${ad}: bozuk veri sonuca sızdı`); }
  catch (e) { bildir(`${ad}: çöktü ${(e as Error).message}`); }
};
for (const k of kotu) {
  dene(k, `veri=${String(k)}`);
  for (const a of Object.keys(veri)) { const v = structuredClone(veri); v[a] = k; dene(v, `${a}=${String(k)}`); }
  for (const l of ["supply_hubs", "shared_teams", "frontline_missions"]) {
    const bos = structuredClone(veri); bos[l][0] = k; dene(bos, `${l}[0]=${String(k)}`);
    for (const a of Object.keys(veri[l][0])) {
      const v = structuredClone(veri); v[l][0][a] = k; dene(v, `${l}[0].${a}=${String(k)}`);
      // Hesapta kullanılan sayı alanında kötü değer mutlaka reddedilmeli
      if (typeof veri[l][0][a] === "number" && !hesapla(v, kurallar).hatalar.length) bildir(`${l}[0].${a}=${String(k)} kabul edildi`);
    }
  }
}
for (const c of [{ "YOK.delay_hours": 1 }, { "SUP-HUB-1.yanlis_alan": 1 }]) if (!hesapla(veri, kurallar, c).hatalar.length) bildir("Bilinmeyen değişiklik kabul edildi");
console.log(`Bozuk veri: ${bozuk} deneme, ${reddedilen} tanesi reddedildi, kalanı hesabı etkilemeyen alan`);
console.log(hata ? `ÖLÇEK SONUCU: ${hata} sapma` : "ÖLÇEK SONUCU: hepsi geçti");
process.exitCode = hata ? 1 : 0;
