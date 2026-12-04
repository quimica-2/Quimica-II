const CLAVE_PERFILES = "quimica2_perfiles_v1";
const CLAVE_USUARIO_ACTIVO = "quimica2_usuario_activo_v1";
const TAMANO_RONDA = 8;

function crearMensajeInicialChat(nombre) {
  const saludo = nombre ? `¡Hola, ${nombre}!` : "¡Hola!";
  return {
    remitente: "bot",
    texto: `${saludo} ¿Cómo te sientes hoy estudiando Química 2? Puedes tocar una opción o escribirme.`
  };
}

function crearEstadoInicial() {
  return {
    nombre: "",
    leccionId: LECCIONES_QUIMICA_2[0].id,
    minutosEstudio: 30,
    indiceEjemplo: 0,
    indiceEjercicio: 0,
    segundosRestantes: 30 * 60,
    intervaloTimer: null,
    rondaRespondidos: 0,
    rondaBien: 0,
    rondaMal: 0,
    ultimaDificultad: "",
    sesionesGuardadas: [],
    segundosEstudioPorDia: {},
    rondasPorDia: {},
    chatHistorial: [crearMensajeInicialChat("")]
  };
}

const estadoApp = crearEstadoInicial();

function normalizarClaveUsuario(nombre) {
  return (nombre || "").trim().toLowerCase().replace(/\s+/g, " ");
}

function leerTodosLosPerfiles() {
  try {
    const raw = localStorage.getItem(CLAVE_PERFILES);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch (e) {
    return {};
  }
}

function guardarTodosLosPerfiles(perfiles) {
  try {
    localStorage.setItem(CLAVE_PERFILES, JSON.stringify(perfiles));
  } catch (e) {
    // Continuar en memoria si el almacenamiento no está disponible
  }
}

function guardarPerfilUsuario() {
  const clave = normalizarClaveUsuario(estadoApp.nombre);
  if (!clave) return;

  const perfiles = leerTodosLosPerfiles();
  perfiles[clave] = {
    nombre: estadoApp.nombre.trim(),
    leccionId: estadoApp.leccionId,
    minutosEstudio: estadoApp.minutosEstudio,
    ultimaDificultad: estadoApp.ultimaDificultad,
    sesionesGuardadas: estadoApp.sesionesGuardadas,
    segundosEstudioPorDia: estadoApp.segundosEstudioPorDia,
    rondasPorDia: estadoApp.rondasPorDia,
    chatHistorial: estadoApp.chatHistorial
  };
  guardarTodosLosPerfiles(perfiles);

  try {
    localStorage.setItem(CLAVE_USUARIO_ACTIVO, clave);
  } catch (e) {
    // Ignorar error de almacenamiento
  }
}

function cargarPerfilUsuario(nombreIngresado) {
  const nombreLimpio = (nombreIngresado || "").trim();
  const clave = normalizarClaveUsuario(nombreLimpio);
  const perfiles = leerTodosLosPerfiles();
  const guardado = clave ? perfiles[clave] : null;

  estadoApp.nombre = guardado && guardado.nombre ? guardado.nombre : nombreLimpio;
  estadoApp.leccionId =
    guardado && guardado.leccionId ? guardado.leccionId : LECCIONES_QUIMICA_2[0].id;
  estadoApp.minutosEstudio =
    guardado && guardado.minutosEstudio ? Number(guardado.minutosEstudio) : 30;
  estadoApp.segundosRestantes = estadoApp.minutosEstudio * 60;
  estadoApp.indiceEjemplo = 0;
  estadoApp.indiceEjercicio = 0;
  estadoApp.rondaRespondidos = 0;
  estadoApp.rondaBien = 0;
  estadoApp.rondaMal = 0;
  estadoApp.ultimaDificultad =
    guardado && guardado.ultimaDificultad ? guardado.ultimaDificultad : "";
  estadoApp.sesionesGuardadas =
    guardado && Array.isArray(guardado.sesionesGuardadas)
      ? guardado.sesionesGuardadas
      : [];
      estadoApp.segundosEstudioPorDia =
  guardado && guardado.segundosEstudioPorDia
    ? guardado.segundosEstudioPorDia
    : {};

estadoApp.rondasPorDia =
  guardado && guardado.rondasPorDia
    ? guardado.rondasPorDia
    : {};
  estadoApp.chatHistorial =
    guardado && Array.isArray(guardado.chatHistorial) && guardado.chatHistorial.length > 0
      ? guardado.chatHistorial
      : [crearMensajeInicialChat(estadoApp.nombre)];
}

function limpiarUsuarioActivoStorage() {
  try {
    localStorage.removeItem(CLAVE_USUARIO_ACTIVO);
  } catch (e) {
    // Ignorar error de almacenamiento
  }
}

const vistas = {
  bienvenida: document.getElementById("vista-bienvenida"),
  configuracion: document.getElementById("vista-configuracion"),
  menu: document.getElementById("vista-menu"),
  recursos: document.getElementById("vista-recursos"),
  estudio: document.getElementById("vista-estudio"),
  ejercicios: document.getElementById("vista-ejercicios"),
  dashboard: document.getElementById("vista-dashboard")
};

const el = {
  contenedorPrincipal: document.getElementById("contenedor-principal"),
  estadoUsuario: document.getElementById("estado-usuario"),
  btnAbrirDashboard: document.getElementById("btn-abrir-dashboard"),
  btnCerrarSesion: document.getElementById("btn-cerrar-sesion"),
  temporizador: document.getElementById("temporizador"),
  formNombre: document.getElementById("form-nombre"),
  inputNombre: document.getElementById("input-nombre"),
  selectLeccion: document.getElementById("select-leccion"),
  botonesTiempo: Array.from(document.querySelectorAll(".tiempo-btn")),
  btnIniciarEstudio: document.getElementById("btn-iniciar-estudio"),
  resumenSesionMenu: document.getElementById("resumen-sesion-menu"),
  btnMenuEjercicios: document.getElementById("btn-menu-ejercicios"),
  btnMenuRecursos: document.getElementById("btn-menu-recursos"),
  btnVolverConfig: document.getElementById("btn-volver-config"),
  subtituloBiblioteca: document.getElementById("subtitulo-biblioteca"),
  filtroRecursos: document.getElementById("filtro-recursos"),
  listaRecursos: document.getElementById("lista-recursos"),
  btnVolverMenuRecursos: document.getElementById("btn-volver-menu-recursos"),
  btnVerEjemplosTema: document.getElementById("btn-ver-ejemplos-tema"),
  btnIrEjerciciosDesdeRecursos: document.getElementById("btn-ir-ejercicios-desde-recursos"),
  tituloLeccion: document.getElementById("titulo-leccion"),
  btnAudioLeccion: document.getElementById("btn-audio-leccion"),
  listaPuntosClave: document.getElementById("lista-puntos-clave"),
  tituloEjemplo: document.getElementById("titulo-ejemplo"),
  enunciadoEjemplo: document.getElementById("enunciado-ejemplo"),
  ecuacionEjemplo: document.getElementById("ecuacion-ejemplo"),
  interpretacionEjemplo: document.getElementById("interpretacion-ejemplo"),
  pasosEjemplo: document.getElementById("pasos-ejemplo"),
  btnEjemploAnterior: document.getElementById("btn-ejemplo-anterior"),
  btnEjemploSiguiente: document.getElementById("btn-ejemplo-siguiente"),
  btnIrEjercicios: document.getElementById("btn-ir-ejercicios"),
  progresoEjercicio: document.getElementById("progreso-ejercicio"),
  progresoRonda: document.getElementById("progreso-ronda"),
  textoPregunta: document.getElementById("texto-pregunta"),
  zonaRespuesta: document.getElementById("zona-respuesta"),
  btnComprobar: document.getElementById("btn-comprobar"),
  btnSiguienteEjercicio: document.getElementById("btn-siguiente-ejercicio"),
  retroalimentacion: document.getElementById("retroalimentacion"),
  resumenRonda: document.getElementById("resumen-ronda"),
  barraBien: document.getElementById("barra-bien"),
  barraMal: document.getElementById("barra-mal"),
  textoBien: document.getElementById("texto-bien"),
  textoMal: document.getElementById("texto-mal"),
  analisisDesempeno: document.getElementById("analisis-desempeno"),
  btnNuevaRonda: document.getElementById("btn-nueva-ronda"),
  btnIrDashboard: document.getElementById("btn-ir-dashboard"),
  selectDificultad: document.getElementById("select-dificultad"),
  btnGuardarDificultad: document.getElementById("btn-guardar-dificultad"),
  mensajeDificultad: document.getElementById("mensaje-dificultad"),
  avatarCuenta: document.getElementById("avatar-cuenta"),
  dashUsuario: document.getElementById("dash-usuario"),
  dashResumenGuardado: document.getElementById("dash-resumen-guardado"),
  metricaSesiones: document.getElementById("metrica-sesiones"),
  metricaMinutos: document.getElementById("metrica-minutos"),
  historialSesiones: document.getElementById("historial-sesiones"),
  listaRecomendaciones: document.getElementById("lista-recomendaciones"),
  resumenArchivosDash: document.getElementById("resumen-archivos-dash"),
  widgetAcompanamiento: document.getElementById("widget-acompanamiento"),
  panelChatFlotante: document.getElementById("panel-chat-flotante"),
  btnToggleChat: document.getElementById("btn-toggle-chat"),
  btnCerrarChat: document.getElementById("btn-cerrar-chat"),
  chipsEstado: Array.from(document.querySelectorAll(".chip-estado")),
  chatMensajes: document.getElementById("chat-mensajes"),
  formChat: document.getElementById("form-chat"),
  inputChat: document.getElementById("input-chat"),
  btnDashboardMenu: document.getElementById("btn-dashboard-menu"),
  btnDashboardNuevaSesion: document.getElementById("btn-dashboard-nueva-sesion"),
  btnDashboardCerrarSesion: document.getElementById("btn-dashboard-cerrar-sesion")
};

function actualizarVisibilidadSesion() {
  const haySesion = Boolean(estadoApp.nombre);
  el.btnAbrirDashboard.classList.toggle("oculta", !haySesion);
  el.btnCerrarSesion.classList.toggle("oculta", !haySesion);
  el.widgetAcompanamiento.classList.toggle("oculta", !haySesion);
}

function mostrarVista(nombreVista) {
  Object.entries(vistas).forEach(([clave, seccion]) => {
    seccion.classList.toggle("oculta", clave !== nombreVista);
  });
  el.contenedorPrincipal.classList.toggle("modo-dashboard", nombreVista === "dashboard");
  actualizarVisibilidadSesion();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function mostrarVista(nombreVista) {
  Object.entries(vistas).forEach(([clave, seccion]) => {
    seccion.classList.toggle("oculta", clave !== nombreVista);
  });
  el.contenedorPrincipal.classList.toggle("modo-dashboard", nombreVista === "dashboard");
  actualizarVisibilidadSesion();
  sincronizarCronometroConVista(nombreVista);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function obtenerLeccionActual() {
  return (
    LECCIONES_QUIMICA_2.find((item) => item.id === estadoApp.leccionId) ||
    LECCIONES_QUIMICA_2[0]
  );
}

function poblarSelectores() {
  el.selectLeccion.innerHTML = "";
  LECCIONES_QUIMICA_2.forEach((leccion) => {
    const option = document.createElement("option");
    option.value = leccion.id;
    option.textContent = leccion.titulo;
    el.selectLeccion.appendChild(option);
  });
  el.selectLeccion.value = estadoApp.leccionId;

  el.selectDificultad.innerHTML = "";
  OPCIONES_DIFICULTAD.forEach((opcion) => {
    const option = document.createElement("option");
    option.value = opcion;
    option.textContent = opcion;
    el.selectDificultad.appendChild(option);
  });
  if (estadoApp.ultimaDificultad) {
    el.selectDificultad.value = estadoApp.ultimaDificultad;
  }
}

function seleccionarTiempo(minutos) {
  estadoApp.minutosEstudio = minutos;
  estadoApp.segundosRestantes = minutos * 60;
  el.botonesTiempo.forEach((btn) => {
    const activo = Number(btn.dataset.minutos) === minutos;
    btn.classList.toggle("activa", activo);
    const indicador = btn.querySelector(".indicador-tiempo");
    if (indicador) {
      indicador.textContent = activo ? "✓" : "○";
    }
  });
}

function formatearTiempo(totalSegundos) {
  const mins = Math.floor(totalSegundos / 60);
  const segs = totalSegundos % 60;
  return `${String(mins).padStart(2, "0")}:${String(segs).padStart(2, "0")}`;
}

function iniciarTemporizador() {
  function obtenerFechaHoy() {
  const fecha = new Date();
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");

  return `${anio}-${mes}-${dia}`;
}

function registrarSegundoEstudio() {
  const fecha = obtenerFechaHoy();

  if (!estadoApp.segundosEstudioPorDia[fecha]) {
    estadoApp.segundosEstudioPorDia[fecha] = 0;
  }

  estadoApp.segundosEstudioPorDia[fecha]++;

  if (estadoApp.segundosEstudioPorDia[fecha] % 15 === 0) {
    guardarPerfilUsuario();
    actualizarManzanita();
  }
}

function obtenerMinutosHoy() {
  const segundos =
    Number(estadoApp.segundosEstudioPorDia[obtenerFechaHoy()]) || 0;

  return Math.floor(segundos / 60);
}

function obtenerRachaActual() {
  const hoy = obtenerFechaHoy();
  const fecha = new Date();

  // Si hoy todavía no se cumple el objetivo,
  // se revisa la racha desde ayer.
  if (
    (Number(estadoApp.segundosEstudioPorDia[hoy]) || 0) < 1200
  ) {
    fecha.setDate(fecha.getDate() - 1);
  }

  let racha = 0;

  while (true) {
    const clave =
      `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`;

    const segundos =
      Number(estadoApp.segundosEstudioPorDia[clave]) || 0;

    if (segundos < 1200) break;

    racha++;
    fecha.setDate(fecha.getDate() - 1);
  }

  return racha;
}
  clearInterval(estadoApp.intervaloTimer);
  estadoApp.segundosRestantes = estadoApp.minutosEstudio * 60;
  el.temporizador.classList.remove("oculta");
  el.temporizador.textContent = formatearTiempo(estadoApp.segundosRestantes);

  estadoApp.intervaloTimer = setInterval(() => {
    estadoApp.segundosRestantes -= 1;
    if (estadoApp.segundosRestantes <= 0) {
      clearInterval(estadoApp.intervaloTimer);
      estadoApp.segundosRestantes = 0;
      el.temporizador.textContent = "00:00";
      hablarTexto("Tiempo de estudio completado. ¡Buen trabajo!");
      return;
    }
    el.temporizador.textContent = formatearTiempo(estadoApp.segundosRestantes);
  }, 1000);
}

function actualizarTextoTemporizador(pausado = false) {
  const base = formatearTiempo(estadoApp.segundosRestantes);
  el.temporizador.textContent = pausado ? `${base} · Pausa` : base;
  el.temporizador.classList.toggle("pausado", pausado);
}

function reanudarTemporizador() {
  if (!estadoApp.nombre || estadoApp.segundosRestantes <= 0) {
    actualizarTextoTemporizador(true);
    return;
  }

  clearInterval(estadoApp.intervaloTimer);
  el.temporizador.classList.remove("oculta");
  actualizarTextoTemporizador(false);

  estadoApp.intervaloTimer = setInterval(() => {
    estadoApp.segundosRestantes -= 1;
    registrarSegundoEstudio();
    if (estadoApp.segundosRestantes <= 0) {
      clearInterval(estadoApp.intervaloTimer);
      estadoApp.intervaloTimer = null;
      estadoApp.segundosRestantes = 0;
      actualizarTextoTemporizador(false);
      hablarTexto("Tiempo de estudio completado. ¡Buen trabajo!");
      return;
    }
    actualizarTextoTemporizador(false);
  }, 1000);
}

function pausarTemporizador() {
  clearInterval(estadoApp.intervaloTimer);
  estadoApp.intervaloTimer = null;
  if (estadoApp.nombre && estadoApp.segundosRestantes > 0) {
    el.temporizador.classList.remove("oculta");
    actualizarTextoTemporizador(true);
  }
}

function sincronizarCronometroConVista(nombreVista) {
  if (!estadoApp.nombre) {
    detenerTemporizador();
    return;
  }

  if (nombreVista === "ejercicios") {
    reanudarTemporizador();
  } else {
    pausarTemporizador();
  }
}

function detenerTemporizador() {
  clearInterval(estadoApp.intervaloTimer);
  estadoApp.intervaloTimer = null;
  el.temporizador.classList.add("oculta");
}

function hablarTexto(texto) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(texto);
  utterance.lang = "es-MX";
  utterance.rate = 0.95;
  window.speechSynthesis.speak(utterance);
}

function renderizarBiblioteca() {
  const leccion = obtenerLeccionActual();
  const filtro = el.filtroRecursos.value;
  const baseRecursos = typeof RECURSOS_QUIMICA_2 !== "undefined" && Array.isArray(RECURSOS_QUIMICA_2)
    ? RECURSOS_QUIMICA_2
    : [];
  const extraLeccion = Array.isArray(leccion.recursos) ? leccion.recursos : [];
  const todos = [...baseRecursos, ...extraLeccion];

  const filtrados =
    filtro === "todos" ? todos : todos.filter((item) => item.tipo === filtro);

  el.subtituloBiblioteca.textContent = `Tema seleccionado: ${leccion.titulo}. Mostrando ${filtrados.length} recurso(s).`;
  el.listaRecursos.innerHTML = "";

  if (filtrados.length === 0) {
    const p = document.createElement("p");
    p.className = "subtexto";
    p.textContent = "No hay recursos en esta categoría.";
    el.listaRecursos.appendChild(p);
    return;
  }

  filtrados.forEach((recurso) => {
    const enlace = document.createElement("a");
    enlace.className = "recurso-item";
    enlace.href = recurso.url;
    enlace.target = "_blank";
    enlace.rel = "noopener noreferrer";

    const tipo = document.createElement("span");
    tipo.className = "recurso-tipo";
    tipo.textContent = recurso.tipo;

    const titulo = document.createElement("span");
    titulo.className = "recurso-titulo";
    titulo.textContent = recurso.titulo;

    enlace.appendChild(tipo);
    enlace.appendChild(titulo);

    if (recurso.descripcion) {
      const desc = document.createElement("span");
      desc.className = "subtexto";
      desc.textContent = recurso.descripcion;
      enlace.appendChild(desc);
    }

    el.listaRecursos.appendChild(enlace);
  });
}

function renderizarLeccion() {
  const leccion = obtenerLeccionActual();
  el.tituloLeccion.textContent = leccion.titulo;

  el.listaPuntosClave.innerHTML = "";
  leccion.puntosClave.forEach((punto) => {
    const li = document.createElement("li");
    li.textContent = punto;
    el.listaPuntosClave.appendChild(li);
  });

  renderizarEjemplo();
}

function renderizarEjemplo() {
  const leccion = obtenerLeccionActual();
  const ejemplos = leccion.ejemplos;
  const ejemplo = ejemplos[estadoApp.indiceEjemplo];

  el.tituloEjemplo.textContent = `${ejemplo.titulo} (${estadoApp.indiceEjemplo + 1}/${ejemplos.length})`;
  el.enunciadoEjemplo.textContent = ejemplo.enunciado;
  el.ecuacionEjemplo.textContent =
    ejemplo.ecuacion || ejemplo.ecuacionBalanceada || ejemplo.ecuacionSinBalancear || "";
  el.interpretacionEjemplo.textContent = ejemplo.interpretacion || "";

  el.pasosEjemplo.innerHTML = "";
  if (Array.isArray(ejemplo.pasos)) {
    ejemplo.pasos.forEach((paso) => {
      const p = document.createElement("p");
      p.textContent = paso;
      el.pasosEjemplo.appendChild(p);
    });
  }

  el.btnEjemploAnterior.disabled = estadoApp.indiceEjemplo === 0;
  el.btnEjemploSiguiente.disabled = estadoApp.indiceEjemplo === ejemplos.length - 1;
}

function normalizarEcuacion(texto) {
  return texto
    .toLowerCase()
    .replaceAll("→", "->")
    .replaceAll("⇒", "->")
    .replace(/\s+/g, "")
    .trim();
}

function reiniciarRonda(ocultarReporte = true) {
  estadoApp.rondaRespondidos = 0;
  estadoApp.rondaBien = 0;
  estadoApp.rondaMal = 0;
  if (ocultarReporte) {
    el.resumenRonda.classList.add("oculta");
  }
  actualizarProgresoRonda();
}

function actualizarProgresoRonda() {
  const actualEnRonda = Math.min(estadoApp.rondaRespondidos + 1, TAMANO_RONDA);
  el.progresoRonda.textContent = `Ronda de práctica: ${actualEnRonda} de ${TAMANO_RONDA} ejercicios · Aciertos: ${estadoApp.rondaBien} | Errores: ${estadoApp.rondaMal}`;
}

function generarAnalisisRonda(bien, mal, minutosProgramados) {
  const porcentaje = Math.round((bien / TAMANO_RONDA) * 100);
  if (bien >= 7) {
    return `Excelente ritmo (${bien}/${TAMANO_RONDA}, ${porcentaje}%). Dominas bien este bloque dentro de tu sesión de ${minutosProgramados} min.`;
  }
  if (bien >= 4) {
    return `Buen avance (${bien}/${TAMANO_RONDA}, ${porcentaje}%). Vas por buen camino; repasa los ${mal} fallos clave y sigue practicando.`;
  }
  return `Tuviste ${bien} aciertos y ${mal} errores (${porcentaje}%). Conviene revisar los ejemplos paso a paso antes de continuar.`;
}

function registrarSesionRonda(bien, mal) {
  const leccion = obtenerLeccionActual();
  const fechaTexto = new Date().toLocaleString("es-MX", {
    dateStyle: "short",
    timeStyle: "short"
  });

  estadoApp.sesionesGuardadas.unshift({
    id: Date.now(),
    fecha: fechaTexto,
    tema: leccion.titulo,
    tiempoProgramadoMin: estadoApp.minutosEstudio,
    bien,
    mal,
    total: TAMANO_RONDA
  });
  const fecha = obtenerFechaHoy();

if (!estadoApp.rondasPorDia[fecha]) {
  estadoApp.rondasPorDia[fecha] = 0;
}

estadoApp.rondasPorDia[fecha] += 1;
  guardarPerfilUsuario();
}

function mostrarReporteRonda() {
  const bien = estadoApp.rondaBien;
  const mal = estadoApp.rondaMal;

  el.textoBien.textContent = String(bien);
  el.textoMal.textContent = String(mal);
  el.barraBien.style.width = `${(bien / TAMANO_RONDA) * 100}%`;
  el.barraMal.style.width = `${(mal / TAMANO_RONDA) * 100}%`;
  el.analisisDesempeno.textContent = generarAnalisisRonda(bien, mal, estadoApp.minutosEstudio);
  el.resumenRonda.classList.remove("oculta");

  registrarSesionRonda(bien, mal);
}

function renderizarEjercicio() {
  const leccion = obtenerLeccionActual();
  const ejercicios = leccion.ejercicios;
  const ejercicio = ejercicios[estadoApp.indiceEjercicio];

  el.progresoEjercicio.textContent = `Ejercicio ${estadoApp.indiceEjercicio + 1} de ${ejercicios.length}`;
  actualizarProgresoRonda();
  el.textoPregunta.textContent = ejercicio.pregunta;
  el.zonaRespuesta.innerHTML = "";
  el.retroalimentacion.classList.add("oculta");
  el.retroalimentacion.classList.remove("ok", "error");
  el.btnSiguienteEjercicio.classList.add("oculta");
  el.btnComprobar.disabled = false;

  if (ejercicio.tipo === "opcion_multiple") {
    const lista = document.createElement("div");
    lista.className = "opciones-lista";

    ejercicio.opciones.forEach((opcion, idx) => {
      const label = document.createElement("label");
      label.className = "opcion-item";

      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = "opcion-ejercicio";
      radio.value = String(idx);

      const span = document.createElement("span");
      span.textContent = opcion;

      label.appendChild(radio);
      label.appendChild(span);
      lista.appendChild(label);
    });

    el.zonaRespuesta.appendChild(lista);
  } else {
    const input = document.createElement("input");
    input.type = "text";
    input.id = "input-respuesta-abierta";
    input.placeholder = "Ejemplo: 6HBr + 2Fe -> 2FeBr3 + 3H2";
    el.zonaRespuesta.appendChild(input);
  }
}

function comprobarRespuesta() {
  if (!el.btnComprobar.disabled && el.btnSiguienteEjercicio.classList.contains("oculta")) {
    const leccion = obtenerLeccionActual();
    const ejercicio = leccion.ejercicios[estadoApp.indiceEjercicio];
    let esCorrecta = false;

    if (ejercicio.tipo === "opcion_multiple") {
      const marcada = document.querySelector('input[name="opcion-ejercicio"]:checked');
      if (!marcada) {
        el.retroalimentacion.textContent = "Selecciona una opción antes de comprobar.";
        el.retroalimentacion.className = "retroalimentacion error";
        return;
      }
      esCorrecta = Number(marcada.value) === ejercicio.respuestaCorrecta;
    } else {
      const input = document.getElementById("input-respuesta-abierta");
      const valor = (input ? input.value : "").trim();
      if (!valor) {
        el.retroalimentacion.textContent = "Escribe tu ecuación antes de comprobar.";
        el.retroalimentacion.className = "retroalimentacion error";
        return;
      }
      const normalizadaUsuario = normalizarEcuacion(valor);
      esCorrecta = ejercicio.respuestasAceptadas.some(
        (resp) => normalizarEcuacion(resp) === normalizadaUsuario
      );
    }

    el.btnComprobar.disabled = true;
    estadoApp.rondaRespondidos += 1;
    if (esCorrecta) {
      estadoApp.rondaBien += 1;
    } else {
      estadoApp.rondaMal += 1;
    }

    el.retroalimentacion.classList.remove("oculta", "ok", "error");
    if (esCorrecta) {
      el.retroalimentacion.classList.add("ok");
      el.retroalimentacion.textContent = `¡Correcto! ${ejercicio.explicacion}`;
    } else {
      el.retroalimentacion.classList.add("error");
      const modelo = ejercicio.respuestaModelo ? ` Respuesta sugerida: ${ejercicio.respuestaModelo}.` : "";
      el.retroalimentacion.textContent = `Aún no coincide.${modelo} ${ejercicio.explicacion}`;
    }

    if (ejercicio.dificultadAsociada) {
      el.selectDificultad.value = ejercicio.dificultadAsociada;
    }

    actualizarProgresoRonda();

    if (estadoApp.rondaRespondidos >= TAMANO_RONDA) {
      mostrarReporteRonda();
      el.btnSiguienteEjercicio.classList.add("oculta");
    } else {
      el.btnSiguienteEjercicio.classList.remove("oculta");
    }
  }
}

function renderizarDashboard() {
  const usuarioTexto = estadoApp.nombre ? estadoApp.nombre : "Invitado";
  const iniciales = usuarioTexto
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("") || "Q2";

  el.avatarCuenta.textContent = iniciales;
  const temaActual = obtenerLeccionActual().titulo;
  el.dashUsuario.textContent = `Cuenta activa: ${usuarioTexto} · Tema actual: ${temaActual}`;

  const totalSesiones = estadoApp.sesionesGuardadas.length;
  el.metricaSesiones.textContent = String(totalSesiones);

  if (totalSesiones === 0) {
    el.metricaMinutos.textContent = "0";
    el.dashResumenGuardado.textContent = `Sesiones de ${usuarioTexto}: 0 guardadas. Solo se muestran los registros de esta cuenta.`;
    el.historialSesiones.innerHTML = "";
    const vacio = document.createElement("p");
    vacio.className = "subtexto";
    vacio.textContent = "Sin sesiones registradas todavía en esta cuenta.";
    el.historialSesiones.appendChild(vacio);
  } else {
    const minutosAcumulados = estadoApp.sesionesGuardadas.reduce(
      (acc, s) => acc + (Number(s.tiempoProgramadoMin) || 0),
      0
    );
    el.metricaMinutos.textContent = String(minutosAcumulados);
    el.dashResumenGuardado.textContent = `Sesiones guardadas de ${usuarioTexto}: ${totalSesiones} · Tiempo acumulado: ${minutosAcumulados} min`;

    el.historialSesiones.innerHTML = "";
    estadoApp.sesionesGuardadas.forEach((sesion) => {
      const item = document.createElement("div");
      item.className = "sesion-item";

      const titulo = document.createElement("span");
      titulo.className = "recurso-titulo";
      titulo.textContent = `${sesion.tema} (${sesion.fecha})`;

      const detalle = document.createElement("span");
      detalle.className = "subtexto";
      detalle.textContent = `Tiempo: ${sesion.tiempoProgramadoMin} min · Bien: ${sesion.bien}/${sesion.total} · Mal: ${sesion.mal}/${sesion.total}`;

      item.appendChild(titulo);
      item.appendChild(detalle);
      el.historialSesiones.appendChild(item);
    });
  }

  renderizarRecomendaciones();
  renderizarResumenArchivosDash();
  renderizarRetosYRachas();
}

function renderizarResumenArchivosDash() {
  el.resumenArchivosDash.innerHTML = "";
  const listaBase = typeof RECURSOS_QUIMICA_2 !== "undefined" && Array.isArray(RECURSOS_QUIMICA_2)
    ? RECURSOS_QUIMICA_2
    : [];

  const conteos = [
    { tipo: "PDF / Guía IPN", etiqueta: "Guías PDF del IPN" },
    { tipo: "Video", etiqueta: "Videos de apoyo" },
    { tipo: "Artículo web", etiqueta: "Artículos SciELO" }
  ];

  conteos.forEach((c) => {
    const total = listaBase.filter((r) => r.tipo === c.tipo).length;
    const caja = document.createElement("div");
    caja.className = "recomendacion-item";

    const t = document.createElement("span");
    t.className = "recurso-titulo";
    t.textContent = `${c.etiqueta} (${total})`;

    const d = document.createElement("span");
    d.className = "subtexto";
    d.textContent = "Disponibles en la biblioteca de recursos.";

    caja.appendChild(t);
    caja.appendChild(d);
    el.resumenArchivosDash.appendChild(caja);
  });
}

function renderizarRecomendaciones() {
  el.listaRecomendaciones.innerHTML = "";
  const recomendaciones = [];

  if (estadoApp.ultimaDificultad && estadoApp.ultimaDificultad !== "Nada, todo claro") {
    recomendaciones.push({
      titulo: `Reforzar: ${estadoApp.ultimaDificultad}`,
      detalle: "Vuelve a los ejemplos paso a paso del tema y usa el audio para fijar los conceptos."
    });
  }

  LECCIONES_QUIMICA_2.forEach((leccion) => {
    if (leccion.id !== estadoApp.leccionId) {
      recomendaciones.push({
        titulo: `Explorar tema: ${leccion.titulo}`,
        detalle: leccion.puntosClave[0] || "Practica con sus ejemplos y rondas de 8 ejercicios."
      });
    }
  });

  recomendaciones.push({
    titulo: "Guías PDF del IPN y artículos de apoyo",
    detalle: "Abre la biblioteca de recursos para consultar materiales complementarios a tu ritmo."
  });

  recomendaciones.slice(0, 3).forEach((rec) => {
    const caja = document.createElement("div");
    caja.className = "recomendacion-item";

    const t = document.createElement("span");
    t.className = "recurso-titulo";
    t.textContent = rec.titulo;

    const d = document.createElement("span");
    d.className = "subtexto";
    d.textContent = rec.detalle;

    caja.appendChild(t);
    caja.appendChild(d);
    el.listaRecomendaciones.appendChild(caja);
  });
}

function obtenerGuiaPorTemaActual(nombre) {
  const leccion = obtenerLeccionActual();
  const saludo = nombre ? `${nombre}, ` : "";

  if (leccion.id === "reacciones-compuestos-organicos") {
    return `${saludo}guía rápida para Reacciones de compuestos orgánicos: 1) Ubica el grupo funcional o enlace (alcanos = sustitución; alquenos/alquinos = adición; benceno = sustitución para cuidar su aromaticidad). 2) Revisa si hay compuestos oxigenados (-OH, ácidos carboxílicos, ésteres). 3) Haz 2 ejemplos y luego prueba los ejercicios.`;
  }
  if (leccion.id === "estado-gaseoso") {
    return `${saludo}guía rápida para Estado gaseoso: 1) Pasa siempre la temperatura a kelvin (K = °C + 273.15) antes de calcular. 2) Identifica qué variable se mantiene constante (Boyle: T cte; Charles: P cte; Gay-Lussac: V cte) o usa PV = nRT. 3) Relaciona el fenómeno con efectos en la atmósfera.`;
  }
  if (leccion.id === "disoluciones-quimicas") {
    return `${saludo}guía rápida para Disoluciones químicas: 1) Distingue soluto y disolvente y clasifica la disolución. 2) Revisa si piden concentración física (% m/m, % m/v, % v/v) o química (M = mol/L, N = eq/L). 3) Para peso equivalente usa PEQ = masa molar / θ y en equivalencia iguala Va·Na = Vb·Nb.`;
  }
  return `${saludo}guía rápida para Electroquímica: 1) Recuerda que en el ÁNODO ocurre la oxidación y en el CÁTODO la reducción. 2) Diferencia celda galvánica (espontánea, genera corriente) de electrolítica (requiere fuente externa) y acumuladores. 3) Usa E°celda = E°cátodo - E°ánodo y Q = I·t para Faraday.`;
}

function responderGuiaEstudio(tipoGuia) {
  const nombre = estadoApp.nombre ? `${estadoApp.nombre}, ` : "";
  const leccion = obtenerLeccionActual();

  if (tipoGuia === "tema") {
    return obtenerGuiaPorTemaActual(estadoApp.nombre);
  }
  if (tipoGuia === "ronda") {
    return `${saludoOrEmpty(nombre)}plan para tu ronda de 8 ejercicios en "${leccion.titulo}": resuelve sin prisa, lee la explicación cuando falle una respuesta y anota qué subtema te costó más para repasarlo con un ejemplo.`;
  }
  return `${saludoOrEmpty(nombre)}cómo estudiar hoy en 3 pasos: 1) Lee los puntos clave y un ejemplo resuelto en voz baja o con audio. 2) Resuelve de 4 a 8 ejercicios comprobando cada uno. 3) Si algo se atora, vuelve a los ejemplos antes de seguir.`;
}

function saludoOrEmpty(nombre) {
  return nombre || "";
}

function responderChatbotEmocional(textoUsuario) {
  const limpio = textoUsuario.toLowerCase().trim();
  const nombre = estadoApp.nombre ? `${estadoApp.nombre}, ` : "";

  if (limpio.includes("guía") || limpio.includes("guia") || limpio.includes("tema") || limpio.includes("organ") || limpio.includes("gas") || limpio.includes("disol") || limpio.includes("electro")) {
    return obtenerGuiaPorTemaActual(estadoApp.nombre);
  }
  if (limpio.includes("cans") || limpio.includes("sueño") || limpio.includes("agot")) {
    return `${nombre}se vale sentir cansancio, no estás solo en esto. Haz una pausa corta de 3 a 5 minutos, toma agua y retomamos con un solo ejemplo tranquilo del tema.`;
  }
  if (limpio.includes("frustr") || limpio.includes("difícil") || limpio.includes("dificil") || limpio.includes("no entiendo") || limpio.includes("mal") || limpio.includes("ator")) {
    return `${nombre}respiramos un momento: equivocarse al practicar es parte normal de aprender química. Vamos paso a paso: revisa un ejemplo resuelto, apóyate en el audio y si quieres dime qué parte del tema se te complica.`;
  }
  if (limpio.includes("motiv") || limpio.includes("bien") || limpio.includes("ánimo") || limpio.includes("animo")) {
    return `${nombre}me da mucho gusto leerte así, ese impulso ayuda muchísimo. Si quieres, arma una ronda de 8 ejercicios o revisa un PDF relevante para afianzar lo que ya dominas.`;
  }
  return `${nombre}aquí estoy para acompañarte y guiarte sin presiones. Cuéntame cómo te sientes o pregúntame por una guía de estudio del tema que estés viendo.`;
}

function renderizarChat() {
  el.chatMensajes.innerHTML = "";
  estadoApp.chatHistorial.forEach((msg) => {
    const burbuja = document.createElement("div");
    burbuja.className = `chat-burbuja ${msg.remitente === "usuario" ? "chat-usuario" : "chat-bot"}`;
    burbuja.textContent = msg.texto;
    el.chatMensajes.appendChild(burbuja);
  });
  el.chatMensajes.scrollTop = el.chatMensajes.scrollHeight;
}

function agregarMensajeChat(texto, remitente) {
  estadoApp.chatHistorial.push({ remitente, texto });
  if (estadoApp.chatHistorial.length > 30) {
    estadoApp.chatHistorial = estadoApp.chatHistorial.slice(-30);
  }
  guardarPerfilUsuario();
  renderizarChat();
}

function alternarChatFlotante(forzarEstado) {
  const estaAbierto = !el.panelChatFlotante.classList.contains("oculta");
  const abrir = typeof forzarEstado === "boolean" ? forzarEstado : !estaAbierto;
  el.panelChatFlotante.classList.toggle("oculta", !abrir);
  el.btnToggleChat.setAttribute("aria-expanded", String(abrir));
  if (abrir) {
    renderizarChat();
    el.chatMensajes.scrollTop = el.chatMensajes.scrollHeight;
  }
}

function cerrarSesionUsuario() {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
  detenerTemporizador();
  alternarChatFlotante(false);
  limpiarUsuarioActivoStorage();

  const frescura = crearEstadoInicial();
  Object.assign(estadoApp, frescura);

  el.inputNombre.value = "";
  el.estadoUsuario.textContent = "Aprende a tu ritmo";
  el.mensajeDificultad.textContent = "";
  poblarSelectores();
  seleccionarTiempo(30);
  renderizarChat();
  mostrarVista("bienvenida");
}
function inicializarManzanita() {
  if (document.getElementById("mascota-quimica")) return;

  const mascota = document.createElement("div");
  mascota.id = "mascota-quimica";

  mascota.innerHTML = `
    <div class="manzanita-mensaje" id="manzanita-mensaje">
      ¡Hola! 🍎 Vamos a aprender química.
    </div>

    <div class="manzanita-personaje" id="manzanita-personaje">
      🍎
    </div>
  `;

  document.body.appendChild(mascota);

  mascota.addEventListener("click", () => {
    const minutos = obtenerMinutosHoy();

    let mensaje = "¡Vamos paso a paso! 🍎";

    if (minutos >= 20) {
      mensaje = "¡Ya cumpliste tus 20 minutos de hoy! 🎉";
    } else if (minutos > 0) {
      mensaje = "¡Buen comienzo! Sigue aprendiendo. 💜";
    }

    document.getElementById("manzanita-mensaje").textContent = mensaje;
  });

  actualizarManzanita();
}

function actualizarManzanita() {
  const personaje = document.getElementById("manzanita-personaje");
  const mensaje = document.getElementById("manzanita-mensaje");

  if (!personaje || !mensaje) return;

  const minutos = obtenerMinutosHoy();

  if (minutos >= 20) {
    mensaje.textContent = "¡Lo lograste! ¡Reto diario cumplido! 🎉";
  } else if (minutos > 0) {
    mensaje.textContent = "¡Muy bien! Ya comenzaste a estudiar. 💜";
  } else {
    mensaje.textContent = "¡Hola! ¿Lista para estudiar química?";
  }
}
function inicializarEventos() {
  el.formNombre.addEventListener("submit", (e) => {
    e.preventDefault();
    const nombre = el.inputNombre.value.trim();
    if (!nombre) return;
    cargarPerfilUsuario(nombre);
    el.estadoUsuario.textContent = `Hola, ${estadoApp.nombre}`;
    poblarSelectores();
    seleccionarTiempo(estadoApp.minutosEstudio || 30);
    renderizarChat();
    guardarPerfilUsuario();
    mostrarVista("configuracion");
  });

  el.botonesTiempo.forEach((btn) => {
    btn.addEventListener("click", () => {
      seleccionarTiempo(Number(btn.dataset.minutos));
    });
  });

el.btnIniciarEstudio.addEventListener("click", () => {
    estadoApp.leccionId = el.selectLeccion.value;
    estadoApp.indiceEjemplo = 0;
    estadoApp.indiceEjercicio = 0;
    estadoApp.segundosRestantes = estadoApp.minutosEstudio * 60;
    reiniciarRonda(true);
    const leccion = obtenerLeccionActual();
    el.estadoUsuario.textContent = `${estadoApp.nombre} · ${estadoApp.minutosEstudio} min`;
    el.resumenSesionMenu.textContent = `Tema: ${leccion.titulo} · Tiempo programado: ${estadoApp.minutosEstudio} minutos.`;
    guardarPerfilUsuario();
    mostrarVista("menu");
  });

  el.btnAbrirDashboard.addEventListener("click", () => {
    renderizarDashboard();
    mostrarVista("dashboard");
  });

  el.btnCerrarSesion.addEventListener("click", cerrarSesionUsuario);
  el.btnDashboardCerrarSesion.addEventListener("click", cerrarSesionUsuario);

  el.btnMenuEjercicios.addEventListener("click", () => {
    estadoApp.indiceEjercicio = 0;
    reiniciarRonda(true);
    renderizarEjercicio();
    mostrarVista("ejercicios");
  });

  el.btnMenuRecursos.addEventListener("click", () => {
    el.filtroRecursos.value = "todos";
    renderizarBiblioteca();
    mostrarVista("recursos");
  });

  el.btnVolverConfig.addEventListener("click", () => {
    mostrarVista("configuracion");
  });

  el.filtroRecursos.addEventListener("change", renderizarBiblioteca);

  el.btnVolverMenuRecursos.addEventListener("click", () => {
    mostrarVista("menu");
  });

  el.btnVerEjemplosTema.addEventListener("click", () => {
    estadoApp.indiceEjemplo = 0;
    renderizarLeccion();
    mostrarVista("estudio");
  });

  el.btnIrEjerciciosDesdeRecursos.addEventListener("click", () => {
    estadoApp.indiceEjercicio = 0;
    reiniciarRonda(true);
    renderizarEjercicio();
    mostrarVista("ejercicios");
  });

  el.btnAudioLeccion.addEventListener("click", () => {
    const leccion = obtenerLeccionActual();
    const ejemplo = leccion.ejemplos[estadoApp.indiceEjemplo];
    const textoAudio = ejemplo.audioTexto || leccion.resumenAudio;
    hablarTexto(textoAudio);
  });

  el.btnEjemploAnterior.addEventListener("click", () => {
    if (estadoApp.indiceEjemplo > 0) {
      estadoApp.indiceEjemplo -= 1;
      renderizarEjemplo();
    }
  });

  el.btnEjemploSiguiente.addEventListener("click", () => {
    const total = obtenerLeccionActual().ejemplos.length;
    if (estadoApp.indiceEjemplo < total - 1) {
      estadoApp.indiceEjemplo += 1;
      renderizarEjemplo();
    }
  });

  el.btnIrEjercicios.addEventListener("click", () => {
    estadoApp.indiceEjercicio = 0;
    reiniciarRonda(true);
    renderizarEjercicio();
    mostrarVista("ejercicios");
  });

  el.btnComprobar.addEventListener("click", comprobarRespuesta);

  el.btnSiguienteEjercicio.addEventListener("click", () => {
    const total = obtenerLeccionActual().ejercicios.length;
    estadoApp.indiceEjercicio = (estadoApp.indiceEjercicio + 1) % total;
    renderizarEjercicio();
  });

  el.btnNuevaRonda.addEventListener("click", () => {
    reiniciarRonda(true);
    renderizarEjercicio();
  });

  el.btnIrDashboard.addEventListener("click", () => {
    renderizarDashboard();
    mostrarVista("dashboard");
  });

  el.btnGuardarDificultad.addEventListener("click", () => {
    const seleccion = el.selectDificultad.value;
    estadoApp.ultimaDificultad = seleccion;
    guardarPerfilUsuario();

    if (seleccion === "Nada, todo claro") {
      el.mensajeDificultad.textContent = "¡Excelente! Todo claro en esta sección.";
      return;
    }
    estadoApp.indiceEjemplo = 0;
    renderizarLeccion();
    mostrarVista("estudio");
    el.mensajeDificultad.textContent = "";
    hablarTexto(`Repasemos ${seleccion}. Aquí tienes un ejemplo para reforzar.`);
  });

  el.btnToggleChat.addEventListener("click", () => alternarChatFlotante());
  el.btnCerrarChat.addEventListener("click", () => alternarChatFlotante(false));

  el.chipsEstado.forEach((chip) => {
    chip.addEventListener("click", () => {
      const etiqueta = chip.textContent.trim();
      agregarMensajeChat(`Me siento ${etiqueta.toLowerCase()}.`, "usuario");
      const respuesta = responderChatbotEmocional(chip.dataset.estado || etiqueta);
      agregarMensajeChat(respuesta, "bot");
    });
  });
  

  

  el.formChat.addEventListener("submit", (e) => {
    e.preventDefault();
    const texto = el.inputChat.value.trim();
    if (!texto) return;
    agregarMensajeChat(texto, "usuario");
    el.inputChat.value = "";
    const respuesta = responderChatbotEmocional(texto);
    agregarMensajeChat(respuesta, "bot");
  });

  el.btnDashboardMenu.addEventListener("click", () => {
    const leccion = obtenerLeccionActual();
    el.resumenSesionMenu.textContent = `Tema: ${leccion.titulo} · Tiempo programado: ${estadoApp.minutosEstudio} minutos.`;
    mostrarVista("menu");
  });

  el.btnDashboardNuevaSesion.addEventListener("click", () => {
    mostrarVista("configuracion");
  });
}

let usuarioActivoInicial = "";
try {
  usuarioActivoInicial = localStorage.getItem(CLAVE_USUARIO_ACTIVO) || "";
} catch (e) {
  usuarioActivoInicial = "";
}

if (usuarioActivoInicial) {
  const perfilesIniciales = leerTodosLosPerfiles();
  const perfil = perfilesIniciales[usuarioActivoInicial];
  if (perfil && perfil.nombre) {
    cargarPerfilUsuario(perfil.nombre);
  }
}

poblarSelectores();
seleccionarTiempo(estadoApp.minutosEstudio || 30);
renderizarChat();
if (estadoApp.nombre) {
  el.inputNombre.value = estadoApp.nombre;
  el.estadoUsuario.textContent = `Hola, ${estadoApp.nombre}`;
  mostrarVista("configuracion");
} else {
  actualizarVisibilidadSesion();
}

inicializarManzanita();
inicializarEventos();
