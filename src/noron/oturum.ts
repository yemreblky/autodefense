// Girdiler, hesaplanan durum ve tarayıcı kaydı. Kayıtta plan değil, yalnızca ayarlar ve karar durur; planı motor yeniden hesaplar.
import { hesapla, type Degisiklikler, type Plan, type Sonuc } from "../../motor/referans-motor.ts";
import type { KararKaydi } from "../../motor/karar-kaydi.ts";
import sunum from "../../veriler/senaryo-3-sunum.json";
import kurallar from "../../veriler/kurallar.json";
import type { Gorunum } from "./ag-verisi.ts";

export const veri: any = sunum;
/** sonuc her zaman aynı satırdaki girdinin sonucudur. tespit: bu durumun ekranda ilk hesaplandığı an. */
export type Durum = { girdi: Degisiklikler; sonuc: Sonuc; tespit: number };
/** baz: öncesi/sonrası karşılaştırmasının başlangıcı. */
export type Acilis = { durum: Durum; baz: Durum; gorunum: Gorunum; karar: KararKaydi | null; haber: string; ilkGiris?: boolean };

const OTURUM = "autodefense-oturum", KARARLAR = "autodefense-kararlar";

/** "SUP-HUB-1.delay_hours" gibi bir alanın verideki ilk değeri. */
export function ilkDeger(yol: string): unknown {
  const [kim, alan] = yol.split(".");
  if (!alan) return veri[kim] ?? (kim === "karar_saati" ? 0 : undefined);
  if (kim === "local_buffer_inventory") return veri[kim][alan];
  const kayit = [...veri.supply_hubs, ...veri.shared_teams, ...veri.frontline_missions].find((x: any) => [x.supply_id, x.team_id, x.mission_id].includes(kim));
  return kayit?.[alan] ?? (alan === "ready_hour" ? 0 : undefined);
}
export const deger = (girdi: Degisiklikler, yol: string) => (yol in girdi ? girdi[yol] : ilkDeger(yol));

/** İlk değerle aynı olanları atar ve sıralar; böylece aynı durum hep aynı yazılır. */
export const sade = (g: Degisiklikler): Degisiklikler => Object.fromEntries(Object.entries(g).filter(([k, v]) => v !== ilkDeger(k)).sort(([a], [b]) => (a < b ? -1 : 1)));
export const anahtar = (g: Degisiklikler) => JSON.stringify(sade(g));

export const SAHNELER: { id: string; ad: string; girdi: Degisiklikler }[] = [
  { id: "ANA", ad: "Kar fırtınası: yakıt 10 saat geç", girdi: {} },
  ...veri.stress_test_presets.map((s: any) => ({ id: s.id, ad: s.name, girdi: sade(s.changes) })),
];
export const sahneBul = (g: Degisiklikler) => SAHNELER.find((s) => anahtar(s.girdi) === anahtar(g));

export const saat = (ms: number) => new Date(ms).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
export const hesaplaDurum = (girdi: Degisiklikler): Durum => ({ girdi, sonuc: hesapla(veri, kurallar, girdi), tespit: Date.now() });
/** Aynı girdinin yeniden açılışta aynı sonucu verip vermediğini karşılaştırmak için. */
const iz = (s: Sonuc) => JSON.stringify([s.mudahalesizMaliyet, s.onerilen, s.planlar.map((p) => [p.id, p.toplamMaliyet, p.korunanStratejik, p.toplamGecikme])]);
const kayitMi = (k: any): k is KararKaydi => !!k && typeof k === "object" && ["ONAY", "REVIZYON", "RED"].includes(k.tur) && ["A", "B", "C"].includes(k.secilen) &&
  [k.karar, k.tespit, k.seviye, k.sureDk, k.maliyet].every(Number.isFinite) && [k.senaryo, k.makam, k.gerekce].every((x) => typeof x === "string");

export function kararlariOku(): KararKaydi[] {
  try { const k = JSON.parse(localStorage.getItem(KARARLAR) ?? "[]"); return Array.isArray(k) ? k.filter(kayitMi) : []; } catch { return []; }
}
const yaz = (yer: string, x: unknown) => { try { localStorage.setItem(yer, JSON.stringify(x)); return true; } catch { return false; } };
export const kararlariYaz = (k: KararKaydi[]) => yaz(KARARLAR, k);
export const oturumYaz = (d: Durum, gorunum: Gorunum, karar: KararKaydi | null, baz: Degisiklikler) => yaz(OTURUM, { baz, girdi: d.girdi, tespit: d.tespit, gorunum, karar, iz: iz(d.sonuc), zaman: Date.now() });

/** Sayfa açılınca son ayarlarla motoru yeniden çalıştırır. Kayıt bozuksa ana krizle açar. */
export function ac(): Acilis {
  const ana = (haber: string): Acilis => { const durum = hesaplaDurum({}); return { durum, baz: durum, gorunum: "MUD", karar: null, haber }; };
  let ham: string | null = null;
  // Sunumdan önce temiz başlangıç: noron.html#yeni eski ayarları ve kararları siler, açılış ekranını açar
  if (location.hash === "#yeni") try { localStorage.removeItem(OTURUM); localStorage.removeItem(KARARLAR); } catch { /* kayıt zaten yok */ }
  try { ham = localStorage.getItem(OTURUM); } catch { /* tarayıcı kayda izin vermiyorsa baştan açılır */ }
  if (!ham) return { ...ana(""), ilkGiris: true };
  try {
    const k = JSON.parse(ham), girdi = sade(k.girdi), sonuc = hesapla(veri, kurallar, girdi);
    if (sonuc.hatalar.length || !Number.isFinite(k.tespit) || !Number.isFinite(k.zaman)) throw new Error("bozuk kayıt");
    const ayni = k.iz === iz(sonuc), karar = ayni && kayitMi(k.karar) ? k.karar : null;
    const gorunum: Gorunum = sonuc.planlar.find((p) => p.id === k.gorunum)?.uygulanabilir ? (k.gorunum as Plan["id"]) : "MUD";
    const haber = Object.keys(girdi).length || k.karar
      ? `Kaldığın yerden devam ediyorsun (son kayıt ${saat(k.zaman)}). Planları motor yeniden hesapladı, ${ayni ? "sonuç aynı" : "sonuç değişti, yeniden karar gerekiyor"}.${karar ? ` Plan ${karar.secilen} ${karar.tur === "RED" ? "reddi" : "onayı"} duruyor.` : ""}` : "";
    const durum: Durum = { girdi, sonuc, tespit: k.tespit }, bazGirdi = sade(k.baz ?? {});
    const hesaplanan = anahtar(bazGirdi) === anahtar(girdi) ? durum : hesaplaDurum(bazGirdi);
    return { durum, baz: hesaplanan.sonuc.hatalar.length ? durum : hesaplanan, gorunum, karar, haber };
  } catch { return ana("Son kayıt okunamadı, ana krizle açıldı."); }
}
