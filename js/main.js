window.addEventListener("load", function () {
  /* ---------------------Declaración de Variables ------------------------------ */
  // API pública del formulario en PROGEN Conecta (js/config.js).
  const API = PQRS_API_URL;
  const PLACEHOLDER = "Selecciona una opción";
  // El token del formulario vale 4 h; se renueva antes de que venza.
  const RENOVAR_TOKEN_MS = 3.5 * 60 * 60 * 1000;
  // Token del formulario (GET /formulario) y cuándo llegó. Se conserva en los
  // reintentos: con el mismo token Conecta no duplica la PQRS.
  let tokenFormulario = null;
  let tokenFormularioEn = 0;

  // Listas del catálogo y los selects que alimentan
  const listasCatalogo = {
    categoria: c_requerimiento,
    tipoCliente: tipo_cliente,
    tipoIdentificacion: ID,
    linea: linea,
    lineaComercial: linea_comercial,
    equipo: equipos,
  };

  // Campo de la API -> elemento del formulario (para mostrar los errores 400)
  const camposFormulario = {
    categoria: () => c_requerimiento,
    tipoCliente: () => tipo_cliente,
    tipoIdentificacion: () => ID,
    numeroIdentificacion: () => NID,
    clienteNombre: () => nombre,
    clienteCorreo: () => correo,
    clienteTelefono: () => telefono,
    departamento: () => (esInternacional() ? pais : departamento),
    ciudad: () => municipio,
    direccion: () => direccion,
    linea: () => linea,
    detalle: () => detalle_requerimiento,
    aceptaPolitica: () => politica,
    lineaComercial: () => linea_comercial,
    equipo: () => equipos,
    numeroSerie: () => serial,
    fechaCompra: () => fecha_compra,
    puntoVenta: () => punto_venta,
    mayorista: () => mayorista,
    clienteFinalNombre: () => nombre_cliente_final,
    clienteFinalDocumento: () => documento_cliente_final,
    clienteFinalCorreo: () => correo_cliente_final,
  };

  fecha_compra.max = fechaHoy();
  cargarCatalogo();

  /*-------------------------------------------------------------------------------------------- */
  /*                                  Configurar la Petición                                     */
  /*-------------------------------------------------------------------------------------------- */
  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    limpiarErrores();
    if (!catalogo) {
      mostrarError(
        "No fue posible cargar las listas del formulario. Recargue la página e intente nuevamente.",
      );
      return false;
    }
    if (!validaciones()) return false;
    const archivos = archivosSeleccionados();
    if (!validarArchivos(archivos)) return false;

    cargando();
    buttonSubmit.disabled = true;
    try {
      if (!tokenFormulario || Date.now() - tokenFormularioEn > RENOVAR_TOKEN_MS) {
        await cargarCatalogo();
      }
      if (!tokenFormulario) {
        mostrarError(
          "No fue posible conectar con el servidor. Revise su conexión e intente nuevamente.",
        );
        return false;
      }
      await radicar(construirPqrs(), archivos);
    } finally {
      buttonSubmit.disabled = false;
    }
  });

  function esInternacional() {
    return tipo_cliente.value == "Mercados Internacionales";
  }

  // Valor de un campo opcional: null si está vacío o sin seleccionar
  function opcional(valor) {
    valor = (valor || "").trim();
    return valor === "" || valor === PLACEHOLDER ? null : valor;
  }

  function construirPqrs() {
    const esReclamo = c_requerimiento.value == "Reclamo / Producto No Conforme";
    const esTaller = tipo_cliente.value === "Taller de Servicio Autorizado";
    const esDistribuidor = tipo_cliente.value == "Distribuidor Autorizado";
    const lineaComercialVisible =
      document.getElementById("divLineaComercial").style.display !== "none";

    return {
      token: tokenFormulario,
      sitioWeb: document.getElementById("sitioWeb").value,
      categoria: c_requerimiento.value,
      tipoCliente: tipo_cliente.value,
      tipoIdentificacion: ID.value,
      numeroIdentificacion: NID.value.trim(),
      clienteNombre: nombre.value.trim(),
      clienteCorreo: correo.value.trim(),
      clienteTelefono: telefono.value.trim(),
      departamento: esInternacional() ? pais.value : departamento.value,
      ciudad: municipio.value.trim(),
      direccion: direccion.value.trim(),
      linea: linea.value,
      detalle: detalle_requerimiento.value.trim(),
      aceptaPolitica: politica.checked,
      lineaComercial: lineaComercialVisible
        ? opcional(linea_comercial.value)
        : null,
      equipo: esReclamo ? opcional(equipos.value) : null,
      numeroSerie: esReclamo ? opcional(serial.value) : null,
      fechaCompra: esReclamo ? opcional(fecha_compra.value) : null,
      puntoVenta: esReclamo ? opcional(punto_venta.value) : null,
      mayorista: esDistribuidor ? opcional(mayorista.value) : null,
      clienteFinalNombre: esTaller ? opcional(nombre_cliente_final.value) : null,
      clienteFinalDocumento: esTaller
        ? opcional(documento_cliente_final.value)
        : null,
      clienteFinalCorreo: esTaller ? opcional(correo_cliente_final.value) : null,
    };
  }

  function archivosSeleccionados() {
    if (document.getElementById("archivos").style.display === "none") return [];
    return Array.from(
      document.querySelectorAll("#archivos input[type=file]"),
    )
      .map((input) => input.files[0])
      .filter(Boolean);
  }

  /*-------------------------------------------------------------------------------------------- */
  /*                                       Enviar Peticion                                       */
  /*-------------------------------------------------------------------------------------------- */

  async function radicar(pqrs, archivos) {
    let response, cuerpo;
    try {
      response = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pqrs),
      });
      cuerpo = await response.json().catch(() => ({}));
    } catch (err) {
      console.error(err);
      mostrarError(
        "No pudimos comunicarnos con el servidor. Revise su conexión e intente nuevamente; su solicitud no se duplicará.",
      );
      return;
    }

    if (response.status === 400) {
      mostrarErroresCampos(cuerpo);
      const mensajes = [cuerpo.message].concat(
        (Array.isArray(cuerpo.details) ? cuerpo.details : []).map((d) => d.message),
      );
      // Una lista cambió en el portal o el formulario venció: se recarga (y con él, el token).
      if (
        mensajes.some(
          (m) =>
            typeof m === "string" &&
            (m.includes("no es una opción válida") || m.includes("venció")),
        )
      ) {
        cargarCatalogo();
      }
      return;
    }
    if (response.status !== 201 && response.status !== 200) {
      mostrarError(
        escaparHtml(
          cuerpo.message || "Algo salió mal. Intente nuevamente en unos minutos.",
        ),
      );
      return;
    }

    // Radicada (201) o ya la había radicado este formulario (200): en ambos casos es éxito.
    const fallidos = await subirArchivos(cuerpo.numero, cuerpo.token, archivos);
    mostrarExito(cuerpo.numero, pqrs.clienteCorreo, fallidos);
    // Un token radica una sola PQRS: para la siguiente se pide otro.
    tokenFormulario = null;
    cargarCatalogo();
    form.reset();
    $(".custom-file-label").each(function (i) {
      $(this).removeClass("selected").html("Selecciona Archivo No." + (i + 1));
    });
  }

  // Sube los archivos uno a uno. Devuelve los que fallaron.
  async function subirArchivos(numero, tokenPqrs, archivos) {
    const fallidos = [];
    for (let i = 0; i < archivos.length; i++) {
      const archivo = archivos[i];
      cargando("Adjuntando archivo " + (i + 1) + " de " + archivos.length + "...");
      try {
        await subirArchivo(numero, tokenPqrs, archivo);
      } catch (err) {
        console.error(err);
        fallidos.push({ nombre: archivo.name, motivo: err.motivo || "Sin conexión" });
      }
    }
    return fallidos;
  }

  // Los 3 pasos de Conecta: pedir la subida, enviar el archivo y confirmar.
  async function subirArchivo(numero, tokenPqrs, archivo) {
    const base = API + "/" + encodeURIComponent(numero) + "/adjuntos";
    const pedido = await llamar(base, tokenPqrs, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nombre: archivo.name,
        tipoContenido: archivo.type,
        tamano: archivo.size,
      }),
    });
    const ruta = base + "/" + encodeURIComponent(pedido.adjuntoId);
    await llamar(ruta + "/archivo", tokenPqrs, {
      method: "PUT",
      headers: { "Content-Type": archivo.type },
      body: archivo,
    });
    await llamar(ruta + "/confirmar", tokenPqrs, { method: "POST" });
  }

  // fetch con el token de la PQRS; un error lleva el mensaje de Conecta en `motivo`.
  async function llamar(url, tokenPqrs, opciones) {
    opciones.headers = Object.assign({}, opciones.headers, { "X-Pqrs-Token": tokenPqrs });
    const response = await fetch(url, opciones);
    const cuerpo = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error("Adjunto: " + response.status);
      error.motivo = cuerpo.message || "Error " + response.status;
      throw error;
    }
    return cuerpo;
  }

  function mostrarExito(numero, correoCliente, fallidos) {
    document.getElementById("headermensaje").style.background = "#6EF05F";
    document.getElementById("titulomensaje").innerHTML = "Realizado";
    let mensaje =
      "Se realizó correctamente su registro. El número de radicado de su solicitud es: <b>" +
      escaparHtml(numero) +
      "</b>.<br>Recibirá la confirmación y las respuestas en el correo " +
      escaparHtml(correoCliente) +
      ".";
    if (fallidos.length > 0) {
      mensaje +=
        "<br><br><b>Su solicitud quedó radicada, pero no fue posible adjuntar estos archivos:</b><ul>" +
        fallidos
          .map(
            (f) =>
              "<li>" + escaparHtml(f.nombre) + ": " + escaparHtml(f.motivo) + "</li>",
          )
          .join("") +
        "</ul>";
    }
    document.getElementById("mensaje").innerHTML = mensaje;
  }

  function mostrarErroresCampos(cuerpo) {
    const details = Array.isArray(cuerpo.details) ? cuerpo.details : [];
    const errores = [];
    for (const detalle of details) {
      const elemento = camposFormulario[detalle.field]
        ? camposFormulario[detalle.field]()
        : null;
      if (elemento) marcarError(elemento, detalle.message);
      errores.push("<li>" + escaparHtml(detalle.message) + "</li>");
    }
    mostrarError(
      errores.length > 0
        ? "Revise los campos marcados en el formulario:<ul>" + errores.join("") + "</ul>"
        : escaparHtml(cuerpo.message || "Datos inválidos."),
    );
  }

  /*-------------------------------------------------------------------------------------------- */
  /*                          Listas del formulario (catálogo de PROGEN)                         */
  /*-------------------------------------------------------------------------------------------- */

  // GET /formulario: listas, límites de adjuntos, departamentos, países y el token para radicar.
  async function cargarCatalogo() {
    try {
      const response = await fetch(API + "/formulario");
      if (!response.ok) throw new Error("Formulario: " + response.status);
      const datos = await response.json();
      if (!esCatalogo(datos)) throw new Error("Formulario: respuesta inválida");
      tokenFormulario = datos.token;
      tokenFormularioEn = Date.now();
      const { token: _token, ...listas } = datos;
      catalogo = listas;
      try {
        localStorage.setItem("catalogoPqrs", JSON.stringify(catalogo));
      } catch (e) {}
    } catch (err) {
      console.error(err);
      // Respaldo: última copia guardada en este navegador
      try {
        const copia = JSON.parse(localStorage.getItem("catalogoPqrs"));
        if (esCatalogo(copia)) catalogo = copia;
      } catch (e) {}
    }
    if (catalogo) poblarListas();
  }

  function esCatalogo(datos) {
    return Boolean(datos && datos.opciones && typeof datos.opciones === "object");
  }

  function poblarListas() {
    for (const [campo, select] of Object.entries(listasCatalogo)) {
      llenarSelect(select, catalogo.opciones[campo] || []);
    }
    llenarSelect(departamento, catalogo.departamentos || []);
    llenarSelect(pais, catalogo.paises || []);
    // Línea por defecto del formulario, si sigue vigente en el catálogo
    if (
      linea.value === PLACEHOLDER &&
      (catalogo.opciones.linea || []).includes("RoyalCondor")
    ) {
      linea.value = "RoyalCondor";
      linea.selectedOptions[0].defaultSelected = true;
    }

    const adjuntos = catalogo.adjuntos;
    if (adjuntos) {
      document.querySelectorAll("#archivos input[type=file]").forEach((input) => {
        input.accept = adjuntos.tiposPermitidos.join(",");
      });
      document.getElementById("limitesArchivos").textContent =
        "Tamaño máximo por archivo: " +
        (adjuntos.tamanoMaximoBytes / 1048576).toLocaleString("es-CO") +
        " MB.";
    }
  }

  // Llena un select conservando la opción elegida si sigue en la lista
  function llenarSelect(select, valores) {
    const actual = select.value;
    select.innerHTML = "";
    const placeholder = document.createElement("option");
    placeholder.textContent = PLACEHOLDER;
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
});
