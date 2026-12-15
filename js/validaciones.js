/* ------------------------------------------------------------------------------------- */
/*                                       VARIABLES                                       */
/* ------------------------------------------------------------------------------------- */
const form = document.forms[0];
const nombre = document.getElementById("nombre");
const correo = document.getElementById("correo");
const ID = document.getElementById("ID");
const NID = document.getElementById("NID");
const departamento = document.getElementById("Departamento");
const municipio = document.getElementById("municipio");
const direccion = document.getElementById("direccion");
const c_requerimiento = document.getElementById("categoria_requerimiento");
const equipos = document.getElementById("Equipos");
const serial = document.getElementById("serial");
const detalle_requerimiento = document.getElementById("detalle_requerimiento");
const tipo_cliente = document.getElementById("t_cliente");
const fecha_compra = document.getElementById("fecha_compra");
const telefono = document.getElementById("telefono");
const politica = document.getElementById("politica");
const buttonSubmit = document.getElementById("boton");
const punto_venta = document.getElementById("punto_venta");
const pais = document.getElementById("pais");
const linea = document.getElementById("linea");
const linea_comercial = document.getElementById("linea_comercial");
const nombre_cliente_final = document.getElementById("nombre_cliente_final");
const documento_cliente_final = document.getElementById("documento_cliente_final");
const correo_cliente_final = document.getElementById("correo_cliente_final");
const mayorista = document.getElementById("mayorista");
const ciudad_exterior = document.getElementById("ciudad_exterior");

const mayoristasPorDepartamento = [
  { mayorista: "Agomark", departamentos: ["Tolima"] },
  { mayorista: "Agroinfesa", departamentos: ["Bogotá D.C.", "Cundinamarca"] },
  {
    mayorista: "Agrointegral Andina S.A.",
    departamentos: [
      "Amazonas",
      "Bogotá D.C.",
      "Boyacá",
      "Cundinamarca",
      "Nariño",
      "Putumayo",
      "Valle del Cauca",
    ],
  },
  {
    mayorista: "Casagro S.A.S.",
    departamentos: [
      "Caldas",
      "Quindío",
      "Risalda",
    ],
  },
  { mayorista: "Agromark", departamentos: ["Huila"] },
  { mayorista: "Alma G SAS / Globalagro", departamentos: ["Caquetá", "Meta"] },
  { mayorista: "Argoz SAS", departamentos: ["Córdoba", "Sucre"] },
  { mayorista: "Arkatec SAS", departamentos: ["Boyacá"] },
  { mayorista: "Cadefihuila", departamentos: ["Huila"] },
  { mayorista: "Cafenorte", departamentos: ["Valle del Cauca"] },
  {
    mayorista: "Coacosta",
    departamentos: ["Atlántico", "Bolívar", "Cesar", "La Guajira", "Magdalena"],
  },
  { mayorista: "Coagrohuila", departamentos: ["Huila"] },
  { mayorista: "Codegar", departamentos: ["Risaralda"] },
  { mayorista: "Comité de Cafeteros de Caldas", departamentos: ["Caldas"] },
  { mayorista: "Comité de Cafeteros del Quindío", departamentos: ["Quindío"] },
  { mayorista: "Coocentral", departamentos: ["Huila"] },
  {
    mayorista: "Cooperativa de Caficultores de Risaralda",
    departamentos: ["Risaralda"],
  },
  { mayorista: "Cosechar", departamentos: ["Casanare"] },
  { mayorista: "Fumiagro", departamentos: ["Tolima"] },
  { mayorista: "Fumigadoras del Oriente", departamentos: ["Meta"] },
  {
    mayorista: "Grupo Mi Corral",
    departamentos: ["Atlántico", "Bolívar", "Cesar", "La Guajira", "Magdalena"],
  },
  {
    mayorista: "MP Galagro SAS",
    departamentos: ["Antioquia", "Boyacá", "Chocó", "Córdoba", "Sucre"],
  },
  { mayorista: "Multiagro", departamentos: ["Cauca"] },
  {
    mayorista: "PROGEN - Directo",
    departamentos: ["Chocó", "Guainía", "Guaviare", "Meta", "Vaupés"],
  },
  { mayorista: "Sagrinco SAS", departamentos: ["Antioquia"] },
  {
    mayorista: "Superagro",
    departamentos: [
      "Arauca",
      "Bolívar",
      "Boyacá",
      "Cesar",
      "Norte de Santander",
      "Santander",
    ],
  },
  { mayorista: "Vitagro", departamentos: ["Bogotá D.C.", "Cundinamarca"] },
];
// Respuesta de GET /formulario de Conecta (sin el token): listas, límites de adjuntos, departamentos y países
let catalogo = null;

/* ------------------------------------------------------------------------------------- */
/*                                       VALIDACIONES                                    */
/* ------------------------------------------------------------------------------------- */

function validar_email(email) {
  var regex = /^([a-zA-Z0-9_\.\-])+\@(([a-zA-Z0-9\-])+\.)+([a-zA-Z0-9]{2,4})+$/;
  return regex.test(email) ? true : false;
}

const PLACEHOLDER_SELECT = "Selecciona una opción";

function sinSeleccion(select) {
  return select.value == PLACEHOLDER_SELECT || select.value == "" || select.value == null;
}

function esTaller() {
  return tipo_cliente.value === "Taller de Servicio Autorizado";
}

function esInternacionalCliente() {
  return regionCliente() === "exterior";
}

function esReclamo() {
  return c_requerimiento.value == "Reclamo / Producto No Conforme";
}

/*
  Reglas del formulario en el orden en que aparecen los campos. Cada una dice qué campo
  se marca, si aplica (aplica) y si está bien (ok). "Siguiente" revisa sólo las del paso
  actual (pasos.js); el envío las revisa todas.
*/
function reglas() {
  return [
    {
      campo: tipo_cliente,
      ok: () => !sinSeleccion(tipo_cliente),
      mensaje: "Seleccione el tipo de cliente",
    },
    {
      campo: nombre,
      ok: () => nombre.value.trim() != "",
      mensaje: "Escriba su nombre completo",
    },
    {
      campo: correo,
      ok: () => validar_email(correo.value.trim()),
      mensaje: "El correo es incorrecto. Se necesita la siguiente estructura: example@example.com",
    },
    {
      campo: telefono,
      ok: () => /^(?=.{7,20}$)\+?[0-9 ()\-]+$/.test(telefono.value.trim()),
      mensaje:
        "Ingrese un teléfono válido (de 7 a 20 caracteres: números, espacios, paréntesis, guion y un + inicial)",
    },
    {
      campo: ID,
      ok: () => !sinSeleccion(ID),
      mensaje: "Seleccione un tipo de identificación",
    },
    {
      campo: NID,
      ok: () => /^[A-Za-z0-9.\-]{3,20}$/.test(NID.value.trim()),
      mensaje:
        "Ingrese un número de identificación válido (de 3 a 20 caracteres: letras, números, punto y guion)",
    },
    {
      campo: nombre_cliente_final,
      aplica: esTaller,
      ok: () => nombre_cliente_final.value.trim() != "",
      mensaje: "Escriba el nombre del cliente final",
    },
    {
      campo: documento_cliente_final,
      aplica: esTaller,
      ok: () => documento_cliente_final.value.trim() != "",
      mensaje: "Escriba el número de documento del cliente final",
    },
    {
      campo: correo_cliente_final,
      aplica: esTaller,
      ok: () => validar_email(correo_cliente_final.value.trim()),
      mensaje: "El correo del cliente final es incorrecto",
    },
    {
      campo: departamento,
      aplica: () => !esInternacionalCliente(),
      ok: () => !sinSeleccion(departamento),
      mensaje: regionCliente() === "mexico" ? "Seleccione un estado" : "Seleccione un departamento",
    },
    {
      campo: pais,
      aplica: esInternacionalCliente,
      ok: () => !sinSeleccion(pais),
      mensaje: "Seleccione un país",
    },
    {
      campo: municipio,
      aplica: () => !esInternacionalCliente(),
      ok: () => !sinSeleccion(municipio),
      mensaje: "Seleccione un municipio",
    },
    {
      campo: ciudad_exterior,
      aplica: esInternacionalCliente,
      ok: () => ciudad_exterior.value.trim() != "",
      mensaje: "Escriba la ciudad",
    },
    {
      campo: mayorista,
      aplica: () => tipo_cliente.value === "Distribuidor Autorizado" && !sinSeleccion(departamento),
      ok: () => !sinSeleccion(mayorista),
      mensaje: "Seleccione un mayorista",
    },
    {
      campo: direccion,
      ok: () => direccion.value.trim() != "",
      mensaje: "Escriba una dirección",
    },
    {
      campo: c_requerimiento,
      ok: () => !sinSeleccion(c_requerimiento),
      mensaje: "Seleccione la categoría del requerimiento",
    },
    {
      campo: linea_comercial,
      aplica: () =>
        !sinSeleccion(c_requerimiento) && !esReclamo() && c_requerimiento.value != "Felicitación",
      ok: () => !sinSeleccion(linea_comercial),
      mensaje: "Seleccione la línea comercial",
    },
    {
      campo: equipos,
      aplica: esReclamo,
      ok: () => !sinSeleccion(equipos),
      mensaje: "Seleccione el producto que genera el reclamo",
    },
    {
      campo: fecha_compra,
      aplica: esReclamo,
      ok: () => fecha_compra.value >= "2000-01-01" && fecha_compra.value <= fechaHoy(),
      mensaje: "Seleccione la fecha de compra (entre el 01/01/2000 y hoy)",
    },
    {
      campo: punto_venta,
      aplica: esReclamo,
      ok: () => punto_venta.value.trim() != "",
      mensaje: "Escriba el almacén o punto de venta donde adquirió el equipo",
    },
    {
      campo: detalle_requerimiento,
      ok: () => {
        const largo = detalle_requerimiento.value.trim().length;
        return largo >= 10 && largo <= 4000;
      },
      mensaje: "Escriba el detalle de su requerimiento (entre 10 y 4.000 caracteres)",
    },
    {
      campo: politica,
      ok: () => politica.checked,
      mensaje: "Debe aceptar la Política de Protección de Datos para radicar su solicitud",
    },
  ];
}

/** Primera regla que no se cumple; con `filtro`, sólo entre las reglas que lo pasan. */
function primerProblema(filtro) {
  return (
    reglas().find(
      (regla) => (!regla.aplica || regla.aplica()) && (!filtro || filtro(regla)) && !regla.ok(),
    ) || null
  );
}

/* Al enviar: todo el formulario. Muestra el error en el modal, marca el campo y va a su paso. */
function validaciones() {
  const problema = primerProblema();
  if (!problema) return true;
  mostrarError(problema.mensaje);
  marcarError(problema.campo, problema.mensaje);
  const paso = pasoDeCampo(problema.campo);
  if (paso >= 0 && paso !== pasoIndice) irAPaso(paso, false);
  return false;
}

/* Archivos adjuntos: límites del catálogo */

function validarArchivos(archivos) {
  const limites = catalogo && catalogo.adjuntos;
  if (!limites || archivos.length === 0) return true;
  const megas = (limites.tamanoMaximoBytes / 1048576).toLocaleString("es-CO");

  if (archivos.length > limites.maximoPorPqrs) {
    mostrarError(
      "Puede adjuntar máximo " + limites.maximoPorPqrs + " archivos",
    );
    return false;
  }
  for (const archivo of archivos) {
    if (!limites.tiposPermitidos.includes(archivo.type)) {
      mostrarError(
        "El tipo del archivo " + escaparHtml(archivo.name) + " no está permitido",
      );
      return false;
    }
    if (archivo.size === 0 || archivo.size > limites.tamanoMaximoBytes) {
      mostrarError(
        "El archivo " +
          escaparHtml(archivo.name) +
          " está vacío o supera el tamaño máximo de " +
          megas +
          " MB",
      );
      return false;
    }
  }
  return true;
}

/* ------------------------------------------------------------------------------------- */
/*                                       MENSAJES                                        */
/* ------------------------------------------------------------------------------------- */

// Color del encabezado del modal: "exito", "error" o "cargando" (styles/styles.css)
function estadoMensaje(estado) {
  document.getElementById("headermensaje").className =
    "modal-header modal-estado modal-estado--" + estado;
}

function mostrarError(mensaje) {
  estadoMensaje("error");
  document.getElementById("titulomensaje").innerHTML = "Revise su solicitud";
  document.getElementById("mensaje").innerHTML = mensaje;
}

function escaparHtml(texto) {
  const div = document.createElement("div");
  div.textContent = texto;
  return div.innerHTML;
}

// Fecha local en formato AAAA-MM-DD
function fechaHoy() {
  return new Date().toLocaleDateString("en-CA");
}

/* Errores de la API junto a cada campo */

function marcarError(elemento, mensaje) {
  elemento.classList.add("is-invalid");
  elemento.setAttribute("aria-invalid", "true");
  const feedback = document.createElement("div");
  feedback.className = "invalid-feedback";
  feedback.textContent = mensaje;
  elemento.parentNode.appendChild(feedback);
  elemento.addEventListener("input", limpiarError, { once: true });
  elemento.addEventListener("change", limpiarError, { once: true });
}

function limpiarError(event) {
  const elemento = event.target;
  elemento.classList.remove("is-invalid");
  elemento.removeAttribute("aria-invalid");
  elemento.parentNode
    .querySelectorAll(".invalid-feedback")
    .forEach((feedback) => feedback.remove());
}

function limpiarErrores() {
  form.querySelectorAll(".is-invalid").forEach((elemento) => {
    elemento.classList.remove("is-invalid");
    elemento.removeAttribute("aria-invalid");
  });
  form.querySelectorAll(".invalid-feedback").forEach((feedback) => {
    feedback.remove();
  });
}

/* ------------------------------------------------------------------------------------- */
/*                                 FUNCIONES ONCHANGE                                    */
/* ------------------------------------------------------------------------------------- */

function ticketOnchange(sel) {
  divGarantia = document.getElementById("divLineaComercial");
  divLineaComercial = document.getElementById("seccion_garantia");
  divArchivos = document.getElementById("archivos");

  let info = "<span>" + sel.value + ": </span>";
  descripcionCategoria = {
    Petición:
      "La petición es una solicitud para que se realicen algún tipo de acción o simplemente solicitar cierta información.",
    Queja:
      "Es la inconformidad sobre algún proceso administrativo o comercial, área de la organización o persona.",
    Reclamo:
      "Inconformidad ocasionado por fallas en el Producto o la mala prestación de un servicio.",
    Solicitud:
      "Propuesta o recomendación del cliente para mejorar el servicio o producto.",
    Felicitación:
      "Comunicación positiva frente a los productos y/o servicios ofrecidos, también por la atención brindada por un colaborador.",
  };
  if (sel.value == "Reclamo / Producto No Conforme") {
    divGarantia.style.display = "none";
    divArchivos.style.display = "";
    divLineaComercial.style.display = "";
    info += descripcionCategoria["Reclamo"];
    document.getElementById("helpCategoria").innerHTML = info;
  } else if (sel.value == "Felicitación") {
    divLineaComercial.style.display = "none";
    divArchivos.style.display = "none";
    divGarantia.style.display = "none";
    info += descripcionCategoria[sel.value];
    document.getElementById("helpCategoria").innerHTML = info;
  } else if (sel.value == "Queja") {
    divGarantia.style.display = "";
    divLineaComercial.style.display = "none";
    divArchivos.style.display = "";
    info += descripcionCategoria[sel.value];
    document.getElementById("helpCategoria").innerHTML = info;
  } else {
    divLineaComercial.style.display = "none";
    divArchivos.style.display = "none";
    divGarantia.style.display = "";
    info += descripcionCategoria[sel.value];
    document.getElementById("helpCategoria").innerHTML = info;
  }
  document.getElementsByClassName("helpCategoria")[0].style.display = "";
}

function equipoOnchange(seleccion) {
  divSerial = document.getElementById("serialEquipo");
  if (seleccion.value == "Accesorios" || seleccion.value == "Repuestos") {
    divSerial.style.display = "none";
  } else {
    divSerial.style.display = "";
  }
}

function cargando(texto = "Cargando...") {
  estadoMensaje("cargando");
  document.getElementById("titulomensaje").innerHTML = "Enviando";
  document.getElementById("mensaje").innerHTML =
    '<div class="mensaje-cargando"><span class="giro" aria-hidden="true"></span><span>' +
    escaparHtml(texto) +
    "</span></div>";
}

/* ------------------------------------------------------------------------------------- */
/*                         REGIÓN DEL CLIENTE: DEPARTAMENTO Y MUNICIPIO                  */
/* ------------------------------------------------------------------------------------- */

/*
  Tierragro es de México: radica con pais "México", el estado en `departamento` y los
  documentos de ese país. Mercados Internacionales manda el país en `departamento` y usa
  documentos del exterior. Ninguno de los dos usa los documentos de Colombia del catálogo.
  Las listas llegan en GET /formulario (documentosPorPais, documentosExterior); estas son
  las mismas de Conecta (pqrs.catalog.ts), por si el catálogo guardado es de antes.
*/
const TIPO_CLIENTE_MEXICO = "Tierragro";
const PAIS_MEXICO = "México";
const DOCUMENTOS_MEXICO = ["RFC", "CURP", "Pasaporte"];
const DOCUMENTOS_EXTERIOR = ["Pasaporte", "Identificación tributaria", "Documento de identidad"];

/** Tipos de documento que puede elegir el cliente según su región. */
function documentosDeRegion(region) {
  if (region === "mexico") {
    return (catalogo.documentosPorPais && catalogo.documentosPorPais[PAIS_MEXICO]) || DOCUMENTOS_MEXICO;
  }
  if (region === "exterior") return catalogo.documentosExterior || DOCUMENTOS_EXTERIOR;
  return catalogo.opciones.tipoIdentificacion || [];
}

/** "colombia", "mexico" (Tierragro) o "exterior" (Mercados Internacionales: país y ciudad escrita). */
function regionCliente() {
  if (tipo_cliente.value === TIPO_CLIENTE_MEXICO) return "mexico";
  if (tipo_cliente.value === "Mercados Internacionales") return "exterior";
  return "colombia";
}

/** Llena un select con un placeholder y conserva la opción elegida si sigue en la lista. */
function llenarSelect(select, valores) {
  const actual = select.value;
  select.innerHTML = "";
  const placeholder = document.createElement("option");
  placeholder.textContent = PLACEHOLDER_SELECT;
  placeholder.disabled = true;
  placeholder.defaultSelected = true;
  placeholder.selected = true;
  select.appendChild(placeholder);
  for (const valor of valores) {
    const option = document.createElement("option");
    option.value = valor;
    option.textContent = valor;
    select.appendChild(option);
  }
  if (valores.includes(actual)) select.value = actual;
}

/* Campos de dirección y tipos de documento según la región del tipo de cliente */
function aplicarRegion() {
  const region = regionCliente();
  const mexico = region === "mexico";
  const exterior = region === "exterior";
  document.getElementById("Depart").style.display = exterior ? "none" : "";
  document.getElementById("campoMunicipio").style.display = exterior ? "none" : "";
  document.getElementById("exportaciones").style.display = exterior ? "" : "none";
  document.getElementById("campoCiudadExterior").style.display = exterior ? "" : "none";
  document.querySelector('label[for="Departamento"]').textContent = mexico ? "Estado" : "Departamento";
  if (catalogo) {
    llenarSelect(
      departamento,
      mexico ? Object.keys(MUNICIPIOS_MEXICO_POR_ESTADO) : catalogo.departamentos || [],
    );
    llenarSelect(ID, documentosDeRegion(region));
  }
  departamentoOnchange(departamento);
}

/* Municipio: la lista del departamento (Colombia) o del estado (México) elegido */
function departamentoOnchange(select) {
  const mexico = regionCliente() === "mexico";
  const listas = mexico ? MUNICIPIOS_MEXICO_POR_ESTADO : MUNICIPIOS_POR_DEPARTAMENTO;
  const lista = listas[select.value] || [];
  if (!sinSeleccion(select) && lista.length === 0) {
    console.error("No hay municipios para:", select.value);
  }
  const anterior = municipio.value;
  municipio.innerHTML = "";
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.disabled = true;
  placeholder.selected = true;
  placeholder.textContent =
    lista.length > 0 ? PLACEHOLDER_SELECT : mexico ? "Primero elija el estado" : "Primero elija el departamento";
  municipio.appendChild(placeholder);
  for (const nombre of lista) {
    const option = document.createElement("option");
    option.value = nombre;
    option.textContent = nombre;
    municipio.appendChild(option);
  }
  municipio.disabled = lista.length === 0;
  // Un departamento con un solo municipio (Bogotá D.C.) lo deja elegido
  if (lista.length === 1) municipio.value = lista[0];
  else if (lista.includes(anterior)) municipio.value = anterior;

  actualizarMayoristas(select);
}

/* Mayorista: solo para Distribuidor Autorizado, con los del departamento elegido */
function actualizarMayoristas(select) {
  const seccionMayorista = document.getElementById("seccion_mayoristas");
  if (tipo_cliente.value !== "Distribuidor Autorizado" || sinSeleccion(select)) {
    seccionMayorista.style.display = "none";
    return;
  }
  seccionMayorista.style.display = "";
  mayorista.innerHTML = "<option disabled selected>Selecciona una opción</option>";

  const mayoristas = mayoristasPorDepartamento
    .filter((m) => m.departamentos.includes(select.value))
    .map((m) => m.mayorista);

  if (mayoristas.length === 1) {
    // Solo uno: queda elegido
    mayorista.innerHTML = "";
    const option = document.createElement("option");
    option.value = mayoristas[0];
    option.textContent = mayoristas[0];
    option.selected = true;
    mayorista.appendChild(option);
    mayorista.disabled = true;
  } else {
    mayorista.disabled = mayoristas.length === 0;
    mayoristas.forEach((nombre) => {
      const option = document.createElement("option");
      option.value = nombre;
      option.textContent = nombre;
      mayorista.appendChild(option);
    });
  }
}

function tipoClienteOnchange(select) {
  const seccion = document.getElementById("seccion_cliente_final");
  const nombreFinal = document.getElementById("nombre_cliente_final");
  const docFinal = document.getElementById("documento_cliente_final");
  const correoFinal = document.getElementById("correo_cliente_final");
  const esTaller = select.value === "Taller de Servicio Autorizado";

  aplicarRegion();

  seccion.style.display = esTaller ? "" : "none";
  // Si NO es taller, limpia valores para no enviar basura
  if (!esTaller) {
    nombreFinal.value = "";
    docFinal.value = "";
    correoFinal.value = "";
  }
}

/* Tras radicar: vuelve a ocultar lo que dependía de las opciones elegidas */
function reiniciarSecciones() {
  tipoClienteOnchange(tipo_cliente);
  document.getElementById("divLineaComercial").style.display = "none";
  document.getElementById("seccion_garantia").style.display = "none";
  document.getElementById("archivos").style.display = "none";
  document.getElementById("serialEquipo").style.display = "";
  document.getElementsByClassName("helpCategoria")[0].style.display = "none";
}
