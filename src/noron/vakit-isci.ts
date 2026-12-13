// Rapordaki son karar saatini arka planda bulur.
import { vakit } from "../../motor/analiz.ts";
import sunum from "../../veriler/senaryo-3-sunum.json";
import kurallar from "../../veriler/kurallar.json";

self.onmessage = ({ data: girdi }) => self.postMessage(vakit(sunum, kurallar, girdi, false).sonKararSaati);
