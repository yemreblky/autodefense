// Uzun analizleri arka planda çalıştırır, ekran donmaz.
import { belirsizlik, vakit } from "../../motor/analiz.ts";
import kurallar from "../../veriler/kurallar.json";

self.onmessage = ({ data: d }) => {
  self.postMessage(d.tur === "VAKIT" ? vakit(d.veri, kurallar, d.girdi) : belirsizlik(d.veri, kurallar, d.girdi, d.hub, d.enAz, d.enCok));
};
