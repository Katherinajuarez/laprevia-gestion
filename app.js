// ---------------------------------------------------------------------
//DATOS Y CONSTANTES
// ---------------------------------------------------------------------
const USUARIO_VALIDO = "admin";
const CLAVE_VALIDA = "1234";
const MONTO_MAXIMO = 1000000;

// Función de jornada nocturna (Corregida con hora local para evitar desfasajes)
const obtenerFechaJornada = () => {
  const ahora = new Date();
  
  // Si son antes de las 12:00 PM (mediodía), 
  // pertenece a la jornada comercial del día anterior.
  if (ahora.getHours() < 12) {
    ahora.setDate(ahora.getDate() - 1);
  }

  const anio = ahora.getFullYear();
  const mes = String(ahora.getMonth() + 1).padStart(2, "0");
  const dia = String(ahora.getDate()).padStart(2, "0");

  return `${anio}-${mes}-${dia}`;
};

let pedidos = JSON.parse(localStorage.getItem("pedidos")) || [];

let filtroActual = "Todos";
let idEditando = null;

// ---------------------------------------------------------------------
//REFERENCIAS AL DOM
// ---------------------------------------------------------------------
const seccionLogin = document.getElementById("seccion-login");
const seccionApp = document.getElementById("seccion-app");
const formLogin = document.getElementById("form-login");
const inputUsuario = document.getElementById("login-usuario");
const inputClave = document.getElementById("login-clave");
const loginError = document.getElementById("login-error");
const usuarioActivo = document.getElementById("usuario-activo");
const btnLogout = document.getElementById("btn-logout");
const btnCerrarDia = document.getElementById("btn-cerrar-dia");

const formPedido = document.getElementById("form-pedido");
const inputCliente = document.getElementById("cliente");
const inputDetalle = document.getElementById("detalle");
const inputMonto = document.getElementById("monto");
const selectEstado = document.getElementById("estado");
const radiosTipo = document.querySelectorAll('input[name="tipo"]');
const camposDelivery = document.getElementById("campos-delivery");
const inputDireccion = document.getElementById("direccion");
const inputEnvio = document.getElementById("envio");
const totalPreview = document.getElementById("total-preview");
const formError = document.getElementById("form-error");
const formErrorTexto = document.getElementById("form-error-texto");

const iconoForm = document.getElementById("icono-form");
const tituloForm = document.getElementById("titulo-form");
const iconoGuardar = document.getElementById("icono-guardar");
const textoGuardar = document.getElementById("texto-guardar");
const btnCancelar = document.getElementById("btn-cancelar");

const radiosFiltro = document.querySelectorAll('input[name="filtro"]');
const tablero = document.getElementById("tablero");

const metricaPendientes = document.getElementById("metrica-pendientes");
const metricaEntregados = document.getElementById("metrica-entregados");
const metricaRecaudacion = document.getElementById("metrica-recaudacion");

// ---------------------------------------------------------------------
//FUNCIONES
// ---------------------------------------------------------------------
const validarCredenciales = (usuario, clave) =>
  usuario === USUARIO_VALIDO && clave === CLAVE_VALIDA;

const formatearMonto = (monto) => "$" + monto.toLocaleString("es-AR");

const obtenerTipoSeleccionado = () =>
  document.querySelector('input[name="tipo"]:checked').value;

const calcularTotal = (monto, envio, tipo) =>
  tipo === "Delivery" ? monto + envio : monto;

const guardarPedidos = () => {
  localStorage.setItem("pedidos", JSON.stringify(pedidos));
};

const normalizarPedidos = () => {
  const fechaJornadaHoy = obtenerFechaJornada();
  pedidos.forEach((pedido) => {
    pedido.tipo = pedido.tipo || "Retira";
    pedido.direccion = pedido.direccion || "";
    pedido.monto = Number(pedido.monto) || 0;
    pedido.envio = Number(pedido.envio) || 0;
    pedido.fecha = pedido.fecha || fechaJornadaHoy;
    pedido.total = calcularTotal(pedido.monto, pedido.envio, pedido.tipo);
  });
};

const validarPedido = (cliente, detalle, monto, tipo, direccion, envio) => {
  if (cliente === "") return "Ingresá el nombre del cliente.";
  if (detalle === "") return "Ingresá el detalle del pedido.";
  if (!Number.isInteger(monto) || monto <= 0) return "El monto debe ser un número entero mayor a 0.";
  if (monto > MONTO_MAXIMO) return "El monto no puede superar " + formatearMonto(MONTO_MAXIMO) + ".";

  if (tipo === "Delivery") {
    if (direccion === "") return "Ingresá la dirección de entrega.";
    if (!Number.isInteger(envio) || envio < 0) return "El costo de envío debe ser un número entero de 0 o más.";
    if (envio > MONTO_MAXIMO) return "El costo de envío no puede superar " + formatearMonto(MONTO_MAXIMO) + ".";
  }

  return "";
};

const mostrarErrorForm = (mensaje) => {
  formErrorTexto.textContent = mensaje;
  formError.classList.remove("d-none");
};

const ocultarErrorForm = () => {
  formError.classList.add("d-none");
};

const actualizarCamposDelivery = () => {
  const esDelivery = obtenerTipoSeleccionado() === "Delivery";
  camposDelivery.classList.toggle("d-none", !esDelivery);
};

const actualizarTotalPreview = () => {
  const total = calcularTotal(
    Number(inputMonto.value) || 0,
    Number(inputEnvio.value) || 0,
    obtenerTipoSeleccionado()
  );
  totalPreview.textContent = formatearMonto(total);
};

const reiniciarFormulario = () => {
  idEditando = null;
  formPedido.reset();
  actualizarCamposDelivery();
  actualizarTotalPreview();
  ocultarErrorForm();

  iconoForm.className = "bi bi-plus-circle me-1";
  tituloForm.textContent = "Nuevo pedido";
  iconoGuardar.className = "bi bi-plus-lg me-1";
  textoGuardar.textContent = "Agregar pedido";
  btnCancelar.classList.add("d-none");
};

const editarPedido = (id) => {
  pedidos.forEach((pedido) => {
    if (pedido.id === id) {
      inputCliente.value = pedido.cliente;
      inputDetalle.value = pedido.detalle;
      inputMonto.value = pedido.monto;
      selectEstado.value = pedido.estado;
      inputDireccion.value = pedido.direccion;
      inputEnvio.value = pedido.tipo === "Delivery" ? pedido.envio : "";
      document.getElementById(pedido.tipo === "Delivery" ? "tipo-delivery" : "tipo-retira").checked = true;
    }
  });

  idEditando = id;
  actualizarCamposDelivery();
  actualizarTotalPreview();
  ocultarErrorForm();

  iconoForm.className = "bi bi-pencil-square me-1";
  tituloForm.textContent = "Editar pedido";
  iconoGuardar.className = "bi bi-check-lg me-1";
  textoGuardar.textContent = "Guardar cambios";
  btnCancelar.classList.remove("d-none");

  formPedido.scrollIntoView({ behavior: "smooth", block: "center" });
  inputCliente.focus();
};

const mostrarPanel = (usuario) => {
  seccionLogin.classList.add("d-none");
  seccionApp.classList.remove("d-none");
  usuarioActivo.textContent = usuario;
  renderizarTablero();
};

const mostrarLogin = () => {
  seccionApp.classList.add("d-none");
  seccionLogin.classList.remove("d-none");
};

// ---------------------------------------------------------------------
//MÉTRICAS (Estrictamente de la jornada de hoy)
// ---------------------------------------------------------------------
const actualizarMetricas = () => {
  const fechaJornadaHoy = obtenerFechaJornada();
  const pedidosHoy = pedidos.filter((pedido) => pedido.fecha === fechaJornadaHoy);

  const pendientes = pedidosHoy.filter((pedido) => pedido.estado === "Pendiente");
  const entregados = pedidosHoy.filter((pedido) => pedido.estado === "Entregado");

  const recaudacionHoy = entregados.reduce((acumulado, pedido) => acumulado + pedido.total, 0);

  metricaPendientes.textContent = pendientes.length;
  metricaEntregados.textContent = entregados.length;
  metricaRecaudacion.textContent = formatearMonto(recaudacionHoy);
};

// ---------------------------------------------------------------------
//ACCIONES SOBRE LOS PEDIDOS Y RESUMEN HISTÓRICO
// ---------------------------------------------------------------------
const cambiarEstado = (id) => {
  pedidos.forEach((pedido) => {
    if (pedido.id === id) {
      pedido.estado = pedido.estado === "Pendiente" ? "Entregado" : "Pendiente";
    }
  });
  guardarPedidos();
  renderizarTablero();
};

const eliminarPedido = (id) => {
  if (!confirm("¿Eliminar este pedido?")) return;

  pedidos = pedidos.filter((pedido) => pedido.id !== id);
  guardarPedidos();

  if (idEditando === id) reiniciarFormulario();
  renderizarTablero();
};

// Agrupa y suma la recaudación de los días anteriores por fecha
const obtenerResumenHistorialPorDia = () => {
  const fechaJornadaHoy = obtenerFechaJornada();
  const historicos = pedidos.filter((pedido) => pedido.fecha !== fechaJornadaHoy);

  const resumen = {};
  historicos.forEach((pedido) => {
    if (!resumen[pedido.fecha]) {
      resumen[pedido.fecha] = { total: 0, cantidad: 0 };
    }
    if (pedido.estado === "Entregado") {
      resumen[pedido.fecha].total += pedido.total;
    }
    resumen[pedido.fecha].cantidad += 1;
  });

  return resumen;
};

// Obtiene los pedidos según el filtro
const obtenerPedidosVisibles = () => {
  const fechaJornadaHoy = obtenerFechaJornada();

  if (filtroActual === "Historial") {
    return pedidos.filter((pedido) => pedido.fecha !== fechaJornadaHoy);
  }

  const pedidosHoy = pedidos.filter((pedido) => pedido.fecha === fechaJornadaHoy);
  if (filtroActual === "Todos") return pedidosHoy;
  return pedidosHoy.filter((pedido) => pedido.estado === filtroActual);
};

// ---------------------------------------------------------------------
//RENDERIZADO DINÁMICO DEL TABLERO
// ---------------------------------------------------------------------
const renderizarTablero = () => {
  tablero.innerHTML = "";

  const visibles = obtenerPedidosVisibles();

  // SI EL FILTRO ES HISTORIAL: Renderizamos el bloque de resumen arriba
  if (filtroActual === "Historial") {
    const resumenDias = obtenerResumenHistorialPorDia();
    const fechas = Object.keys(resumenDias).sort().reverse();

    if (fechas.length > 0) {
      const contenedorResumen = document.createElement("div");
      contenedorResumen.className = "col-12 mb-4";
      
      let htmlResumen = `
        <div class="card resumen-historico-card border-0 shadow-sm rounded-4 p-4 w-100">
          <h3 class="h5 fw-bold mb-3 text-dark d-flex align-items-center">
            <i class="bi bi-graph-up text-marca me-2 fs-4"></i> Resumen de recaudación histórica por jornada
          </h3>
          <div class="d-flex flex-wrap gap-3">`;

      fechas.forEach((fecha) => {
        htmlResumen += `
          <div style="flex: 1 1 280px; max-width: 350px;">
            <div class="p-3 border rounded-3 bg-white shadow-sm h-100 d-flex flex-column justify-content-between">
              <!-- Encabezado con Fecha y Badge -->
              <div class="d-flex justify-content-between align-items-center mb-3">
                <span class="small text-muted fw-semibold">
                  <i class="bi bi-calendar-event me-1 text-oliva"></i> ${fecha}
                </span>
                <span class="badge bg-oliva rounded-pill px-2.5 py-1 text-white small">
                  ${resumenDias[fecha].cantidad} ${resumenDias[fecha].cantidad === 1 ? 'pedido' : 'pedidos'}
                </span>
              </div>
              
              <!-- Monto Recaudado Total -->
              <div class="border-top pt-2 d-flex justify-content-between align-items-center">
                <span class="small text-muted fw-semibold">Total recaudado</span>
                <span class="fw-bold fs-5 text-dark">${formatearMonto(resumenDias[fecha].total)}</span>
              </div>
            </div>
          </div>`;
      });

      htmlResumen += `</div></div></div>`;
      contenedorResumen.innerHTML = htmlResumen;
      tablero.appendChild(contenedorResumen);
    }
  }

  if (visibles.length === 0) {
    const mensaje = filtroActual === "Historial"
      ? "No hay registros en el historial de días anteriores."
      : "No hay pedidos para mostrar en la jornada de hoy.";

    const alertaVacia = document.createElement("div");
    alertaVacia.className = "col-12";
    alertaVacia.innerHTML = `
      <div class="alert alert-secondary rounded-4 border-0 mb-0 p-4 text-center">
        <i class="bi bi-inbox fs-3 d-block mb-2"></i>
        ${mensaje}
      </div>`;
    tablero.appendChild(alertaVacia);
    actualizarMetricas();
    return;
  }

  // RENDERIZAMOS LAS TARJETAS DETALLADAS DE CADA PEDIDO DIRECTAMENTE DEBAJO
  visibles.forEach((pedido) => {
    const esPendiente = pedido.estado === "Pendiente";
    const esDelivery = pedido.tipo === "Delivery";

    const claseCard = esPendiente ? "" : "entregado";
    const claseBadge = esPendiente ? "text-bg-warning" : "bg-oliva text-white";
    const iconoEstado = esPendiente ? "bi-hourglass-split" : "bi-check-circle";
    const textoBoton = esPendiente ? "Marcar entregado" : "Volver a pendiente";

    const iconoTipo = esDelivery ? "bi-bicycle" : "bi-bag-check";
    const textoTipo = esDelivery ? "Delivery" : "Retira en el local";

    const columna = document.createElement("div");
    columna.className = "col";

    columna.innerHTML = `
      <div class="card pedido-card h-100 shadow-sm ${claseCard}">
        <div class="card-body">
          <div class="d-flex justify-content-between align-items-start mb-2 gap-2">
            <h3 class="h5 fw-semibold mb-0"><i class="bi bi-person me-1"></i><span class="cliente"></span></h3>
            <span class="badge rounded-pill ${claseBadge}">
              <i class="bi ${iconoEstado} me-1"></i>${pedido.estado}
            </span>
          </div>

          <div class="d-flex justify-content-between align-items-center mb-2">
            <span class="badge rounded-pill bg-light text-dark border">
              <i class="bi ${iconoTipo} me-1"></i>${textoTipo}
            </span>
            <span class="small text-muted">
              <i class="bi bi-calendar-event me-1"></i>${pedido.fecha}
            </span>
          </div>

          <p class="card-text detalle mb-2"></p>
          <p class="small text-muted direccion mb-2 d-none">
            <i class="bi bi-geo-alt me-1"></i><span class="texto-direccion"></span>
          </p>

          <div class="border-top pt-2 small text-muted">
            <div class="d-flex justify-content-between">
              <span>Pedido</span><span>${formatearMonto(pedido.monto)}</span>
            </div>
            <div class="d-flex justify-content-between fila-envio d-none">
              <span>Envío</span><span>${formatearMonto(pedido.envio)}</span>
            </div>
          </div>
          <div class="d-flex justify-content-between align-items-center mt-1">
            <span class="fw-semibold">Total</span>
            <span class="fw-bold fs-5">${formatearMonto(pedido.total)}</span>
          </div>
        </div>
        <div class="card-footer bg-white d-flex gap-2 pb-3">
          <button class="btn btn-sm btn-marca flex-grow-1 btn-estado">
            <i class="bi bi-arrow-repeat me-1"></i>${textoBoton}
          </button>
          <button class="btn btn-sm btn-outline-dark rounded-circle btn-editar" title="Editar pedido">
            <i class="bi bi-pencil"></i>
          </button>
          <button class="btn btn-sm btn-outline-danger rounded-circle btn-eliminar" title="Eliminar pedido">
            <i class="bi bi-trash"></i>
          </button>
        </div>
      </div>`;

    columna.querySelector(".cliente").textContent = pedido.cliente;
    columna.querySelector(".detalle").textContent = pedido.detalle;

    if (esDelivery) {
      columna.querySelector(".texto-direccion").textContent = pedido.direccion || "Sin dirección";
      columna.querySelector(".direccion").classList.remove("d-none");
      columna.querySelector(".fila-envio").classList.remove("d-none");
    }

    columna.querySelector(".btn-estado").addEventListener("click", () => cambiarEstado(pedido.id));
    columna.querySelector(".btn-editar").addEventListener("click", () => editarPedido(pedido.id));
    columna.querySelector(".btn-eliminar").addEventListener("click", () => eliminarPedido(pedido.id));

    tablero.appendChild(columna);
  });

  actualizarMetricas();
};

// ---------------------------------------------------------------------
//EVENTOS
// ---------------------------------------------------------------------
formLogin.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const usuario = inputUsuario.value.trim();
  const clave = inputClave.value;

  if (validarCredenciales(usuario, clave)) {
    loginError.classList.add("d-none");
    localStorage.setItem("sesion", usuario);
    formLogin.reset();
    mostrarPanel(usuario);
  } else {
    loginError.classList.remove("d-none");
  }
});

btnLogout.addEventListener("click", () => {
  localStorage.removeItem("sesion");
  reiniciarFormulario();
  mostrarLogin();
});

// --- BOTÓN CERRAR DÍA / VACIAR HISTORIAL (Protegido con clave de administrador) ---
btnCerrarDia.addEventListener("click", () => {
  const claveIngresada = prompt("⚠️ Acción restringida.\nIngrese la contraseña de administrador para limpiar el historial de días anteriores:");
  
  if (claveIngresada === null) return;

  if (claveIngresada === CLAVE_VALIDA) {
    const fechaJornadaHoy = obtenerFechaJornada();
    pedidos = pedidos.filter((pedido) => pedido.fecha === fechaJornadaHoy);
    guardarPedidos();
    renderizarTablero();
    alert("¡Historial de días anteriores vaciado con éxito! Quedan solo los pedidos de la jornada actual.");
  } else {
    alert("❌ Contraseña incorrecta. No se realizaron cambios.");
  }
});

radiosTipo.forEach((radio) => {
  radio.addEventListener("change", () => {
    actualizarCamposDelivery();
    actualizarTotalPreview();
  });
});

inputMonto.addEventListener("input", actualizarTotalPreview);
inputEnvio.addEventListener("input", actualizarTotalPreview);

radiosFiltro.forEach((radio) => {
  radio.addEventListener("change", () => {
    filtroActual = radio.value;
    renderizarTablero();
  });
});

btnCancelar.addEventListener("click", reiniciarFormulario);

formPedido.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const tipo = obtenerTipoSeleccionado();
  const cliente = inputCliente.value.trim();
  const detalle = inputDetalle.value.trim();
  const direccion = inputDireccion.value.trim();
  const monto = Number(inputMonto.value);
  const envio = tipo === "Delivery" ? Number(inputEnvio.value) : 0;

  const mensajeError = validarPedido(cliente, detalle, monto, tipo, direccion, envio);
  if (mensajeError !== "") {
    mostrarErrorForm(mensajeError);
    return;
  }

  const total = calcularTotal(monto, envio, tipo);

  if (idEditando === null) {
    pedidos.push({
      id: Date.now(),
      cliente: cliente,
      detalle: detalle,
      tipo: tipo,
      direccion: tipo === "Delivery" ? direccion : "",
      monto: monto,
      envio: envio,
      total: total,
      estado: selectEstado.value,
      fecha: obtenerFechaJornada(),
    });
  } else {
    pedidos.forEach((pedido) => {
      if (pedido.id === idEditando) {
        pedido.cliente = cliente;
        pedido.detalle = detalle;
        pedido.tipo = tipo;
        pedido.direccion = tipo === "Delivery" ? direccion : "",
        pedido.monto = monto;
        pedido.envio = envio;
        pedido.total = total;
        pedido.estado = selectEstado.value;
      }
    });
  }

  guardarPedidos();
  renderizarTablero();
  reiniciarFormulario();
  inputCliente.focus();
});

// ---------------------------------------------------------------------
//INICIO DE LA APP
// ---------------------------------------------------------------------
normalizarPedidos();
guardarPedidos();

const sesionGuardada = localStorage.getItem("sesion");
if (sesionGuardada) {
  mostrarPanel(sesionGuardada);
}