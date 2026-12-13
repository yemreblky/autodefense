// Nöron haritası ekranı: ortada harita, solda ya ayarlar ya karar, tıklanınca sağda görev kartı.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import kurallar from "../../veriler/kurallar.json";
import { kararMakami, type KararKaydi } from "../../motor/karar-kaydi.ts";
import type { Degisiklikler, Plan } from "../../motor/referans-motor.ts";
import { agKur, riskYazisi, type Gorunum } from "./ag-verisi.ts";
import { Ag3B } from "./Ag3B.tsx";
import { Ayarla } from "./Ayarla.tsx";
import { Fark } from "./Fark.tsx";
import { Acilis, acilisAdresi } from "./Acilis.tsx";
import { adrestekiAdim, Hikaye } from "./Hikaye.tsx";
import { KararVer, kararYazisi } from "./KararVer.tsx";
import { pdfYukle } from "./rapor.ts";
import { ac, anahtar, hesaplaDurum, kararlariOku, kararlariYaz, oturumYaz, saat, veri, type Durum } from "./oturum.ts";
import "./noron.css";

const planAdlari: Record<string, { ad: string }> = kurallar.planPolitikalari;
const para = (n: number) => `${Math.round(n).toLocaleString("tr-TR")} $`;
const acilis = ac();

/** Girdiyi arka planda hesaplatır. Çubuk hızlı oynarsa aradakiler atlanır, son değer hesaplanır. Hata olursa son geçerli sonuç kalır. */
function useMotor(ilk: Durum) {
  const [girdi, setGirdi] = useState(ilk.girdi), [durum, setDurum] = useState(ilk), [hata, setHata] = useState(false);
  const isci = useRef<Worker | null>(null), sira = useRef<Degisiklikler | null>(null), mesgul = useRef(false);
  const yolla = useCallback((g: Degisiklikler) => {
    if (!isci.current) {
      const w = new Worker(new URL("./isci.ts", import.meta.url), { type: "module" });
      w.onmessage = ({ data }) => {
        const gecersiz = !!data.hata || data.sonuc.hatalar.length > 0;
        setHata(gecersiz);
        if (!gecersiz) setDurum({ girdi: data.girdi, sonuc: data.sonuc, tespit: Date.now() });
        mesgul.current = false;
        const s = sira.current;
        sira.current = null;
        if (s) yolla(s);
      };
      w.onerror = () => { w.terminate(); isci.current = null; mesgul.current = false; setHata(true); }; // sonraki değişiklikte yeniden kurulur
      isci.current = w;
    }
    mesgul.current = true;
    isci.current.postMessage(g);
  }, []);
  useEffect(() => () => { isci.current?.terminate(); isci.current = null; }, []);
  const gonder = (g: Degisiklikler) => { setGirdi(g); if (mesgul.current) sira.current = g; else yolla(g); };
  return { girdi, durum, hata, gonder, bekliyor: anahtar(girdi) !== anahtar(durum.girdi) };
}

function Ekran() {
  const { girdi, durum, hata, gonder, bekliyor } = useMotor(acilis.durum);
  // ONERI: hangi plan önerilirse onu göster. Koşul değişince elle seçilen plan karar ekranına taşınmaz.
  const [istenen, setGorunum] = useState<Gorunum | "ONERI">(acilis.gorunum), [elle, setElle] = useState(true), [secili, setSecili] = useState<string | null>(null), [sekme, setSekme] = useState<"AYAR" | "KARAR">("AYAR");
  const [karar, setKarar] = useState(acilis.karar), [dusen, setDusen] = useState<KararKaydi | null>(null), [kayitlar, setKayitlar] = useState(kararlariOku);
  const [haber, setHaber] = useState(acilis.haber), [saklanamadi, setSaklanamadi] = useState(false);
  // Karşılaştırmanın başlangıcı: hazır kriz seçilince o kriz olur, çubuk oynayınca değişmez.
  const [bazGirdi, setBazGirdi] = useState(acilis.baz.girdi), [baz, setBaz] = useState(acilis.baz);
  const [hikaye, setHikaye] = useState(adrestekiAdim), hikayeBitti = useCallback(() => setHikaye(null), []); // null: serbest mod
  const [giris, setGiris] = useState(() => acilisAdresi() || (!!acilis.ilkGiris && adrestekiAdim() === null)), vadiyeGec = useCallback(() => { setGiris(false); setHikaye(0); }, []);
  const { sonuc } = durum;
  const plan = sonuc.planlar.find((p) => p.id === (istenen === "ONERI" ? sonuc.onerilen : istenen) && p.uygulanabilir), gorunum: Gorunum = plan ? plan.id : "MUD";
  const ag = useMemo(() => agKur(veri, sonuc, gorunum, durum.girdi), [durum, gorunum]);
  useEffect(() => { pdfYukle().catch(() => {}); }, []);
  useEffect(() => {
    const tus = (e: KeyboardEvent) => e.key === "Escape" && setSecili(null);
    addEventListener("keydown", tus);
    return () => removeEventListener("keydown", tus);
  }, []);
  useEffect(() => {
    if (anahtar(baz.girdi) === anahtar(bazGirdi)) return;
    if (anahtar(durum.girdi) === anahtar(bazGirdi)) setBaz(durum);
    else if (!bekliyor) setBaz(hesaplaDurum(bazGirdi)); // kriz seçilir seçilmez çubuk oynadıysa arka plan onu atlamış olabilir
  }, [bazGirdi, baz, durum, bekliyor]);
  useEffect(() => { if (!oturumYaz(durum, gorunum, karar, baz.girdi)) setSaklanamadi(true); }, [durum, gorunum, karar, baz]);

  const girdiDegis = (g: Degisiklikler) => { // koşul değişince eski karar yeni koşula taşınmaz
    if (anahtar(g) === anahtar(girdi)) return;
    if (karar && karar.tur !== "RED") setDusen(karar);
    setKarar(null); setHaber(""); setElle(false); gonder(g);
  };
  const sahneSec = (g: Degisiklikler) => { setBazGirdi(g); girdiDegis(g); };
  const kararVer = (k: KararKaydi) => { const y = [k, ...kayitlar]; setKarar(k); setDusen(null); setHaber(""); setKayitlar(y); if (!kararlariYaz(y)) setSaklanamadi(true); };
  const kararaGec = () => { setSekme("KARAR"); setSecili(null); if (gorunum === "MUD" || !elle) setGorunum("ONERI"); };
  const gorunumSec = (g: Gorunum) => { setGorunum(g); setElle(true); };

  const gorevler = plan ? plan.gorevler : sonuc.mudahalesizEtki;
  const etkilenen = gorevler.filter((g) => g.gecikme > 0 || g.baslangic === null).length;
  const d = ag.dugumler.find((x) => x.id === secili);
  const adlar = (bu: "kaynak" | "hedef", oteki: "kaynak" | "hedef") =>
    [...new Set(ag.baglantilar.filter((b) => b.aktif && b[bu] === secili).map((b) => ag.dugumler.find((x) => x.id === b[oteki])!.ad))].join(", ");
  // Planlar motorun çıktısından okunur; plan adı veya sayısı değişirse ekran kendiliğinden uyar
  const gorunumler: [Gorunum, string, string, boolean][] = [["MUD", "Müdahalesiz", sonuc.krizEskalasyonu.seviye ? "Kriz sürerse" : "Müdahale gerekmiyor", true],
    ...sonuc.planlar.map((p): [Plan["id"], string, string, boolean] => [p.id, `Plan ${p.id}`, planAdlari[p.id]?.ad, p.uygulanabilir])];
  const onaysiz = sonuc.krizEskalasyonu.seviye === 0, makam = plan && kararMakami(sonuc, plan);
  const sakin = `Sapma yok, müdahale gerekmiyor.${plan && makam!.seviye ? ` Plan ${plan.id} seçilirse yine de onay ister: ${makam!.neden}` : ""}`;
  const bant: [string, string] | null = hata ? ["kotu", `Yeni koşullar hesaplanamadı. Ekrandaki sonuç güncel değil, saat ${saat(durum.tespit)} itibarıyla son geçerli sonuç.`]
    : dusen ? ["uyari", `Koşullar değişti. Plan ${dusen.secilen} onayı artık geçerli değil${onaysiz ? `. ${sakin}` : ", yeniden onay gerekiyor."}`]
    : haber ? ["", haber]
    : karar ? [karar.tur === "RED" ? "uyari" : "iyi", `${kararYazisi(karar)}${karar.tur === "RED" ? ", yeniden değerlendirme istendi" : ""}. ${karar.makam}, kayıt ${saat(karar.karar)}, krizin ${karar.krizSaati ?? 0}. saati.`]
    : onaysiz ? ["iyi", sakin]
    : saklanamadi ? ["uyari", "Bu tarayıcı kayda izin vermiyor; sayfa yenilenirse ayarların kaybolur."] : null;
  if (giris) return <Acilis onGec={vadiyeGec} />;
  if (hikaye !== null) return <Hikaye ilk={hikaye} onBitir={hikayeBitti} />;
  return (
    <div className="ekran">
      <header className="serit">
        <div><b>KAR FIRTINASI</b><small>Kural tabanlı: aynı girdi, aynı sonuç</small></div>
        <dl data-bekliyor={bekliyor}>
          <div><dt>Etkilenen</dt><dd>{etkilenen}/{gorevler.length}</dd></div>
          <div><dt>{plan ? "Planın maliyeti" : "Zarar"}</dt><dd>{para(plan ? plan.toplamMaliyet : sonuc.mudahalesizMaliyet)}</dd></div>
          <div><dt>Kriz</dt><dd>Seviye {sonuc.krizEskalasyonu.seviye}</dd></div>
          {plan && <div><dt>Gereken onay</dt><dd>{makam!.seviye ? `Seviye ${makam!.seviye}` : "Yok"}</dd></div>}
        </dl>
        <nav aria-label="Haritada göster">{gorunumler.map(([id, ad, alt, acik]) => (
          <button key={id} aria-pressed={gorunum === id} disabled={!acik} onClick={() => gorunumSec(id)}>
            {ad}<small>{alt}{!onaysiz && sonuc.onerilen === id && <b> ({sonuc.oneriTuru === "GECERLI" ? "önerilen" : "en az zararlı"})</b>}</small>
          </button>
        ))}</nav>
      </header>
      {bant && <div className={`bant ${bant[0]}`} role="status"><span>{bant[1]}</span>
        {dusen && !hata ? sekme === "AYAR" && !onaysiz && <button onClick={kararaGec}>Yeniden karar ver</button> : haber && !hata ? <button onClick={() => setHaber("")}>Kapat</button> : null}</div>}
      <aside className="yan">
        <div className="dilim sekmeler"><button aria-pressed={sekme === "AYAR"} onClick={() => setSekme("AYAR")}>Koşulları ayarla</button><button aria-pressed={sekme === "KARAR"} onClick={kararaGec}>Karar ver</button></div>
        {sekme === "AYAR" ? <Ayarla girdi={girdi} onGirdi={girdiDegis} onSahne={sahneSec} />
          : <KararVer durum={durum} plan={plan ?? sonuc.planlar.find((p) => p.id === sonuc.onerilen)!} onPlan={gorunumSec} bekliyor={bekliyor || hata} karar={karar} kayitlar={kayitlar} onKarar={kararVer} />}
      </aside>
      <Fark baz={baz} simdi={durum} ayni={anahtar(baz.girdi) === anahtar(durum.girdi)} bekliyor={bekliyor || hata || anahtar(baz.girdi) !== anahtar(bazGirdi)} onBaz={() => { setBaz(durum); setBazGirdi(durum.girdi); }} />
      <main className="sahne"><Ag3B ag={ag} secili={secili} onSec={setSecili} />
        {d && (
          <aside className="kart">
            <button className="kapat" onClick={() => setSecili(null)}>Esc</button>
            <h2>{d.uzunAd}</h2>
            <h3>Durum</h3><p className="durum" style={{ color: riskYazisi(d.risk) }}>{d.metrik}</p><p className="ayrinti">{d.riskAciklamasi}</p>
            <h3>Neden</h3>{d.nedenler.length ? d.nedenler.map((n) => <p key={n}>{n}</p>) : <p>Sorun yok.</p>}
            {adlar("hedef", "kaynak") && <><h3>Sorun nereden geliyor</h3><p>{adlar("hedef", "kaynak")}</p></>}
            <h3>Kimi etkiliyor</h3><p>{adlar("kaynak", "hedef") || "Kimseyi"}</p>
          </aside>
        )}
      </main>
      <footer className="aciklama">
        <span className="olcek">Zamanında<i />Sınırda<i />Kritik</span>
        <span><i className="duz" />Malzeme</span><span><i className="ok" />Önceki görev</span><span><i className="kesik" />Aynı ekip</span>
        <span>Nörona tıkla: yaklaş, Esc: geri dön</span><button onClick={() => { setSecili(null); setGiris(true); }}>Açılış</button><button onClick={() => { setSecili(null); setHikaye(0); }}>Hikâyeyi göster</button><a href="./">Sade görünüm</a>
      </footer>
    </div>
  );
}

addEventListener("hashchange", () => location.reload()); // açık sayfada #acilis veya #hikaye yazılınca oraya geçer
createRoot(document.getElementById("root")!).render(<Ekran />);
