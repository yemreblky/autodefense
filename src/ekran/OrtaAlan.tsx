import type { AktifFiltre } from "../App";
import type { GorevEtki, Gorunum } from "../tipler";

interface OrtaAlanProps {
  gorevEtkileri: GorevEtki[];
  gorevEkipHaritasi: Record<string, string>;
  aktifFiltre: AktifFiltre;
  onFiltreTemizle: () => void;
  gorunum: Gorunum;
  gorunumler: Gorunum[];
  onGorunumSec: (g: Gorunum) => void;
}

export function OrtaAlan({
  gorevEtkileri,
  gorevEkipHaritasi,
  aktifFiltre,
  onFiltreTemizle,
  gorunum,
  gorunumler,
  onGorunumSec,
}: OrtaAlanProps) {
  return (
    <section className="panel orta-alan">
      <div className="panel-baslik">
        <h2>Ön Hat Görev Etkisi (Arka Hat → Saha)</h2>
        <div className="orta-baslik-sag">
          {gorunumler.map((g) => (
            <button
              key={g}
              type="button"
              className="btn-sifirla"
              aria-pressed={g === gorunum}
              onClick={() => onGorunumSec(g)}
            >
              {g === "MUD" ? "Müdahalesiz" : `Plan ${g}`}
            </button>
          ))}
          {aktifFiltre && (
            <button
              type="button"
              className="btn-filtre-temizle"
              onClick={onFiltreTemizle}
            >
              {aktifFiltre.id} vurgulu ✕
            </button>
          )}
          <span className="ozet-sayi">{gorevEtkileri.length} Aktif Görev</span>
        </div>
      </div>

      <div className="gorev-listesi">
        {gorevEtkileri.map((gorev) => {
          const ekipId = gorevEkipHaritasi[gorev.id];

          const eslesiyor =
            aktifFiltre !== null &&
            ((aktifFiltre.tur === "DEPO" &&
              gorev.bagliIkmalId === aktifFiltre.id) ||
              (aktifFiltre.tur === "EKIP" && ekipId === aktifFiltre.id));

          const soluk = aktifFiltre !== null && !eslesiyor;

          return (
            <article
              key={gorev.id}
              className={`gorev-karti durum-${gorev.durum.toLowerCase()} ${
                eslesiyor ? "gorev-vurgulu" : ""
              } ${soluk ? "gorev-soluk" : ""}`}
            >
              <div className="gorev-ust">
                <div>
                  <span className="gorev-kod">{gorev.id}</span>
                  <h3>{gorev.ad}</h3>
                </div>
                <div className="gorev-rozetler">
                  <span className="rozet-oncelik">{gorev.oncelik}</span>
                  <span
                    className={`rozet-durum bg-${gorev.durum.toLowerCase()}`}
                  >
                    {gorev.durum}
                  </span>
                </div>
              </div>

              <p className="gorev-aciklama">
                {gorev.etki && <strong>{gorev.etki}: </strong>}
                {gorev.aciklama}
              </p>

              <div className="gorev-metrikler">
                <span
                  className={
                    aktifFiltre?.tur === "DEPO" &&
                    gorev.bagliIkmalId === aktifFiltre.id
                      ? "ekip-etiket"
                      : ""
                  }
                >
                  Kaynak: {gorev.bagliIkmalId}
                </span>
                {ekipId && <span className="ekip-etiket">{ekipId}</span>}
                <span>Gecikme: {gorev.gecikme}</span>
                <span>Kapsam: %{gorev.kapsamYuzde}</span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}