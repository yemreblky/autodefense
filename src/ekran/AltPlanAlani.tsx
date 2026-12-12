import type { MotorPlan } from "../tipler";

interface AltPlanAlaniProps {
  planlar: MotorPlan[];
}

export function AltPlanAlani({ planlar }: AltPlanAlaniProps) {
  return (
    <section className="panel alt-plan-alani">
      <div className="panel-baslik">
        <h2>Alternatif Aksiyon Planları Karşılaştırması</h2>
      </div>

      <div className="plan-izgara">
        {planlar.map((plan) => (
          <article
            key={plan.kod}
            className={`plan-karti ${plan.onerilen ? "plan-onerilen" : ""}`}
          >
            <div className="plan-ust">
              <h3>{plan.ad}</h3>
              {plan.onerilen && <span className="rozet-oneri">ÖNERİLEN</span>}
            </div>

            <div className="plan-metrikler">
              <div className="metrik">
                <span className="etiket">Toplam Finansal Etki</span>
                <strong>{plan.maliyet.toLocaleString("tr-TR")} $</strong>
              </div>
              <div className="metrik">
                <span className="etiket">Görev Kurtarma</span>
                <strong>%{plan.kurtarmaYuzdesi}</strong>
              </div>
              <div className="metrik">
                <span className="etiket">Ek Harcama Limiti</span>
                <strong
                  className={plan.butceyeUygun ? "yazi-yesil" : "yazi-kirmizi"}
                >
                  {plan.butceyeUygun ? "LİMİT İÇİNDE" : "LİMİT AŞILDI"}
                </strong>
              </div>
              <div className="metrik">
                <span className="etiket">Risk Durumu</span>
                <span
                  className={`rozet-durum bg-${plan.riskDurumu.toLowerCase()}`}
                >
                  {plan.riskDurumu}
                </span>
              </div>
            </div>

            <p className="plan-gerekce">{plan.gerekce}</p>
          </article>
        ))}
      </div>
    </section>
  );
}