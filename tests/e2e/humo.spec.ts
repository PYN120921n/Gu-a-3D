import { expect, test } from "@playwright/test";

// Con E2E_CON_BASE=1 se espera una base Supabase sembrada (CI y entorno local completo).
const conBase = process.env.E2E_CON_BASE === "1";

test("el inicio muestra la identidad del proyecto", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: /Guía interactiva 3D del ITS Motul/ })).toBeVisible();
  await expect(page.getByText("Sprint 1 · Cimientos")).toBeVisible();
  await expect(page.getByAltText(/Poncho/)).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page.getByText("#1B303A")).toBeVisible();
});

test("el tablero de estado refleja la conexión a Supabase", async ({ page }) => {
  await page.goto("/");
  if (conBase) {
    await expect(page.getByText("Conectado a Supabase")).toBeVisible();
    await expect(page.getByText("Edificios", { exact: true })).toBeVisible();
    await expect(page.getByText("20 filas · 19 de ejemplo")).toBeVisible();
    await expect(page.getByText(/234 nodos · 290 aristas · 178 árboles/)).toBeVisible();
  } else {
    await expect(page.getByText("Sin conexión a Supabase")).toBeVisible();
  }
});

test("el inglés vive en /en y se puede volver al español", async ({ page }) => {
  await page.goto("/en");
  await expect(page.getByRole("heading", { level: 1, name: /ITS Motul 3D Interactive Guide/ })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.getByRole("link", { name: "Español" }).click();
  await expect(page).toHaveURL(/127\.0\.0\.1:\d+\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
});

test("/api/salud responde sin exponer secretos", async ({ request }) => {
  const r = await request.get("/api/salud");
  expect(r.ok()).toBe(true);
  expect(r.headers()["cache-control"]).toBe("no-store");
  const cuerpo = await r.json();
  expect(cuerpo).toMatchObject({ ok: true, app: "guia-3d-itsm" });
  expect(JSON.stringify(cuerpo)).not.toMatch(/service_role|eyJ/);
});

test("sin desbordamiento horizontal en pantallas pequeñas", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  const ancho = await page.evaluate(() => ({ cont: document.documentElement.scrollWidth, vista: window.innerWidth }));
  expect(ancho.cont).toBeLessThanOrEqual(ancho.vista);
});
