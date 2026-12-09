/* ------------------------------------------------------------------------------------- */
/*                 Cliente de la API de PQRS de PROGEN Conecta (solo servidor)           */
/* ------------------------------------------------------------------------------------- */
// El token vive únicamente en la variable de entorno PROGEN_PQRS_TOKEN.
// Nunca se envía al navegador ni se escribe en los logs.

const crypto = require("node:crypto");

const TIMEOUT_MS = 10_000;
const ESPERAS_MS = [2000, 4000]; // espera exponencial entre reintentos
// Caché del catálogo (PROGEN pide 5 a 15 min). En local se puede bajar a 0 con PQRS_CATALOGO_CACHE_MINUTOS.
const minutosCache = Number(process.env.PQRS_CATALOGO_CACHE_MINUTOS);
const CACHE_CATALOGO_MS =
  (Number.isFinite(minutosCache) && minutosCache >= 0 ? minutosCache : 10) * 60_000;

function config() {
  const url = process.env.PROGEN_API_URL;
  const token = process.env.PROGEN_PQRS_TOKEN;
  if (!url || !token) {
    throw new Error("Faltan las variables PROGEN_API_URL o PROGEN_PQRS_TOKEN");
  }
  return { base: url.replace(/\/+$/, "") + "/api/v1/externo/pqrs", token };
}

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Llama a la API. Reintenta los 429, los 5xx (excepto 503: integración no
// habilitada) y los timeouts. Devuelve { status, datos }.
async function llamar(ruta, { method = "GET", body } = {}) {
  const { base, token } = config();
  const headers = { "X-Integracion-Token": token };
  if (body !== undefined) headers["Content-Type"] = "application/json";

  for (let intento = 0; ; intento++) {
    const puedeReintentar = intento < ESPERAS_MS.length;
    let respuesta;
    try {
      respuesta = await fetch(base + ruta, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (err) {
      if (puedeReintentar) {
        await esperar(ESPERAS_MS[intento]);
        continue;
      }
      throw new Error(`PROGEN ${method} ${ruta || "/"}: sin respuesta (${err.name})`);
    }

    const reintentable =
      respuesta.status === 429 ||
      (respuesta.status >= 500 && respuesta.status !== 503);
    if (reintentable && puedeReintentar) {
      await esperar(ESPERAS_MS[intento]);
      continue;
    }

    const texto = await respuesta.text();
    let datos = null;
    try {
      datos = texto ? JSON.parse(texto) : null;
    } catch {
      // Si llega HTML (p. ej. el frontend del portal), PROGEN_API_URL no apunta a la API.
      throw new Error(
        `PROGEN ${method} ${ruta || "/"}: respuesta ${respuesta.status} no es JSON ` +
          `(${respuesta.headers.get("content-type") || "sin content-type"}). Revise PROGEN_API_URL.`,
      );
    }
    return { status: respuesta.status, datos };
  }
}

/* ---------------------------------- Catálogo ----------------------------------------- */

let cache = { datos: null, hasta: 0 };

async function catalogo() {
  if (cache.datos && Date.now() < cache.hasta) return cache.datos;
  try {
    const { status, datos } = await llamar("/catalogo");
    if (status !== 200 || !datos || !datos.opciones) {
      throw new Error(`Catálogo: respuesta inválida (${status})`);
    }
    cache = { datos, hasta: Date.now() + CACHE_CATALOGO_MS };
  } catch (err) {
    // Si falla, se usa la última copia disponible.
    if (!cache.datos) throw err;
  }
  return cache.datos;
}

function invalidarCatalogo() {
  cache.hasta = 0;
}

/* ------------------------------ Clave de adjuntos ------------------------------------ */
// Firma el número de radicado para que solo quien radicó la PQRS desde esta web
// pueda adjuntarle archivos a través de nuestro backend.

function claveAdjuntos(numero) {
  return crypto
    .createHmac("sha256", config().token)
    .update("adjuntos:" + numero)
    .digest("base64url");
}

function claveValida(numero, clave) {
  const esperada = Buffer.from(claveAdjuntos(numero));
  const recibida = Buffer.from(String(clave || ""));
  return (
    esperada.length === recibida.length &&
    crypto.timingSafeEqual(esperada, recibida)
  );
}

/* ---------------------------------- Adjuntos ----------------------------------------- */

// Sube un archivo en los 3 pasos: pedir enlace, PUT a S3 y confirmar.
// Devuelve { ok: true, adjunto } o { ok: false, status, message }.
async function subirAdjunto(numero, { nombre, tipoContenido, buffer }) {
  const rutaAdjuntos = `/${encodeURIComponent(numero)}/adjuntos`;

  for (let intento = 1; ; intento++) {
    // Paso 1. Pedir el enlace de subida
    const paso1 = await llamar(rutaAdjuntos, {
      method: "POST",
      body: { nombre, tipoContenido, tamano: buffer.length },
    });
    if (paso1.status !== 201) return fallo(paso1, 1);
    const { adjuntoId, url, encabezados } = paso1.datos;

    // Paso 2. Subir el archivo a S3 (sin el token de integración)
    let paso2;
    try {
      paso2 = await fetch(url, {
        method: "PUT",
        headers: encabezados,
        body: buffer,
        signal: AbortSignal.timeout(60_000),
      });
    } catch (err) {
      paso2 = { ok: false, status: 504 };
    }
    if (!paso2.ok) {
      if (intento < 2) continue;
      return { ok: false, status: 502, message: "No fue posible subir el archivo." };
    }

    // Paso 3. Confirmar. Un 409 aquí puede significar que S3 aún no lo registra.
    const rutaConfirmar = `${rutaAdjuntos}/${encodeURIComponent(adjuntoId)}/confirmar`;
    let paso3 = await llamar(rutaConfirmar, { method: "POST" });
    if (paso3.status === 409) {
      await esperar(ESPERAS_MS[0]);
      paso3 = await llamar(rutaConfirmar, { method: "POST" });
    }
    if (paso3.status === 200) return { ok: true, adjunto: paso3.datos };
    // 400: el archivo no coincide con lo declarado; se repite desde el paso 1.
    if (paso3.status === 400 && intento < 2) continue;
    return fallo(paso3, 3);
  }
}

const MENSAJES_ADJUNTOS = {
  400: "El tipo o el tamaño del archivo no está permitido.",
  404: "La solicitud no existe.",
  409: "El caso está cerrado, venció el plazo para adjuntar o se alcanzó el máximo de archivos.",
};

function fallo({ status, datos }, paso) {
  return {
    ok: false,
    status: MENSAJES_ADJUNTOS[status] ? status : 502,
    message:
      (datos && datos.message) ||
      MENSAJES_ADJUNTOS[status] ||
      `No fue posible adjuntar el archivo (paso ${paso}: ${status}).`,
  };
}

module.exports = {
  llamar,
  catalogo,
  invalidarCatalogo,
  claveAdjuntos,
  claveValida,
  subirAdjunto,
};
