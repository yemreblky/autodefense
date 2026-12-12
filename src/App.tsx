// Başlangıç iskeleti: motorun ekrana bağlandığını gösterir. Gerçek arayüzü Yunus bunun yerine kurar.
import { useMemo, useState } from "react";
import { hesapla, type Degisiklikler } from "../motor/referans-motor.ts";
import veri from "../veriler/senaryo-3-entegre-verisi.json";
import kurallar from "../veriler/kurallar.json";

const para = (n: number) => `${n.toLocaleString("tr-TR")} $`;

export default function App() {
  const [gecikme, setGecikme] = useState(10);
  const [oran, setOran] = useState(75);
  const sonuc = useMemo(() => {
    const degisiklikler: Degisiklikler = { "SUP-HUB-1.delay_hours": gecikme, "SUP-HUB-1.delivered_ratio": oran / 100 };
    return hesapla(veri, kurallar, degisiklikler);
  }, [gecikme, oran]);

  if (sonuc.hatalar.length) return <main>Veri hatası: {sonuc.hatalar.join(", ")}</main>;
  const e = sonuc.eskalasyon;
  return (
    <main>
      <h1>Seviye {e.seviye}: {e.makam}</h1>
      <p>{e.neden} Karar süresi: {e.slaDk} dk.</p>
      <label>HUB-1 gecikmesi: {gecikme} saat <input type="range" min={0} max={36} value={gecikme} onChange={(x) => setGecikme(+x.target.value)} /></label>
      <label>HUB-1 teslimatı: %{oran} <input type="range" min={0} max={100} step={5} value={oran} onChange={(x) => setOran(+x.target.value)} /></label>
      <p>Müdahalesiz maliyet: {para(sonuc.mudahalesizMaliyet)}</p>
      <table>
        <thead><tr><th>Plan</th><th>Durum</th><th>Korunan stratejik</th><th>Toplam maliyet</th></tr></thead>
        <tbody>
          {sonuc.planlar.map((p) => (
            <tr key={p.id}>
              <td>{p.id}{p.id === sonuc.onerilen && " (önerilen)"}</td>
              <td>{!p.uygulanabilir ? "Uygulanamaz" : p.gecerli ? "Geçerli" : p.ihlaller.join("; ")}</td>
              <td>{p.korunanStratejik}</td>
              <td>{p.uygulanabilir ? para(p.toplamMaliyet) : "–"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
