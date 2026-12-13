// Motorun sonucunu nöron ağına çevirir. Burada gecikme veya maliyet hesaplanmaz.
// Ag ve AgProps, 3B ve 2B haritanın ortak sözleşmesidir.
import { degistir, type Degisiklikler, type GorevDurumu, type Plan, type Sonuc } from "../../motor/referans-motor.ts";

export type Gorunum = "MUD" | Plan["id"];
export type Hat = "INSAN" | "GUVENLIK" | "DESTEK";
export type BaglantiTuru = "MALZEME" | "ONCUL" | "EKIP" | "HAVA";
export type Dugum = {
  id: string; ad: string; uzunAd: string; tur: "DEPO" | "GOREV"; derinlik: number; hat: Hat;
  konum: [number, number, number]; metrik: string; nedenler: string[];
  risk: number; // 0 yeşil, 0.5 sarı, 1 kırmızı
  riskAciklamasi: string;
  yolKapali?: boolean; // yalnız depoda: teslimat gecikiyor
};
/** aktif: bu yol hedefi gerçekten geciktiriyor veya kısıtlıyor. */
export type Baglanti = { id: string; kaynak: string; hedef: string; tur: BaglantiTuru; aktif: boolean };
export type Ag = { dugumler: Dugum[]; baglantilar: Baglanti[] };
export type AgProps = { ag: Ag; secili: string | null; onSec: (id: string | null) => void };

const HAT_X: Record<string, number> = { INSAN: -13, DESTEK: 0, GUVENLIK: 13 };
export const KATMAN = { z: (d: number) => -10 + d * 4, y: (d: number) => 7.2 - d * 3 };

const RENK_DURAKLARI = [[14, 159, 110], [132, 176, 32], [240, 165, 0], [234, 98, 20], [217, 38, 32]];
const YAZI_DURAKLARI = [[8, 107, 74], [74, 102, 8], [138, 80, 0], [160, 58, 8], [172, 28, 24]]; // beyaz üstünde okunan koyu tonlar
/** Riski yeşil → sarı → kırmızı arasında geçişli renge çevirir. */
export const riskRengi = (risk: number) => gecis(RENK_DURAKLARI, risk);
export const riskYazisi = (risk: number) => gecis(YAZI_DURAKLARI, risk);
function gecis(duraklar: number[][], risk: number): string {
  const n = duraklar.length - 1, x = Math.min(1, Math.max(0, risk)) * n, i = Math.min(n - 1, Math.floor(x));
  return "#" + duraklar[i].map((a, k) => Math.round(a + (duraklar[i + 1][k] - a) * (x - i)).toString(16).padStart(2, "0")).join("");
}

/**
 * Görevin riski, motorun verdiği değerlerden okunur ve motorun renk sınıfıyla çelişmez:
 * sorunsuz 0; tolerans içinde gecikme veya eksik malzeme 0.25–0.5; tolerans aşımı 0.65–1; yapılamıyorsa 1.
 */
export function gorevRiski(g: GorevDurumu, m: any): { risk: number; aciklama: string } {
  if (g.baslangic === null) return { risk: 1, aciklama: "Bu görev yapılamıyor." };
  const tol = m.max_delay_tolerance_hours, aciklama: string[] = [];
  let risk = 0;
  if (g.toleransAsimi > 0) {
    risk = 0.65 + 0.35 * Math.min(1, tol > 0 ? g.toleransAsimi / tol : 1);
    aciklama.push(`En çok ${tol} saat bekleyebilir, ${g.toleransAsimi} saat aşıldı.`);
  } else if (g.gecikme > 0) {
    risk = 0.25 + 0.25 * (g.gecikme / tol);
    aciklama.push(`En çok ${tol} saat bekleyebilir, sınır aşılmadı.`);
  }
  if (g.kapsam === "KISMI") {
    const pay = m.required_units - m.min_partial_units;
    risk = Math.max(risk, 0.25 + 0.25 * (pay > 0 ? Math.min(1, (m.required_units - g.birim) / pay) : 1));
    aciklama.push(`En az ${m.min_partial_units} birim gerekli, ${g.birim} birim var.`);
  }
  return { risk, aciklama: aciklama.join(" ") || "Zamanında ve tam malzemeyle." };
}

const yuzde = (x: number) => `%${Math.round(x * 100)}`;

function gorevMetni(g: GorevDurumu): string {
  if (g.baslangic === null) return "YAPILAMIYOR"; // motor burada gecikmeyi 0 verir
  const m = [g.gecikme > 0 ? `+${g.gecikme} saat` : "", g.kapsam === "KISMI" ? `${yuzde(g.kapsamOrani)} malzeme` : ""].filter(Boolean);
  return m.join(" · ") || "Zamanında";
}

export function agKur(veriHam: any, sonuc: Sonuc, gorunum: Gorunum, degisiklikler: Degisiklikler = {}): Ag {
  const veri = degistir(veriHam, degisiklikler);
  const plan = sonuc.planlar.find((p) => p.id === gorunum);
  const durum = new Map((plan ? plan.gorevler : sonuc.mudahalesizEtki).map((g) => [g.id, g]));
  const hava = new Map((plan?.havaIkmalleri ?? []).map((h) => [h.hub, h]));
  const gorev = new Map<string, any>(veri.frontline_missions.map((m: any) => [m.mission_id, m]));
  const depo = new Map<string, any>(veri.supply_hubs.map((h: any) => [h.supply_id, h]));
  const ekipAdi = (s: string) => veri.shared_teams.reduce((a: string, t: any) => a.replace(t.team_id, t.name), s);

  const hucre = new Map<string, string[]>(); // aynı hat ve derinlikteki nöronlar yan yana durur
  for (const d of veri.harita.dugumler) { const k = d.hat + d.derinlik; hucre.set(k, [...(hucre.get(k) ?? []), d.id]); }

  const dugumler: Dugum[] = veri.harita.dugumler.map((d: any): Dugum => {
    const komsu = hucre.get(d.hat + d.derinlik)!;
    const x = HAT_X[d.hat] + (komsu.indexOf(d.id) - (komsu.length - 1) / 2) * 7.5;
    const ortak = { id: d.id, ad: d.kisa, derinlik: d.derinlik, hat: d.hat as Hat, konum: [x, KATMAN.y(d.derinlik), KATMAN.z(d.derinlik)] as [number, number, number] };
    const h = depo.get(d.id);
    if (h) {
      const sorun = [h.delay_hours > 0 ? `+${h.delay_hours} saat` : "", h.delivered_ratio < 1 ? `gelen ${yuzde(h.delivered_ratio)}` : ""].filter(Boolean);
      const u = hava.get(d.id);
      return {
        ...ortak, uzunAd: h.name, tur: "DEPO", yolKapali: h.delay_hours > 0, risk: sorun.length ? 0.25 : 0, riskAciklamasi: sorun.length ? "Rengi, en çok etkilediği görevden gelir." : "Teslimat planlandığı gibi.",
        metrik: [...sorun.slice(0, u ? 1 : 2), ...(u ? [`uçuş +${u.birim}`] : [])].join(" · ") || "Zamanında",
        nedenler: [...(sorun.length ? [`Planlı teslimat sorunlu: ${sorun.join(", ")}`] : []), ...(u ? [`Helikopter ${u.varisSaati}. saatte ${u.birim} birim getiriyor`] : [])],
      };
    }
    const g = durum.get(d.id)!;
    const r = gorevRiski(g, gorev.get(d.id));
    return { ...ortak, uzunAd: gorev.get(d.id).name, tur: "GOREV", risk: r.risk, riskAciklamasi: r.aciklama, metrik: gorevMetni(g), nedenler: g.nedenler.map(ekipAdi) };
  });

  const bitis = (id: string) => { const b = durum.get(id)!.baslangic; return b === null ? Infinity : b + gorev.get(id).duration_hours; };
  const baglantilar: Baglanti[] = [];
  const ekle = (tur: BaglantiTuru, kaynak: string, hedef: string, aktif: boolean) =>
    baglantilar.push({ id: `${tur}:${kaynak}>${hedef}`, kaynak, hedef, tur, aktif });

  for (const m of veri.frontline_missions) {
    const g = durum.get(m.mission_id)!;
    const stok = g.kapsam === "STOK_YOK" || g.kapsam === "KISMI" || g.nedenler.some((n) => n.startsWith("Stok"));
    ekle("MALZEME", m.depends_on_supply, m.mission_id, stok);
    for (const s of m.downstream_dependent_missions) // öncül, hedefin planlanan saatinden sonra bitiyorsa onu iter
      ekle("ONCUL", m.mission_id, s, bitis(m.mission_id) > gorev.get(s).scheduled_start_hour);
  }
  for (const t of veri.shared_teams) {
    const sira = veri.frontline_missions.filter((m: any) => m.shared_team === t.team_id && durum.get(m.mission_id)!.baslangic !== null)
      .sort((a: any, b: any) => durum.get(a.mission_id)!.baslangic! - durum.get(b.mission_id)!.baslangic!);
    for (let i = 1; i < sira.length; i++) {
      const [a, b] = [sira[i - 1], sira[i]];
      if (a.downstream_dependent_missions.includes(b.mission_id)) continue; // zaten oklu yolla bağlı
      const g = durum.get(b.mission_id)!;
      ekle("EKIP", a.mission_id, b.mission_id, g.nedenler.some((n) => n.includes("başka görevde")));
    }
  }
  for (const id of hava.keys()) ekle("HAVA", "HAVA", id, false);

  const dugum = new Map(dugumler.map((d) => [d.id, d]));
  for (const b of baglantilar) if (b.tur === "MALZEME" && b.aktif) { // deponun riski, sıkıştırdığı en riskli görev kadardır
    const d = dugum.get(b.kaynak)!;
    d.risk = Math.max(d.risk, dugum.get(b.hedef)!.risk);
  }
  return { dugumler, baglantilar };
}

/** Seçilen nörondan geriye doğru, sorunu getiren yollar. */
export function sebepYolu(ag: Ag, id: string): Set<string> {
  const yol = new Set<string>(), bak = [id], gorulen = new Set(bak);
  while (bak.length) {
    const h = bak.pop()!;
    for (const b of ag.baglantilar) if (b.aktif && b.hedef === h) {
      yol.add(b.id);
      if (!gorulen.has(b.kaynak)) { gorulen.add(b.kaynak); bak.push(b.kaynak); }
    }
  }
  return yol;
}
