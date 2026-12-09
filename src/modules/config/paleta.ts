/** Paleta heredada de la versión 2D de Poncho (Config.pde). Fuente única de color. */
export const PALETA = {
  tinta: "#1B303A",
  tinta2: "#263E4A",
  turquesa: "#1A9791",
  coral: "#EB684F",
  oro: "#E3B04B",
  oroVivo: "#FFB420",
  papel: "#F7F4EB",
  gris: "#697777",
  grisClaro: "#C3D3CF",
} as const;

export type NombreColor = keyof typeof PALETA;

/** Color de una zona/espacio por tipo (vista interior). Desconocido → gris azulado. */
const COLOR_TIPO: Readonly<Record<string, string>> = {
  Aula: "#6FA3DE",
  Laboratorio: "#6CC596",
  Cómputo: "#3FC3D1",
  Oficina: "#E9BE5C",
  Sala: "#EE9F62",
  Sanitarios: "#A9B4C0",
  Servicio: "#C9A98A",
  Auditorio: "#A98BDB",
  Taller: "#DF8479",
  Biblioteca: "#77BDB3",
  Cubículos: "#E8D68A",
};

export const COLOR_TIPO_DESCONOCIDO = "#BFC7CF";

export function colorTipo(tipo: string): string {
  return COLOR_TIPO[tipo] ?? COLOR_TIPO_DESCONOCIDO;
}

export const TIPOS_ESPACIO_CONOCIDOS: readonly string[] = Object.keys(COLOR_TIPO);
