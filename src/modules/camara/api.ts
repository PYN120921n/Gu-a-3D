import type { ComandoCamara } from "@/modules/escena/seleccion";

export type VistaNombre = "general" | "aerea" | "perfil";

/** Puente entre el estado de la aplicación (Zustand) y el controlador de cámara dentro del Canvas. */
export interface ControladorCamara {
  ejecutar(comando: ComandoCamara, conPanel: boolean): void;
  vista(nombre: VistaNombre): void;
  /** cuenta > 0 aleja, < 0 acerca (igual que la rueda). */
  zoom(cuenta: number): void;
  /** Activa o desactiva el giro automático. */
  auto(activo: boolean): void;
}

export const camaraApi: { actual: ControladorCamara | null } = { actual: null };
