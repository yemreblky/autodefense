// Motoru arka planda çalıştırır; çubuk oynarken harita takılmaz.
import { hesapla } from "../../motor/referans-motor.ts";
import sunum from "../../veriler/senaryo-3-sunum.json";
import kurallar from "../../veriler/kurallar.json";

self.onmessage = ({ data: girdi }) => {
  try { self.postMessage({ girdi, sonuc: hesapla(sunum, kurallar, girdi) }); }
  catch (e) { self.postMessage({ girdi, hata: String(e) }); }
};
