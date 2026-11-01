import { test, expect } from '@playwright/test';

const FRONTEND = 'http://127.0.0.1:5500';

// =============================================
// TEST 1: Formulario - flujo positivo
// =============================================
test('Formulario: agendar cita correctamente', async ({ page }) => {
  await page.goto(`${FRONTEND}/index.html`);

  await page.fill('#nombre', 'Laura');
  await page.fill('#apellido', 'Gómez');
  await page.fill('#correo', 'laura@gmail.com');
  await page.fill('#telefono', '3001234567');
  await page.selectOption('#procedimiento', { index: 1 });

  await page.click('#btnEnviar');

  await expect(page.locator('#mensaje-general'))
    .toContainText('exitosamente', { timeout: 6000 });
});

// =============================================
// TEST 2: Login admin - credenciales correctas
// =============================================
test('Login admin: acceso con credenciales correctas', async ({ page }) => {
  await page.goto(`${FRONTEND}/admin/login.html`);

  await page.fill('#inputUsuario', 'johana');
  await page.fill('#inputPassword', 'armonica2026');
  await page.click('#btnLogin');

  await expect(page).toHaveURL(/admin\/index\.html/, { timeout: 6000 });
});

// =============================================
// TEST 3: Login admin - credenciales incorrectas
// =============================================
test('Login admin: error con credenciales incorrectas', async ({ page }) => {
  await page.goto(`${FRONTEND}/admin/login.html`);

  await page.fill('#inputUsuario', 'admin');
  await page.fill('#inputPassword', 'claveincorrecta');
  await page.click('#btnLogin');

  await expect(page.locator('#error-login'))
    .toBeVisible({ timeout: 5000 });
});
// =============================================
// TEST 4A: Nombre vacío
// =============================================
test('Validación: nombre vacío muestra error', async ({ page }) => {
  await page.goto(`${FRONTEND}/index.html`);

  await page.fill('#apellido', 'Gómez');
  await page.fill('#correo', 'laura@gmail.com');
  await page.fill('#telefono', '3001234567');
  await page.selectOption('#procedimiento', { index: 1 });
  await page.click('#btnEnviar');

  await expect(page.locator('#error-nombre'))
    .toHaveText('El nombre es obligatorio');
});

// =============================================
// TEST 4B: Correo sin @
// =============================================
test('Validación: correo sin @ muestra error', async ({ page }) => {
  await page.goto(`${FRONTEND}/index.html`);

  await page.fill('#nombre', 'Laura');
  await page.fill('#apellido', 'Gómez');
  await page.fill('#correo', 'lauragmail.com');
  await page.fill('#telefono', '3001234567');
  await page.selectOption('#procedimiento', { index: 1 });
  await page.click('#btnEnviar');

  await expect(page.locator('#error-correo'))
    .toHaveText('El formato del correo no es válido');
});

// =============================================
// TEST 4C: Correo sin dominio
// =============================================
test('Validación: correo sin dominio muestra error', async ({ page }) => {
  await page.goto(`${FRONTEND}/index.html`);

  await page.fill('#nombre', 'Laura');
  await page.fill('#apellido', 'Gómez');
  await page.fill('#correo', 'laura@');
  await page.fill('#telefono', '3001234567');
  await page.selectOption('#procedimiento', { index: 1 });
  await page.click('#btnEnviar');

  await expect(page.locator('#error-correo'))
    .toHaveText('El formato del correo no es válido');
});

// =============================================
// TEST 4D: Teléfono muy corto
// =============================================
test('Validación: teléfono corto muestra error', async ({ page }) => {
  await page.goto(`${FRONTEND}/index.html`);

  await page.fill('#nombre', 'Laura');
  await page.fill('#apellido', 'Gómez');
  await page.fill('#correo', 'laura@gmail.com');
  await page.fill('#telefono', '6374');
  await page.selectOption('#procedimiento', { index: 1 });
  await page.click('#btnEnviar');

  await expect(page.locator('#error-telefono'))
    .toHaveText('El teléfono solo puede contener entre 7 y 15 dígitos');
});

// =============================================
// TEST 4E: Teléfono con letras
// =============================================
test('Validación: teléfono con letras muestra error', async ({ page }) => {
  await page.goto(`${FRONTEND}/index.html`);

  await page.fill('#nombre', 'Laura');
  await page.fill('#apellido', 'Gómez');
  await page.fill('#correo', 'laura@gmail.com');
  await page.fill('#telefono', 'abcdefg');
  await page.selectOption('#procedimiento', { index: 1 });
  await page.click('#btnEnviar');

  await expect(page.locator('#error-telefono'))
    .toHaveText('El teléfono solo puede contener entre 7 y 15 dígitos');
});

// =============================================
// TEST 4F: Sin procedimiento
// =============================================
test('Validación: sin procedimiento muestra error', async ({ page }) => {
  await page.goto(`${FRONTEND}/index.html`);

  await page.fill('#nombre', 'Laura');
  await page.fill('#apellido', 'Gómez');
  await page.fill('#correo', 'laura@gmail.com');
  await page.fill('#telefono', '3001234567');
  await page.click('#btnEnviar');

  await expect(page.locator('#error-procedimiento'))
    .toHaveText('Selecciona un procedimiento');
});