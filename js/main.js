window.addEventListener("load", function () {
  /* ---------------------Declaración de Variables ------------------------------ */
  // Backend propio (Azure Functions en /api). El token de PROGEN nunca llega al navegador.
  const API = "/api/pqrs";
  const PLACEHOLDER = "Selecciona una opción";
  // Identificador del envío: se conserva en los reintentos para que la PQRS no se duplique.
  let codigoApp = nuevoCodigoApp();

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
  obtenerDatos();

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
      codigoApp: codigoApp,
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
      // La lista cambió en el portal de PROGEN: se recarga el catálogo.
      if (cuerpo.catalogoCambio) cargarCatalogo();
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

    // Radicada (201) o ya existía con este codigoApp (200): en ambos casos es éxito.
    const fallidos = await subirArchivos(
      cuerpo.numero,
      cuerpo.claveAdjuntos,
      archivos,
    );
    mostrarExito(cuerpo.numero, pqrs.clienteCorreo, fallidos);
    codigoApp = nuevoCodigoApp();
    form.reset();
    $(".custom-file-label").each(function (i) {
      $(this).removeClass("selected").html("Selecciona Archivo No." + (i + 1));
    });
  }

  // Sube los archivos uno a uno. Devuelve los que fallaron.
  async function subirArchivos(numero, claveAdjuntos, archivos) {
    const fallidos = [];
    for (let i = 0; i < archivos.length; i++) {
      const archivo = archivos[i];
      cargando("Adjuntando archivo " + (i + 1) + " de " + archivos.length + "...");
      try {
        const response = await fetch(
          API + "/" + encodeURIComponent(numero) + "/adjuntos",
          {
            method: "POST",
            headers: {
              "Content-Type": archivo.type,
              "X-Nombre-Archivo": encodeURIComponent(archivo.name),
              "X-Clave-Adjuntos": claveAdjuntos,
            },
            body: archivo,
          },
        );
        if (!response.ok) {
          const cuerpo = await response.json().catch(() => ({}));
          fallidos.push({
            nombre: archivo.name,
            motivo: cuerpo.message || "Error " + response.status,
          });
        }
      } catch (err) {
        console.error(err);
        fallidos.push({ nombre: archivo.name, motivo: "Sin conexión" });
      }
    }
    return fallidos;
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

  function nuevoCodigoApp() {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    return (
      "WEB-" + Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")
    );
  }

  /*-------------------------------------------------------------------------------------------- */
  /*                          Listas del formulario (catálogo de PROGEN)                         */
  /*-------------------------------------------------------------------------------------------- */

  async function cargarCatalogo() {
    try {
      const response = await fetch(API + "/catalogo");
      if (!response.ok) throw new Error("Catálogo: " + response.status);
      const datos = await response.json();
      if (!esCatalogo(datos)) throw new Error("Catálogo: respuesta inválida");
      catalogo = datos;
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

  /*-------------------------------------------------------------------------------------------- */
  /*                     Departamentos y países (no hacen parte del catálogo)                    */
  /*-------------------------------------------------------------------------------------------- */

  function obtenerDatos() {
    var url =
      "https://prod-28.brazilsouth.logic.azure.com:443/workflows/be2d5679275e4f098a00f40ec0f04a29/triggers/manual/paths/invoke?api-version=2016-06-01&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=P66ODxcUOPOzaI2KUyOHPF0AYDrTRl1nHU-XhAAI94o&pais=Colombia";
    fetch(url)
      .then((response) => {
        return response.json();
      })
      .then(function (data) {
        const departamentos = data.value
          .map((fila) => fila.Departamento)
          .filter((valor) => valor);
        const paises = data.value
          .map((fila) => fila.Paises)
          .filter((valor) => valor);
        llenarSelect(departamento, departamentos);
        llenarSelect(pais, paises);
      })
      .catch(function (errors) {
        console.error(errors);
      });
  }
});

/*-------------------------------------------------------------------------------------------- */
/*                                  Funciones Adicionales                                      */
/*-------------------------------------------------------------------------------------------- */

// Nombre del archivo al seleccionarlo
$(".custom-file-input").on("change", function () {
  var fileName = $(this).val().split("\\").pop();
  $(this).siblings(".custom-file-label").addClass("selected").text(fileName);
});
