import type { Sahne, VeriAdi } from "../motor-baglantisi";
import { VERILER } from "../motor-baglantisi";

interface SahneSeciciProps {
  secim: VeriAdi;
  onVeriSec: (v: VeriAdi) => void;
  sahneler: Sahne[];
  aktif: string | null; // seçili sahne; "" başlangıç, null elle değiştirilmiş
  onSahneSec: (s: Sahne | null) => void;
}

export function SahneSecici({ secim, onVeriSec, sahneler, aktif, onSahneSec }: SahneSeciciProps) {
  return (
    <section className="panel sahne-secici">
      <div className="sahne-grubu">
        {(Object.keys(VERILER) as VeriAdi[]).map((v) => (
          <button key={v} type="button" className="btn-sifirla" aria-pressed={v === secim} onClick={() => onVeriSec(v)}>
            {VERILER[v].ad}
          </button>
        ))}
      </div>
      <div className="sahne-grubu">
        <button type="button" className="btn-sifirla" aria-pressed={aktif === ""} onClick={() => onSahneSec(null)}>
          Başlangıç krizi
        </button>
        {sahneler.map((s) => (
          <button key={s.id} type="button" className="btn-sifirla" aria-pressed={aktif === s.id} onClick={() => onSahneSec(s)}>
            <small>{s.id}</small> {s.name}
          </button>
        ))}
      </div>
    </section>
  );
}
