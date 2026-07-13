import * as XLSX from "xlsx";

const STORAGE_KEY = "bioclin-calculator-results";

export const CALCULATOR_CONFIG = {
  lipidograma: {
    label: "Colesterol e Frações",
    sheetName: "Colesterol e Frações",
  },
  hematologia: {
    label: "Índices Aterogênicos",
    sheetName: "Índices Aterogênicos",
  },
  renal: {
    label: "Função Renal",
    sheetName: "Função Renal",
  },
};

export const CALCULATOR_ORDER = ["lipidograma", "hematologia", "renal"];

const SHEET_NAME_TO_KEY = Object.fromEntries(
  Object.entries(CALCULATOR_CONFIG).map(([key, value]) => [value.sheetName, key])
);

SHEET_NAME_TO_KEY["Colesterol e Fracoes"] = "lipidograma";
SHEET_NAME_TO_KEY["Indices Aterogenicos"] = "hematologia";
SHEET_NAME_TO_KEY["Funcao Renal"] = "renal";

function createEmptyCalculatorBucket(calculatorKey) {
  const config = CALCULATOR_CONFIG[calculatorKey] || {
    label: calculatorKey,
    sheetName: calculatorKey,
  };

  return {
    calculatorKey,
    calculatorLabel: config.label,
    sheetName: config.sheetName,
    entries: [],
  };
}

function normalizeStatuses(statuses) {
  if (!statuses || Array.isArray(statuses)) {
    return {};
  }

  return Object.fromEntries(
    Object.entries(statuses).map(([key, value]) => [
      key,
      typeof value === "string" ? value : value?.status || "",
    ])
  );
}

function normalizeEntry(entry, fallbackPatientNumber) {
  return {
    patientLabel: entry.patientLabel || `Paciente ${fallbackPatientNumber}`,
    patientNumber: entry.patientNumber || fallbackPatientNumber,
    patient: entry.patient || entry.dadosPaciente || {},
    results: entry.results || {},
    units: entry.units || {},
    statuses: normalizeStatuses(entry.statuses || entry.classificacoes),
    references: entry.references || entry.referencias || {},
    updatedAt: entry.updatedAt || new Date().toISOString(),
  };
}

function normalizeLegacyEntry(calculatorKey, legacyValue) {
  const emptyBucket = createEmptyCalculatorBucket(calculatorKey);

  if (!legacyValue) {
    return emptyBucket;
  }

  if (Array.isArray(legacyValue.entries)) {
    return {
      calculatorKey,
      calculatorLabel: legacyValue.calculatorLabel || emptyBucket.calculatorLabel,
      sheetName: legacyValue.sheetName || emptyBucket.sheetName,
      entries: legacyValue.entries.map((entry, index) =>
        normalizeEntry(entry, index + 1)
      ),
    };
  }

  if (legacyValue.results) {
    return {
      calculatorKey,
      calculatorLabel: legacyValue.calculatorLabel || emptyBucket.calculatorLabel,
      sheetName: legacyValue.sheetName || emptyBucket.sheetName,
      entries: [normalizeEntry(legacyValue, 1)],
    };
  }

  return emptyBucket;
}

export function normalizeStoredResults(results) {
  const normalizedResults = {};

  CALCULATOR_ORDER.forEach((calculatorKey) => {
    normalizedResults[calculatorKey] = normalizeLegacyEntry(
      calculatorKey,
      results?.[calculatorKey]
    );
  });

  Object.entries(results || {}).forEach(([calculatorKey, value]) => {
    if (!normalizedResults[calculatorKey]) {
      normalizedResults[calculatorKey] = normalizeLegacyEntry(calculatorKey, value);
    }
  });

  return normalizedResults;
}

export function getStoredResults() {
  try {
    const rawValue = window.localStorage.getItem(STORAGE_KEY);
    return normalizeStoredResults(rawValue ? JSON.parse(rawValue) : {});
  } catch (error) {
    console.error("Erro ao ler resultados salvos:", error);
    return normalizeStoredResults({});
  }
}

export function setStoredResults(results) {
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(normalizeStoredResults(results))
  );
}

function ensureCalculatorBucket(results, calculatorKey) {
  results[calculatorKey] = normalizeLegacyEntry(calculatorKey, results[calculatorKey]);
  return results[calculatorKey];
}

export function saveCalculatorResult(calculatorKey, payload) {
  const currentResults = getStoredResults();
  const calculatorBucket = ensureCalculatorBucket(currentResults, calculatorKey);
  const patientNumber = calculatorBucket.entries.length + 1;

  calculatorBucket.entries.push(
    normalizeEntry(
      {
        ...payload,
        patientLabel: `Paciente ${patientNumber}`,
        patientNumber,
        updatedAt: new Date().toISOString(),
      },
      patientNumber
    )
  );

  setStoredResults(currentResults);
}

export function hasStoredCalculatorResults() {
  const storedResults = getStoredResults();

  return Object.values(storedResults).some(
    (item) => Array.isArray(item.entries) && item.entries.length > 0
  );
}

function formatDateTime(value) {
  if (!value) {
    return "";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
}

function buildCalculatorSheetRows(calculatorKey, results) {
  const calculatorBucket = normalizeStoredResults(results)[calculatorKey];

  if (!calculatorBucket || !calculatorBucket.entries?.length) {
    return [
      {
        Paciente: "",
        Campo: "Sem dados calculados",
        Valor: "",
        Unidade: "",
        Classificacao: "",
        Referencia: "",
        Sexo: "",
        Idade: "",
        Peso: "",
        Altura: "",
        "Data do calculo": "",
      },
    ];
  }

  return calculatorBucket.entries.flatMap((entry) =>
    Object.entries(entry.results || {}).map(([name, value]) => ({
      Paciente: entry.patientLabel,
      Campo: name,
      Valor: value ?? "",
      Unidade: entry.units?.[name] || "",
      Classificacao: entry.statuses?.[name] || "",
      Referencia: entry.references?.[name] || "",
      Sexo: entry.patient?.sexo || "",
      Idade: entry.patient?.idade || "",
      Peso: entry.patient?.peso || "",
      Altura: entry.patient?.altura || "",
      "Data do calculo": formatDateTime(entry.updatedAt),
    }))
  );
}

export function exportResultsToExcel(results) {
  const normalizedResults = normalizeStoredResults(results);
  const workbook = XLSX.utils.book_new();

  CALCULATOR_ORDER.forEach((calculatorKey) => {
    const config = CALCULATOR_CONFIG[calculatorKey];
    const rows = buildCalculatorSheetRows(calculatorKey, normalizedResults);
    const sheet = XLSX.utils.json_to_sheet(rows);
    XLSX.utils.book_append_sheet(workbook, sheet, config.sheetName.slice(0, 31));
  });

  XLSX.writeFile(workbook, "resultados_bioclin.xlsx");
  return true;
}

export function exportStoredResultsToExcel() {
  const storedResults = getStoredResults();

  if (!Object.values(storedResults).some((item) => item.entries?.length)) {
    return false;
  }

  return exportResultsToExcel(storedResults);
}

function parseWorkbookRows(sheetRows) {
  const patientsMap = new Map();

  sheetRows.forEach((row) => {
    const fieldName = String(row.Campo || "").trim();

    if (!fieldName || fieldName === "Sem dados calculados") {
      return;
    }

    const patientLabel = String(row.Paciente || "Paciente 1").trim() || "Paciente 1";

    if (!patientsMap.has(patientLabel)) {
      patientsMap.set(patientLabel, {
        patientLabel,
        patientNumber:
          Number(String(patientLabel).replace(/\D/g, "")) || patientsMap.size + 1,
        patient: {
          sexo: row.Sexo || "",
          idade: row.Idade || "",
          peso: row.Peso || "",
          altura: row.Altura || "",
        },
        results: {},
        units: {},
        statuses: {},
        references: {},
        updatedAt: new Date().toISOString(),
      });
    }

    const patientEntry = patientsMap.get(patientLabel);
    patientEntry.results[fieldName] = row.Valor ?? "";
    patientEntry.units[fieldName] = row.Unidade ?? "";
    patientEntry.statuses[fieldName] = row.Classificacao ?? "";
    patientEntry.references[fieldName] = row.Referencia ?? "";
  });

  return Array.from(patientsMap.values()).sort(
    (first, second) => first.patientNumber - second.patientNumber
  );
}

export async function importResultsFromWorkbook(file) {
  const fileBuffer = await file.arrayBuffer();
  const workbook = XLSX.read(fileBuffer, { type: "array" });
  const importedResults = normalizeStoredResults({});

  workbook.SheetNames.forEach((sheetName) => {
    const calculatorKey = SHEET_NAME_TO_KEY[sheetName];

    if (!calculatorKey) {
      return;
    }

    const worksheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

    importedResults[calculatorKey] = {
      ...createEmptyCalculatorBucket(calculatorKey),
      entries: parseWorkbookRows(rows),
    };
  });

  return normalizeStoredResults(importedResults);
}
