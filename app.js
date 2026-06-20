// Lógica de la Calculadora de Intereses Tributarios Pro
document.addEventListener("DOMContentLoaded", () => {
  // Inicializar bases de datos y vistas
  initApp();
});

// Inicialización de la Aplicación
function initApp() {
  // 1. Inicializar base de datos de tasas
  getTasasDatabase();

  // 2. Cargar menús desplegables de jurisdicciones
  populateJurisdicciones();

  // 3. Configurar navegación por pestañas (Tabs)
  setupTabs();

  // 4. Configurar eventos del Formulario de la Calculadora
  setupCalculatorForm();

  // 5. Configurar eventos de la sección de Consulta de Tasas
  setupConsultRates();

  // 6. Configurar eventos del Editor de Tasas (Base de Datos)
  setupRatesEditor();

  // 7. Botón global para resetear base de datos en el header
  document.getElementById("btn-reset-db-global").addEventListener("click", handleGlobalReset);
}

// Cargar Jurisdicciones en los selects del DOM
function populateJurisdicciones() {
  const consultSelect = document.getElementById("consult-jurisdiccion");
  const editSelect = document.getElementById("edit-jurisdiccion");

  // Limpiar selects
  consultSelect.innerHTML = "";
  editSelect.innerHTML = "";

  // Llenar select de consulta y editor (incluyendo Nación)
  JURISDICCIONES.forEach(j => {
    const optConsult = document.createElement("option");
    optConsult.value = j.id;
    optConsult.textContent = j.nombre;
    consultSelect.appendChild(optConsult.cloneNode(true));
    editSelect.appendChild(optConsult);
  });
}

// Configuración de Navegación entre Pestañas (Tabs)
function setupTabs() {
  const navButtons = document.querySelectorAll(".nav-btn");
  const tabPanes = document.querySelectorAll(".tab-pane");

  navButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      const targetTab = btn.getAttribute("data-tab");

      // Desactivar botones y paneles
      navButtons.forEach(b => b.classList.remove("active"));
      tabPanes.forEach(p => p.classList.remove("active"));

      // Activar el seleccionado
      btn.classList.add("active");
      document.getElementById(targetTab).classList.add("active");

      // Refrescar datos si es la consulta o el editor
      if (targetTab === "tab-tasas") {
        renderConsultTable();
      } else if (targetTab === "tab-editor") {
        renderEditorTable();
      }
    });
  });
}

// Configuración de la Calculadora de Intereses
function setupCalculatorForm() {
  const form = document.getElementById("calc-form");
  const ambitoNacional = document.getElementById("ambito-nacional");
  const ambitoProvincial = document.getElementById("ambito-provincial");
  const jurisdiccionWrapper = document.getElementById("jurisdiccion-wrapper");
  const calcSelect = document.getElementById("jurisdiccion");

  // Función para actualizar el estado del selector según el ámbito
  const updateAmbitoState = () => {
    if (ambitoNacional.checked) {
      jurisdiccionWrapper.classList.add("disabled-group");
      calcSelect.disabled = true;
      calcSelect.innerHTML = `<option value="arca">Nación (ARCA - ex AFIP)</option>`;
    } else {
      jurisdiccionWrapper.classList.remove("disabled-group");
      calcSelect.disabled = false;
      calcSelect.innerHTML = "";
      
      // Cargar provincias
      const provinciales = JURISDICCIONES.filter(j => !j.esNacional);
      provinciales.forEach(j => {
        const opt = document.createElement("option");
        opt.value = j.id;
        opt.textContent = j.nombre;
        calcSelect.appendChild(opt);
      });
    }
  };

  // Escuchar cambios de ámbito (Nacional / Provincial)
  ambitoNacional.addEventListener("change", updateAmbitoState);
  ambitoProvincial.addEventListener("change", updateAmbitoState);

  // Inicializar estado
  updateAmbitoState();

  // Procesar cálculo al enviar el formulario
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    calcularLiquidacion();
  });
}

// Lógica de Cálculo Principal
function calcularLiquidacion() {
  const ambito = document.querySelector('input[name="ambito"]:checked').value;
  let jurisdiccionId = "arca"; // default nacional

  if (ambito === "provincial") {
    jurisdiccionId = document.getElementById("jurisdiccion").value;
  }

  const concepto = document.getElementById("concepto").value;
  const periodo = document.getElementById("periodo").value;
  const capital = parseFloat(document.getElementById("capital").value);
  const fechaVencimientoStr = document.getElementById("fecha-vencimiento").value;
  const fechaPagoStr = document.getElementById("fecha-pago").value;

  // Conversión segura a fechas locales para evitar desajustes de zona horaria
  const fechaVencimiento = parseLocalDate(fechaVencimientoStr);
  const fechaPago = parseLocalDate(fechaPagoStr);

  // Validaciones de fechas
  if (isNaN(fechaVencimiento.getTime()) || isNaN(fechaPago.getTime())) {
    alert("Por favor ingrese fechas válidas.");
    return;
  }

  // Intereses corren a partir del día posterior al vencimiento
  const fechaInicioIntereses = new Date(fechaVencimiento);
  fechaInicioIntereses.setDate(fechaInicioIntereses.getDate() + 1);

  const emptyState = document.getElementById("empty-state");
  const resultsContainer = document.getElementById("results-container");

  // Si se paga en la fecha de vencimiento o antes, no hay mora
  if (fechaPago <= fechaVencimiento) {
    emptyState.style.display = "none";
    resultsContainer.style.display = "block";
    
    // Rellenar resumen
    document.getElementById("res-total").textContent = formatMoney(capital);
    document.getElementById("res-capital").textContent = formatMoney(capital);
    document.getElementById("res-interes").textContent = formatMoney(0);
    document.getElementById("res-dias").textContent = "0";

    // Metadata
    const jNombre = JURISDICCIONES.find(j => j.id === jurisdiccionId).nombre;
    document.getElementById("meta-ambito").textContent = ambito === "nacional" ? "Nacional" : "Provincial";
    document.getElementById("meta-jurisdiccion").textContent = jNombre;
    document.getElementById("meta-concepto").textContent = concepto;
    document.getElementById("meta-periodo").textContent = formatPeriodo(periodo);
    document.getElementById("meta-vencimiento").textContent = formatLocalDate(fechaVencimiento);
    document.getElementById("meta-pago").textContent = formatLocalDate(fechaPago);

    // Tabla vacía
    const tbody = document.getElementById("breakdown-rows");
    tbody.innerHTML = `<tr><td colspan="6" class="text-center" style="text-align: center; color: var(--text-muted);">Sin mora. Pago realizado a término o antes del vencimiento.</td></tr>`;
    return;
  }

  // Algoritmo de subdivisión por tramos de tasas
  const tramosCalculados = subdividirPeriodoMora(jurisdiccionId, fechaInicioIntereses, fechaPago, capital);

  // Renderizar Resultados
  emptyState.style.display = "none";
  resultsContainer.style.display = "block";

  // Sumar totales
  let totalInteres = 0;
  let totalDias = 0;
  tramosCalculados.forEach(t => {
    totalInteres += t.interes;
    totalDias += t.dias;
  });

  const totalDeuda = capital + totalInteres;

  // Llenar Tarjeta de Resumen
  document.getElementById("res-total").textContent = formatMoney(totalDeuda);
  document.getElementById("res-capital").textContent = formatMoney(capital);
  document.getElementById("res-interes").textContent = formatMoney(totalInteres);
  document.getElementById("res-dias").textContent = totalDias;

  // Llenar metadatos
  const jNombre = JURISDICCIONES.find(j => j.id === jurisdiccionId).nombre;
  document.getElementById("meta-ambito").textContent = ambito === "nacional" ? "Nacional" : "Provincial";
  document.getElementById("meta-jurisdiccion").textContent = jNombre;
  document.getElementById("meta-concepto").textContent = concepto;
  document.getElementById("meta-periodo").textContent = formatPeriodo(periodo);
  document.getElementById("meta-vencimiento").textContent = formatLocalDate(fechaVencimiento);
  document.getElementById("meta-pago").textContent = formatLocalDate(fechaPago);

  // Llenar tabla de tramos
  const tbody = document.getElementById("breakdown-rows");
  tbody.innerHTML = "";

  tramosCalculados.forEach(t => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${formatLocalDate(t.desde)}</td>
      <td>${formatLocalDate(t.hasta)}</td>
      <td class="text-right">${t.tasaMensual.toFixed(3)}%</td>
      <td class="text-right">${t.tasaDiaria.toFixed(5)}%</td>
      <td class="text-right">${t.dias}</td>
      <td class="text-right highlight-gold">${formatMoney(t.interes)}</td>
    `;
    tbody.appendChild(tr);
  });
}

// Algoritmo de Subdivisión de Períodos de Mora por Tasas Históricas
function subdividirPeriodoMora(jurisdiccionId, start_date, end_date, capital) {
  // Obtener tasas de la base de datos local y ordenarlas cronológicamente de menor a mayor para la división
  const db = getTasasDatabase();
  const tasasOriginales = db[jurisdiccionId] || [];
  
  // Clonar y ordenar cronológicamente de más antiguo a más reciente
  const tasas = JSON.parse(JSON.stringify(tasasOriginales))
    .sort((a, b) => new Date(a.desde) - new Date(b.desde));

  // Asegurar que cubra cualquier fecha de vencimiento muy antigua extendiendo el primer tramo al inicio
  if (tasas.length > 0) {
    const primeraTasaDesde = new Date(tasas[0].desde);
    if (start_date < primeraTasaDesde) {
      tasas[0].desde = start_date.toISOString().split('T')[0];
    }
  } else {
    // Si no hay tasas, crear tramo de fallback que abarque todo el periodo
    tasas.push({ desde: start_date.toISOString().split('T')[0], hasta: null, tasaResarcitorio: 3.0, tasaPunitorio: 4.0, norma: "Tasa Fallback" });
  }

  const tramos = [];

  tasas.forEach(t => {
    const t_desde = parseLocalDate(t.desde);
    // Si hasta es null, consideramos una fecha en el futuro lejano (ej. año 9999)
    const t_hasta = t.hasta ? parseLocalDate(t.hasta) : parseLocalDate("9999-12-31");

    // Encontrar la intersección entre [start_date, end_date] y el tramo de vigencia [t_desde, t_hasta]
    const overlap_start = new Date(Math.max(start_date, t_desde));
    const overlap_end = new Date(Math.min(end_date, t_hasta));

    if (overlap_start <= overlap_end) {
      // Calcular cantidad de días transcurridos
      const diffTime = overlap_end.getTime() - overlap_start.getTime();
      const dias = Math.round(diffTime / (1000 * 60 * 60 * 24)) + 1; // inclusivo

      const tasaMensual = t.tasaResarcitorio;
      const tasaDiaria = tasaMensual / 30;
      const interes = capital * (tasaDiaria / 100) * dias;

      tramos.push({
        desde: overlap_start,
        hasta: overlap_end,
        tasaMensual: tasaMensual,
        tasaDiaria: tasaDiaria,
        dias: dias,
        interes: interes,
        norma: t.norma
      });
    }
  });

  // Ordenar tramos cronológicamente
  tramos.sort((a, b) => a.desde - b.desde);

  return tramos;
}

// Configuración de la sección Consulta de Tasas
function setupConsultRates() {
  const consultSelect = document.getElementById("consult-jurisdiccion");
  
  // Refrescar tabla al cambiar de jurisdicción
  consultSelect.addEventListener("change", () => {
    renderConsultTable();
  });
}

// Renderizar tabla en la sección Consulta de Tasas
function renderConsultTable() {
  const jId = document.getElementById("consult-jurisdiccion").value;
  const db = getTasasDatabase();
  const tasas = db[jId] || [];

  const tbody = document.getElementById("consult-tasas-rows");
  tbody.innerHTML = "";

  if (tasas.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="text-center" style="text-align: center; color: var(--text-muted);">No hay tasas registradas para esta jurisdicción.</td></tr>`;
    return;
  }

  tasas.forEach(t => {
    const tr = document.createElement("tr");
    
    const desdeFormatted = formatLocalDate(parseLocalDate(t.desde));
    const hastaFormatted = t.hasta ? formatLocalDate(parseLocalDate(t.hasta)) : "Vigente actualmente";

    tr.innerHTML = `
      <td>${desdeFormatted}</td>
      <td>${hastaFormatted}</td>
      <td class="text-right highlight-gold">${t.tasaResarcitorio.toFixed(3)}%</td>
      <td class="text-right">${t.tasaPunitorio.toFixed(3)}%</td>
      <td>${t.norma || "-"}</td>
    `;
    tbody.appendChild(tr);
  });
}

// Configuración de la Base de Datos (Editor)
function setupRatesEditor() {
  const editSelect = document.getElementById("edit-jurisdiccion");
  const form = document.getElementById("editor-form");
  const btnReset = document.getElementById("btn-reset-db");

  // Refrescar al cambiar de jurisdicción
  editSelect.addEventListener("change", () => {
    renderEditorTable();
  });

  // Enviar formulario para agregar tasa
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    
    const jId = editSelect.value;
    const desde = document.getElementById("edit-desde").value;
    const resarcitorio = parseFloat(document.getElementById("edit-resarcitorio").value);
    const punitorio = parseFloat(document.getElementById("edit-punitorio").value);
    const norma = document.getElementById("edit-norma").value;

    const nuevoTramo = {
      desde: desde,
      hasta: null, // Se calculará al guardar
      tasaResarcitorio: resarcitorio,
      tasaPunitorio: punitorio,
      norma: norma
    };

    agregarOEditarTasa(jId, nuevoTramo);
    
    // Resetear formulario (excepto jurisdicción)
    document.getElementById("edit-desde").value = "";
    document.getElementById("edit-resarcitorio").value = "";
    document.getElementById("edit-punitorio").value = "";
    document.getElementById("edit-norma").value = "";

    // Actualizar vista
    renderEditorTable();
    alert("Tasas actualizadas correctamente.");
  });

  // Botón para resetear a fábrica
  btnReset.addEventListener("click", () => {
    if (confirm("¿Está seguro de que desea restablecer todas las tasas impositivas a los valores por defecto de fábrica? Perderá los tramos personalizados.")) {
      reestablecerBaseDeDatos();
      renderEditorTable();
      populateJurisdicciones(); // Refrescar los selectors
      alert("Base de datos restablecida con éxito.");
    }
  });
}

// Renderizar tabla de administración en la sección Editor
function renderEditorTable() {
  const jId = document.getElementById("edit-jurisdiccion").value;
  const db = getTasasDatabase();
  const tasas = db[jId] || [];

  const tbody = document.getElementById("custom-tasas-rows");
  tbody.innerHTML = "";

  if (tasas.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center" style="text-align: center; color: var(--text-muted);">Sin tramos registrados.</td></tr>`;
    return;
  }

  tasas.forEach(t => {
    const tr = document.createElement("tr");
    
    const desdeFormatted = formatLocalDate(parseLocalDate(t.desde));
    const normaTxt = t.norma || "-";

    tr.innerHTML = `
      <td>${JURISDICCIONES.find(j => j.id === jId).nombre}</td>
      <td>${desdeFormatted}</td>
      <td class="text-right">${t.tasaResarcitorio.toFixed(2)}%</td>
      <td class="text-right">${t.tasaPunitorio.toFixed(2)}%</td>
      <td style="max-width: 150px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${normaTxt}</td>
      <td>
        <button class="btn-delete-row" data-desde="${t.desde}" title="Eliminar Tramo">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      </td>
    `;
    
    // Asignar evento al botón eliminar
    tr.querySelector(".btn-delete-row").addEventListener("click", (e) => {
      const desdeStr = e.currentTarget.getAttribute("data-desde");
      if (confirm(`¿Eliminar el tramo vigente desde ${formatLocalDate(parseLocalDate(desdeStr))}?`)) {
        eliminarTasa(jId, desdeStr);
        renderEditorTable();
      }
    });

    tbody.appendChild(tr);
  });
}

// Manejar reinicio global de la base de datos
function handleGlobalReset() {
  if (confirm("¿Desea restablecer todas las tasas tributarias de todas las jurisdicciones a sus valores históricos predefinidos?")) {
    reestablecerBaseDeDatos();
    populateJurisdicciones();
    alert("Base de datos restablecida a los valores oficiales.");
    // Refrescar vistas activas
    const activeTabBtn = document.querySelector(".nav-btn.active");
    if (activeTabBtn) {
      const activeTabId = activeTabBtn.getAttribute("data-tab");
      if (activeTabId === "tab-tasas") renderConsultTable();
      if (activeTabId === "tab-editor") renderEditorTable();
    }
  }
}


/* =========================================
   HELPERS & FORMATTERS
   ========================================= */

// Parsear string de fecha input YYYY-MM-DD a objeto Date local (evita corrimiento UTC)
function parseLocalDate(dateStr) {
  if (!dateStr) return new Date(NaN);
  const parts = dateStr.split('-');
  if (parts.length !== 3) return new Date(dateStr); // fallback
  return new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
}

// Formatear un objeto Date local a string DD/MM/AAAA
function formatLocalDate(dateObj) {
  if (isNaN(dateObj.getTime())) return "-";
  const dd = String(dateObj.getDate()).padStart(2, '0');
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
  const yyyy = dateObj.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

// Formatear valor numérico a moneda argentina ($ 1.250,00)
function formatMoney(value) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS'
  }).format(value);
}

// Formatear periodo AAAA-MM a formato legible MM/AAAA
function formatPeriodo(periodoStr) {
  if (!periodoStr) return "-";
  const parts = periodoStr.split('-');
  if (parts.length !== 2) return periodoStr;
  return `${parts[1]}/${parts[0]}`;
}
