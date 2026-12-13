// Onay ve revizyonların kaydı ile iki KPI: karar süresi ve plan kabul oranı (PLAN.md bölüm 8).
import type { Eskalasyon, Plan, Sonuc } from "./referans-motor.ts";

export type KararGirdisi = { senaryo: string; tespit: number; karar: number; secilen: Plan["id"]; gerekce: string;
  kabulEdilen?: string[]; ilkMakam?: string; krizSaati?: number }; // zamanlar milisaniye
export type KararKaydi = KararGirdisi & { tur: "ONAY" | "REVIZYON" | "RED"; onerilen: Plan["id"]; seviye: number; makam: string; kuralId: string; slaDk: number; sureDk: number; slaUygun: boolean; maliyet: number };

/** Kararı verecek makam: kriz ile seçilen planın seviyesinden yüksek olanı. Revizyon daha üst makam gerektirebilir. */
export const kararMakami = (sonuc: Sonuc, p: Plan): Eskalasyon =>
  p.planSonrasiEskalasyon.seviye > sonuc.krizEskalasyonu.seviye ? p.planSonrasiEskalasyon : sonuc.krizEskalasyonu;

/** red: yetkili planı onaylamadı, yeniden değerlendirme istedi. Gerekçe zorunludur. */
export function kararOlustur(sonuc: Sonuc, g: KararGirdisi, red = false): { kayit?: KararKaydi; hata?: string } {
  if (sonuc.hatalar.length) return { hata: "Girdi geçersizken karar verilemez" };
  const p = sonuc.planlar.find((x) => x.id === g.secilen)!;
  if (!p.uygulanabilir) return { hata: `Plan ${p.id} uygulanamıyor` };
  if (!(g.karar >= g.tespit)) return { hata: "Karar zamanı tespitten önce olamaz" };
  const e = kararMakami(sonuc, p);
  if (e.seviye === 0) return { hata: "Sapma yok, onay gerekmiyor" };
  const revizyon = g.secilen !== sonuc.onerilen, gerekce = g.gerekce.trim();
  if (red && !gerekce) return { hata: "Planı onaylamamak için gerekçe zorunlu" };
  if (!red && revizyon && !gerekce) return { hata: "Önerilen plandan farklı seçimde gerekçe zorunlu" };
  const sureDk = (g.karar - g.tespit) / 60_000;
  return { kayit: { ...g, gerekce, tur: red ? "RED" : revizyon ? "REVIZYON" : "ONAY", onerilen: sonuc.onerilen, seviye: e.seviye, makam: e.makam, kuralId: e.kuralId, slaDk: e.slaDk, sureDk, slaUygun: sureDk <= e.slaDk, maliyet: p.toplamMaliyet } };
}

export function kararKpi(k: KararKaydi[]) {
  const oran = (n: number) => (k.length ? n / k.length : null);
  return { karar: k.length, ortalamaSureDk: oran(k.reduce((t, x) => t + x.sureDk, 0)), slaUyumOrani: oran(k.filter((x) => x.slaUygun).length), kabulOrani: oran(k.filter((x) => x.tur === "ONAY").length) };
}
