"use client";

import { useEffect, useMemo, useState } from "react";
import type { Texture } from "three";
import type { Arbol, Indices } from "@/modules/datos";
import { clicSuelo } from "./entrada";
import { GROSOR_MESA, MARGEN_MESA, crearPlaca, crearSombra, crearSuelo } from "../texturas";

/** Mesa de la maqueta: suelo procedural, borde, placa frontal y sombra. */
export function Maqueta({ idx, arboles, caminosUrl }: { idx: Indices; arboles: readonly Arbol[]; caminosUrl: string }) {
  const [suelo, setSuelo] = useState<Texture | null>(null);
  const W = idx.mapaAncho;
  const H = idx.mapaAlto;
  const M = MARGEN_MESA;
  const G = GROSOR_MESA;

  useEffect(() => {
    let cancelado = false;
    (async () => {
      // La placa usa Lato: esperar a que cargue la fuente evita que salga con la de respaldo.
      await document.fonts?.load("700 46px Lato").catch(() => undefined);
      const t = await crearSuelo({ edificios: idx.edificios, arboles, caminosUrl });
      if (cancelado) t.dispose();
      else setSuelo(t);
    })();
    return () => {
      cancelado = true;
    };
  }, [idx, arboles, caminosUrl]);

  const placa = useMemo(() => crearPlaca("INSTITUTO TECNOLÓGICO SUPERIOR DE MOTUL · MAQUETA ESQUEMÁTICA 3D"), []);
  const sombra = useMemo(() => crearSombra(), []);
  const alturaPlaca = G * 0.8;

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[W / 2, 0.05, H / 2]} onClick={clicSuelo}>
        <planeGeometry args={[W, H]} />
        <meshBasicMaterial map={suelo ?? undefined} color={suelo ? "#ffffff" : "#7EA864"} />
      </mesh>

      {/* mesa: cara superior verde (borde visible), lados oscuros */}
      <mesh position={[W / 2, -G / 2, H / 2]}>
        <boxGeometry args={[W + 2 * M, G, H + 2 * M]} />
        <meshLambertMaterial attach="material-0" color="#3C4650" />
        <meshLambertMaterial attach="material-1" color="#3C4650" />
        <meshLambertMaterial attach="material-2" color="#628E54" />
        <meshLambertMaterial attach="material-3" color="#2A3138" />
        <meshLambertMaterial attach="material-4" color="#3C4650" />
        <meshLambertMaterial attach="material-5" color="#3C4650" />
      </mesh>

      <lineLoop position={[0, 0.3, 0]}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[new Float32Array([-M, 0, -M, W + M, 0, -M, W + M, 0, H + M, -M, 0, H + M]), 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#E3B04B" />
      </lineLoop>

      <mesh position={[W / 2, -G / 2, H + M + 0.2]}>
        <planeGeometry args={[alturaPlaca * (1600 / 120), alturaPlaca]} />
        <meshBasicMaterial map={placa} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[W / 2, -G - 1.5, H / 2]}>
        <planeGeometry args={[W * 1.5, H * 1.9]} />
        <meshBasicMaterial map={sombra} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}
