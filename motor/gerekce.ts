// Bir planın neden önerildiğini veya önerilmediğini 3-5 kısa cümleyle anlatır.
// Bütün sayılar Sonuc nesnesinden gelir; burada yeni karar verilmez.
import type { GorevDurumu, Kapsam, Plan, Sonuc } from "./referans-motor.ts";

const sayi = (x: number) => x.toLocaleString("tr-TR", { maximumFractionDigits: 2 });
const para = (x: number) => `${Math.round(x).toLocaleString("tr-TR")} $`;
const calisir = (g: GorevDurumu) => g.kapsam === "TAM" || g.kapsam === "KISMI";
const stratejik = (g: GorevDurumu) => g.oncelik === "STRATEGIC";
const topla = (x: number[]) => x.reduce((a, b) => a + b, 0);

const ONCELIK = ["STRATEGIC", "HIGH", "NORMAL", "DEFERRABLE"];
const EN_COK = 8; // çok görevli senaryoda cümle uzamasın; en öncelikliler yazılır
function liste(gorevler: GorevDurumu[], yaz: (g: GorevDurumu) => string): string {
  const s = [...gorevler].sort((a, b) => ONCELIK.indexOf(a.oncelik) - ONCELIK.indexOf(b.oncelik)).slice(0, EN_COK).map(yaz);
  if (gorevler.length > EN_COK) s.push(`${gorevler.length - EN_COK} görev daha`);
  return s.length < 2 ? s.join("") : `${s.slice(0, -1).join(", ")} ve ${s.at(-1)}`;
}

const YAPILAMAMA: Partial<Record<Kapsam, string>> = {
  IPTAL: "plan gereği iptal", STOK_YOK: "stok yetmiyor", ONCUL_YOK: "öncülü yapılamıyor", EKIP_YOK: "ekibi yok", UFUK_DISI: "süreye sığmıyor",
};

/** 1) Korunan stratejik görevler ve tolerans ihlalleri */
function sonucCumlesi(sonuc: Sonuc, p: Plan): string {
  const toplam = p.gorevler.filter(stratejik).length, asan = p.gorevler.filter((g) => g.toleransAsimi > 0);
  const onerilen = sonuc.onerilen === p.id, caresiz = sonuc.oneriTuru === "EN_AZ_ZARARLI";
  const giris = caresiz ? (onerilen ? "Geçerli plan yok, en az zararlısı bu: " : "Geçerli plan yok: ") : onerilen ? "Önerilen plan: " : "";
  const koruma = toplam ? `korunan stratejik görev ${p.korunanStratejik}/${toplam}` : "stratejik görev yok";
  const metin = `${giris}${koruma}${asan.length ? `; toleransı aşanlar: ${liste(asan, (g) => `${g.id} (${sayi(g.toleransAsimi)} saat)`)}` : ""}.`;
  return metin[0].toLocaleUpperCase("tr-TR") + metin.slice(1);
}

/** 2) Ek harcama, ceza, toplam ve müdahalesiz duruma göre fark */
function maliyetCumlesi(sonuc: Sonuc, p: Plan): string {
  const ek = p.ekHarcama ? `${para(p.ekHarcama)} ek harcama` : "Ek harcama yok", fark = sonuc.mudahalesizMaliyet - p.toplamMaliyet;
  // Plan daha pahalıysa farkı zaten Plan.uyarilar söyler
  const kiyas = fark > 0 ? `; müdahale etmemekten ${para(fark)} ucuz` : fark === 0 ? "; müdahale etmemekle aynı" : "";
  const onlenen = sonuc.mudahalesizYikici && !p.yikici ? "; yıkıcı zararı önlüyor" : "";
  return `${ek}, ${para(p.cezaMaliyeti)} gecikme ve iptal cezası, toplam ${para(p.toplamMaliyet)}${kiyas}${onlenen}.`;
}

/** 3) Kısmi yürüyen, geciken ve yapılamayan görevler */
function takasCumlesi(p: Plan): string {
  const kismi = p.gorevler.filter((g) => g.kapsam === "KISMI"), geciken = p.gorevler.filter((g) => g.gecikme > 0), yok = p.gorevler.filter((g) => !calisir(g));
  const parca: string[] = [];
  if (kismi.length) parca.push(`eksik malzemeyle yürüyen: ${liste(kismi, (g) => `${g.id} (%${Math.round(g.kapsamOrani * 100)})`)}`);
  if (geciken.length) parca.push(`geciken: ${liste(geciken, (g) => `${g.id} (${sayi(g.gecikme)} saat)`)}`);
  if (yok.length) parca.push(`yapılmayan: ${liste(yok, (g) => `${g.id} (${YAPILAMAMA[g.kapsam]})`)}`);
  return parca.length ? `Bedeli: ${parca.join("; ")}.` : "Bütün görevler zamanında ve tam kapsamla yürüyor.";
}

/** 4) Önerilen planla arasındaki ilk fark. Sıra, motordaki `puan` dizisinin sırasıdır. */
function nedenGeride(p: Plan, o: Plan): string {
  const bas = `Plan ${o.id} önde, çünkü`;
  const kismi = (x: Plan, oncelik: string) => x.gorevler.filter((g) => g.oncelik === oncelik && g.kapsam === "KISMI").length;
  if (p.korunanStratejik !== o.korunanStratejik) return `${bas} daha çok stratejik görev koruyor (${o.korunanStratejik}, burada ${p.korunanStratejik}).`;
  const asim = (x: Plan) => topla(x.gorevler.filter(stratejik).map((g) => g.toleransAsimi)), yapilamayan = (x: Plan) => x.gorevler.filter((g) => stratejik(g) && !calisir(g)).length;
  if (asim(p) !== asim(o) || yapilamayan(p) !== yapilamayan(o))
    return `${bas} stratejik görevlerde daha az aşım var (${sayi(asim(o))} saat ve ${yapilamayan(o)} yapılamayan görev; burada ${sayi(asim(p))} saat ve ${yapilamayan(p)}).`;
  if (p.id === "C" && !p.gecerli) return "Önerilemez: Plan C yalnızca bütün görevler yapılabiliyor ve toleransı içinde kalıyorsa geçerlidir.";
  if (p.ihlaller.length !== o.ihlaller.length) return `${bas} daha az ihlal var (${o.ihlaller.length}, burada ${p.ihlaller.length}).`;
  if (kismi(p, "STRATEGIC") !== kismi(o, "STRATEGIC")) return `${bas} daha az stratejik görevi kısıyor (${kismi(o, "STRATEGIC")}, burada ${kismi(p, "STRATEGIC")}).`;
  if (p.yikici !== o.yikici) return `${bas} zararı yıkıcı düzeyin altında tutuyor (${para(o.cezaMaliyeti)}, burada ${para(p.cezaMaliyeti)}).`;
  if (kismi(p, "HIGH") !== kismi(o, "HIGH")) return `${bas} daha az yüksek öncelikli görevi kısıyor (${kismi(o, "HIGH")}, burada ${kismi(p, "HIGH")}).`;
  if (p.toplamMaliyet !== o.toplamMaliyet) return `${bas} ${para(p.toplamMaliyet - o.toplamMaliyet)} daha ucuz.`;
  return `Plan ${o.id} ile aynı sonucu veriyor; eşitlikte daha az müdahale içeren plan önerilir.`;
}

/** 5) Yıkıcı zarar ve motorun uyarıları */
function uyariCumlesi(p: Plan): string[] {
  const u = p.yikici ? [`Kalan zarar yıkıcı düzeyde (${para(p.cezaMaliyeti)})`, ...p.uyarilar] : p.uyarilar;
  return u.length ? [`Uyarı: ${u.join("; ")}.`] : [];
}

export function planGerekcesi(sonuc: Sonuc, planId: "A" | "B" | "C"): string[] {
  if (sonuc.hatalar.length) return [`Veri geçersiz olduğu için plan değerlendirilemedi: ${sonuc.hatalar.join(", ")}.`];
  const p = sonuc.planlar.find((x) => x.id === planId)!, onerilen = sonuc.planlar.find((x) => x.id === sonuc.onerilen)!;
  if (!p.uygulanabilir) return [
    `${sonuc.oneriTuru === "EN_AZ_ZARARLI" ? "Geçerli plan yok; bu plan ise uygulanamıyor" : "Bu plan uygulanamıyor"}: ${p.ihlaller.join(", ")}.`,
    "Maliyeti hesaplanmadı; 0 $ görünmesi bedelsiz olduğu anlamına gelmez.",
    `Plan ${onerilen.id} öneriliyor.`,
  ];
  return [sonucCumlesi(sonuc, p), maliyetCumlesi(sonuc, p), takasCumlesi(p), ...(p.id === onerilen.id ? [] : [nedenGeride(p, onerilen)]), ...uyariCumlesi(p)];
}
