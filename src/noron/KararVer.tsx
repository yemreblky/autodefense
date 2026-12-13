// Planları karşılaştırır ve kararı insana bırakır: yetkili, planın bedelini tek tek kabul etmeden onaylayamaz.
import { useState } from "react";
import { planGerekcesi } from "../../motor/gerekce.ts";
import { kararKpi, kararMakami, kararOlustur, type KararKaydi } from "../../motor/karar-kaydi.ts";
import { bedeller, CIFT_ONAY_SEVIYESI } from "../../motor/onay.ts";
import { degistir, type Plan, type Sonuc } from "../../motor/referans-motor.ts";
import { raporDurumu, raporIndir } from "./rapor.ts";
import { deger, saat, sahneBul, veri, type Durum } from "./oturum.ts";

const sayi = (n: number) => Math.round(n).toLocaleString("tr-TR");
const yuzde = (n: number | null) => (n === null ? "–" : `%${Math.round(n * 100)}`);
const adlar: [string, string][] = veri.harita.dugumler.map((d: any) => [d.id, d.kisa]);
const adla = (s: string) => adlar.reduce((a, [id, ad]) => a.replaceAll(id, ad), s);
const stratejik = veri.frontline_missions.filter((m: any) => m.priority === "STRATEGIC").length;
const IYELIK: Record<Plan["id"], string> = { A: "A'yı", B: "B'yi", C: "C'yi" };

// Stratejik: korunan stratejik görev. Sınır aşan: yapılamayanlar dahil.
const SATIRLAR: [string, (p: Plan) => string][] = [
  ["Stratejik", (p) => `${p.korunanStratejik}/${stratejik}`],
  ["Sınır aşan", (p) => String(p.gorevler.filter((g) => g.baslangic === null || g.toleransAsimi > 0).length)],
  ["Etkilenen", (p) => String(p.gorevler.filter((g) => g.baslangic === null || g.gecikme > 0).length)],
  ["Maliyet ($)", (p) => sayi(p.toplamMaliyet)],
  ["Ek harcama", (p) => sayi(p.ekHarcama)],
];
// Hedefler docs/ybs/kpi-kartlari.md ile aynıdır; oranları motor hesaplar.
const KPILAR: [string, (k: Sonuc["kpi"]) => number | null, string, (v: number) => boolean][] = [
  ["Stratejik görev koruma", (k) => k.stratejikKorumaOrani, "%100", (v) => v >= 1],
  ["Zincirleme etki kontrolü", (k) => k.zincirlemeKontrolOrani, "≥ %60", (v) => v >= 0.6],
  ["Bütçe kullanımı", (k) => k.butceKullanimOrani, "≤ %100", (v) => v <= 1],
  ["Maliyet azaltma", (k) => k.maliyetAzaltmaOrani, "≥ %50", (v) => v >= 0.5],
];
export const kararYazisi = (k: KararKaydi) => k.tur === "RED" ? `Plan ${k.secilen} onaylanmadı` : k.tur === "ONAY" ? `Plan ${k.secilen} onaylandı` : `Plan ${k.onerilen} yerine Plan ${k.secilen} onaylandı`;

type Ozellik = { durum: Durum; plan: Plan; onPlan: (id: Plan["id"]) => void; bekliyor: boolean; karar: KararKaydi | null; kayitlar: KararKaydi[]; onKarar: (k: KararKaydi) => void };

export function KararVer({ durum, plan, onPlan, bekliyor, karar, kayitlar, onKarar }: Ozellik) {
  const { sonuc } = durum, onerilen = plan.id === sonuc.onerilen, gerekce = planGerekcesi(sonuc, plan.id).map(adla);
  return (
    <div className="kararver">
      <table>
        <thead><tr><td />{sonuc.planlar.map((p) => <th key={p.id} scope="col">
          <button aria-pressed={p.id === plan.id} disabled={!p.uygulanabilir} onClick={() => onPlan(p.id)}>Plan {p.id}<small>{!p.uygulanabilir ? "uygulanamaz" : p.id === sonuc.onerilen && sonuc.krizEskalasyonu.seviye ? (p.gecerli ? "önerilen" : "en az zararlı") : p.gecerli ? "geçerli" : "geçersiz"}</small></button></th>)}</tr></thead>
        <tbody>{SATIRLAR.map(([ad, oku]) => <tr key={ad}><th scope="row">{ad}</th>{sonuc.planlar.map((p) => <td key={p.id} data-secili={p.id === plan.id}>{p.uygulanabilir ? oku(p) : "–"}</td>)}</tr>)}</tbody>
      </table>
      <RaporDugmesi durum={durum} plan={plan} karar={karar} kapali={bekliyor} />
      <p className="neden">{onerilen ? (plan.gecerli ? "" : "Bütün sınırlara uyan plan yok; bu, en az zararlı olan. ") + gerekce[1] : gerekce[3]}</p>
      {plan.yikici && <p className="not kotu">Yıkıcı zarar: bu planla bile {sayi(plan.cezaMaliyeti)} $ zarar kalıyor.</p>}
      <details><summary>KPI (önerilen plan)</summary><ul className="kpi">{KPILAR.map(([ad, oku, hedef, tutar]) => { const v = oku(sonuc.kpi); return <li key={ad}><span>{ad}</span><b data-tutmuyor={v !== null && !tutar(v)}>{yuzde(v)}</b><small>hedef {hedef}</small></li>; })}</ul></details>
      <details><summary>Ayrıntılı gerekçe</summary>{gerekce.map((g) => <p key={g}>{g}</p>)}<p>Plan uygulanınca kalan durum: Seviye {plan.planSonrasiEskalasyon.seviye}. {plan.planSonrasiEskalasyon.neden}</p></details>
      {/* Plan veya koşul değişince kutular sıfırlanır; yarım kalan onay hiçbir yere kaydedilmez */}
      <Onay key={`${plan.id}${durum.tespit}${karar?.karar ?? ""}`} durum={durum} plan={plan} bekliyor={bekliyor} karar={karar} onKarar={onKarar} />
      <Gecmis kayitlar={kayitlar} />
    </div>
  );
}

function RaporDugmesi(x: Pick<Ozellik, "durum" | "plan" | "karar"> & { kapali: boolean }) {
  const [is, setIs] = useState<"" | "HAZIRLANIYOR" | "HATA">("");
  const indir = async () => { setIs("HAZIRLANIYOR"); try { await raporIndir(x); setIs(""); } catch { setIs("HATA"); } };
  return (
    <button className="ikincil rapor" disabled={x.kapali || is === "HAZIRLANIYOR"} onClick={indir}>
      {is === "HAZIRLANIYOR" ? "Rapor hazırlanıyor" : is === "HATA" ? "Rapor hazırlanamadı, tekrar dene" : `Plan ${x.plan.id} raporu (PDF)`}<small>{raporDurumu(x).yazi}</small></button>
  );
}

function Onay({ durum, plan, bekliyor, karar, onKarar }: Pick<Ozellik, "durum" | "plan" | "bekliyor" | "karar" | "onKarar">) {
  const { sonuc } = durum, [kabul, setKabul] = useState<string[]>([]), [gerekce, setGerekce] = useState(""), [ilk, setIlk] = useState(false), [red, setRed] = useState(false), [hata, setHata] = useState("");
  const makam = kararMakami(sonuc, plan), { kutular, bilgi } = bedeller(degistir(veri, durum.girdi), plan), onerilen = plan.id === sonuc.onerilen;
  if (makam.seviye === 0) return <section className="onay"><h2>Onay gerekmiyor</h2><p>Plandan sapma yok, sistem yalnızca izliyor.</p></section>;
  if (karar && karar.tur !== "RED" && karar.secilen === plan.id) return (
    <section className="onay"><h2>{kararYazisi(karar)}</h2>
      <p>{karar.ilkMakam && <>Uygun görüş: {karar.ilkMakam}<br /></>}Onay: {karar.makam}<br />Kayıt {saat(karar.karar)}, krizin {karar.krizSaati ?? 0}. saati</p>
      <p className="not">Koşulları değiştirirsen bu onay geçersiz olur.</p></section>
  );
  const cift = makam.seviye >= CIFT_ONAY_SEVIYESI, ilkMakam: string = veri.escalation_rules.level_2_tactical.owner;
  const tamam = kutular.every((k) => kabul.includes(k.tur)), gerekceli = onerilen || !!gerekce.trim();
  const ver = () => {
    const { kayit, hata: h } = kararOlustur(sonuc, {
      senaryo: sahneBul(durum.girdi)?.ad ?? "Kendi ayarın", tespit: durum.tespit, karar: Date.now(), secilen: plan.id, gerekce, krizSaati: Number(deger(durum.girdi, "karar_saati")),
      kabulEdilen: red ? [] : kutular.map((k) => `${k.baslik}: ${k.maddeler.join(", ")}`), ...(cift && !red ? { ilkMakam } : {}),
    }, red);
    if (kayit) onKarar(kayit); else setHata(h!);
  };
  const engel = red ? (gerekce.trim() ? "" : "Neden onaylamadığını yaz.") : !tamam ? "Önce bedelleri tek tek kabul et." : !gerekceli ? "Önerilenden farklı plan için gerekçe yaz." : "";
  return (
    <section className="onay">
      <h2>Sistem önerir, kararı insan verir</h2>
      <p className="not seviye">Seviye {makam.seviye} onayı gerekiyor: {makam.neden}</p>
      {kutular.length > 0 && <p>Plan {IYELIK[plan.id]} onaylarsan bunları kabul ediyorsun:</p>}
      {kutular.map((k) => (
        <label className="bedel" key={k.tur}><input type="checkbox" checked={kabul.includes(k.tur)} disabled={ilk} onChange={(e) => setKabul(e.target.checked ? [...kabul, k.tur] : kabul.filter((x) => x !== k.tur))} />
          <span>{k.baslik}<b>{k.maddeler.join(", ")}</b></span></label>
      ))}
      {bilgi.length > 0 && <p className="not">Kabul edilebilir sınırda: {bilgi.join(", ")}</p>}
      {(red || !onerilen) && <label className="secim">{red ? "Neden onaylamıyorsun?" : "Neden önerilen plan değil?"}<input autoFocus={red} value={gerekce} maxLength={200} onChange={(e) => { setGerekce(e.target.value); setHata(""); }} /></label>}
      {cift && !red && ilk && <p className="tamam">1. adım tamam: {ilkMakam} uygun gördü.</p>}
      <div className="eylem">
      <p className={hata ? "not kotu" : "not"} role="status">{hata || engel || `${cift && !red ? "İki ayrı onay gerekir, hedef" : "Hedef"} süre ${makam.slaDk} dakika.`}</p>
      {red ? <button className="birincil ret" disabled={!!engel || bekliyor} onClick={ver}><small>{makam.makam}</small>Onaylamadığını kaydet</button>
        : cift && !ilk ? <button className="birincil" disabled={!!engel || bekliyor} onClick={() => setIlk(true)}><small>1. adım: {ilkMakam}</small>Uygun görüş ver</button>
        : <button className="birincil" disabled={!!engel || bekliyor} onClick={ver}><small>{cift && "2. adım: "}{makam.makam}</small>{plan.gecerli ? `Plan ${IYELIK[plan.id]} onayla` : onerilen ? "En az zararlı planı kabul et" : "Geçersiz planı yine de kabul et"}</button>}
      <button className="ikincil" disabled={bekliyor} onClick={() => { setRed(!red); setIlk(false); setHata(""); }}>{red ? "Vazgeç" : "Onaylama, yeniden değerlendir"}</button>
      </div>
    </section>
  );
}

function Gecmis({ kayitlar }: { kayitlar: KararKaydi[] }) {
  if (!kayitlar.length) return null;
  const kpi = kararKpi(kayitlar);
  return (
    <details><summary>Karar geçmişi ({kayitlar.length})</summary>
      <p>Önerilen planın kabul oranı {yuzde(kpi.kabulOrani)}, süresinde verilen karar {yuzde(kpi.slaUyumOrani)}.</p>
      <ol className="gecmis">{kayitlar.slice(0, 8).map((k) => <li key={k.karar}><b>{saat(k.karar)} {kararYazisi(k)}</b><span>{k.senaryo}</span><span>{k.makam}</span>{k.gerekce && <span>Gerekçe: {k.gerekce}</span>}</li>)}</ol>
    </details>
  );
}
