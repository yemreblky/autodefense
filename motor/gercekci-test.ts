// Çalıştırma: node motor/gercekci-test.ts
// Gerçekçi fiyatlı seti sınar, her olayın şirkete etkisini sınıflar ve docs/veri-seti.md tablosunu yazar.
import { readFileSync, writeFileSync } from "node:fs";
import { hesapla, type Sonuc } from "./referans-motor.ts";
import { maliEtki, type Sirket } from "./mali-etki.ts";

const yol = (f: string) => new URL(`../${f}`, import.meta.url);
const oku = (f: string) => JSON.parse(readFileSync(yol(`veriler/${f}`), "utf8"));
const veri = oku("senaryo-3-gercekci.json"), yarisma = oku("senaryo-3-entegre-verisi.json"), kurallar = oku("kurallar.json");
const dosya = oku("gercekci-olaylar.json"), sirketler: Sirket[] = oku("sirket-profilleri.json").profiller, siniflar = oku("sirket-profilleri.json").siniflar;
let hata = 0;
const bekle = (kosul: boolean, m: string) => { if (!kosul) { hata++; console.log("  ✗", m); } };
const oneri = (r: Sonuc) => r.planlar.find((p) => p.id === r.onerilen)!;
const para = (x: number) => `${Math.round(x).toLocaleString("tr-TR")} $`;

// 1) Fiyatlar kaynaklardan yazılan formülle tutarlı mı?
const kaynak = (ad: string): number => veri.kaynaklar.find((k: any) => k.kalem.startsWith(ad)).deger;
for (const m of veri.frontline_missions) {
  const bekleme = m.priority === "DEFERRABLE" ? 160 : 320, bosluk = m.priority === "STRATEGIC" ? kaynak("UH-60M") : m.priority === "HIGH" ? kaynak("UH-60M") * 0.25 : 0;
  bekle(Math.abs(m.delay_penalty_per_hour_usd - (bekleme + bosluk + (m.contract_value_usd * kaynak("Kamu mal")) / 24)) <= 1, `${m.mission_id} saatlik ceza formülle uyuşmuyor`);
  bekle(Math.abs(m.cancellation_penalty_usd - m.contract_value_usd * (kaynak("Kesin teminat") + 0.25)) <= 1, `${m.mission_id} iptal bedeli formülle uyuşmuyor`);
}

// 2) Olaylar
const kurallarGorulen = new Set<string>(), sinifGorulen = new Set<string>(), planGorulen = new Set<string>();
for (const o of dosya.olaylar) {
  const r = hesapla(veri, kurallar, o.changes);
  if (r.hatalar.length) { bekle(false, `${o.id}: ${r.hatalar}`); continue; }
  const p = oneri(r), etki = (z: number) => Object.fromEntries(sirketler.map((s) => [s.id, maliEtki(z, s).sinif]));
  bekle(r.krizEskalasyonu.seviye === o.beklenenKrizSeviyesi, `${o.id} ${o.name}: kriz seviyesi beklenen ${o.beklenenKrizSeviyesi}, çıkan ${r.krizEskalasyonu.seviye}`);
  if (r.aramaTuru === "SINIRLI") {
    const t = oneri(hesapla(veri, kurallar, o.changes, Infinity));
    bekle(t.toplamMaliyet === p.toplamMaliyet && t.korunanStratejik === p.korunanStratejik && t.ihlaller.length === p.ihlaller.length, `${o.id}: sınırlı arama ${p.toplamMaliyet}, tam arama ${t.toplamMaliyet}`);
  }
  for (const id of [...r.krizEskalasyonu.tetiklenenler, ...p.planSonrasiEskalasyon.tetiklenenler, r.krizEskalasyonu.kuralId]) kurallarGorulen.add(id);
  planGorulen.add(r.onerilen);
  o.olculen = { krizSeviyesi: r.krizEskalasyonu.seviye, kural: r.krizEskalasyonu.kuralId, onerilen: r.onerilen, oneriTuru: r.oneriTuru, planSonrasiSeviye: p.planSonrasiEskalasyon.seviye,
    korunanStratejik: p.korunanStratejik, mudahalesizZarar: r.mudahalesizMaliyet, planMaliyeti: p.toplamMaliyet, mudahalesizEtki: etki(r.mudahalesizMaliyet), planEtkisi: etki(p.toplamMaliyet), uyarilar: p.uyarilar };
  for (const x of [...Object.values(o.olculen.mudahalesizEtki), ...Object.values(o.olculen.planEtkisi)]) sinifGorulen.add(x as string);
}
writeFileSync(yol("veriler/gercekci-olaylar.json"), JSON.stringify(dosya, null, 1) + "\n");

// 3) Kapsama: her eskalasyon kuralı, her mali sınıf ve her plan en az bir olayda görülmeli
for (const k of kurallar.eskalasyonKurallari) bekle(kurallarGorulen.has(k.id), `${k.id} hiçbir olayda tetiklenmedi`);
for (const s of siniflar) bekle(sinifGorulen.has(s.id), `${s.id} hiçbir olayda görülmedi`);
for (const p of ["A", "B", "C"]) bekle(planGorulen.has(p), `Plan ${p} hiçbir olayda önerilmedi`);

// 4) Görev başına seviye: görev tek başına bırakılır; tolerans kadar, tolerans + 1 saat gecikir veya yapılamaz
const gorevSeviyeleri = (v: any) => v.frontline_missions.map((m: any) => {
  const dene = (ek: number | null) => {
    const h = { ...v.supply_hubs.find((x: any) => x.supply_id === m.depends_on_supply), planned_delivery_hour: 0, planned_units: m.required_units, delay_hours: m.scheduled_start_hour + (ek ?? 0), delivered_ratio: ek === null ? 0 : 1, emergency_airlift_available: false };
    return hesapla({ ...v, planning_horizon_hours: 500, supply_hubs: [h], local_buffer_inventory: { [h.supply_id]: 0 }, frontline_missions: [{ ...m, downstream_dependent_missions: [] }] }, kurallar).krizEskalasyonu.seviye;
  };
  return { m, icinde: dene(m.max_delay_tolerance_hours), asinca: dene(m.max_delay_tolerance_hours + 1), yapilamaz: dene(null) };
});
const ONCELIK: Record<string, string> = { STRATEGIC: "1 Stratejik", HIGH: "2 Yüksek", NORMAL: "3 Normal", DEFERRABLE: "4 Ertelenebilir" };
const BEKLENEN: Record<string, string> = { STRATEGIC: "2/3/3", HIGH: "2/2/3", NORMAL: "1/2/1", DEFERRABLE: "1/2/1" };
const tablo = (v: any) => gorevSeviyeleri(v).map((x: any) => {
  bekle(`${x.icinde}/${x.asinca}/${x.yapilamaz}` === BEKLENEN[x.m.priority], `${x.m.mission_id} seviyeleri ${x.icinde}/${x.asinca}/${x.yapilamaz}`);
  return `| ${x.m.mission_id} | ${x.m.name} | ${ONCELIK[x.m.priority]} | ${x.m.max_delay_tolerance_hours} sa | ${x.icinde} | ${x.asinca} | ${x.yapilamaz} | ${para(x.m.delay_penalty_per_hour_usd)} | ${para(x.m.cancellation_penalty_usd)} |`;
}).join("\n");

// 5) Yarışma verisindeki olaylar aynı şirketlere ne yapar?
const yarismaSatir = [["Başlangıç krizi", {}], ...yarisma.stress_test_presets.map((t: any) => [t.id, t.changes])].map(([ad, c]: any) => {
  const r = hesapla(yarisma, kurallar, c), p = oneri(r);
  return `| ${ad} | ${para(r.mudahalesizMaliyet)} | ${para(p.toplamMaliyet)} | ${sirketler.map((s) => `${adi(maliEtki(r.mudahalesizMaliyet, s).sinif)} → ${adi(maliEtki(p.toplamMaliyet, s).sinif)}`).join(" | ")} |`;
});
function adi(id: string) { return ({ KARSILANIR: "Kârdan", NAKIT_SIKISIR: "Nakit sıkışır", OZKAYNAK_ERIR: "Özkaynak erir", BATIRIR: "**BATAR**" } as Record<string, string>)[id]; }
const gBas = "| Görev | Ad | Öncelik | Tolerans | Tolerans içinde | Tolerans aşılınca | Yapılamazsa | Saatlik gecikme | İptal |\n|---|---|---|---|---|---|---|---|---|";
const sBas = `${sirketler.map((s) => s.ad.split(" ")[0]).join(" | ")}`;

writeFileSync(yol("docs/veri-seti.md"), `# Gerçekçi veri seti: seviyeler, öncelikler ve şirkete etkisi

Bu dosyayı \`motor/gercekci-test.ts\` yazar; elle değiştirmeyin. Gerçekçi set yarışma verisi **değildir**, onun yanında ek test olarak kullanılır.

## 1. Hangi görev hangi seviyeyi tetikler?

Görev tek başına etkilendiğinde. Stok/ekip kaydırma veya hava ikmali eklenirse seviye en az 2 olur. Önce küçük öncelik numarası korunur.

### Yarışma verisi
${gBas}
${tablo(yarisma)}

### Gerçekçi set
${gBas}
${tablo(veri)}

## 2. Hangi olay şirketi batırır?

Hücreler: **müdahale edilmezse → önerilen planla**. Batma ölçütü: zarar özkaynağı aşar.

| Olay | Ne oldu | Seviye | Plan | Müdahalesiz zarar | Planla maliyet | ${sBas} |
|---|---|---|---|---|---|---|---|---|
${dosya.olaylar.map((o: any) => `| ${o.id} | ${o.name} | ${o.olculen.krizSeviyesi} | ${o.olculen.onerilen}${o.olculen.oneriTuru === "GECERLI" ? "" : " (en az zararlı)"} | ${para(o.olculen.mudahalesizZarar)} | ${para(o.olculen.planMaliyeti)} | ${sirketler.map((s) => `${adi(o.olculen.mudahalesizEtki[s.id])} → ${adi(o.olculen.planEtkisi[s.id])}`).join(" | ")} |`).join("\n")}

### Yarışma verisi
| Olay | Müdahalesiz zarar | Planla maliyet | ${sBas} |
|---|---|---|---|---|---|
${yarismaSatir.join("\n")}

## 3. Örnek şirketler

| Şirket | Yıllık net kâr | Nakit (varsayım) | Özkaynak |
|---|---|---|---|
${sirketler.map((s) => `| ${s.ad} | ${para(s.yillik_net_kar_usd)} | ${para(s.nakit_usd)} | ${para(s.ozkaynak_usd)} |`).join("\n")}

## 4. Fiyat kaynakları

| Kalem | Değer | Güven | Kaynak |
|---|---|---|---|
${veri.kaynaklar.map((k: any) => `| ${k.kalem} | ${k.deger.toLocaleString("tr-TR", { maximumFractionDigits: 4 })} ${k.birim} | ${k.guven} | [${k.not_}](${k.url}) |`).join("\n")}

## 5. Varsayımlarımız

${veri.varsayimlar.map((x: string) => `- ${x}`).join("\n")}
- Şirketin varlığı cirosuna eşit, nakdi cironun %5'i, büyük işletmenin cirosu 10 milyar TL
`);
console.log(`Gerçekçi set: ${dosya.olaylar.length} olay, ${kurallarGorulen.size} kural, ${sinifGorulen.size} mali sınıf`);
console.log(hata ? `GERÇEKÇİ SET SONUCU: ${hata} sapma` : "GERÇEKÇİ SET SONUCU: hepsi geçti");
process.exitCode = hata ? 1 : 0;
