import type { MotorPlan } from "../tipler";

interface AltPlanAlaniProps {
  planlar: MotorPlan[];
  mudahalesizMaliyet: string;
  sinirliArama: boolean;
}

export function AltPlanAlani({ planlar, mudahalesizMaliyet, sinirliArama }: AltPlanAlaniProps) {
  return (
    <section className="panel alt-plan-alani">
      <div className="panel-baslik">
        <h2>Alternatif Aksiyon Planları Karşılaştırması</h2>
        <span>Müdahale edilmezse: <strong>{mudahalesizMaliyet}</strong></span>
      </div>

      <div className="plan-izgara">
        {planlar.map((plan) => (
          <article
            key={plan.kod}
            className={`plan-karti ${plan.oneriMetni ? "plan-onerilen" : ""}`}
          >
            <div className="plan-ust">
              <h3>{plan.ad}</h3>
              {plan.oneriMetni && (
                <span className="rozet-oneri">{plan.oneriMetni}</span>
              )}
            </div>

            <div className="plan-metrikler">
              <div className="metrik">
                <span className="etiket">Toplam Finansal Etki</span>
                <strong>{plan.maliyet}</strong>
              </div>
              <div className="metrik">
                <span className="etiket">Stratejik Koruma</span>
                <strong>{plan.stratejikKoruma}</strong>
              </div>
              <div className="metrik">
                <span className="etiket">Toplam Gecikme</span>
                <strong>{plan.toplamGecikme}</strong>
              </div>
              <div className="metrik">
                <span className="etiket">Kaynak Kaydırma</span>
                <strong>{plan.kaydirma}</strong>
              </div>
              <div className="metrik">
                <span className="etiket">Ek Harcama Limiti</span>
                <strong
                  className={plan.butceMetni === "LİMİT AŞILDI" ? "yazi-kirmizi" : "yazi-yesil"}
                >
                  {plan.butceMetni}
                </strong>
              </div>
              <div className="metrik">
                <span className="etiket">Risk Durumu</span>
                <span
                  className={`rozet-durum bg-${plan.riskDurumu.toLowerCase()}`}
                >
                  {plan.riskMetni}
                </span>
              </div>
            </div>

            <div className="plan-gerekce">
              {plan.gerekce.map((cumle) => (
                <p
                  key={cumle}
                  className={cumle.startsWith("Uyarı:") ? "yazi-kirmizi" : ""}
                >
                  {cumle}
                </p>
              ))}
            </div>
          </article>
        ))}
      </div>
      {sinirliArama && (
        <p className="not">Seçenek çok olduğu için sınırlı arama yapıldı; sonuç en iyi olmayabilir.</p>
      )}
    </section>
  );
}