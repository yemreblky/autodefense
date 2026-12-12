import type { Kpi } from "../tipler";

export function KpiAlani({ kpiler }: { kpiler: Kpi[] }) {
  return (
    <section className="panel">
      <div className="panel-baslik">
        <h2>Karar Kalitesi (Önerilen Plan)</h2>
      </div>
      <div className="kpi-izgara">
        {kpiler.map((k) => (
          <div key={k.ad} className="metrik">
            <span className="etiket">{k.ad}</span>
            <strong className="kpi-deger">{k.deger}</strong>
            <span className={k.tuttu === null ? "etiket" : k.tuttu ? "yazi-yesil" : "yazi-kirmizi"}>
              Hedef {k.hedef}{k.tuttu === null ? "" : k.tuttu ? ", tuttu" : ", tutmadı"}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
