import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CALCULATOR_CONFIG,
  CALCULATOR_ORDER,
  exportResultsToExcel,
  getStoredResults,
  importResultsFromWorkbook,
  setStoredResults,
} from "./exportResults";

function cloneResults(results) {
  return JSON.parse(JSON.stringify(results));
}

function createInitialPages() {
  return Object.fromEntries(
    CALCULATOR_ORDER.map((calculatorKey) => [calculatorKey, 1])
  );
}

export default function Importacao() {
  const navigate = useNavigate();
  const [results, setResults] = useState(() => getStoredResults());
  const [pageByCategory, setPageByCategory] = useState(() =>
    createInitialPages()
  );
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const hasAnyPatient = useMemo(
    () =>
      Object.values(results).some(
        (calculator) =>
          Array.isArray(calculator.entries) && calculator.entries.length > 0
      ),
    [results]
  );

  async function handleFileImport(event) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    try {
      const importedResults = await importResultsFromWorkbook(file);
      setResults(importedResults);
      setPageByCategory(createInitialPages());
      setStoredResults(importedResults);
      setErrorMessage("");
      setStatusMessage("Planilha importada com sucesso.");
    } catch (error) {
      console.error(error);
      setErrorMessage("Não foi possível importar a planilha selecionada.");
      setStatusMessage("");
    }
  }

  function updatePatientField(calculatorKey, entryIndex, field, value) {
    setResults((currentResults) => {
      const nextResults = cloneResults(currentResults);
      nextResults[calculatorKey].entries[entryIndex].patient[field] = value;
      return nextResults;
    });
  }

  function updateResultValue(
    calculatorKey,
    entryIndex,
    resultKey,
    section,
    value
  ) {
    setResults((currentResults) => {
      const nextResults = cloneResults(currentResults);
      nextResults[calculatorKey].entries[entryIndex][section][resultKey] = value;
      return nextResults;
    });
  }

  function handleExportUpdatedWorkbook() {
    if (!hasAnyPatient) {
      setErrorMessage("Importe uma planilha antes de exportar.");
      setStatusMessage("");
      return;
    }

    setStoredResults(results);
    exportResultsToExcel(results);
    setErrorMessage("");
    setStatusMessage("Planilha atualizada exportada com sucesso.");
  }

  function handlePageChange(calculatorKey, nextPage, totalPages) {
    const safePage = Math.min(Math.max(nextPage, 1), totalPages);

    setPageByCategory((currentPages) => ({
      ...currentPages,
      [calculatorKey]: safePage,
    }));
  }

  function renderPatientCard(calculatorKey, entry, entryIndex) {
    const resultKeys = Object.keys(entry.results || {});

    return (
      <div
        key={`${calculatorKey}-${entry.patientLabel}-${entryIndex}`}
        style={styles.patientCard}
      >
        <div style={styles.patientHeader}>
          <h3 style={styles.patientTitle}>{entry.patientLabel}</h3>
          <p style={styles.patientSubtitle}>
            Edite os dados e reexporte a planilha atualizada.
          </p>
        </div>

        <div style={styles.patientGrid}>
          {[
            ["sexo", "Sexo"],
            ["idade", "Idade"],
            ["peso", "Peso"],
            ["altura", "Altura"],
          ].map(([field, label]) => (
            <div key={field} style={styles.field}>
              <label style={styles.label}>{label}</label>
              <input
                type="text"
                value={entry.patient?.[field] ?? ""}
                onChange={(event) =>
                  updatePatientField(
                    calculatorKey,
                    entryIndex,
                    field,
                    event.target.value
                  )
                }
                style={styles.input}
              />
            </div>
          ))}
        </div>

        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <colgroup>
              <col style={{ width: "16%" }} />
              <col style={{ width: "15%" }} />
              <col style={{ width: "12%" }} />
              <col style={{ width: "16%" }} />
              <col style={{ width: "41%" }} />
            </colgroup>
            <thead>
              <tr>
                <th style={styles.th}>Campo</th>
                <th style={styles.th}>Valor</th>
                <th style={styles.th}>Unidade</th>
                <th style={styles.th}>Classificação</th>
                <th style={styles.th}>Referência</th>
              </tr>
            </thead>
            <tbody>
              {resultKeys.map((resultKey) => (
                <tr key={resultKey}>
                  <td style={styles.tdLabel}>{resultKey}</td>
                  <td style={styles.td}>
                    <input
                      type="text"
                      value={entry.results?.[resultKey] ?? ""}
                      onChange={(event) =>
                        updateResultValue(
                          calculatorKey,
                          entryIndex,
                          resultKey,
                          "results",
                          event.target.value
                        )
                      }
                      style={styles.tableInput}
                    />
                  </td>
                  <td style={styles.td}>
                    <input
                      type="text"
                      value={entry.units?.[resultKey] ?? ""}
                      onChange={(event) =>
                        updateResultValue(
                          calculatorKey,
                          entryIndex,
                          resultKey,
                          "units",
                          event.target.value
                        )
                      }
                      style={styles.tableInput}
                    />
                  </td>
                  <td style={styles.td}>
                    <input
                      type="text"
                      value={entry.statuses?.[resultKey] ?? ""}
                      onChange={(event) =>
                        updateResultValue(
                          calculatorKey,
                          entryIndex,
                          resultKey,
                          "statuses",
                          event.target.value
                        )
                      }
                      style={styles.tableInput}
                    />
                  </td>
                  <td style={styles.td}>
                    <input
                      type="text"
                      value={entry.references?.[resultKey] ?? ""}
                      onChange={(event) =>
                        updateResultValue(
                          calculatorKey,
                          entryIndex,
                          resultKey,
                          "references",
                          event.target.value
                        )
                      }
                      style={styles.tableInput}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <img
          src="/bioclin-logo.png"
          alt="Bioclin"
          style={styles.logo}
          onClick={() => navigate("/")}
        />

        <nav style={styles.nav}>
          <button style={styles.navLink} onClick={() => navigate("/")}>
            Home
          </button>
          <button
            style={styles.navLink}
            onClick={() => navigate("/lipidograma")}
          >
            Lipidograma
          </button>
          <button
            style={styles.navLink}
            onClick={() => navigate("/hematologia")}
          >
            Hematologia
          </button>
          <button style={styles.navLink} onClick={() => navigate("/renal")}>
            Renal
          </button>
          <button style={{ ...styles.navLink, ...styles.activeLink }}>
            Importação
          </button>
          <button style={styles.navLink} onClick={() => navigate("/")}>
            Contato
          </button>
        </nav>
      </header>

      <main style={styles.main}>
        <section style={styles.hero}>
          <div style={styles.heroContent}>
            <p style={styles.badge}>Planilhas</p>
            <h1 style={styles.title}>Importar, revisar e atualizar resultados</h1>
            <p style={styles.subtitle}>
              Importe a planilha exportada, edite os pacientes por categoria e
              gere um novo arquivo com os dados atualizados.
            </p>

            <div style={styles.actions}>
              <label style={styles.uploadButton}>
                Importar planilha
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleFileImport}
                  style={styles.hiddenInput}
                />
              </label>

              <button
                type="button"
                onClick={handleExportUpdatedWorkbook}
                style={styles.primaryButton}
              >
                Reexportar planilha
              </button>
            </div>
          </div>
        </section>

        {statusMessage && <div style={styles.statusBox}>{statusMessage}</div>}
        {errorMessage && <div style={styles.errorBox}>{errorMessage}</div>}

        {CALCULATOR_ORDER.map((calculatorKey) => {
          const calculator = results[calculatorKey];
          const entries = calculator?.entries || [];
          const totalPages = entries.length;
          const currentPage = Math.min(
            pageByCategory[calculatorKey] || 1,
            Math.max(totalPages, 1)
          );
          const currentEntry = totalPages ? entries[currentPage - 1] : null;

          return (
            <section key={calculatorKey} style={styles.section}>
              <div style={styles.sectionHeader}>
                <h2 style={styles.sectionTitle}>
                  {CALCULATOR_CONFIG[calculatorKey].label}
                </h2>
                <span style={styles.sectionCount}>
                  {entries.length} paciente(s)
                </span>
              </div>

              {currentEntry ? (
                <>
                  {renderPatientCard(
                    calculatorKey,
                    currentEntry,
                    currentPage - 1
                  )}

                  {totalPages >= 2 && (
                    <div style={styles.paginationWrapper}>
                      <button
                        type="button"
                        onClick={() =>
                          handlePageChange(
                            calculatorKey,
                            currentPage - 1,
                            totalPages
                          )
                        }
                        disabled={currentPage === 1}
                        style={{
                          ...styles.paginationButton,
                          ...(currentPage === 1
                            ? styles.paginationButtonDisabled
                            : null),
                        }}
                      >
                        Anterior
                      </button>

                      <span style={styles.paginationText}>
                        Paciente {currentPage} de {totalPages}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          handlePageChange(
                            calculatorKey,
                            currentPage + 1,
                            totalPages
                          )
                        }
                        disabled={currentPage === totalPages}
                        style={{
                          ...styles.paginationButton,
                          ...(currentPage === totalPages
                            ? styles.paginationButtonDisabled
                            : null),
                        }}
                      >
                        Próximo
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div style={styles.emptyCard}>
                  Nenhum paciente importado nesta categoria.
                </div>
              )}
            </section>
          );
        })}
      </main>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(180deg, #f4fbfa 0%, #e0f3ee 100%)",
  },
  header: {
    maxWidth: "1280px",
    margin: "0 auto",
    padding: "20px 28px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
  },
  logo: {
    height: "58px",
    cursor: "pointer",
  },
  nav: {
    display: "flex",
    gap: "24px",
    flexWrap: "wrap",
  },
  navLink: {
    background: "transparent",
    border: "none",
    fontSize: "15px",
    cursor: "pointer",
    color: "#0f172a",
  },
  activeLink: {
    borderBottom: "2px solid #0f172a",
    fontWeight: 700,
  },
  main: {
    maxWidth: "1280px",
    margin: "0 auto",
    padding: "8px 28px 40px",
  },
  hero: {
    background: "#ffffff",
    borderRadius: "24px",
    padding: "28px",
    boxShadow: "0 16px 40px rgba(15, 23, 42, 0.08)",
  },
  heroContent: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
  },
  badge: {
    margin: 0,
    marginBottom: "12px",
    display: "inline-block",
    padding: "8px 14px",
    borderRadius: "999px",
    background: "#dff4ef",
    color: "#0f766e",
    fontWeight: 700,
    fontSize: "13px",
  },
  title: {
    margin: 0,
    fontSize: "36px",
    color: "#0f172a",
  },
  subtitle: {
    marginTop: "12px",
    marginBottom: 0,
    color: "#475569",
    maxWidth: "760px",
    lineHeight: 1.6,
  },
  actions: {
    display: "flex",
    marginTop: "18px",
    gap: "12px",
    flexWrap: "wrap",
  },
  primaryButton: {
    background: "#2563eb",
    color: "#ffffff",
    border: "none",
    borderRadius: "12px",
    padding: "14px 18px",
    fontWeight: 700,
    cursor: "pointer",
  },
  uploadButton: {
    background: "#0f172a",
    color: "#ffffff",
    borderRadius: "12px",
    padding: "14px 18px",
    fontWeight: 700,
    cursor: "pointer",
  },
  hiddenInput: {
    display: "none",
  },
  statusBox: {
    marginTop: "18px",
    background: "#dcfce7",
    color: "#166534",
    border: "1px solid #86efac",
    borderRadius: "14px",
    padding: "14px 16px",
  },
  errorBox: {
    marginTop: "18px",
    background: "#fff7ed",
    color: "#9a3412",
    border: "1px solid #fdba74",
    borderRadius: "14px",
    padding: "14px 16px",
  },
  section: {
    marginTop: "28px",
  },
  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "14px",
    gap: "16px",
    flexWrap: "wrap",
  },
  sectionTitle: {
    margin: 0,
    fontSize: "28px",
    color: "#0f172a",
  },
  sectionCount: {
    color: "#475569",
    fontWeight: 600,
  },
  paginationWrapper: {
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: "12px",
    marginTop: "-2px",
    marginBottom: "18px",
    width: "100%",
  },
  paginationButton: {
    background: "#0f766e",
    color: "#ffffff",
    border: "none",
    borderRadius: "10px",
    padding: "10px 16px",
    fontWeight: 700,
    cursor: "pointer",
  },
  paginationButtonDisabled: {
    opacity: 0.45,
    cursor: "not-allowed",
  },
  paginationText: {
    color: "#334155",
    fontWeight: 600,
  },
  emptyCard: {
    background: "#ffffff",
    borderRadius: "18px",
    padding: "20px",
    color: "#64748b",
    border: "1px dashed #cbd5e1",
  },
  patientCard: {
    background: "#ffffff",
    borderRadius: "20px",
    padding: "24px",
    boxShadow: "0 12px 30px rgba(15, 23, 42, 0.06)",
    marginBottom: "18px",
  },
  patientHeader: {
    marginBottom: "18px",
  },
  patientTitle: {
    margin: 0,
    fontSize: "22px",
    color: "#0f172a",
  },
  patientSubtitle: {
    marginTop: "6px",
    marginBottom: 0,
    color: "#64748b",
  },
  patientGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "14px",
    marginBottom: "18px",
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  label: {
    fontWeight: 600,
    color: "#0f172a",
  },
  input: {
    padding: "12px 14px",
    borderRadius: "10px",
    border: "1px solid #cbd5e1",
  },
  tableWrapper: {
    border: "1px solid #e2e8f0",
    borderRadius: "16px",
    overflow: "hidden",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    tableLayout: "fixed",
  },
  th: {
    background: "#f8fafc",
    textAlign: "left",
    padding: "14px",
    borderBottom: "1px solid #e2e8f0",
    wordBreak: "break-word",
  },
  td: {
    padding: "12px 14px",
    borderBottom: "1px solid #e2e8f0",
    verticalAlign: "top",
  },
  tdLabel: {
    padding: "12px 14px",
    borderBottom: "1px solid #e2e8f0",
    fontWeight: 600,
    color: "#0f172a",
    verticalAlign: "top",
    wordBreak: "break-word",
  },
  tableInput: {
    width: "100%",
    padding: "10px 12px",
    borderRadius: "10px",
    border: "1px solid #cbd5e1",
    boxSizing: "border-box",
  },
};
