import React, { useState } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import ExportResultsButton from "./ExportResultsButton";
import {
  hasStoredCalculatorResults,
  saveCalculatorResult,
} from "./exportResults";

export default function Renal() {
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    sexo: "",
    idade: "",
    peso: "",
    altura: "",
    creatininaSerica: "",
    creatininaUrinaria: "",
    albuminuria: "",
    volumeUrinario: "",
    ureia: "",
  });

  const [resultado, setResultado] =
    useState(null);
  const [erro, setErro] = useState("");
  const [hasExportData, setHasExportData] = useState(() =>
    hasStoredCalculatorResults()
  );

  function getNavStyle(path) {
    const ativo =
      location.pathname === path;

    return ativo
      ? {
          ...styles.navLink,
          ...styles.activeLink,
        }
      : styles.navLink;
  }

  function handleChange(e) {
    const { name, value } =
      e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function calcularSC(
    altura,
    peso
  ) {
    return Math.sqrt(
      (altura * peso) / 3600
    );
  }

  function calcularCKDEPI(
    creatinina,
    idade,
    sexo
  ) {
    const k =
      sexo === "Feminino"
        ? 0.7
        : 0.9;

    const alpha =
      sexo === "Feminino"
        ? -0.241
        : -0.302;

    const fatorSexo =
      sexo === "Feminino"
        ? 1.012
        : 1;

    const relacao =
      creatinina / k;

    return (
      142 *
      Math.pow(
        Math.min(relacao, 1),
        alpha
      ) *
      Math.pow(
        Math.max(relacao, 1),
        -1.2
      ) *
      Math.pow(0.9938, idade) *
      fatorSexo
    );
  }

  function calcularCockcroft(
    idade,
    peso,
    creatinina,
    sexo,
    altura
  ) {
    let valor =
      ((140 - idade) * peso) /
      (72 * creatinina);

    if (sexo === "Feminino") {
      valor *= 0.85;
    }

    const sc = calcularSC(
      altura,
      peso
    );

    return valor * (1.73 / sc);
  }

  function calcularNKDEP(
    creatinina,
    idade,
    sexo,
    altura,
    peso
  ) {
    const fatorSexo =
      sexo === "Feminino"
        ? 0.742
        : 1;

    const sc = calcularSC(
      altura,
      peso
    );

    return (
      175 *
      Math.pow(
        creatinina,
        -1.154
      ) *
      Math.pow(
        idade,
        -0.203
      ) *
      fatorSexo *
      (1.73 / sc)
    );
  }

  function calcularClearance(
    creatininaUrinaria,
    volumeUrinario,
    creatininaSerica,
    altura,
    peso
  ) {
    const tempo = 1440;

    const clearance =
      (creatininaUrinaria *
        volumeUrinario) /
      (creatininaSerica *
        tempo);

    const sc = calcularSC(
      altura,
      peso
    );

    return clearance * (1.73 / sc);
  }

  function calcularRACU(
    albuminuria,
    creatininaUrinaria
  ) {
    return (
      albuminuria /
      (creatininaUrinaria /
        1000)
    );
  }

  function calcularRelacaoUC(
    ureia,
    creatinina
  ) {
    return ureia / creatinina;
  }

  function getStatus(valor) {
    if (valor >= 90) {
      return {
        texto:
          "Satisfatório",
        fundo: "#dcfce7",
        cor: "#166534",
        borda: "#86efac",
      };
    }

    if (valor >= 60) {
      return {
        texto: "Atenção",
        fundo: "#fef3c7",
        cor: "#92400e",
        borda: "#fcd34d",
      };
    }

    return {
      texto: "Alterado",
      fundo: "#fee2e2",
      cor: "#991b1b",
      borda: "#fca5a5",
    };
  }

  function handleExportEmpty() {
    setErro("Faça pelo menos um cálculo antes de exportar a planilha.");
  }

 async function calcularTudo(e) {
  console.log("FUNÇÃO EXECUTOU");
  e.preventDefault();
  setErro("");

  const idade =
    Number(form.idade);

  const peso =
    Number(form.peso);

  const altura =
    Number(form.altura);

  const creatininaSerica =
    Number(
      form.creatininaSerica
    );

  const creatininaUrinaria =
    Number(
      form.creatininaUrinaria
    );

  const albuminuria =
    Number(
      form.albuminuria
    );

  const volumeUrinario =
    Number(
      form.volumeUrinario
    );

  const ureia =
    Number(form.ureia);

  const ckdEpi =
    calcularCKDEPI(
      creatininaSerica,
      idade,
      form.sexo
    );

  const cockcroft =
    calcularCockcroft(
      idade,
      peso,
      creatininaSerica,
      form.sexo,
      altura
    );

  const nkdep =
    calcularNKDEP(
      creatininaSerica,
      idade,
      form.sexo,
      altura,
      peso
    );

  let clearance = null;

  if (
    creatininaUrinaria > 0 &&
    volumeUrinario > 0
  ) {
    clearance =
      calcularClearance(
        creatininaUrinaria,
        volumeUrinario,
        creatininaSerica,
        altura,
        peso
      );
  }

  let racu = null;

  if (
    albuminuria > 0 &&
    creatininaUrinaria > 0
  ) {
    racu = calcularRACU(
      albuminuria,
      creatininaUrinaria
    );
  }

  let relacaoUC = null;

  if (
    ureia > 0 &&
    creatininaSerica > 0
  ) {
    relacaoUC =
      calcularRelacaoUC(
        ureia,
        creatininaSerica
      );
  }

  const novosResultados = {
    ckdEpi:
      ckdEpi.toFixed(1),

    cockcroft:
      cockcroft.toFixed(1),

    nkdep:
      nkdep.toFixed(1),

    clearance:
      clearance !== null
        ? clearance.toFixed(1)
        : null,

    racu:
      racu !== null
        ? racu.toFixed(1)
        : null,

    relacaoUC:
      relacaoUC !== null
        ? relacaoUC.toFixed(1)
        : null,
  };

  setResultado(
    novosResultados
  );

  saveCalculatorResult("renal", {
    patient: {
      sexo: form.sexo,
      idade,
      peso: peso.toFixed(1),
      altura,
    },
    results: {
      "CKD-EPI 2021": novosResultados.ckdEpi,
      "Cockcroft-Gault": novosResultados.cockcroft,
      NKDEP: novosResultados.nkdep,
      Clearance: novosResultados.clearance,
      RACU: novosResultados.racu,
      "Relacao Ureia/Creatinina": novosResultados.relacaoUC,
    },
    units: {
      "CKD-EPI 2021": "mL/min/1,73m2",
      "Cockcroft-Gault": "mL/min/1,73m2",
      NKDEP: "mL/min/1,73m2",
      Clearance: "mL/min/1,73m2",
      RACU: "mg/g",
      "Relacao Ureia/Creatinina": "",
    },
    statuses: {
      "CKD-EPI 2021": getStatus(Number(novosResultados.ckdEpi)).texto,
      "Cockcroft-Gault": getStatus(Number(novosResultados.cockcroft)).texto,
      NKDEP: getStatus(Number(novosResultados.nkdep)).texto,
      Clearance: novosResultados.clearance
        ? getStatus(Number(novosResultados.clearance)).texto
        : "",
      RACU: novosResultados.racu ? "Informativo" : "",
      "Relacao Ureia/Creatinina": novosResultados.relacaoUC ? "Informativo" : "",
    },
    references: {
      "CKD-EPI 2021": ">= 90 normal",
      "Cockcroft-Gault": ">= 90 normal",
      NKDEP: ">= 90 normal",
      Clearance: ">= 90 normal",
      RACU: "< 30 mg/g",
      "Relacao Ureia/Creatinina": "10-20",
    },
  });

  setHasExportData(true);

  try {
    await axios.post(
      "http://localhost:3001/salvar-renal",
      {
        sexo: form.sexo,

        idade,

        peso,

        altura,

        creatininaSerica,

        creatininaUrinaria,

        albuminuria,

        volumeUrinario,

        ureia,

        resultados: {
          ckdEpi:
            Number(
              novosResultados.ckdEpi
            ),

          cockcroft:
            Number(
              novosResultados.cockcroft
            ),

          nkdep:
            Number(
              novosResultados.nkdep
            ),

          clearance:
            novosResultados.clearance
              ? Number(
                  novosResultados.clearance
                )
              : null,

          racu:
            novosResultados.racu
              ? Number(
                  novosResultados.racu
                )
              : null,

          relacaoUreiaCreatinina:
            novosResultados.relacaoUC
              ? Number(
                  novosResultados.relacaoUC
                )
              : null,
        },
      }
    );

    console.log(
      "Resultado salvo no MongoDB"
    );
  } catch (erro) {
    console.log(
      "Erro ao salvar:",
      erro
    );
  }
}

  function renderResultado({
    titulo,
    valor,
    unidade,
    explicacao,
    referencia,
  }) {
    if (!valor) return null;

    const status =
      getStatus(Number(valor));

    return (
      <div
        style={{
          ...styles.resultadoCard,
          background:
            status.fundo,
          color: status.cor,
          border: `1px solid ${status.borda}`,
        }}
      >
        <h3
          style={
            styles.resultadoTitulo
          }
        >
          {titulo}
        </h3>

        <p
          style={
            styles.resultadoValor
          }
        >
          {valor} {unidade}
        </p>

        <p
          style={
            styles.resultadoStatus
          }
        >
          {status.texto}
        </p>

        <p
          style={
            styles.resultadoTexto
          }
        >
          {explicacao}
        </p>

        <p
          style={
            styles.resultadoReferencia
          }
        >
          <strong>
            Referência usada:
          </strong>{" "}
          {referencia}
        </p>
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
          onClick={() =>
            navigate("/")
          }
        />

        <nav style={styles.nav}>
          <button style={getNavStyle("/")} onClick={() => navigate("/")}>
            Home
          </button>

          <button
            style={getNavStyle("/lipidograma")}
            onClick={() => navigate("/lipidograma")}
          >
            Bioquímica
          </button>

          <button
            style={getNavStyle("/hematologia")}
            onClick={() => navigate("/hematologia")}
          >
            Hematologia
          </button>

          <button
            style={getNavStyle("/renal")}
            onClick={() => navigate("/renal")}
          >
            Renal
          </button>

          <button
            style={getNavStyle("/importacao")}
            onClick={() => navigate("/importacao")}
          >
            Importação
          </button>

          <button style={styles.navLink} onClick={() => navigate("/")}>Contato</button>
        </nav>
      </header>

      <main style={styles.main}>
        <div style={styles.box}>
          <h1 style={styles.title}>
            Função Renal
          </h1>

          <p style={styles.subtitle}>
            Preencha os dados abaixo
            para calcular os
            parâmetros renais.
          </p>

         <form
  onSubmit={calcularTudo}
  style={styles.form}
          >
            <div style={styles.grid}>
              {[
                [
                  "sexo",
                  "Sexo",
                  "select",
                ],
                [
                  "idade",
                  "Idade",
                ],
                [
                  "peso",
                  "Peso (kg)",
                ],
                [
                  "altura",
                  "Altura (cm)",
                ],
                [
                  "creatininaSerica",
                  "Creatinina sérica",
                ],
                [
                  "creatininaUrinaria",
                  "Creatinina urinária",
                ],
                [
                  "albuminuria",
                  "Albuminúria",
                ],
                [
                  "volumeUrinario",
                  "Volume urinário",
                ],
                [
                  "ureia",
                  "Ureia",
                ],
              ].map(
                ([
                  name,
                  label,
                  type,
                ]) => (
                  <div
                    key={name}
                    style={
                      styles.field
                    }
                  >
                    <label
                      style={
                        styles.label
                      }
                    >
                      {label}
                    </label>

                    {type ===
                    "select" ? (
                      <select
                        name={name}
                        value={
                          form[name]
                        }
                        onChange={
                          handleChange
                        }
                        style={
                          styles.input
                        }
                      >
                        <option value="">
                          Selecione
                        </option>

                        <option value="Feminino">
                          Feminino
                        </option>

                        <option value="Masculino">
                          Masculino
                        </option>
                      </select>
                    ) : (
                      <input
                        type="number"
                        name={name}
                        value={
                          form[name]
                        }
                        onChange={
                          handleChange
                        }
                          placeholder={
    {
      idade: "Ex.: 45",
      peso: "Ex.: 70,5 kg",
      altura: "Ex.: 170 cm",
      creatininaSerica: "Ex.: 1,0 mg/dL",
      creatininaUrinaria: "Ex.: 120 mg/dL",
      albuminuria: "Ex.: 30 mg/L",
      volumeUrinario: "Ex.: 1500 mL/24h",
      ureia: "Ex.: 40 mg/dL",
    }[name]
  }
                        style={
                          styles.input
                        }
                      />
                    )}
                  </div>
                )
              )}
            </div>

            <div style={styles.actions}>
              <button
                type="submit"
                style={styles.button}
              >
                Calcular
              </button>

              <ExportResultsButton
                disabled={!hasExportData}
                onExported={() => setErro("")}
                onEmpty={handleExportEmpty}
                style={{
                  ...styles.button,
                  ...styles.secondaryButton,
                  ...(hasExportData ? null : styles.disabledButton),
                }}
              />
            </div>
          </form>

          {erro && (
            <div style={styles.error}>
              {erro}
            </div>
          )}

          {resultado && (
            <>
              <div
                style={
                  styles.resultsGrid
                }
              >
                {renderResultado({
                  titulo:
                    "CKD-EPI 2021",
                  valor:
                    resultado.ckdEpi,
                  unidade:
                    "mL/min/1,73m²",
                  explicacao:
                    "TFG estimada pela fórmula CKD-EPI 2021.",
                  referencia:
                    "≥ 90 normal",
                })}

                {renderResultado({
                  titulo:
                    "Cockcroft-Gault",
                  valor:
                    resultado.cockcroft,
                  unidade:
                    "mL/min/1,73m²",
                  explicacao:
                    "Estimativa baseada em idade, peso e creatinina.",
                  referencia:
                    "≥ 90 normal",
                })}

                {renderResultado({
                  titulo: "NKDEP",
                  valor:
                    resultado.nkdep,
                  unidade:
                    "mL/min/1,73m²",
                  explicacao:
                    "Estimativa MDRD ajustada.",
                  referencia:
                    "≥ 90 normal",
                })}

                {renderResultado({
                  titulo:
                    "Clearance",
                  valor:
                    resultado.clearance,
                  unidade:
                    "mL/min/1,73m²",
                  explicacao:
                    "Depuração urinária de creatinina.",
                  referencia:
                    "≥ 90 normal",
                })}

                {renderResultado({
                  titulo: "RACU",
                  valor:
                    resultado.racu,
                  unidade: "mg/g",
                  explicacao:
                    "Relação albumina/creatinina urinária.",
                  referencia:
                    "< 30 mg/g",
                })}

                {renderResultado({
                  titulo:
                    "Relação Ureia/Creatinina",
                  valor:
                    resultado.relacaoUC,
                  unidade: "",
                  explicacao:
                    "Relação entre ureia sérica e creatinina.",
                  referencia:
                    "10–20",
                })}
              </div>

              <div
                style={
                  styles.explanationBox
                }
              >
                <h3
                  style={
                    styles.explanationTitle
                  }
                >
                  Como os resultados
                  foram obtidos
                </h3>

                <p
                  style={
                    styles.explanationText
                  }
                >
                  Os cálculos foram
                  realizados a partir
                  dos dados fornecidos
                  pelo usuário,
                  utilizando fórmulas
                  validadas para
                  estimativa de função
                  renal.
                </p>
              </div>

              <div
                style={
                  styles.referenceSection
                }
              >
                <div
                  style={
                    styles.referenceHeader
                  }
                >
                  <div
                    style={
                      styles.referenceIcon
                    }
                  >
                    i
                  </div>

                  <div
                    style={
                      styles.referenceTexts
                    }
                  >
                    <h3
                      style={
                        styles.referenceTitle
                      }
                    >
                      Valores de
                      Referência da
                      Função Renal
                    </h3>

                    <p
                      style={
                        styles.referenceSubtitle
                      }
                    >
                      Faixas gerais
                      para adultos.
                    </p>
                  </div>
                </div>

                <div
                  style={
                    styles.referenceTableWrapper
                  }
                >
                  <table
                    style={
                      styles.referenceTable
                    }
                  >
                    <thead>
                      <tr>
                        <th
                          style={
                            styles.referenceTh
                          }
                        >
                          Parâmetro
                        </th>

                        <th
                          style={
                            styles.referenceTh
                          }
                        >
                          Desejável
                        </th>

                        <th
                          style={
                            styles.referenceTh
                          }
                        >
                          Atenção
                        </th>

                        <th
                          style={
                            styles.referenceTh
                          }
                        >
                          Alterado
                        </th>
                      </tr>
                    </thead>

                  <tbody>
  <tr style={styles.referenceTrOdd}>
    <td style={styles.referenceTdLabel}>CKD-EPI 2021</td>
    <td style={styles.referenceTd}>≥ 90</td>
    <td style={styles.referenceTd}>60–89</td>
    <td style={styles.referenceTd}>&lt; 60</td>
  </tr>

  <tr style={styles.referenceTrEven}>
    <td style={styles.referenceTdLabel}>Cockcroft-Gault</td>
    <td style={styles.referenceTd}>≥ 90</td>
    <td style={styles.referenceTd}>60–89</td>
    <td style={styles.referenceTd}>&lt; 60</td>
  </tr>

  <tr style={styles.referenceTrOdd}>
    <td style={styles.referenceTdLabel}>NKDEP (MDRD)</td>
    <td style={styles.referenceTd}>≥ 90</td>
    <td style={styles.referenceTd}>60–89</td>
    <td style={styles.referenceTd}>&lt; 60</td>
  </tr>

  <tr style={styles.referenceTrEven}>
    <td style={styles.referenceTdLabel}>Clearance de Creatinina</td>
    <td style={styles.referenceTd}>≥ 90</td>
    <td style={styles.referenceTd}>60–89</td>
    <td style={styles.referenceTd}>&lt; 60</td>
  </tr>

  <tr style={styles.referenceTrOdd}>
    <td style={styles.referenceTdLabel}>RACU</td>
    <td style={styles.referenceTd}>&lt; 30 mg/g</td>
    <td style={styles.referenceTd}>30–300 mg/g</td>
    <td style={styles.referenceTd}>&gt; 300 mg/g</td>
  </tr>

  <tr style={styles.referenceTrEven}>
    <td style={styles.referenceTdLabel}>Relação Ureia/Creatinina</td>
    <td style={styles.referenceTd}>10–20</td>
    <td style={styles.referenceTd}>20–30</td>
    <td style={styles.referenceTd}>&gt; 30</td>
  </tr>
</tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background:
      "linear-gradient(135deg,#dff4ef 0%,#66c6bb 100%)",
  },

  header: {
    maxWidth: "1280px",
    margin: "0 auto",
    padding: "20px 28px",
    display: "flex",
    justifyContent:
      "space-between",
    alignItems: "center",
    gap: "20px",
    flexWrap: "wrap",
  },

  logo: {
    height: "58px",
    cursor: "pointer",
  },

  nav: {
    display: "flex",
    gap: "18px",
    flexWrap: "wrap",
  },

  navLink: {
    background: "transparent",
    border: "none",
    fontSize: "15px",
    cursor: "pointer",
  },

  activeLink: {
    borderBottom:
      "2px solid #0f172a",
    fontWeight: 700,
  },

  main: {
    maxWidth: "1280px",
    margin: "0 auto",
    padding: "10px 28px 40px",
  },

  box: {
    background: "#fff",
    borderRadius: "20px",
    padding: "28px",
  },

  title: {
    fontSize: "32px",
    marginBottom: "10px",
  },

  subtitle: {
    color: "#475569",
    marginBottom: "24px",
  },

  form: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },

  grid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit,minmax(220px,1fr))",
    gap: "16px",
  },

  field: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },

  label: {
    fontWeight: 600,
  },

  input: {
    padding: "14px 16px",
    borderRadius: "12px",
    border:
      "1px solid #cbd5e1",
  },

  button: {
    alignSelf: "flex-start",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    padding: "14px 20px",
    borderRadius: "12px",
    fontWeight: 700,
    cursor: "pointer",
  },

  actions: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
  },

  secondaryButton: {
    background: "#0f766e",
  },

  disabledButton: {
    opacity: 0.6,
    cursor: "not-allowed",
  },

  error: {
    marginTop: "18px",
    background: "#fff7ed",
    color: "#9a3412",
    border: "1px solid #fdba74",
    borderRadius: "12px",
    padding: "14px",
  },

  resultsGrid: {
    marginTop: "24px",
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit,minmax(260px,1fr))",
    gap: "16px",
  },

  resultadoCard: {
    borderRadius: "16px",
    padding: "18px",
  },

  resultadoTitulo: {
    marginBottom: "10px",
  },

  resultadoValor: {
    fontSize: "24px",
    fontWeight: 700,
  },

  resultadoStatus: {
    marginTop: "8px",
    fontWeight: 700,
  },

  resultadoTexto: {
    marginTop: "12px",
    fontSize: "14px",
  },

  resultadoReferencia: {
    marginTop: "12px",
    fontSize: "13px",
  },

  explanationBox: {
    marginTop: "28px",
    background: "#eff6ff",
    border:
      "1px solid #bfdbfe",
    borderRadius: "16px",
    padding: "20px",
  },

  explanationTitle: {
    color: "#1e3a8a",
    marginBottom: "10px",
  },

  explanationText: {
    lineHeight: 1.6,
  },

  referenceSection: {
    marginTop: "32px",
    border:
      "1px solid #e2e8f0",
    borderRadius: "20px",
    padding: "24px",
  },

  referenceHeader: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },

  referenceIcon: {
    width: "34px",
    height: "34px",
    minWidth: "34px",
    borderRadius: "999px",
    background: "#ecfeff",
    color: "#0ea5b7",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 700,
    fontSize: "16px",
    border:
      "1px solid #a5f3fc",
  },

  referenceTexts: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
  },

  referenceTitle: {
    margin: 0,
    fontSize: "24px",
  },

  referenceSubtitle: {
    margin: "4px 0 0 0",
    color: "#64748b",
    fontSize: "14px",
  },

  referenceTableWrapper: {
    marginTop: "20px",
    overflowX: "auto",
    borderRadius: "16px",
    border:
      "1px solid #e2e8f0",
  },

  referenceTable: {
    width: "100%",
    borderCollapse:
      "collapse",
  },

  referenceTh: {
    background: "#f8fafc",
    padding: "16px",
    textAlign: "left",
  },

  referenceTd: {
    padding: "16px",
  },

  referenceTdLabel: {
    padding: "16px",
    fontWeight: 600,
  },

  referenceTrOdd: {
    background: "#ffffff",
  },

  referenceTrEven: {
    background: "#f8fafc",
  },
};
