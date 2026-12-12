// Çalıştırma: node motor/sunum-testi.ts
// Sunum senaryosunun (kar fırtınası) her sahnesini ve jürinin oynayabileceği sınırları sınar.
import { readFileSync } from "node:fs";
import { hesapla } from "./referans-motor.ts";
import { planGerekcesi } from "./gerekce.ts";

const oku = (f: string) => JSON.parse(readFileSync(new URL(`../veriler/${f}`, import.meta.url), "utf8"));
const veri = oku("senaryo-3-sunum.json"), kurallar = oku("kurallar.json");
let hata = 0, sayi = 0;
const bekle = (ad: string, cikan: unknown, beklenen: unknown) => { sayi++; if (JSON.stringify(cikan) !== JSON.stringify(beklenen)) { hata++; console.log(`  ✗ ${ad}: beklenen ${JSON.stringify(beklenen)}, çıkan ${JSON.stringify(cikan)}`); } };
const calistir = (c: any, sinir?: number) => { const r = hesapla(veri, kurallar, c, sinir); return { r, p: r.planlar?.find((p) => p.id === r.onerilen)! }; };
const etkilenen = (g: any[]) => g.filter((x) => x.gecikme > 0 || x.baslangic === null).length;

// 1) Miktar ve fiyatlar yazılan formüllerden çıkıyor mu?
const UCUS = 5087;
for (const m of veri.frontline_missions) {
  const b = m.quantity_basis, bidon = (saat: number) => Math.ceil((b.kW * 0.07 * 3.785 * saat) / 20);
  if (b) bekle(`${m.mission_id} yakıt`, [m.required_units, m.min_partial_units], [bidon(b.tam_saat), bidon(b.asgari_saat)]);
  const ceza = (m.priority === "DEFERRABLE" ? 160 : 320) + (m.priority === "STRATEGIC" ? UCUS : m.priority === "HIGH" ? UCUS / 4 : 0) + (m.contract_value_usd * 0.002) / 24;
  bekle(`${m.mission_id} ceza`, [m.delay_penalty_per_hour_usd, m.cancellation_penalty_usd], [Math.round(ceza), Math.round(m.contract_value_usd * 0.31)]);
}

// 2) Sahneler: [kriz seviyesi, plan sonrası, onay, öneri, geçerli mi, etkilenen görev (müdahalesiz, planla), korunan stratejik]
const SAHNE: Record<string, unknown[]> = {
  "ANA": [3, 2, 3, "B", true, 10, 2, 2], "SAHNE-1": [0, 0, 0, "C", true, 0, 0, 2], "SAHNE-2": [1, 1, 1, "A", true, 1, 0, 2], "SAHNE-3": [2, 2, 2, "C", true, 3, 3, 2],
  "SAHNE-4": [3, 2, 3, "A", true, 4, 4, 2], "SAHNE-5": [3, 2, 3, "B", true, 10, 2, 2], "SAHNE-6": [3, 2, 3, "B", true, 9, 3, 2], "SAHNE-7": [3, 3, 3, "B", true, 10, 4, 2],
  "SAHNE-8": [3, 3, 3, "B", false, 10, 5, 1], "SAHNE-9": [3, 3, 3, "A", false, 10, 10, 0], "SAHNE-10": [3, 3, 3, "A", false, 10, 10, 0],
  "SAHNE-11": [3, 3, 3, "A", false, 5, 5, 1],
};
for (const s of [{ id: "ANA", name: "Ana kriz", changes: {} }, ...veri.stress_test_presets]) {
  const { r, p } = calistir(s.changes), tam = calistir(s.changes, Infinity).p;
  bekle(s.id, [r.krizEskalasyonu.seviye, p.planSonrasiEskalasyon.seviye, r.eskalasyon.seviye, r.onerilen, p.gecerli, etkilenen(r.mudahalesizEtki), etkilenen(p.gorevler), p.korunanStratejik], SAHNE[s.id]);
  bekle(`${s.id} tam aramayla aynı`, p.gorevler, tam.gorevler);
  bekle(`${s.id} gerekçe`, planGerekcesi(r, r.onerilen).length >= 3, true);
}

// 3) Ana kriz: görev başına elle hesaplanan zarar ve Plan B
const { r: ana, p: planB } = calistir({});
bekle("Ana kriz gecikmeleri", ana.mudahalesizEtki.map((g) => (g.baslangic === null ? "yapılamaz" : g.gecikme)), [8, 6, 5, 7, 6, 4, 7, 3, 1, "yapılamaz"]);
bekle("Ana kriz zararı", ana.mudahalesizMaliyet, 8 * 6074 + 6 * 6324 + 5 * 1842 + 7 * 1800 + 6 * 1883 + 4 * 1925 + 7 * 327 + 3 * 370 + 345 + 12400);
bekle("Plan B maliyeti", [planB.ekHarcama, planB.cezaMaliyeti], [2 * 3 * UCUS * 1.5, 2 * 1883 + 8 * 327].map(Math.round));
bekle("Tek depo gecikiyor", veri.supply_hubs.filter((h: any) => h.delay_hours > 0 || h.delivered_ratio < 1).length, 1);
bekle("Deposu sorunsuz ama geciken görevler", ana.mudahalesizEtki.filter((g, i) => veri.frontline_missions[i].depends_on_supply !== "SUP-HUB-1" && g.gecikme > 0).map((g) => g.id), ["MSN-03", "MSN-04", "MSN-06", "MSN-08", "MSN-09"]);

// Ekip karda kalınca hava ikmali işe yaramaz: hiçbir plan daha çok stratejik görev koruyamaz
const karda = calistir(veri.stress_test_presets.find((s: any) => s.id === "SAHNE-11")?.changes ?? {}).r;
bekle("Bravo karda: gecikmeler", karda.mudahalesizEtki.map((g) => g.gecikme), [0, 6, 5, 0, 0, 4, 0, 3, 0, 1]);
bekle("Bravo karda: planların koruduğu stratejik", karda.planlar.map((p) => p.korunanStratejik), [1, 1, 1]);

// 4) Canlı kaydırma: gecikme arttıkça domino büyür, seviye düşmez
let onceki = [0, 0];
for (let g = 0; g <= 36; g++) {
  const { r } = calistir({ "SUP-HUB-1.delay_hours": g, "SUP-HUB-1.delivered_ratio": 1 }), simdi = [etkilenen(r.mudahalesizEtki), r.krizEskalasyonu.seviye];
  bekle(`Gecikme ${g} saat`, simdi[0] >= onceki[0] && simdi[1] >= onceki[1], true); onceki = simdi;
}
const sinir = (ad: string, c: any, beklenen: unknown[]) => { const { r, p } = calistir(c); bekle(ad, [r.krizEskalasyonu.seviye, p.planSonrasiEskalasyon.seviye, r.onerilen, p.gecerli, p.korunanStratejik], beklenen); };
const tam = { "SUP-HUB-1.delivered_ratio": 1 };
sinir("4 saat: erteleme yeter", { ...tam, "SUP-HUB-1.delay_hours": 4 }, [2, 2, "C", true, 2]);
sinir("5 saat: Kriz Masası", { ...tam, "SUP-HUB-1.delay_hours": 5 }, [3, 2, "B", true, 2]);
sinir("17 saat: geçerli plan kalmıyor", { "SUP-HUB-1.delay_hours": 17 }, [3, 3, "B", false, 2]);
sinir("Karar 5. saat: son güvenli an", { karar_saati: 5 }, [3, 2, "B", true, 2]);
sinir("Yedek 36 bidon: sınır", { "local_buffer_inventory.SUP-HUB-1": 36 }, [3, 2, "B", true, 2]);
sinir("Yedek 35 bidon: bir stratejik görev kaybedilir", { "local_buffer_inventory.SUP-HUB-1": 35 }, [3, 3, "B", false, 1]);
sinir("Bütçe sınırı 0", { max_rebalancing_budget_usd: 0 }, [3, 3, "B", true, 2]);

console.log(`Sunum senaryosu: ${sayi} kontrol, ${veri.stress_test_presets.length} sahne`);
console.log(hata ? `SUNUM SONUCU: ${hata} sapma` : "SUNUM SONUCU: hepsi geçti");
process.exitCode = hata ? 1 : 0;
