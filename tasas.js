// Base de datos de Tasas de Interés Resarcitorios y Punitorios
// Contiene las tasas oficiales de Nación (ARCA/AFIP), ARBA (Provincia de Buenos Aires), AGIP (CABA) y el listado de las 24 provincias.

const JURISDICCIONES = [
  { id: "arca", nombre: "Nación (ARCA - ex AFIP)", esNacional: true },
  { id: "agip", nombre: "Ciudad Autónoma de Buenos Aires (AGIP)", esNacional: false },
  { id: "arba", nombre: "Buenos Aires (ARBA)", esNacional: false },
  { id: "catamarca", nombre: "Catamarca (Rentas Catamarca)", esNacional: false },
  { id: "chaco", nombre: "Chaco (ATP Chaco)", esNacional: false },
  { id: "chubut", nombre: "Chubut (DGR Chubut)", esNacional: false },
  { id: "cordoba", nombre: "Córdoba (Rentas Córdoba)", esNacional: false },
  { id: "corrientes", nombre: "Corrientes (DGR Corrientes)", esNacional: false },
  { id: "entrerios", nombre: "Entre Ríos (ATER Entre Ríos)", esNacional: false },
  { id: "formosa", nombre: "Formosa (DGR Formosa)", esNacional: false },
  { id: "jujuy", nombre: "Jujuy (DPR Jujuy)", esNacional: false },
  { id: "lapampa", nombre: "La Pampa (DGR La Pampa)", esNacional: false },
  { id: "larioja", nombre: "La Rioja (DGIP La Rioja)", esNacional: false },
  { id: "mendoza", nombre: "Mendoza (ATM Mendoza)", esNacional: false },
  { id: "misiones", nombre: "Misiones (DGR Misiones)", esNacional: false },
  { id: "neuquen", nombre: "Neuquén (DPR Neuquén)", esNacional: false },
  { id: "rionegro", nombre: "Río Negro (DGR Río Negro)", esNacional: false },
  { id: "salta", nombre: "Salta (DGR Salta)", esNacional: false },
  { id: "sanjuan", nombre: "San Juan (DGR San Juan)", esNacional: false },
  { id: "sanluis", nombre: "San Luis (DPI San Luis)", esNacional: false },
  { id: "santacruz", nombre: "Santa Cruz (ASIP Santa Cruz)", esNacional: false },
  { id: "santafe", nombre: "Santa Fe (API Santa Fe)", esNacional: false },
  { id: "santiago", nombre: "Santiago del Estero (DGR S. del Estero)", esNacional: false },
  { id: "tierradelfuego", nombre: "Tierra del Fuego (AREF T. del Fuego)", esNacional: false },
  { id: "tucuman", nombre: "Tucumán (DGR Tucumán)", esNacional: false }
];

// Tasas iniciales por defecto (si no hay datos guardados en localStorage)
const TASAS_ESTATICAS = {
  // NACIÓN (ARCA, ex AFIP)
  "arca": [
    { desde: "2025-07-01", hasta: null, tasaResarcitorio: 2.75, tasaPunitorio: 3.50, norma: "Res. ME 3/2024" },
    { desde: "2025-03-01", hasta: "2025-06-30", tasaResarcitorio: 4.00, tasaPunitorio: 5.00, norma: "Res. ME 3/2024" },
    { desde: "2025-02-01", hasta: "2025-02-28", tasaResarcitorio: 7.26, tasaPunitorio: 8.38, norma: "Res. ME 3/2024" },
    { desde: "2024-12-01", hasta: "2025-01-31", tasaResarcitorio: 7.47, tasaPunitorio: 8.62, norma: "Res. ME 3/2024" },
    { desde: "2024-06-01", hasta: "2024-11-30", tasaResarcitorio: 6.41, tasaPunitorio: 7.39, norma: "Res. ME 3/2024" },
    { desde: "2024-04-01", hasta: "2024-05-31", tasaResarcitorio: 12.07, tasaPunitorio: 13.93, norma: "Res. ME 3/2024" },
    { desde: "2024-02-01", hasta: "2024-03-31", tasaResarcitorio: 15.27, tasaPunitorio: 17.62, norma: "Res. ME 3/2024" },
    { desde: "2022-09-01", hasta: "2024-01-31", tasaResarcitorio: 5.91, tasaPunitorio: 7.37, norma: "Res. ME 598/2019" },
    { desde: "2022-07-01", hasta: "2022-08-31", tasaResarcitorio: 4.25, tasaPunitorio: 5.19, norma: "Res. ME 598/2019" },
    { desde: "2022-04-01", hasta: "2022-06-30", tasaResarcitorio: 3.72, tasaPunitorio: 4.56, norma: "Res. ME 598/2019" },
    { desde: "2021-01-01", hasta: "2022-03-31", tasaResarcitorio: 3.35, tasaPunitorio: 4.11, norma: "Res. ME 598/2019" },
    { desde: "2020-10-01", hasta: "2020-12-31", tasaResarcitorio: 3.02, tasaPunitorio: 3.71, norma: "Res. MH 598/2019" },
    { desde: "2020-07-01", hasta: "2020-09-30", tasaResarcitorio: 2.76, tasaPunitorio: 3.39, norma: "Res. MH 598/2019" },
    { desde: "2020-04-01", hasta: "2020-06-30", tasaResarcitorio: 2.50, tasaPunitorio: 3.08, norma: "Res. MH 598/2019" },
    { desde: "2020-01-01", hasta: "2020-03-31", tasaResarcitorio: 3.60, tasaPunitorio: 4.41, norma: "Res. MH 598/2019" },
    { desde: "2019-08-01", hasta: "2019-12-31", tasaResarcitorio: 4.73, tasaPunitorio: 5.86, norma: "Res. MH 50/2019" },
    { desde: "2011-01-01", hasta: "2019-07-31", tasaResarcitorio: 3.00, tasaPunitorio: 4.00, norma: "Res. MH 12/2010" }
  ],

  // BUENOS AIRES (ARBA)
  "arba": [
    { desde: "2026-01-01", hasta: null, tasaResarcitorio: 3.00, tasaPunitorio: 4.50, norma: "RN ARBA 33/25" },
    { desde: "2025-07-01", hasta: "2025-12-31", tasaResarcitorio: 6.60, tasaPunitorio: 8.30, norma: "RN ARBA 17/25" },
    { desde: "2024-03-01", hasta: "2025-06-30", tasaResarcitorio: 8.00, tasaPunitorio: 10.00, norma: "RN ARBA 10/24" },
    { desde: "2023-01-01", hasta: "2024-02-29", tasaResarcitorio: 5.50, tasaPunitorio: 7.00, norma: "RN ARBA Histórica" },
    { desde: "2020-01-01", hasta: "2022-12-31", tasaResarcitorio: 4.00, tasaPunitorio: 5.50, norma: "RN ARBA Histórica" }
  ],

  // CABA (AGIP)
  "agip": [
    { desde: "2025-07-01", hasta: null, tasaResarcitorio: 2.778, tasaPunitorio: 4.167, norma: "Res. MHFGC 4323/22" },
    { desde: "2025-01-01", hasta: "2025-06-30", tasaResarcitorio: 4.50, tasaPunitorio: 6.00, norma: "Res. MHFGC Histórica" },
    { desde: "2024-01-01", hasta: "2024-12-31", tasaResarcitorio: 6.50, tasaPunitorio: 8.50, norma: "Res. MHFGC Histórica" },
    { desde: "2020-01-01", hasta: "2023-12-31", tasaResarcitorio: 4.00, tasaPunitorio: 5.50, norma: "Res. MHFGC Histórica" }
  ]
};

// Autocompletar el resto de las jurisdicciones con valores de referencia editables
JURISDICCIONES.forEach(j => {
  if (!TASAS_ESTATICAS[j.id]) {
    TASAS_ESTATICAS[j.id] = [
      { desde: "2025-01-01", hasta: null, tasaResarcitorio: 4.50, tasaPunitorio: 6.00, norma: "Tasa Referencia" },
      { desde: "2024-01-01", hasta: "2024-12-31", tasaResarcitorio: 6.00, tasaPunitorio: 7.50, norma: "Tasa Referencia" },
      { desde: "2020-01-01", hasta: "2023-12-31", tasaResarcitorio: 3.50, tasaPunitorio: 4.50, norma: "Tasa Referencia" }
    ];
  }
});

// Inicializar la base de datos interactiva en localStorage
function getTasasDatabase() {
  const local = localStorage.getItem("tasas_intereses_db");
  if (!local) {
    localStorage.setItem("tasas_intereses_db", JSON.stringify(TASAS_ESTATICAS));
    return TASAS_ESTATICAS;
  }
  try {
    return JSON.parse(local);
  } catch (e) {
    console.error("Error al parsear base de datos de tasas, reestableciendo defaults.", e);
    return TASAS_ESTATICAS;
  }
}

// Guardar la base de datos en localStorage
function saveTasasDatabase(db) {
  localStorage.setItem("tasas_intereses_db", JSON.stringify(db));
}

// Obtener las tasas vigentes para una jurisdicción y fecha
function getTasaParaFecha(jurisdiccionId, fechaStr) {
  const db = getTasasDatabase();
  const tasas = db[jurisdiccionId] || [];
  const fecha = new Date(fechaStr);

  // Buscar la tasa correspondiente al intervalo
  for (const t of tasas) {
    const desde = new Date(t.desde);
    const hasta = t.hasta ? new Date(t.hasta) : null;

    if (fecha >= desde && (!hasta || fecha <= hasta)) {
      return t;
    }
  }

  // Si no se encuentra, retornar el tramo más antiguo como fallback o un valor por defecto
  if (tasas.length > 0) {
    // Si la fecha es anterior al registro más antiguo, usamos ese
    return tasas[tasas.length - 1];
  }

  return { tasaResarcitorio: 3.0, tasaPunitorio: 4.0, norma: "Tasa Fallback" };
}

// Agregar/Editar un tramo de tasa para una jurisdicción
function agregarOEditarTasa(jurisdiccionId, nuevoTramo) {
  const db = getTasasDatabase();
  if (!db[jurisdiccionId]) {
    db[jurisdiccionId] = [];
  }

  // Eliminar si ya existe un tramo con exactamente la misma fecha de inicio
  db[jurisdiccionId] = db[jurisdiccionId].filter(t => t.desde !== nuevoTramo.desde);

  // Agregar el nuevo tramo
  db[jurisdiccionId].push(nuevoTramo);

  // Ordenar de más reciente a más antiguo
  db[jurisdiccionId].sort((a, b) => new Date(b.desde) - new Date(a.desde));

  // Ajustar los campos "hasta" de los tramos para evitar solapamientos
  const tramos = db[jurisdiccionId];
  for (let i = 0; i < tramos.length; i++) {
    if (i === 0) {
      tramos[i].hasta = null; // El más reciente no tiene límite final si está vigente
    } else {
      // El "hasta" del tramo anterior es el día anterior al "desde" del tramo posterior
      const fechaSiguiente = new Date(tramos[i - 1].desde);
      fechaSiguiente.setDate(fechaSiguiente.getDate() - 1);
      tramos[i].hasta = fechaSiguiente.toISOString().split('T')[0];
    }
  }

  saveTasasDatabase(db);
  return db;
}

// Eliminar un tramo de tasa por su fecha 'desde'
function eliminarTasa(jurisdiccionId, desdeStr) {
  const db = getTasasDatabase();
  if (!db[jurisdiccionId]) return;

  db[jurisdiccionId] = db[jurisdiccionId].filter(t => t.desde !== desdeStr);

  // Ordenar y reajustar los límites "hasta"
  db[jurisdiccionId].sort((a, b) => new Date(b.desde) - new Date(a.desde));
  const tramos = db[jurisdiccionId];
  for (let i = 0; i < tramos.length; i++) {
    if (i === 0) {
      tramos[i].hasta = null;
    } else {
      const fechaSiguiente = new Date(tramos[i - 1].desde);
      fechaSiguiente.setDate(fechaSiguiente.getDate() - 1);
      tramos[i].hasta = fechaSiguiente.toISOString().split('T')[0];
    }
  }

  saveTasasDatabase(db);
  return db;
}

// Reestablecer base de datos a los valores de fábrica
function reestablecerBaseDeDatos() {
  localStorage.removeItem("tasas_intereses_db");
  return getTasasDatabase();
}
