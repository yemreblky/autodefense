import { useEffect, useRef, useState } from "react";
import type { Belirsizlik, Vakit } from "../../motor/analiz.ts";
import type { Degisiklikler } from "../../motor/referans-motor.ts";

const para = (n: number) => `${Math.round(n).toLocaleString("tr-TR")} $`;

/** Girdi değişince eski sonuç silinir; süren hesap durdurulur. */
function useIsci<T>(anahtar: unknown) {
  const isci = useRef<Worker | null>(null), [sonuc, setSonuc] = useState<T | null>(null), [durum, setDurum] = useState<"BOS" | "SURUYOR" | "HATA">("BOS");
  const durdur = () => { isci.current?.terminate(); isci.current = null; };
  useEffect(() => { setSonuc(null); setDurum("BOS"); return durdur; }, [anahtar]);
  const calistir = (mesaj: object) => {
    durdur(); setSonuc(null); setDurum("SURUYOR");
    const w = new Worker(new URL("./analiz-isci.ts", import.meta.url), { type: "module" });
    isci.current = w;
    w.onmessage = (e) => { setSonuc(e.data); setDurum("BOS"); durdur(); };
    w.onerror = () => { setDurum("HATA"); durdur(); };
    w.postMessage(mesaj);
  };
  return { sonuc, durum, calistir };
}

export function Analiz({ girdi }: { girdi: { veri: any; girdi: Degisiklikler } }) {
  const v = useIsci<Vakit>(girdi), b = useIsci<Belirsizlik>(girdi), depolar = girdi.veri.supply_hubs;
  const [hub, setHub] = useState("SUP-HUB-1"), [enAz, setEnAz] = useState(8), [enCok, setEnCok] = useState(16), n = b.sonuc?.satirlar.length ?? 0;
  return (
    <section className="analiz">
      <div>
        <h2>Ne kadar vaktimiz var?</h2>
        <button disabled={v.durum === "SURUYOR"} onClick={() => v.calistir({ tur: "VAKIT", ...girdi })}>{v.durum === "SURUYOR" ? "Hesaplanıyor…" : "Hesapla"}</button>
        {v.durum === "HATA" && <p className="kotu">Hesap yapılamadı.</p>}
        {v.sonuc && <ul>
          <li>{v.sonuc.sonKararSaati === null ? "Kararın beklemesi görev kaybını artırmıyor." : <>Hava ikmali kararı en geç <b>{v.sonuc.sonKararSaati}. saatte</b> verilmeli. Bir saat sonra: {v.sonuc.gecikince.join(", ") || "daha çok ihlal"}.</>}</li>
          {v.sonuc.depolar.map((d) => <li key={d.hub}>{d.ad} (şu an {d.simdiki} saat gecikmeli): {d.sonGecikme === null ? "geçerli plan şu an da yok." : !d.sinirVar ? "gecikme uzasa da geçerli bir plan var." : <>gecikme <b>{d.sonGecikme} saate</b> kadar geçerli bir plan var. Bir saat sonra: {d.asilinca.join(", ")}.</>}</li>)}
          {!v.sonuc.depolar.length && <li>Geciken veya eksik gelen depo yok.</li>}
        </ul>}
      </div>
      <div>
        <h2>Gecikme tahmini yanlışsa?</h2>
        <form className="satir" onSubmit={(e) => { e.preventDefault(); b.calistir({ tur: "ARALIK", ...girdi, hub, enAz, enCok }); }}>
          <label>Depo<select value={depolar.some((h: any) => h.supply_id === hub) ? hub : depolar[0].supply_id} onChange={(e) => setHub(e.target.value)}>{depolar.map((h: any) => <option key={h.supply_id} value={h.supply_id}>{h.name}</option>)}</select></label>
          <label>En az (saat)<input type="number" min={0} max={72} value={enAz} onChange={(e) => setEnAz(+e.target.value)} /></label>
          <label>En çok (saat)<input type="number" min={0} max={72} value={enCok} onChange={(e) => setEnCok(+e.target.value)} /></label>
          <button disabled={b.durum === "SURUYOR"}>{b.durum === "SURUYOR" ? "Hesaplanıyor…" : "Hesapla"}</button>
        </form>
        {(b.durum === "HATA" || !!b.sonuc?.hatalar.length) && <p className="kotu">{b.sonuc?.hatalar.join(", ") ?? "Hesap yapılamadı."}</p>}
        {n > 0 && <>
          <ul>{(["A", "B", "C"] as const).map((p) => <li key={p}>Plan {p}: {n} durumun <b>{b.sonuc!.gecerliSayisi[p]}</b> tanesinde geçerli</li>)}</ul>
          <p>Önerilen planın maliyeti {para(Math.min(...b.sonuc!.satirlar.map((s) => s.maliyet)))} ile {para(Math.max(...b.sonuc!.satirlar.map((s) => s.maliyet)))} arasında.</p>
          <p className="not">Plan her gecikme değeri için yeniden ayarlanır. Sayılar olasılık değildir.</p>
        </>}
      </div>
    </section>
  );
}
