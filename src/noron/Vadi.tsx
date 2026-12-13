// Kar geçidi: ağın altındaki vadi, depolara gelen yollar ve kapanan yoldaki çığ. Yalnızca görüntüdür.
import { memo, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { KATMAN, type Dugum } from "./ag-verisi.ts";

const yumusak = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const karis = (a: number, b: number, t: number) => a + (b - a) * t;
const karma = (x: number, z: number) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
function gurultu(x: number, z: number) {
  const i = Math.floor(x), j = Math.floor(z), u = yumusak(0, 1, x - i), v = yumusak(0, 1, z - j);
  return karis(karis(karma(i, j), karma(i + 1, j), u), karis(karma(i, j + 1), karma(i + 1, j + 1), u), v);
}
const sirt = (x: number, z: number) => 1 - Math.abs(gurultu(x, z) * 2 - 1);

const GECIT_X = 9;
/** Noktanın vadi tabanının ne kadar dışında kaldığı. Taban arkada daralıp geçide dönüşür. */
function yamac(x: number, z: number) {
  const b = yumusak(-17, -34, z);
  return Math.max(0, Math.abs(x - GECIT_X * b) - karis(19.5, 3.2, b));
}
export function yukseklik(x: number, z: number) {
  const taban = z > -10 ? KATMAN.y((z + 10) / 4) - 1.7 : KATMAN.y(0) - 1.7 - (z + 10) * 0.15;
  const d = yamac(x, z);
  // Yan vadiler: öteki depoların yolları buradan gelir, bu yüzden dağ orada alçalır
  const yanVadi = karis(0.12, 1, yumusak(1.5, 8, Math.abs(z + 13.5)));
  const dag = Math.min(d * 0.95, 13 + sirt(x * 0.05, z * 0.05) * 9) * (0.45 + 0.75 * sirt(x * 0.11 + 4, z * 0.11) + 0.22 * sirt(x * 0.31, z * 0.31)) * yanVadi;
  const depoDuzlugu = 0.85 * (1 - yumusak(-9, -6, z));
  return taban + depoDuzlugu + dag + (gurultu(x * 0.22, z * 0.22) - 0.5) * 0.7 * yumusak(-8, -4, z) + (gurultu(x * 0.5 + 9, z * 0.5) - 0.5) * Math.min(1, d) * 1.2;
}

const KAR = new THREE.Color("#f3f2ee"), GOLGE = new THREE.Color("#d9e3ec"), KAYA = new THREE.Color("#8796a5");

/** Kara hafif eş yükselti çizgileri ekler; harita hissi verir. */
function esYukselti(s: { vertexShader: string; fragmentShader: string }) {
  s.vertexShader = "varying float vYuk;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vYuk = position.y;");
  s.fragmentShader = "varying float vYuk;\n" + s.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
    { float h = vYuk * .9; float c = 1. - min(abs(fract(h - .5) - .5) / fwidth(h), 1.); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .55, .66), c * .28); }`);
}

function Zemin() {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(150, 120, 230, 190).rotateX(-Math.PI / 2).translate(0, 0, -36);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, yukseklik(p.getX(i), p.getZ(i)));
    g.computeVertexNormals();
    const n = g.attributes.normal, renk = new Float32Array(p.count * 3), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), dik = yumusak(0.66, 0.42, n.getY(i)) * Math.min(1, yamac(x, z) / 3);
      c.copy(KAR).lerp(GOLGE, gurultu(x * 0.09, z * 0.09) * 0.55).lerp(KAYA, dik * 0.8).toArray(renk, i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(renk, 3));
    return g;
  }, []);
  return <mesh geometry={geo} receiveShadow castShadow><meshStandardMaterial vertexColors roughness={0.95} onBeforeCompile={esYukselti} /></mesh>;
}

/** Yamaç eteklerine serpilmiş karlı çamlar. */
function Camlar() {
  const ref = useRef<THREE.InstancedMesh>(null), kar = useRef<THREE.InstancedMesh>(null);
  const yerler = useMemo(() => {
    const y: [number, number, number][] = [];
    for (let i = 0; i < 1400 && y.length < 190; i++) {
      const x = karma(i, 1) * 84 - 42, z = karma(i, 2) * 52 - 42, d = yamac(x, z);
      if (d > 0.8 && d < 9 && Math.abs(z + 13.5) > 3 && gurultu(x * 0.2, z * 0.2) > 0.42) y.push([x, z, 0.7 + karma(i, 3) * 0.8]);
    }
    return y;
  }, []);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    yerler.forEach(([x, z, b], i) => {
      const y = yukseklik(x, z);
      ref.current!.setMatrixAt(i, m.makeScale(b, b, b).setPosition(x, y + 0.8 * b, z));
      kar.current!.setMatrixAt(i, m.makeScale(b, b, b).setPosition(x, y + 1.35 * b, z));
    });
    ref.current!.instanceMatrix.needsUpdate = kar.current!.instanceMatrix.needsUpdate = true;
  }, [yerler]);
  return (
    <>
      <instancedMesh ref={ref} args={[undefined, undefined, yerler.length]} castShadow frustumCulled={false}><coneGeometry args={[0.5, 1.8, 6]} /><meshStandardMaterial color="#5c7280" flatShading /></instancedMesh>
      <instancedMesh ref={kar} args={[undefined, undefined, yerler.length]} frustumCulled={false}><coneGeometry args={[0.27, 0.85, 6]} /><meshStandardMaterial color="#f4f6f7" flatShading /></instancedMesh>
    </>
  );
}

const v3 = (x: number, z: number) => new THREE.Vector3(x, 0, z);
/** Ortadaki depoya geçitten, yandakilere yan vadilerden gelinir. */
function yolEgrisi([x, , z]: Dugum["konum"]) {
  return new THREE.CatmullRomCurve3(Math.abs(x) < 3
    ? [v3(GECIT_X + 2, -62), v3(GECIT_X, -42), v3(GECIT_X - 0.5, -28), v3(GECIT_X - 3, -18), v3(x + 1.2, z - 1.5)]
    : [v3(Math.sign(x) * 46, -15), v3(Math.sign(x) * 30, -13.5), v3(x + Math.sign(x) * 4, -13), v3(x, z - 1)]);
}
/** Kapanan yolun çığ noktası; etiketi de buraya konur. */
export function cigYeri(konum: Dugum["konum"]): [number, number, number] {
  const [x, z] = Math.abs(konum[0]) < 3 ? [GECIT_X - 0.9, -25] : [konum[0] + Math.sign(konum[0]) * 5, -13];
  return [x, yukseklik(x, z), z];
}

const Yol = memo(function Yol({ depo }: { depo: Dugum }) {
  const geo = useMemo(() => {
    const n = 70, e = yolEgrisi(depo.konum), p: number[] = [], ix: number[] = [], yan = new THREE.Vector3(), t = new THREE.Vector3(), o = new THREE.Vector3();
    for (let i = 0; i <= n; i++) {
      e.getPoint(i / n, o); e.getTangent(i / n, t); yan.set(-t.z, 0, t.x).normalize().multiplyScalar(0.6);
      for (const s of [-1, 1]) { const x = o.x + yan.x * s, z = o.z + yan.z * s; p.push(x, Math.max(yukseklik(x, z), yukseklik(o.x, o.z)) + 0.12, z); }
      if (i < n) ix.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals();
    return g;
  }, [depo.konum]);
  return <mesh geometry={geo} receiveShadow><meshStandardMaterial color="#8d9aa7" roughness={1} side={THREE.DoubleSide} /></mesh>;
});

/** Yolu kapatan kar yığını ve arkasında kalan konvoy. */
const Cig = memo(function Cig({ depo }: { depo: Dugum }) {
  const yer = cigYeri(depo.konum), gecit = Math.abs(depo.konum[0]) < 3;
  return (
    <group position={yer}>
      {Array.from({ length: 13 }, (_, i) => {
        const r = 0.45 + karma(i, 7) * 0.6;
        return <mesh key={i} castShadow receiveShadow position={[(karma(i, 8) - 0.5) * 5.4, r * 0.35, (karma(i, 9) - 0.5) * 2.6]} rotation={[i, i * 2, 0]}><icosahedronGeometry args={[r, 1]} /><meshStandardMaterial color="#ffffff" flatShading roughness={0.9} /></mesh>;
      })}
      {gecit && [0, 1, 2].map((i) => { // konvoy yolun üstünde, çığın arkasında
        const x = 0.4 + i * 0.12, z = -3.4 - i * 3.2, y = yukseklik(yer[0] + x, yer[2] + z) - yer[1];
        return (
          <group key={i} position={[x, y + 0.8, z]} scale={1.45}>
            <mesh castShadow><boxGeometry args={[0.85, 0.8, 1.2]} /><meshStandardMaterial color="#4b5a4a" /></mesh>
            <mesh castShadow position={[0, -0.1, 0.85]}><boxGeometry args={[0.8, 0.6, 0.5]} /><meshStandardMaterial color="#36424f" /></mesh>
          </group>
        );
      })}
    </group>
  );
});

export const Vadi = memo(function Vadi({ depolar }: { depolar: Dugum[] }) {
  return (
    <>
      <color attach="background" args={["#dfe8ef"]} />
      <fog attach="fog" args={["#e6edf2", 48, 125]} />
      <hemisphereLight args={["#eef5fb", "#cbd7e2", 1.85]} />
      <directionalLight castShadow color="#fff0da" intensity={1.7} position={[-22, 42, 14]} shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.06}>
        <orthographicCamera attach="shadow-camera" args={[-46, 46, 40, -40, 1, 120]} />
      </directionalLight>
      <Zemin /><Camlar />
      {depolar.map((d) => <Yol key={d.id} depo={d} />)}
      {depolar.filter((d) => d.yolKapali).map((d) => <Cig key={d.id} depo={d} />)}
    </>
  );
});
