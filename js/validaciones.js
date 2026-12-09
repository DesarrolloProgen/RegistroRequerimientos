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

function validaciones() {
  /* Tipo de Cliente */
  if (
    tipo_cliente.value == "Selecciona una opción" ||
    tipo_cliente.value == ""
  ) {
    document.getElementById("headermensaje").style.background = "#ff3c37";
    document.getElementById("titulomensaje").innerHTML = "ERROR";
    document.getElementById("mensaje").innerHTML =
      "Seleccione el tipo de Cliente";
    $(".custom-file-label").addClass("selected").html("Choose File");
    return false;
  }

  /* Nombre del Usuario */

  if (nombre.value == null || nombre.value == "") {
    document.getElementById("headermensaje").style.background = "#ff3c37";
    document.getElementById("titulomensaje").innerHTML = "ERROR";
    document.getElementById("mensaje").innerHTML =
      "No se lleno el campo nombre";
    $(".custom-file-label").addClass("selected").html("Choose File");
    return false;
  }

  /* Correo del Usuario */
  console.log(validar_email(correo.value));
  if (
    correo.value == null ||
    correo.value == "" ||
    validar_email(correo.value) == false
  ) {
    document.getElementById("headermensaje").style.background = "#ff3c37";
    document.getElementById("titulomensaje").innerHTML = "ERROR";
    document.getElementById("mensaje").innerHTML =
      "El correo es incorrecto. Se necesita la siguiente estructura: example@example.com";
    $(".custom-file-label").addClass("selected").html("Choose File");
    return false;
  }

  /* Tipo de Identificación */

  if (ID.value == "Selecciona una opción" || ID.value == "") {
    document.getElementById("headermensaje").style.background = "#ff3c37";
    document.getElementById("titulomensaje").innerHTML = "ERROR";
    document.getElementById("mensaje").innerHTML =
      "Seleccione un tipo de identificacion";
    $(".custom-file-label").addClass("selected").html("Choose File");
    return false;
  }

  /* Numero de Identificación */

  if (!/^[A-Za-z0-9.\-]{3,20}$/.test(NID.value.trim())) {
    document.getElementById("headermensaje").style.background = "#ff3c37";
    document.getElementById("titulomensaje").innerHTML = "ERROR";
    document.getElementById("mensaje").innerHTML =
      "Ingrese un número de identificación válido (de 3 a 20 caracteres: letras, números, punto y guion)";
    $(".custom-file-label").addClass("selected").html("Choose File");
    return false;
  }

  /* Telefono usuario */

  if (!/^(?=.{7,20}$)\+?[0-9 ()\-]+$/.test(telefono.value.trim())) {
    document.getElementById("headermensaje").style.background = "#ff3c37";
    document.getElementById("titulomensaje").innerHTML = "ERROR";
    document.getElementById("mensaje").innerHTML =
      "Ingrese un teléfono válido (de 7 a 20 caracteres: números, espacios, paréntesis, guion y un + inicial)";
    $(".custom-file-label").addClass("selected").html("Choose File");
    return false;
  }

  /* Departamento */

  if (
    tipo_cliente.value != "Mercados Internacionales" &&
    departamento.value == "Selecciona una opción"
  ) {
    document.getElementById("headermensaje").style.background = "#ff3c37";
    document.getElementById("titulomensaje").innerHTML = "ERROR";
    document.getElementById("mensaje").innerHTML = "Seleccione un departamento";
    $(".custom-file-label").addClass("selected").html("Choose File");
    return false;
  }

  /* Departamento */

  if (
    tipo_cliente.value == "Mercados Internacionales" &&
    pais.value == "Selecciona una opción"
  ) {
    document.getElementById("headermensaje").style.background = "#ff3c37";
    document.getElementById("titulomensaje").innerHTML = "ERROR";
    document.getElementById("mensaje").innerHTML = "Seleccione un departamento";
    $(".custom-file-label").addClass("selected").html("Choose File");
    return false;
  }

  /* Municipio */

  if (municipio.value == "" || municipio.value == null) {
    document.getElementById("headermensaje").style.background = "#ff3c37";
    document.getElementById("titulomensaje").innerHTML = "ERROR";
    document.getElementById("mensaje").innerHTML = "Escriba un municipio";
    $(".custom-file-label").addClass("selected").html("Choose File");
    return false;
  }

  if (
    tipo_cliente.value === "Distribuidor Autorizado" &&
    departamento.value !== "Selecciona una opción" &&
    mayorista.value === "Selecciona una opción"
  ) {
    document.getElementById("headermensaje").style.background = "#ff3c37";
    document.getElementById("titulomensaje").innerHTML = "ERROR";
    document.getElementById("mensaje").innerHTML = "Seleccione un Mayorista";
    $(".custom-file-label").addClass("selected").html("Choose File");
    return false;
  }

  /* Dirección */

  if (direccion.value == "" || direccion.value == null) {
    document.getElementById("headermensaje").style.background = "#ff3c37";
    document.getElementById("titulomensaje").innerHTML = "ERROR";
    document.getElementById("mensaje").innerHTML = "Escriba una dirección";
    $(".custom-file-label").addClass("selected").html("Choose File");
    return false;
  }

  /* Línea */

  if (linea.value == "Selecciona una opción" || linea.value == "") {
    mostrarError("Seleccione la línea");
    return false;
  }

  /* Clase de requerimiento */

  if (
    c_requerimiento.value == "Selecciona una opción" ||
    c_requerimiento.value == null
  ) {
    document.getElementById("headermensaje").style.background = "#ff3c37";
    document.getElementById("titulomensaje").innerHTML = "ERROR";
    document.getElementById("mensaje").innerHTML =
      "Seleccione un tipo de requerimiento";
    $(".custom-file-label").addClass("selected").html("Choose File");
    return false;
  } else {
    if (c_requerimiento.value == "Reclamo / Producto No Conforme") {
      /*Equipos del reclamo */

      if (equipos.value == "Selecciona una opción" || equipos.value == "") {
        document.getElementById("headermensaje").style.background = "#ff3c37";
        document.getElementById("titulomensaje").innerHTML = "ERROR";
        document.getElementById("mensaje").innerHTML = "Seleccione un Equipo";
        $(".custom-file-label").addClass("selected").html("Choose File");
        return false;
      }

      if (equipos.value != "Accesorios" && equipos.value != "Repuestos") {
        /* Serial del equipo */
        // if (serial.value == "" || serial.value == null) {
        //   document.getElementById("headermensaje").style.background = "#ff3c37";
        //   document.getElementById("titulomensaje").innerHTML = "ERROR";
        //   document.getElementById("mensaje").innerHTML = "Escriba un serial";
        //   $(".custom-file-label").addClass("selected").html("Choose File");
        //   return false;
        // }
      }

      /*Fecha de Compra del equipo */

      if (fecha_compra.value == "" || fecha_compra.value == null) {
        document.getElementById("headermensaje").style.background = "#ff3c37";
        document.getElementById("titulomensaje").innerHTML = "ERROR";
        document.getElementById("mensaje").innerHTML =
          "seleccione una fecha de compra    ";
        $(".custom-file-label").addClass("selected").html("Choose File");
        return false;
      }

      if (
        fecha_compra.value < "2000-01-01" ||
        fecha_compra.value > fechaHoy()
      ) {
        mostrarError("La fecha de compra debe estar entre el 01/01/2000 y hoy");
        return false;
      }

      if (
        punto_venta.value == "" ||
        (punto_venta.value == null &&
          (equipos.value == "Accesorios" || equipos.value == "Repuestos"))
      ) {
        document.getElementById("headermensaje").style.background = "#ff3c37";
        document.getElementById("titulomensaje").innerHTML = "ERROR";
        document.getElementById("mensaje").innerHTML =
          "ingrese el Almacén o punto de Venta donde adquirió el equipo";
        $(".custom-file-label").addClass("selected").html("Choose File");
        return false;
      }

    } else if (
      c_requerimiento.value != "Felicitación" &&
      (linea_comercial.value == "Selecciona una opción" ||
        linea_comercial.value == null)
    ) {
      document.getElementById("headermensaje").style.background = "#ff3c37";
      document.getElementById("titulomensaje").innerHTML = "ERROR";
      document.getElementById("mensaje").innerHTML =
        "Ingrese la linea comercial";
      $(".custom-file-label").addClass("selected").html("Choose File");
      return false;
    }
  }

  /*Detalle del requerimiento */

  const largoDetalle = detalle_requerimiento.value.trim().length;
  if (largoDetalle < 10 || largoDetalle > 4000) {
    document.getElementById("headermensaje").style.background = "#ff3c37";
    document.getElementById("titulomensaje").innerHTML = "ERROR";
    document.getElementById("mensaje").innerHTML =
      "Escriba el detalle de su requerimiento (entre 10 y 4.000 caracteres)";
    $(".custom-file-label").addClass("selected").html("Choose File");
    return false;
  }

  /* Correo del cliente final (opcional) */

  if (
    correo_cliente_final.value.trim() != "" &&
    !validar_email(correo_cliente_final.value.trim())
  ) {
    mostrarError("El correo del cliente final es incorrecto");
    return false;
  }

  /*Politica de tratamiento de Datos */

  if (!politica.checked) {
    mostrarError(
      "Debe aceptar la Política de Protección de Datos para radicar su solicitud",
    );
    return false;
  }
  return true;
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

function mostrarError(mensaje) {
  document.getElementById("headermensaje").style.background = "#ff3c37";
  document.getElementById("titulomensaje").innerHTML = "ERROR";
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
  elemento.parentNode
    .querySelectorAll(".invalid-feedback")
    .forEach((feedback) => feedback.remove());
}

function limpiarErrores() {
  form.querySelectorAll(".is-invalid").forEach((elemento) => {
    elemento.classList.remove("is-invalid");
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
  document.getElementById("headermensaje").style.background = "#4040ff";
  document.getElementById("titulomensaje").innerHTML = "Cargando";
  document.getElementById("mensaje").innerHTML =
    '<img src="https://acegif.com/wp-content/uploads/loading-25.gif" alt="Cargando" width="50px" height="50px"><span style="padding-left: 10px">' +
    escaparHtml(texto) +
    "</span>";
}

function departamentoOnchange(seleccion) {
  var tipo_cliente = document.getElementById("t_cliente");

  if (tipo_cliente.value === "Distribuidor Autorizado") {
    const dep = seleccion.value;
    const mayoristaSelect = document.getElementById("mayorista");
    const seccionMayorista = document.getElementById("seccion_mayoristas");
    seccionMayorista.style.display = "";
    mayoristaSelect.innerHTML =
      "<option disabled selected>Selecciona una opción</option>";

    const mayoristas = mayoristasPorDepartamento
      .filter((m) => m.departamentos.includes(dep))
      .map((m) => m.mayorista);

    if (mayoristas.length === 1) {
      // Solo uno: selecciona automáticamente
      mayoristaSelect.innerHTML = `<option selected>${mayoristas[0]}</option>`;
      mayoristaSelect.disabled = true; // (Opcional) bloquear edición si solo hay uno
    } else if (mayoristas.length > 1) {
      // Varios: mostrar opciones
      mayoristaSelect.disabled = false;
      mayoristas.forEach((mayorista) => {
        const option = document.createElement("option");
        option.value = mayorista;
        option.textContent = mayorista;
        mayoristaSelect.appendChild(option);
      });
    } else {
      // Ninguno: deja la opción por defecto
      mayoristaSelect.disabled = true;
    }
  } else {
    const seccionMayorista = document.getElementById("seccion_mayoristas");
    seccionMayorista.style.display = "none";
  }
}

function tipoClienteOnchange(select) {
  const valor = select.value;

  const seccion = document.getElementById("seccion_cliente_final");
  const nombreFinal = document.getElementById("nombre_cliente_final");
  const docFinal = document.getElementById("documento_cliente_final");
  const correoFinal = document.getElementById("correo_cliente_final");

  const esTaller = valor === "Taller de Servicio Autorizado";
  const divexportacions = document.getElementById("exportaciones");
  const divDepartamento = document.getElementById("Depart");
  if (select.value == "Mercados Internacionales") {
    divexportacions.style.display = "";
    divDepartamento.style.display = "none";
  } else {
    divexportacions.style.display = "none";
    divDepartamento.style.display = "";
  }

  const seccionMayorista = document.getElementById("seccion_mayoristas");
  if (select.value !== "Distribuidor Autorizado") {
    seccionMayorista.style.display = "none";
  }
  // Mostrar / ocultar
  seccion.style.display = esTaller ? "flex" : "none"; // o "block" si prefieres

  // Si NO es taller, limpia valores para no enviar basura
  if (!esTaller) {
    nombreFinal.value = "";
    docFinal.value = "";
    correoFinal.value = "";
  }

  // (Opcional) si quieres que sean requeridos SOLO cuando es taller:
  nombreFinal.required = esTaller;
  docFinal.required = esTaller;
  correoFinal.required = esTaller;
}

