// Vadideki nesnelerin biçimleri: çam, depo binası, kamyon, helikopter. Hepsi kodla çizilir, dosya indirilmez.
import { type RefObject } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const rastgele = (n: number) => { const s = Math.sin(n * 91.7) * 43758.5453; return s - Math.floor(s); };

/** Karlı çam: kat kat dallar, bir kısmının üstünde kar. Boyu yaklaşık 2,5 birim, tabanı y = 0. */
export const CAM = (() => {
  const p: number[] = [], renk: number[] = [], kar = new THREE.Color("#eef2f5"), dal = new THREE.Color(), govde = new THREE.Color("#4a3d33");
  const ucgen = (u: number[][], c: THREE.Color) => { for (const k of u) { p.push(...k); renk.push(c.r, c.g, c.b); } };
  for (let i = 0; i < 5; i++) {
    const [a, b] = [i, i + 1].map((k) => (k / 5) * Math.PI * 2), r = 0.07;
    ucgen([[Math.cos(a) * r, 0, Math.sin(a) * r], [0, 0.7, 0], [Math.cos(b) * r, 0, Math.sin(b) * r]], govde);
  }
  const KAT = 8, DAL = 11;
  for (let k = 0; k < KAT; k++) {
    const t = k / KAT, alt = 0.22 + t * 2, tepe = alt + 0.62 - t * 0.2, yari = 0.62 * (1 - t) ** 0.85 + 0.05;
    const uc = (i: number) => { // dal uçları içeri dışarı ve aşağı yukarı oynar
      const n = i % (DAL * 2), a = (n / (DAL * 2)) * Math.PI * 2 + k * 0.5, r = yari * (n % 2 ? 0.5 : 0.82 + rastgele(k * 40 + n) * 0.3);
      return [Math.cos(a) * r, alt + (n % 2 ? 0.14 : 0) + rastgele(k * 70 + n) * 0.07, Math.sin(a) * r];
    };
    for (let i = 0; i < DAL * 2; i++) {
      const s = rastgele(k * 100 + i);
      dal.set("#33483f").lerp(new THREE.Color("#1f2f2b"), rastgele(k * 31 + i));
      ucgen([[0, tepe, 0], uc(i + 1), uc(i)], s > 0.6 ? dal.clone().lerp(kar, 0.88) : dal);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(renk, 3));
  g.computeVertexNormals();
  return g;
})();

const kutu = (en: number, boy: number, derin: number, x: number, y: number, z: number) => new THREE.BoxGeometry(en, boy, derin).translate(x, y, z);

/** İki yana eğimli çatı. Sırtı x boyuncadır. */
function besikCati(en: number, yuk: number, derin: number, kalin: number) {
  const s = new THREE.Shape([new THREE.Vector2(-derin / 2, 0), new THREE.Vector2(0, yuk), new THREE.Vector2(derin / 2, 0), new THREE.Vector2(derin / 2, kalin), new THREE.Vector2(0, yuk + kalin), new THREE.Vector2(-derin / 2, kalin)]);
  return new THREE.ExtrudeGeometry(s, { depth: en, bevelEnabled: false }).translate(0, 0, -en / 2).rotateY(Math.PI / 2);
}
const ucgenDuvar = (en: number, yuk: number, derin: number) =>
  new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-derin / 2, 0), new THREE.Vector2(derin / 2, 0), new THREE.Vector2(0, yuk)]), { depth: en, bevelEnabled: false }).translate(0, 0, -en / 2).rotateY(Math.PI / 2);

const EN = 2.3, YUK = 0.95, DERIN = 1.5;
const DEPO_DUVAR = mergeGeometries([kutu(EN, YUK, DERIN, 0, 0, 0).toNonIndexed(), ucgenDuvar(EN, 0.38, DERIN).translate(0, YUK / 2, 0)].map((g) => { g.deleteAttribute("uv"); return g; }));
const DEPO_CATI = besikCati(EN + 0.22, 0.42, DERIN + 0.24, 0.13).translate(0, YUK / 2 - 0.02, 0);
/** Durum rengini taşıyan yüzeyler: saçak şeridi ve iki büyük kapı; yan duvarda da şerit var. */
const DEPO_RENKLI = mergeGeometries([
  kutu(EN + 0.05, 0.26, DERIN + 0.05, 0, YUK / 2 - 0.15, 0),
  kutu(0.82, 0.58, 0.06, -0.52, -YUK / 2 + 0.29, DERIN / 2 + 0.02), kutu(0.82, 0.58, 0.06, 0.52, -YUK / 2 + 0.29, DERIN / 2 + 0.02),
]);
const DEPO_KOYU = mergeGeometries([ // rampa ve kapı aralıkları
  kutu(EN + 0.1, 0.1, DERIN + 0.5, 0, -YUK / 2 - 0.04, 0.15),
  ...[-0.94, 0, 0.94].map((x) => kutu(0.06, 0.6, 0.09, x, -YUK / 2 + 0.3, DERIN / 2 + 0.03)),
]);

/** Duvarları gri, kapısı ve saçağı durum renginde depo. */
export function DepoBinasi({ renkli, secili, soluk }: { renkli: RefObject<THREE.MeshStandardMaterial | null>; secili: boolean; soluk: boolean }) {
  const s = { transparent: true, opacity: soluk ? 0.35 : 1 };
  return (
    <group rotation={[0, 0.3, 0]}>
      <mesh castShadow receiveShadow geometry={DEPO_DUVAR}><meshStandardMaterial color="#a7afb5" roughness={0.9} {...s} /></mesh>
      <mesh geometry={DEPO_KOYU}><meshStandardMaterial color="#4d565e" roughness={1} {...s} /></mesh>
      <mesh geometry={DEPO_RENKLI}><meshStandardMaterial ref={renkli} emissiveIntensity={secili ? 0.5 : 0.35} roughness={0.6} {...s} /></mesh>
      <mesh castShadow geometry={DEPO_CATI}><meshStandardMaterial color="#f5f7f8" roughness={0.95} {...s} /></mesh>
    </group>
  );
}

const tekerlek = (x: number, y: number, z: number, r: number) => new THREE.CylinderGeometry(r, r, 0.16, 14).rotateZ(Math.PI / 2).translate(x, y, z);
const KAMYON_GOVDE = mergeGeometries([
  kutu(0.8, 0.12, 2.3, 0, 0.42, 0), // şasi
  kutu(0.84, 0.3, 1.5, 0, 0.62, -0.42), // kasa
  kutu(0.8, 0.34, 0.55, 0, 0.62, 0.62), kutu(0.74, 0.3, 0.34, 0, 0.94, 0.55), // kabin
  kutu(0.64, 0.3, 0.36, 0, 0.6, 1.02), // kaput
]);
const KAMYON_BRANDA = mergeGeometries([new THREE.CylinderGeometry(0.43, 0.43, 1.46, 14, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).scale(1, 0.85, 1).translate(0, 0.94, -0.42), kutu(0.86, 0.2, 1.46, 0, 0.84, -0.42)]);
const KAMYON_KOYU = mergeGeometries([...[-0.36, 0.36].flatMap((x) => [0.82, -0.35, -0.82].map((z) => tekerlek(x, 0.25, z, 0.25))), kutu(0.66, 0.19, 0.03, 0, 0.97, 0.73), kutu(0.5, 0.16, 0.03, 0, 0.6, 1.21)]);
const KAMYON_KAR = mergeGeometries([kutu(0.5, 0.06, 1.4, 0, 1.31, -0.42), kutu(0.7, 0.05, 0.32, 0, 1.11, 0.55), kutu(0.58, 0.04, 0.32, 0, 0.77, 1.02)]);

/** Branda kasalı yük kamyonu; önü +z yönündedir, tekerlekleri y = 0'a basar. */
export function Kamyon() {
  return (
    <>
      <mesh castShadow geometry={KAMYON_GOVDE}><meshStandardMaterial color="#59614f" roughness={0.85} /></mesh>
      <mesh castShadow geometry={KAMYON_BRANDA}><meshStandardMaterial color="#757a66" roughness={1} /></mesh>
      <mesh castShadow geometry={KAMYON_KOYU}><meshStandardMaterial color="#23282c" roughness={0.7} /></mesh>
      <mesh geometry={KAMYON_KAR}><meshStandardMaterial color="#f3f6f8" roughness={1} /></mesh>
    </>
  );
}

const HELI_GOVDE = mergeGeometries([
  new THREE.CapsuleGeometry(0.46, 1.15, 6, 16).rotateX(Math.PI / 2).scale(1, 0.95, 1),
  new THREE.CapsuleGeometry(0.2, 0.75, 4, 10).rotateX(Math.PI / 2).translate(0, 0.46, -0.1), // motor
  new THREE.CylinderGeometry(0.21, 0.08, 1.9, 10).rotateX(Math.PI / 2).translate(0, 0.14, -1.75), // kuyruk
  kutu(0.07, 0.72, 0.34, 0, 0.42, -2.6), kutu(0.95, 0.05, 0.28, 0, 0.16, -2.4),
].map((g) => { g.deleteAttribute("uv"); return g; }));
const HELI_KOYU = mergeGeometries([
  new THREE.SphereGeometry(0.435, 16, 12).scale(1, 0.86, 1).translate(0, 0.09, 0.67), // cam
  kutu(0.96, 0.24, 0.5, 0, 0.12, -0.05), // yan pencere
  new THREE.CylinderGeometry(0.06, 0.06, 0.3, 8).translate(0, 0.74, 0),
  tekerlek(-0.44, -0.6, 0.35, 0.15), tekerlek(0.44, -0.6, 0.35, 0.15), tekerlek(0, -0.42, -1.5, 0.1),
  kutu(0.06, 0.3, 0.06, -0.38, -0.46, 0.35), kutu(0.06, 0.3, 0.06, 0.38, -0.46, 0.35),
]);
const HELI_PALA = mergeGeometries([kutu(4.4, 0.035, 0.15, 0, 0, 0), kutu(0.15, 0.035, 4.4, 0, 0, 0)]);

/** Genel maksat helikopteri; burnu +z yönündedir. Pala ayrı döner. */
export function HelikopterBicimi({ pervane }: { pervane: RefObject<THREE.Mesh | null> }) {
  return (
    <>
      <mesh castShadow geometry={HELI_GOVDE}><meshStandardMaterial color="#4f5a4c" roughness={0.75} /></mesh>
      <mesh geometry={HELI_KOYU}><meshStandardMaterial color="#1f272d" roughness={0.35} metalness={0.2} /></mesh>
      <mesh ref={pervane} castShadow position={[0, 0.9, 0]} geometry={HELI_PALA}><meshStandardMaterial color="#2b3237" /></mesh>
      <mesh position={[0, 0.9, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[2.2, 40]} /><meshBasicMaterial color="#39434a" transparent opacity={0.13} side={THREE.DoubleSide} depthWrite={false} /></mesh>
    </>
  );
}
