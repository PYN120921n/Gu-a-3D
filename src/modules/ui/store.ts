import { create } from "zustand";
import { CATEGORIAS_VISIBLES, type Categoria } from "@/modules/config";

/** Estado de la interfaz: buscador, filtros y ayuda. */
interface UiStore {
  consulta: string;
  /** El menú de resultados está desplegado. */
  abierto: boolean;
  /** Resultado resaltado con las flechas. */
  indice: number;
  filtros: Categoria[];
  ayuda: boolean;
  incluirProfesores: boolean;

  setConsulta: (q: string) => void;
  setAbierto: (a: boolean) => void;
  setIndice: (i: number) => void;
  alternarFiltro: (c: Categoria) => void;
  setAyuda: (a: boolean) => void;
  fijarIncluirProfesores: (v: boolean) => void;
}

export const useUi = create<UiStore>()((set) => ({
  consulta: "",
  abierto: false,
  indice: 0,
  filtros: [...CATEGORIAS_VISIBLES],
  ayuda: false,
  incluirProfesores: false,

  setConsulta: (consulta) => set({ consulta, indice: 0, abierto: consulta.trim().length > 0 }),
  setAbierto: (abierto) => set({ abierto }),
  setIndice: (indice) => set({ indice }),
  alternarFiltro: (c) =>
    set((s) => ({ filtros: s.filtros.includes(c) ? s.filtros.filter((x) => x !== c) : [...s.filtros, c], indice: 0 })),
  setAyuda: (ayuda) => set({ ayuda }),
  fijarIncluirProfesores: (v) =>
    set((s) => {
      const filtros = v ? (s.filtros.includes("profesor") ? s.filtros : [...s.filtros, "profesor" as Categoria]) : s.filtros.filter((c) => c !== "profesor");
      return { incluirProfesores: v, filtros };
    }),
}));
