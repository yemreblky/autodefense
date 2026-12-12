import type { MotorEskalasyon } from "../tipler";

interface UstBantProps {
  senaryoAdi: string;
  eskalasyon: MotorEskalasyon;
}

export function UstBant({ senaryoAdi, eskalasyon }: UstBantProps) {
  const seviyeSinifi = `bant-${eskalasyon.seviye.toLowerCase()}`;

  return (
    <header className={`ust-bant ${seviyeSinifi}`}>
      <div className="ust-bant-sol">
        <span className="rozet-seviye">{eskalasyon.rozet}</span>
        <div>
          <h1>AUTODEFENSE — {eskalasyon.baslik}</h1>
          <p className="alt-bilgi">
            {senaryoAdi} • {eskalasyon.gerekce}
          </p>
        </div>
      </div>

      <div className="ust-bant-sag">
        <div className="bilgi-kutu bilgi-kisa">
          <span className="etiket">ETKİLENEN GÖREV</span>
          <strong>{eskalasyon.etkilenenGecisi}</strong>
        </div>
        <div className="bilgi-kutu bilgi-kisa">
          <span className="etiket">KRİZ → PLAN</span>
          <strong>{eskalasyon.seviyeGecisi}</strong>
        </div>
        <div className="bilgi-kutu">
          <span className="etiket">ONAY MAKAMI</span>
          <strong>{eskalasyon.onayMakami}</strong>
        </div>
        <div className="bilgi-kutu">
          <span className="etiket">MÜDAHALE SLA</span>
          <strong>{eskalasyon.sla}</strong>
        </div>
      </div>
    </header>
  );
}