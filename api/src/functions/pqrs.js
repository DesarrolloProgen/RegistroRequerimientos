const { app } = require("@azure/functions");
const progen = require("../progen");

// Campos que acepta la API de PROGEN. El cuerpo es estricto: cualquier otro responde 400.
const CAMPOS = [
  "codigoApp",
  "categoria",
  "tipoCliente",
  "tipoIdentificacion",
  "numeroIdentificacion",
  "clienteNombre",
  "clienteCorreo",
  "clienteTelefono",
  "departamento",
  "ciudad",
  "direccion",
  "linea",
  "detalle",
  "aceptaPolitica",
  "lineaComercial",
  "equipo",
  "numeroSerie",
  "fechaCompra",
  "puntoVenta",
  "mayorista",
  "clienteFinalNombre",
  "clienteFinalDocumento",
  "clienteFinalCorreo",
];

const sinCache = { "Cache-Control": "no-store" };

function respuesta(status, jsonBody) {
  return { status, jsonBody, headers: sinCache };
}

/* ------------------------------ GET /api/pqrs/catalogo ------------------------------- */

app.http("pqrsCatalogo", {
  methods: ["GET"],
  authLevel: "anonymous",
  route: "pqrs/catalogo",
  handler: async (request, context) => {
    try {
      return respuesta(200, await progen.catalogo());
    } catch (err) {
      context.error(err.message);
      return respuesta(502, {
        message: "No fue posible cargar las listas del formulario. Intente más tarde.",
      });
    }
  },
});

/* ---------------------------------- POST /api/pqrs ----------------------------------- */

app.http("pqrsRadicar", {
  methods: ["POST"],
  authLevel: "anonymous",
  route: "pqrs",
  handler: async (request, context) => {
    let entrada;
    try {
      entrada = await request.json();
    } catch {
      entrada = null;
    }
    if (!entrada || typeof entrada !== "object" || Array.isArray(entrada)) {
      return respuesta(400, { message: "Solicitud inválida.", details: [] });
    }

    // Solo los campos conocidos; los vacíos se omiten (la API no acepta cadenas vacías).
    const pqrs = {};
    for (const campo of CAMPOS) {
      let valor = entrada[campo];
      if (typeof valor === "string") valor = valor.trim();
      if (valor !== undefined && valor !== null && valor !== "") {
        pqrs[campo] = valor;
      }
    }
    if (!/^[A-Za-z0-9_-]{1,40}$/.test(pqrs.codigoApp || "")) {
      return respuesta(400, {
        message: "Código de envío inválido. Recargue la página.",
        details: [],
      });
    }

    let r;
    try {
      r = await progen.llamar("", { method: "POST", body: pqrs });
    } catch (err) {
      context.error(err.message);
      return respuesta(504, {
        message:
          "No obtuvimos respuesta del sistema de radicación. Intente de nuevo; su solicitud no se duplicará.",
      });
    }

    // 201: creada. 200: ya existía con ese codigoApp (no se duplica).
    if ((r.status === 201 || r.status === 200) && r.datos && r.datos.numero) {
      return respuesta(r.status, {
        numero: r.datos.numero,
        estado: r.datos.estado,
        fechaCreacion: r.datos.fechaCreacion,
        claveAdjuntos: progen.claveAdjuntos(r.datos.numero),
      });
    }

    if (r.status === 400) {
      const datos = r.datos || {};
      const details = Array.isArray(datos.details) ? datos.details : [];
      const catalogoCambio = [datos.message, ...details.map((d) => d.message)].some(
        (m) => typeof m === "string" && m.includes("no es una opción válida"),
      );
      if (catalogoCambio) progen.invalidarCatalogo();
      return respuesta(400, {
        message: datos.message || "Datos inválidos.",
        details,
        catalogoCambio,
      });
    }

    context.error(`PROGEN rechazó la radicación: ${r.status}`);
    if (r.status === 429) {
      return respuesta(429, {
        message: "Hay demasiadas solicitudes en este momento. Espere un minuto e intente de nuevo.",
      });
    }
    return respuesta(503, {
      message: "El servicio de radicación no está disponible en este momento. Intente más tarde.",
    });
  },
});

/* ------------------------- POST /api/pqrs/{numero}/adjuntos -------------------------- */
// El navegador envía el archivo en binario: Content-Type = tipo del archivo,
// X-Nombre-Archivo = nombre (URI-encoded) y X-Clave-Adjuntos = clave devuelta al radicar.

app.http("pqrsAdjuntos", {
  methods: ["POST"],
  authLevel: "anonymous",
  route: "pqrs/{numero}/adjuntos",
  handler: async (request, context) => {
    const numero = request.params.numero;
    if (!progen.claveValida(numero, request.headers.get("x-clave-adjuntos"))) {
      return respuesta(403, { message: "No autorizado para adjuntar a esta solicitud." });
    }

    let nombre = "";
    try {
      nombre = decodeURIComponent(request.headers.get("x-nombre-archivo") || "");
    } catch {
      nombre = "";
    }
    const tipoContenido = (request.headers.get("content-type") || "")
      .split(";")[0]
      .trim();
    const buffer = Buffer.from(await request.arrayBuffer());
    if (!nombre || !tipoContenido || buffer.length === 0) {
      return respuesta(400, { message: "Archivo inválido o vacío." });
    }

    try {
      const r = await progen.subirAdjunto(numero, { nombre, tipoContenido, buffer });
      if (r.ok) return respuesta(200, r.adjunto);
      context.warn(`Adjunto rechazado para ${numero}: ${r.status}`);
      return respuesta(r.status, { message: r.message });
    } catch (err) {
      context.error(err.message);
      return respuesta(504, { message: "No fue posible adjuntar el archivo." });
    }
  },
});
