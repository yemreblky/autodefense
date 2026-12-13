import { memo, useEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { CameraControls, Line } from "@react-three/drei";
import * as THREE from "three";
import { Vadi, cigYeri, yukseklik } from "./Vadi.tsx";
import { riskRengi, riskYazisi, sebepYolu, type AgProps, type Baglanti, type Dugum } from "./ag-verisi.ts";

const SORUNSUZ = { MALZEME: "#3E7FA3", ONCUL: "#0E9F6E", EKIP: "#5B6B7B", HAVA: "#0B7F5A" };
const DALGA_MS = 260; // renk değişimi arka hattan ön hatta katman katman ilerler
const sakin = matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Değeri katman sırasına göre gecikmeli gösterir. */
function useDalga<T>(deger: T, derinlik: number): T {
  const [gorunen, setGorunen] = useState(deger);
  useEffect(() => {
    const z = setTimeout(() => setGorunen(deger), sakin ? 0 : derinlik * DALGA_MS);
    return () => clearTimeout(z);
  }, [deger, derinlik]);
  return gorunen;
}

const yaricap = (d: Dugum) => (d.tur === "DEPO" ? 0.95 : 0.8);

/** Yumuşak kenarlı ışık lekesi; gücü riskle artar. */
const HALE = (() => {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const x = c.getContext("2d")!, g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.35, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
})();

const Noron = memo(function Noron({ dugum, secili, soluk, onSec }: { dugum: Dugum; secili: boolean; soluk: boolean; onSec: AgProps["onSec"] }) {
  const d = useDalga(dugum, dugum.derinlik);
  const govde = useRef<THREE.MeshStandardMaterial>(null), hale = useRef<THREE.SpriteMaterial>(null), yay = useRef<THREE.MeshBasicMaterial>(null), yuz = useRef<THREE.Group>(null);
  const hedef = useMemo(() => new THREE.Color(riskRengi(d.risk)), [d.risk]);
  const r = yaricap(d);
  useFrame(({ camera }, dt) => {
    const k = sakin ? 1 : 1 - Math.exp(-dt * 6);
    for (const m of [govde.current, hale.current, yay.current]) m?.color.lerp(hedef, k);
    govde.current?.emissive.lerp(hedef, k);
    if (hale.current) hale.current.opacity += ((soluk ? 0 : d.risk * 0.5) - hale.current.opacity) * k;
    yuz.current?.quaternion.copy(camera.quaternion); // gösterge hep izleyiciye bakar
  });
  const sec = () => onSec(d.id);
  const ayak = d.konum[1] - yukseklik(d.konum[0], d.konum[2]); // nöronu yere bağlayan iğne
  return (
    <group position={d.konum}>
      {d.tur === "GOREV" && <mesh position={[0, -ayak / 2, 0]}><cylinderGeometry args={[0.035, 0.035, ayak, 6]} /><meshStandardMaterial color="#64748b" /></mesh>}
      <sprite scale={r * 6}><spriteMaterial ref={hale} map={HALE} transparent opacity={0} depthWrite={false} /></sprite>
      <mesh castShadow onClick={(e) => { e.stopPropagation(); sec(); }} rotation={[0, d.tur === "DEPO" ? 0.35 : 0.4, 0]}>
        {d.tur === "DEPO" ? <boxGeometry args={[r * 1.9, 1.15, r * 1.3]} /> : <icosahedronGeometry args={[r, 1]} />}
        <meshStandardMaterial ref={govde} flatShading emissiveIntensity={secili ? 0.45 : 0.3} roughness={0.45} metalness={0.15} transparent opacity={soluk ? 0.35 : 1} />
      </mesh>
      {d.tur === "DEPO" && ( // karlı çatı
        <mesh castShadow position={[0, 0.83, 0]} rotation={[0, 0.35, 0]} scale={[r * 1.5, 0.52, r * 1.06]}>
          <coneGeometry args={[1, 1, 4, 1, false, Math.PI / 4]} /><meshStandardMaterial color="#ffffff" flatShading transparent opacity={soluk ? 0.4 : 1} />
        </mesh>
      )}
      {d.tur === "GOREV" && ( // halka bir göstergedir: risk arttıkça dolar
        <group ref={yuz}>
          <mesh><ringGeometry args={[r * 1.42, r * 1.5, 56]} /><meshBasicMaterial color="#475569" transparent opacity={soluk ? 0.12 : 0.4} /></mesh>
          {d.risk > 0 && (
            <mesh position={[0, 0, 0.01]}>
              <ringGeometry args={[r * 1.36, r * 1.56, 56, 1, Math.PI / 2 - d.risk * Math.PI * 2, d.risk * Math.PI * 2]} />
              <meshBasicMaterial ref={yay} color={riskRengi(d.risk)} transparent opacity={soluk ? 0.2 : 1} />
            </mesh>
          )}
        </group>
      )}
    </group>
  );
});

type EtiketDugumleri = RefObject<Map<string, HTMLElement>>;

/** Yazılar 3B sahnede değil, üstündeki katmanda durur: hep okunur ve kameraya dönüktür. */
const Etiket = memo(function Etiket({ dugum, secili, soluk, onSec, yerler }: { dugum: Dugum; secili: boolean; soluk: boolean; onSec: AgProps["onSec"]; yerler: EtiketDugumleri }) {
  const d = useDalga(dugum, dugum.derinlik);
  const yon = d.tur === "DEPO" ? "ust" : d.hat === "INSAN" ? "sol" : "sag";
  return (
    <button ref={(e) => { if (e) yerler.current.set(d.id, e); else yerler.current.delete(d.id); }} className={`etiket ${yon}`}
      style={{ zIndex: d.derinlik, "--risk": riskRengi(d.risk), "--yazi": riskYazisi(d.risk) } as CSSProperties} data-soluk={soluk} data-secili={secili} onClick={() => onSec(d.id)}>
      <b>{d.ad}</b><span key={d.metrik}>{d.metrik}</span>
    </button>
  );
});

function EtiketKonumu({ dugumler, yerler }: { dugumler: Dugum[]; yerler: EtiketDugumleri }) {
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, size }) => {
    for (const d of dugumler) {
      const k = d.yolKapali && yerler.current.get("YOL:" + d.id);
      if (k) {
        const [x, y, z] = cigYeri(d.konum);
        v.set(x - (Math.abs(d.konum[0]) < 3 ? 4.5 : 0), y + (Math.abs(d.konum[0]) < 3 ? 4.2 : 6.6), z).project(camera);
        k.style.transform = `translate(-50%, -100%) translate(${((v.x + 1) * size.width) / 2}px, ${((1 - v.y) * size.height) / 2}px)`;
      }
      const e = yerler.current.get(d.id);
      if (!e) continue;
      // Yazı yolların üstüne binmesin: depoda üstte, görevde dış yanda durur
      const depo = d.tur === "DEPO", sol = d.hat === "INSAN";
      v.set(d.konum[0] + (depo ? 0 : sol ? -1.6 : 1.6), d.konum[1] + (depo ? 1.5 : 0), d.konum[2]).project(camera);
      e.style.visibility = v.z < 1 ? "visible" : "hidden"; // kameranın arkasında kalan gizlenir
      e.style.transform = `translate(${depo ? "-50%, -100%" : sol ? "-100%, -50%" : "0, -50%"}) translate(${((v.x + 1) * size.width) / 2}px, ${((1 - v.y) * size.height) / 2}px)`;
    }
  });
  return null;
}

function Helikopter({ egri }: { egri: THREE.QuadraticBezierCurve3 }) {
  const g = useRef<THREE.Group>(null), pervane = useRef<THREE.Mesh>(null), t = useRef(sakin ? 0.6 : 0);
  useFrame((_, dt) => {
    if (!sakin) t.current = (t.current + dt * 0.22) % 1;
    const k = 1 - (1 - t.current) ** 1.6; // depoya yaklaşırken yavaşlar
    egri.getPoint(k, g.current!.position);
    const y = egri.getTangent(k);
    g.current!.rotation.y = Math.atan2(y.x, y.z);
    if (pervane.current && !sakin) pervane.current.rotation.y += dt * 22;
  });
  return (
    <group ref={g} scale={1.15}>
      <mesh castShadow scale={[0.42, 0.42, 0.75]}><sphereGeometry args={[1, 12, 10]} /><meshStandardMaterial color="#0B7F5A" flatShading /></mesh>
      <mesh castShadow position={[0, 0.1, -1.1]}><boxGeometry args={[0.14, 0.16, 1.3]} /><meshStandardMaterial color="#0B7F5A" /></mesh>
      <mesh ref={pervane} position={[0, 0.55, 0]}><boxGeometry args={[2.9, 0.04, 0.16]} /><meshStandardMaterial color="#27343f" /></mesh>
    </group>
  );
}

const YUKARI = new THREE.Vector3(0, 1, 0);

const Yol = memo(function Yol({ bag, a, b, soluk }: { bag: Baglanti; a: Dugum | null; b: Dugum; soluk: boolean }) {
  const v = useDalga(bag, b.derinlik);
  const darbe = useRef<THREE.Mesh>(null), zaman = useRef(Math.random());
  const egri = useMemo(() => {
    const son = new THREE.Vector3(...b.konum);
    if (!a) { // helikopter yolu: kapalı karayolundan ayrı, depoya yukarıdan iner
      const [x, y, z] = cigYeri(b.konum); // kapalı geçidin üstünden aşar
      return new THREE.QuadraticBezierCurve3(new THREE.Vector3(x + 2, y + 5, z - 14), new THREE.Vector3(x + 1, y + 5, z + 4), son.clone().add(new THREE.Vector3(1.5, 0.5, 0)));
    }
    const bas = new THREE.Vector3(...a.konum), yon = son.clone().sub(bas).normalize();
    bas.addScaledVector(yon, yaricap(a) * 1.3); son.addScaledVector(yon, -yaricap(b) * 1.7);
    const orta = bas.clone().lerp(son, 0.5);
    if (bag.tur === "EKIP") orta.y += 3;
    return new THREE.QuadraticBezierCurve3(bas, orta, son);
  }, [a, b, bag.tur]);
  const noktalar = useMemo(() => egri.getPoints(bag.tur === "EKIP" || bag.tur === "HAVA" ? 28 : 1), [egri, bag.tur]);
  const ok = useMemo(() => ({ yer: egri.getPoint(1), don: new THREE.Quaternion().setFromUnitVectors(YUKARI, egri.getTangent(1)) }), [egri]);
  // Sorun taşıyan yol, kaynağın riskinden hedefin riskine geçişli boyanır
  const [bas, son] = v.aktif && a ? [riskRengi(a.risk), riskRengi(b.risk)] : [SORUNSUZ[v.tur], SORUNSUZ[v.tur]];
  const renkler = useMemo(() => {
    const x = new THREE.Color(bas), y = new THREE.Color(son);
    return noktalar.map((_, i) => x.clone().lerp(y, i / (noktalar.length - 1)));
  }, [bas, son, noktalar]);
  const belirgin = v.aktif || v.tur === "HAVA";
  useFrame((_, dt) => {
    if (!darbe.current) return;
    zaman.current = (zaman.current + dt * (belirgin ? 0.55 : 0.22)) % 1;
    egri.getPoint(zaman.current, darbe.current.position);
  });
  return (
    <group>
      <Line points={noktalar} vertexColors={renkler} lineWidth={v.tur === "HAVA" ? 4 : belirgin ? 3.5 : 1.4} transparent
        opacity={soluk ? 0.08 : belirgin ? 1 : 0.5} dashed={v.tur === "EKIP"} dashSize={0.45} gapSize={0.35} depthWrite={false} />
      {(v.tur === "ONCUL" || v.tur === "HAVA") && (
        <mesh position={ok.yer} quaternion={ok.don}>
          <coneGeometry args={[0.2, 0.55, 8]} /><meshBasicMaterial color={son} transparent opacity={soluk ? 0.1 : belirgin ? 1 : 0.7} />
        </mesh>
      )}
      {v.tur === "HAVA" && <Helikopter egri={egri} />}
      {!sakin && !soluk && v.tur !== "EKIP" && v.tur !== "HAVA" && (
        <mesh ref={darbe}><sphereGeometry args={[belirgin ? 0.16 : 0.09, 8, 8]} /><meshBasicMaterial color={son} /></mesh>
      )}
    </group>
  );
});

function Kamera({ ag, secili }: Pick<AgProps, "ag" | "secili">) {
  const k = useRef<CameraControls>(null);
  const oran = useThree((s) => s.size.width / s.size.height), en = useThree((s) => s.size.width);
  const d = ag.dugumler.find((x) => x.id === secili);
  const [x, y, z] = d?.konum ?? [0, 0, 0];
  const var_ = !!d;
  useEffect(() => {
    const uzak = Math.max(1, 1.78 / oran, 975 / en); // dar ekranda ağ ve sabit boydaki etiketler taşmasın diye geri çekilir
    if (var_) k.current?.setLookAt(x * 0.8 + 1.5, y + 3.5, z + 11, x + 1.5, y, z, !sakin);
    else k.current?.setLookAt(0, 9 * uzak, 32 * uzak, 0, 2.6, 0, !sakin);
  }, [var_, x, y, z, oran, en]);
  return <CameraControls ref={k} makeDefault smoothTime={0.32} minAzimuthAngle={-0.45} maxAzimuthAngle={0.45} minPolarAngle={0.9} maxPolarAngle={1.5}
    mouseButtons={{ left: 1, middle: 0, right: 0, wheel: 0 }} touches={{ one: 64, two: 0, three: 0 }} />;
}

export function Ag3B({ ag, secili, onSec }: AgProps) {
  const dugum = useMemo(() => new Map(ag.dugumler.map((d) => [d.id, d])), [ag]);
  const yol = useMemo(() => (secili ? sebepYolu(ag, secili) : null), [ag, secili]);
  // Seçim varken yalnız sebep yolu ve seçilenin beklettikleri parlak kalır
  const parlak = (b: Baglanti) => !yol || yol.has(b.id) || (b.aktif && b.kaynak === secili) || b.tur === "HAVA";
  const canli = useMemo(() => {
    if (!yol) return null;
    const s = new Set([secili!]);
    for (const b of ag.baglantilar) if (yol.has(b.id) || (b.aktif && b.kaynak === secili)) { s.add(b.kaynak); s.add(b.hedef); }
    return s;
  }, [ag, yol, secili]);
  const yerler = useRef(new Map<string, HTMLElement>());
  const depolar = useMemo(() => ag.dugumler.filter((d) => d.tur === "DEPO"), [ag]);
  return (
    <>
    <Canvas flat shadows="percentage" dpr={[1, 1.5]} camera={{ fov: 42, position: [0, 9, 32] }} onPointerMissed={() => onSec(null)}>
      <Vadi depolar={depolar} />
      {ag.baglantilar.map((b) => <Yol key={b.id} bag={b} a={dugum.get(b.kaynak) ?? null} b={dugum.get(b.hedef)!} soluk={!parlak(b)} />)}
      {ag.dugumler.map((d) => <Noron key={d.id} dugum={d} secili={d.id === secili} soluk={!!canli && !canli.has(d.id)} onSec={onSec} />)}
      <Kamera ag={ag} secili={secili} />
      <EtiketKonumu dugumler={ag.dugumler} yerler={yerler} />
    </Canvas>
    <div className="etiketler">
      {depolar.filter((d) => d.yolKapali).map((d) => <span key={d.id} className="kapali" ref={(e) => { if (e) yerler.current.set("YOL:" + d.id, e); else yerler.current.delete("YOL:" + d.id); }}>{Math.abs(d.konum[0]) < 3 ? "Geçit kapalı" : "Yol kapalı"}</span>)}
      {ag.dugumler.map((d) => <Etiket key={d.id} dugum={d} secili={d.id === secili} soluk={!!canli && !canli.has(d.id)} onSec={onSec} yerler={yerler} />)}
    </div>
    </>
  );
}
