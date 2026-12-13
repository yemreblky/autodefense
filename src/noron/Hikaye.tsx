// Haritada beş duraklı anlatım. Serbest moddaki ayarlara ve onaya dokunmaz; sayıları motorun sonucundan okur.
import { useEffect, useMemo, useState } from "react";
import { kararMakami } from "../../motor/karar-kaydi.ts";
import type { Plan, Sonuc } from "../../motor/referans-motor.ts";
import { Ag3B, DalgaSuresi } from "./Ag3B.tsx";
import { agKur, type Gorunum } from "./ag-verisi.ts";
import { hesaplaDurum, SAHNELER, veri, type Durum } from "./oturum.ts";

const para = (n: number) => `${Math.round(n).toLocaleString("tr-TR")} $`;
const etkilenen = (g: Sonuc["mudahalesizEtki"]) => g.filter((x) => x.gecikme > 0 || x.baslangic === null).length;
const plan = (s: Sonuc, id: Plan["id"]) => s.planlar.find((p) => p.id === id)!;

const eksikler = (p: Plan) => p.gorevler.filter((g) => g.kapsam === "KISMI").map((g) => `${veri.harita.dugumler.find((d: any) => d.id === g.id).kisa.toLocaleLowerCase("tr")} %${Math.round(g.kapsamOrani * 100)}`).join(", ");

/** durak: ekrandaki 1–5 numarası. Üç plan aynı durağın üç adımıdır. */
type Adim = { durak: number; sakin?: boolean; gorunum: Gorunum; vurgu?: string; baslik: string; cumle: (s: Sonuc) => string };
const ADIMLAR: Adim[] = [
  { durak: 1, sakin: true, gorunum: "MUD", baslik: "Sakin bir gün", cumle: (s) => `Dört depo, ${s.mudahalesizEtki.length} görev. Her şey zamanında.` },
  { durak: 2, gorunum: "MUD", baslik: "Geçit kapandı", cumle: (s) => `Yakıt ${veri.supply_hubs[0].delay_hours} saat gecikiyor, ${etkilenen(s.mudahalesizEtki) === s.mudahalesizEtki.length ? `${s.mudahalesizEtki.length} görevin hepsi` : `${etkilenen(s.mudahalesizEtki)} görev`} etkileniyor.` },
  { durak: 3, gorunum: "MUD", vurgu: "MSN-04", baslik: "İki gecikme burada birleşiyor", cumle: () => "Yaralı tahliyesi hem açık hastaneyi hem çalışan radarı bekliyor." },
  { durak: 4, gorunum: "C", baslik: "Plan C: beklemek", cumle: (s) => `Her şey ertelenir. Zarar ${para(plan(s, "C").toplamMaliyet)}, hastane de radar da sınırını aşıyor.` },
  { durak: 4, gorunum: "A", baslik: "Plan A: eldeki yakıtı kaydırmak", cumle: (s) => `Hastane kurtuluyor, radar kurtulamıyor. Maliyet ${para(plan(s, "A").toplamMaliyet)}.` },
  { durak: 4, gorunum: "B", baslik: "Plan B: helikopterle yakıt", cumle: (s) => `İkisi de zamanında açılıyor. Maliyet ${para(plan(s, "B").toplamMaliyet)}, etkilenen görev ${etkilenen(plan(s, "B").gorevler)}.` },
  { durak: 5, gorunum: "B", baslik: "Sistem önerir, kararı insan verir", cumle: (s) => `Bedeli: ${eksikler(plan(s, "B"))} malzeme, ${para(plan(s, "B").ekHarcama)} uçuş. Onay: ${kararMakami(s, plan(s, "B")).makam}.` },
];
const SON = ADIMLAR.length - 1;

/** Adres çubuğunda #hikaye-3 gibi durur; sayfa yenilenirse aynı yerden açılır. */
export function adrestekiAdim(): number | null {
  const m = /^#hikaye(?:-(\d+))?$/.exec(location.hash);
  return m ? Math.min(SON, Math.max(0, Number(m[1] ?? 1) - 1)) : null;
}

let hazir: { ana: Durum; sakin: Durum } | null = null;
const durumlar = () => (hazir ??= { ana: hesaplaDurum({}), sakin: hesaplaDurum(SAHNELER.find((s) => s.id === "SAHNE-1")!.girdi) });

export function Hikaye({ ilk, onBitir }: { ilk: number; onBitir: () => void }) {
  const [no, setNo] = useState(ilk), a = ADIMLAR[no], { ana, sakin } = durumlar();
  const durum = a.sakin ? sakin : ana, { sonuc } = durum, p = a.gorunum === "MUD" ? null : plan(sonuc, a.gorunum);
  const ag = useMemo(() => agKur(veri, durum.sonuc, a.gorunum, durum.girdi), [durum, a.gorunum]);
  useEffect(() => { history.replaceState(null, "", `#hikaye-${no + 1}`); }, [no]);
  useEffect(() => () => history.replaceState(null, "", location.pathname), []);
  useEffect(() => {
    const tus = (e: KeyboardEvent) => { // sunum kumandaları PageUp ve PageDown gönderir
      if (e.repeat) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") setNo((n) => Math.min(SON, n + 1));
      else if (e.key === "ArrowLeft" || e.key === "PageUp") setNo((n) => Math.max(0, n - 1));
      else if (e.key === "Escape") onBitir();
      else return;
      e.preventDefault();
    };
    addEventListener("keydown", tus);
    return () => removeEventListener("keydown", tus);
  }, [onBitir]);
  const gorevler = p ? p.gorevler : sonuc.mudahalesizEtki;
  return (
    <div className="ekran hikaye">
      <header className="serit">
        <div><b>KAR FIRTINASI</b><small>Kurgusal senaryo, temsili arazi</small></div>
        <dl>
          <div><dt>Etkilenen</dt><dd>{etkilenen(gorevler)}/{gorevler.length}</dd></div>
          <div><dt>{p ? "Planın maliyeti" : "Zarar"}</dt><dd>{para(p ? p.toplamMaliyet : sonuc.mudahalesizMaliyet)}</dd></div>
          <div><dt>Kriz</dt><dd>Seviye {sonuc.krizEskalasyonu.seviye}</dd></div>
        </dl>
        <button className="gec" onClick={onBitir}>Hikâyeyi geç</button>
      </header>
      <main className="sahne"><DalgaSuresi.Provider value={520}><Ag3B ag={ag} secili={a.vurgu ?? null} onSec={() => {}} sabit /></DalgaSuresi.Provider></main>
      <section className="anlatim">
        <button disabled={no === 0} onClick={() => setNo(no - 1)}>Geri</button>
        <div aria-live="polite"><small>{a.durak} / 5</small><h1>{a.baslik}</h1><p>{a.cumle(sonuc)}</p></div>
        {no < SON ? <button className="ileri" onClick={() => setNo(no + 1)}>İleri</button> : <button className="ileri" onClick={onBitir}>Serbest moda geç</button>}
      </section>
    </div>
  );
}
