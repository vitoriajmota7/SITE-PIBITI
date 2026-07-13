import React, { useState } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import ExportResultsButton from "./ExportResultsButton";
import {
  hasStoredCalculatorResults,
  saveCalculatorResult,
} from "./exportResults";

export default function Lipidograma() {
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    sexo: "",
    idade: "",
    peso: "",
    altura: "",
    colesterolTotal: "",
    hdl: "",
    triglicerideos: "",
    glicose: "",
  });

  const [resultado, setResultado] = useState(null);
  const [erro, setErro] = useState("");
  const [hasExportData, setHasExportData] = useState(() =>
    hasStoredCalculatorResults()
  );

  function getNavStyle(path) {
    const ativo = location.pathname === path;
    return ativo
      ? { ...styles.navLink, ...styles.activeLink }
      : styles.navLink;
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function getReferencia(tipo) {
    if (tipo === "imc") {
      return "Satisfatório: 18,5 a 24,9 | Alterado: abaixo de 18,5 ou a partir de 25";
    }

    if (tipo === "ldl") {
      return "Fazer a análise de cada resultado de acordo com as metas terapêuticas.";
    }

    if (tipo === "naoHDL") {
      return "O colesterol não-HDL refere-se à soma das lipoproteínas aterogênicas:  LDL, VLDL e IDL. A medição do colesterol não-HDL é considerada uma avaliação mais precisa do risco cardiovascular do que o colesterol total, pois abrange todas as lipoproteínas potencialmente prejudiciais.";
    }

    if (tipo === "vldl") {
      return "Satisfatório: abaixo de 30 mg/dL | Alterado: 30 mg/dL ou mais";
    }

    if (tipo === "relacaoTGHDL") {
      return "Satisfatório: abaixo de 2 | Atenção: 2 a 3,99 | Alterado: 4 ou mais";
    }

    if (tipo === "relacaoCTHDL") {
      return "Satisfatório: abaixo de 4,5 | Atenção: 4,5 a 5,99 | Alterado: 6 ou mais";
    }

    if (tipo === "tyg") {
 return "Ideal: < 4,65 | Alterado: ≥ 4,65";    }

    return "Referência informativa";
  }

  function getStatusConfig(tipo, valor) {
    if (tipo === "imc") {
      if (valor < 18.5) {
        return {
          status: "Alterado",
          corFundo: "#fee2e2",
          corTexto: "#991b1b",
          corBorda: "#fca5a5",
        };
      }
      if (valor < 25) {
        return {
          status: "Satisfatório",
          corFundo: "#dcfce7",
          corTexto: "#166534",
          corBorda: "#86efac",
        };
      }
      if (valor < 30) {
        return {
          status: "Atenção",
          corFundo: "#fef3c7",
          corTexto: "#92400e",
          corBorda: "#fcd34d",
        };
      }
      return {
        status: "Alterado",
        corFundo: "#fee2e2",
        corTexto: "#991b1b",
        corBorda: "#fca5a5",
      };
    }

    if (tipo === "ldl") {
      if (valor < 100) {
        return {
          status: "Satisfatório",
          corFundo: "#dcfce7",
          corTexto: "#166534",
          corBorda: "#86efac",
        };
      }
      return {
        status: "Alterado",
        corFundo: "#fee2e2",
        corTexto: "#991b1b",
        corBorda: "#fca5a5",
      };
    }

    if (tipo === "naoHDL") {
      if (valor < 130) {
        return {
          status: "Satisfatório",
          corFundo: "#dcfce7",
          corTexto: "#166534",
          corBorda: "#86efac",
        };
      }
      return {
        status: "Alterado",
        corFundo: "#fee2e2",
        corTexto: "#991b1b",
        corBorda: "#fca5a5",
      };
    }

    if (tipo === "vldl") {
      if (valor < 30) {
        return {
          status: "Satisfatório",
          corFundo: "#dcfce7",
          corTexto: "#166534",
          corBorda: "#86efac",
        };
      }
      return {
        status: "Alterado",
        corFundo: "#fee2e2",
        corTexto: "#991b1b",
        corBorda: "#fca5a5",
      };
    }

    if (tipo === "relacaoTGHDL") {
      if (valor < 2) {
        return {
          status: "Satisfatório",
          corFundo: "#dcfce7",
          corTexto: "#166534",
          corBorda: "#86efac",
        };
      }
      if (valor < 4) {
        return {
          status: "Atenção",
          corFundo: "#fef3c7",
          corTexto: "#92400e",
          corBorda: "#fcd34d",
        };
      }
      return {
        status: "Alterado",
        corFundo: "#fee2e2",
        corTexto: "#991b1b",
        corBorda: "#fca5a5",
      };
    }

    if (tipo === "relacaoCTHDL") {
      if (valor < 4.5) {
        return {
          status: "Satisfatório",
          corFundo: "#dcfce7",
          corTexto: "#166534",
          corBorda: "#86efac",
        };
      }
      if (valor < 6) {
        return {
          status: "Atenção",
          corFundo: "#fef3c7",
          corTexto: "#92400e",
          corBorda: "#fcd34d",
        };
      }
      return {
        status: "Alterado",
        corFundo: "#fee2e2",
        corTexto: "#991b1b",
        corBorda: "#fca5a5",
      };
    }

    if (tipo === "tyg") {
  if (valor < 4.65) {
    return {
      status: "Ideal",
      corFundo: "#dcfce7",
      corTexto: "#166534",
      corBorda: "#86efac",
    };
  }

  return {
    status: "Alterado",
    corFundo: "#fee2e2",
    corTexto: "#991b1b",
    corBorda: "#fca5a5",
  };
}

    return {
      status: "Informativo",
      corFundo: "#e0f2fe",
      corTexto: "#075985",
      corBorda: "#7dd3fc",
    };
  }

  function calcularIMC(peso, alturaCm) {
    const alturaM = alturaCm / 100;
    return peso / (alturaM * alturaM);
  }

  function getMartinHopkinsFactor(triglicerideos, nonHDL) {
    if (triglicerideos < 50) {
      if (nonHDL < 100) return 3.1;
      if (nonHDL < 130) return 3.3;
      if (nonHDL < 160) return 3.5;
      return 3.7;
    }

    if (triglicerideos < 100) {
      if (nonHDL < 100) return 4.0;
      if (nonHDL < 130) return 4.3;
      if (nonHDL < 160) return 4.5;
      return 4.7;
    }

    if (triglicerideos < 150) {
      if (nonHDL < 100) return 4.7;
      if (nonHDL < 130) return 4.9;
      if (nonHDL < 160) return 5.2;
      return 5.5;
    }

    if (triglicerideos < 200) {
      if (nonHDL < 100) return 5.5;
      if (nonHDL < 130) return 5.8;
      if (nonHDL < 160) return 6.1;
      return 6.4;
    }

    if (triglicerideos < 300) {
      if (nonHDL < 100) return 6.5;
      if (nonHDL < 130) return 6.9;
      if (nonHDL < 160) return 7.3;
      return 7.7;
    }

    if (triglicerideos <= 400) {
      if (nonHDL < 100) return 8.1;
      if (nonHDL < 130) return 8.7;
      if (nonHDL < 160) return 9.4;
      return 10.1;
    }

    return null;
  }

  function calcularSampson(tc, hdl, tg) {
    const nonHDL = tc - hdl;

    return (
      tc / 0.948 -
      hdl / 0.971 -
      (tg / 8.56 + (tg * nonHDL) / 2140 - (tg * tg) / 16100) -
      9.44
    );
  }

  function handleExportEmpty() {
    setErro("Faça pelo menos um cálculo antes de exportar a planilha.");
  }

  async function calcularTudo(e) {
    e.preventDefault();
    setErro("");
    setResultado(null);

    const idade = Number(form.idade);
    const peso = Number(form.peso);
    const altura = Number(form.altura);
    const colesterolTotal = Number(form.colesterolTotal);
    const hdl = Number(form.hdl);
    const triglicerideos = Number(form.triglicerideos);
    const glicose = Number(form.glicose);

    if (
      !form.sexo ||
      !idade ||
      !peso ||
      !altura ||
      !colesterolTotal ||
      !hdl ||
      !triglicerideos ||
      !glicose
    ) {
      setErro("Preencha todos os campos.");
      return;
    }

    if (
      idade <= 0 ||
      peso <= 0 ||
      altura <= 0 ||
      colesterolTotal <= 0 ||
      hdl <= 0 ||
      triglicerideos <= 0 ||
      glicose <= 0
    ) {
      setErro("Informe apenas valores maiores que zero.");
      return;
    }

    if (hdl > colesterolTotal) {
      setErro("O HDL-c não pode ser maior que o colesterol total.");
      return;
    }

    const imc = calcularIMC(peso, altura);
    const naoHDL = colesterolTotal - hdl;
    const vldl = triglicerideos / 5;
    const relacaoTGHDL = triglicerideos / hdl;
    const relacaoCTHDL = colesterolTotal / hdl;
    const tyg = Math.log((triglicerideos * glicose) / 2);

    let ldlFriedewald = null;
    let ldlMartin = null;
    let ldlSampson = null;

    let observacaoFriedewald = "";
    let observacaoMartin = "";
    let observacaoSampson = "";
    let observacaoVLDL = "";
    let observacaoTyG = "";

    if (triglicerideos <= 400) {
      ldlFriedewald = colesterolTotal - hdl - triglicerideos / 5;
      observacaoVLDL =
        "O VLDL-c foi estimado pela relação triglicerídeos/5, abordagem laboratorial usual.";
    } else {
      observacaoFriedewald =
        "Não calculado porque triglicerídeos acima de 400 mg/dL limitam o uso da fórmula.";
      observacaoVLDL =
        "O VLDL-c foi exibido como estimativa simples; com triglicerídeos muito elevados, a interpretação deve ser feita com cautela.";
    }

    const fatorMartin = getMartinHopkinsFactor(triglicerideos, naoHDL);
    if (fatorMartin) {
      ldlMartin = colesterolTotal - hdl - triglicerideos / fatorMartin;
    } else {
      observacaoMartin =
        "Não calculado nesta versão porque a implementação simplificada foi limitada a triglicerídeos até 400 mg/dL.";
    }

    if (triglicerideos < 800) {
      ldlSampson = calcularSampson(colesterolTotal, hdl, triglicerideos);
    } else {
      observacaoSampson =
        "Não calculado porque triglicerídeos a partir de 800 mg/dL não foram considerados nesta fórmula.";
    }

    observacaoTyG =
      observacaoTyG =
  "Valores inferiores a 4,65 são considerados ideais. Valores iguais ou superiores a 4,65 sugerem maior probabilidade de resistência à insulina e devem ser interpretados em conjunto com a avaliação clínica.";
    const novoResultado = {
      dadosPaciente: {
        sexo: form.sexo,
        idade,
        peso: peso.toFixed(1),
        altura,
        glicose: glicose.toFixed(1),
      },
      imc: imc.toFixed(1),
      naoHDL: naoHDL.toFixed(1),
      vldl: vldl.toFixed(1),
      relacaoTGHDL: relacaoTGHDL.toFixed(2),
      relacaoCTHDL: relacaoCTHDL.toFixed(2),
      tyg: tyg.toFixed(2),
      ldlFriedewald: ldlFriedewald !== null ? ldlFriedewald.toFixed(1) : null,
      ldlMartin: ldlMartin !== null ? ldlMartin.toFixed(1) : null,
      ldlSampson: ldlSampson !== null ? ldlSampson.toFixed(1) : null,
      observacaoFriedewald,
      observacaoMartin,
      observacaoSampson,
      observacaoVLDL,
      observacaoTyG,
      referencias: {
        imc: getReferencia("imc"),
        naoHDL: getReferencia("naoHDL"),
        vldl: getReferencia("vldl"),
        relacaoTGHDL: getReferencia("relacaoTGHDL"),
        relacaoCTHDL: getReferencia("relacaoCTHDL"),
        tyg: getReferencia("tyg"),
        ldlFriedewald: getReferencia("ldl"),
        ldlMartin: getReferencia("ldl"),
        ldlSampson: getReferencia("ldl"),
      },
      classificacoes: {
        imc: getStatusConfig("imc", imc),
        naoHDL: getStatusConfig("naoHDL", naoHDL),
        vldl: getStatusConfig("vldl", vldl),
        relacaoTGHDL: getStatusConfig("relacaoTGHDL", relacaoTGHDL),
        relacaoCTHDL: getStatusConfig("relacaoCTHDL", relacaoCTHDL),
        tyg: getStatusConfig("tyg", tyg),
        ldlFriedewald:
          ldlFriedewald !== null ? getStatusConfig("ldl", ldlFriedewald) : null,
        ldlMartin:
          ldlMartin !== null ? getStatusConfig("ldl", ldlMartin) : null,
        ldlSampson:
          ldlSampson !== null ? getStatusConfig("ldl", ldlSampson) : null,
      },
    };

    setResultado(novoResultado);

    saveCalculatorResult("lipidograma", {
      patient: novoResultado.dadosPaciente,
      results: {
        IMC: novoResultado.imc,
        "LDL-c Friedewald": novoResultado.ldlFriedewald,
        "LDL-c Martin": novoResultado.ldlMartin,
        "LDL-c Sampson": novoResultado.ldlSampson,
        "Colesterol nao-HDL": novoResultado.naoHDL,
        "VLDL-c estimado": novoResultado.vldl,
        "Relacao TG/HDL-c": novoResultado.relacaoTGHDL,
        "Relacao CT/HDL-c": novoResultado.relacaoCTHDL,
        "Indice TyG": novoResultado.tyg,
      },
      units: {
        IMC: "kg/m2",
        "LDL-c Friedewald": "mg/dL",
        "LDL-c Martin": "mg/dL",
        "LDL-c Sampson": "mg/dL",
        "Colesterol nao-HDL": "mg/dL",
        "VLDL-c estimado": "mg/dL",
        "Relacao TG/HDL-c": "",
        "Relacao CT/HDL-c": "",
        "Indice TyG": "",
      },
      statuses: {
        IMC: novoResultado.classificacoes.imc.status,
        "LDL-c Friedewald":
          novoResultado.classificacoes.ldlFriedewald?.status || "",
        "LDL-c Martin": novoResultado.classificacoes.ldlMartin?.status || "",
        "LDL-c Sampson": novoResultado.classificacoes.ldlSampson?.status || "",
        "Colesterol nao-HDL": novoResultado.classificacoes.naoHDL.status,
        "VLDL-c estimado": novoResultado.classificacoes.vldl.status,
        "Relacao TG/HDL-c": novoResultado.classificacoes.relacaoTGHDL.status,
        "Relacao CT/HDL-c": novoResultado.classificacoes.relacaoCTHDL.status,
        "Indice TyG": novoResultado.classificacoes.tyg.status,
      },
      references: {
        IMC: novoResultado.referencias.imc,
        "LDL-c Friedewald": novoResultado.referencias.ldlFriedewald,
        "LDL-c Martin": novoResultado.referencias.ldlMartin,
        "LDL-c Sampson": novoResultado.referencias.ldlSampson,
        "Colesterol nao-HDL": novoResultado.referencias.naoHDL,
        "VLDL-c estimado": novoResultado.referencias.vldl,
        "Relacao TG/HDL-c": novoResultado.referencias.relacaoTGHDL,
        "Relacao CT/HDL-c": novoResultado.referencias.relacaoCTHDL,
        "Indice TyG": novoResultado.referencias.tyg,
      },
    });

    setHasExportData(true);

    try {
  await axios.post(
    "http://localhost:3001/salvar-lipidograma",
    {
      sexo: form.sexo,

      idade,

      peso,

      altura,

      colesterolTotal,

      hdl,

      triglicerideos,

      glicose,

      resultados: {
        imc: Number(imc.toFixed(1)),

        naoHDL: Number(
          naoHDL.toFixed(1)
        ),

        vldl: Number(
          vldl.toFixed(1)
        ),

        relacaoTGHDL:
          Number(
            relacaoTGHDL.toFixed(2)
          ),

        relacaoCTHDL:
          Number(
            relacaoCTHDL.toFixed(2)
          ),

        tyg: Number(
          tyg.toFixed(2)
        ),

        ldlFriedewald:
          ldlFriedewald !== null
            ? Number(
                ldlFriedewald.toFixed(1)
              )
            : null,

        ldlMartin:
          ldlMartin !== null
            ? Number(
                ldlMartin.toFixed(1)
              )
            : null,

        ldlSampson:
          ldlSampson !== null
            ? Number(
                ldlSampson.toFixed(1)
              )
            : null,
      },
    }
  );

  console.log(
    "LIPIDOGRAMA SALVO"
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
    unidade = "",
    classificacao,
    explicacao,
    referencia,
    observacao = "",
  }) {
    if (valor === null) {
      return (
        <div style={styles.resultadoCard}>
          <h4 style={styles.resultadoTitulo}>{titulo}</h4>
          <p style={styles.resultadoObservacao}>{observacao}</p>
          <p style={styles.resultadoReferencia}>
            <strong>Explicação:</strong> {referencia}
          </p>
        </div>
      );
    }

    return (
      <div
        style={{
          ...styles.resultadoCard,
          backgroundColor: classificacao.corFundo,
          color: classificacao.corTexto,
          border: `1px solid ${classificacao.corBorda}`,
        }}
      >
        <h4 style={styles.resultadoTitulo}>{titulo}</h4>
        <p style={styles.resultadoValor}>
          {valor} {unidade}
        </p>
        <p style={styles.resultadoStatus}>{classificacao.status}</p>
        <p style={styles.resultadoExplicacao}>{explicacao}</p>
        <p style={styles.resultadoReferencia}>
          
        </p>
        {observacao && <p style={styles.resultadoObservacao}>{observacao}</p>}
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div style={styles.logoContainer}>
          <img
            src="/bioclin-logo.png"
            alt="Bioclin"
            style={styles.logoImage}
            onClick={() => navigate("/")}
          />
        </div>

        <nav style={styles.nav}>
          <button style={getNavStyle("/")} onClick={() => navigate("/")}>
            Home
          </button>

          <button
            style={getNavStyle("/lipidograma")}
            onClick={() => navigate("/lipidograma")}
          >
            Lipidograma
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
          <h1 style={styles.title}>Colesterol total e frações</h1>
          <p style={styles.subtitle}>
            Preencha os dados abaixo para calcular o IMC, os diferentes métodos
            de LDL-c e outros parâmetros do perfil lipídico.
          </p>

          <form onSubmit={calcularTudo} style={styles.form}>
            <div style={styles.grid}>
              <div style={styles.field}>
                <label style={styles.label}>Sexo</label>
                <select
                  name="sexo"
                  value={form.sexo}
                  onChange={handleChange}
                  style={styles.input}
                >
                  <option value="">Selecione</option>
                  <option value="Feminino">Feminino</option>
                  <option value="Masculino">Masculino</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Idade</label>
                <input
                  type="number"
                  name="idade"
                  value={form.idade}
                  onChange={handleChange}
                  placeholder="Ex: 35"
                  style={styles.input}
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Peso (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  name="peso"
                  value={form.peso}
                  onChange={handleChange}
                  placeholder="Ex: 72.5"
                  style={styles.input}
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Altura (cm)</label>
                <input
                  type="number"
                  name="altura"
                  value={form.altura}
                  onChange={handleChange}
                  placeholder="Ex: 175"
                  style={styles.input}
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Colesterol total (mg/dL)</label>
                <input
                  type="number"
                  step="0.1"
                  name="colesterolTotal"
                  value={form.colesterolTotal}
                  onChange={handleChange}
                  placeholder="Ex: 190"
                  style={styles.input}
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>HDL-c (mg/dL)</label>
                <input
                  type="number"
                  step="0.1"
                  name="hdl"
                  value={form.hdl}
                  onChange={handleChange}
                  placeholder="Ex: 50"
                  style={styles.input}
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Triglicerídeos (mg/dL)</label>
                <input
                  type="number"
                  step="0.1"
                  name="triglicerideos"
                  value={form.triglicerideos}
                  onChange={handleChange}
                  placeholder="Ex: 150"
                  style={styles.input}
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Glicose (mg/dL)</label>
                <input
                  type="number"
                  step="0.1"
                  name="glicose"
                  value={form.glicose}
                  onChange={handleChange}
                  placeholder="Ex: 95"
                  style={styles.input}
                />
              </div>
            </div>

            <div style={styles.actions}>
              <button type="submit" style={styles.button}>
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

          {erro && <div style={styles.error}>{erro}</div>}

          {resultado && (
            <>
              <div style={styles.infoPaciente}>
                <h3 style={styles.infoPacienteTitulo}>Dados informados</h3>
                <p style={styles.infoPacienteTexto}>
                  <strong>Sexo:</strong> {resultado.dadosPaciente.sexo} |{" "}
                  <strong>Idade:</strong> {resultado.dadosPaciente.idade} anos |{" "}
                  <strong>Peso:</strong> {resultado.dadosPaciente.peso} kg |{" "}
                  <strong>Altura:</strong> {resultado.dadosPaciente.altura} cm |{" "}
                  <strong>Glicose:</strong> {resultado.dadosPaciente.glicose} mg/dL
                </p>
              </div>

              <div style={styles.resultsGrid}>
                {renderResultado({
                  titulo: "IMC",
                  valor: resultado.imc,
                  unidade: "kg/m²",
                  classificacao: resultado.classificacoes.imc,
                  explicacao:
                    "O IMC foi calculado com base no peso e na altura para estimar a relação entre massa corporal e estatura.",
                  referencia: resultado.referencias.imc,
                })}

                {renderResultado({
                  titulo: "LDL-c por Friedewald",
                  valor: resultado.ldlFriedewald,
                  unidade: "mg/dL",
                  classificacao: resultado.classificacoes.ldlFriedewald,
                  explicacao:
                    "Este LDL-c foi estimado pela fórmula clássica que usa colesterol total, HDL-c e triglicerídeos;",
                  referencia: resultado.referencias.ldlFriedewald,
                  observacao: resultado.observacaoFriedewald,
                })}

                {renderResultado({
                  titulo: "LDL-c por Martin",
                  valor: resultado.ldlMartin,
                  unidade: "mg/dL",
                  classificacao: resultado.classificacoes.ldlMartin,
                  explicacao:
                    "Este LDL-c foi estimado por uma fórmula com fator ajustável, buscando refinar o cálculo em comparação ao método clássico.",
                  referencia: resultado.referencias.ldlMartin,
                  observacao: resultado.observacaoMartin,
                })}

                {renderResultado({
                  titulo: "LDL-c por Sampson",
                  valor: resultado.ldlSampson,
                  unidade: "mg/dL",
                  classificacao: resultado.classificacoes.ldlSampson,
                  explicacao:
                    "Este LDL-c foi estimado por uma fórmula mais recente, que considera ajustes matemáticos adicionais usando triglicerídeos e não-HDL.",
                  referencia: resultado.referencias.ldlSampson,
                  observacao: resultado.observacaoSampson,
                })}

                {renderResultado({
                  titulo: "Colesterol não-HDL",
                  valor: resultado.naoHDL,
                  unidade: "mg/dL",
                  classificacao: resultado.classificacoes.naoHDL,
                  explicacao:
                    "O colesterol não-HDL refere-se à soma das lipoproteínas aterogênicas, como: LDL, VLDL e IDL.  A medição do colesterol não-HDL é considerada uma avaliação mais precisa do risco cardiovascular do que o colesterol total, pois abrange todas as lipoproteínas potencialmente prejudiciais.",
                  referencia: resultado.referencias.naoHDL,
                })}

                {renderResultado({
                  titulo: "VLDL-c estimado",
                  valor: resultado.vldl,
                  unidade: "mg/dL",
                  classificacao: resultado.classificacoes.vldl,
                  explicacao:
                    "O VLDL é uma lipoproteína que transporta triglicerídeos do fígado para os músculos e outros tecidos do corpo. Ele é formado no fígado e, ao longo do processo de transporte, perde triglicerídeos e se transforma em outras formas de lipoproteínas, como o LDL.",
                  referencia: resultado.referencias.vldl,
                  observacao: resultado.observacaoVLDL,
                })}

                {renderResultado({
                  titulo: "Relação triglicerídeos / HDL-c",
                  valor: resultado.relacaoTGHDL,
                  classificacao: resultado.classificacoes.relacaoTGHDL,
                  explicacao:
                    "Essa relação foi calculada dividindo triglicerídeos pelo HDL-c e serve como indicador complementar do perfil metabólico.",
                  referencia: resultado.referencias.relacaoTGHDL,
                })}

                {renderResultado({
                  titulo: "Relação colesterol total / HDL-c",
                  valor: resultado.relacaoCTHDL,
                  classificacao: resultado.classificacoes.relacaoCTHDL,
                  explicacao:
                    "Essa relação foi calculada dividindo o colesterol total pelo HDL-c para fornecer uma visão adicional do equilíbrio entre frações lipídicas.",
                  referencia: resultado.referencias.relacaoCTHDL,
                })}

                
              </div>
              <div
  style={{
    display: "flex",
    alignItems: "flex-start",
    gap: "24px",
    marginTop: "24px",
  }}
>
  <div style={{ width: "300px", flexShrink: 0 }}>
    {renderResultado({
      titulo: "Índice TyG",
      valor: resultado.tyg,
      classificacao: resultado.classificacoes.tyg,
      explicacao:
        "O índice TyG foi calculado usando triglicerídeos e glicose em jejum pela fórmula logarítmica solicitada.",
      referencia: resultado.referencias.tyg,
      observacao: resultado.observacaoTyG,
    })}
  </div>

  <div style={{ flex: 0.75 }}>
    <img
      src="/tabela.png"
      alt="Tabela"
      style={{
        width: "100%",
        height: "auto",
        display: "block",
        borderRadius: "12px",
      }}
    />
  </div>
</div>

              <div style={styles.explanationBox}>
                <h3 style={styles.explanationTitle}>Como os resultados foram obtidos</h3>
                <p style={styles.explanationText}>
                  A ferramenta utilizou os valores informados de colesterol total,
                  HDL-c, triglicerídeos e glicose para calcular três estimativas de
                  LDL-c: Friedewald, Martin e Sampson. Também calculou o colesterol
                  não-HDL, o VLDL estimado, a relação triglicerídeos/HDL-c, a relação
                  colesterol total/HDL-c e o índice TyG. Além disso, com peso e altura,
                  foi calculado o IMC.
                </p>
                <p style={styles.explanationText}>
                  A sinalização por cores foi aplicada de forma visual:
                  <strong> verde</strong> para valores mais satisfatórios,
                  <strong> amarelo</strong> para atenção e
                  <strong> vermelho</strong> para alterado.
                </p>
              </div>

              <div style={styles.referenceSection}>
                <div style={styles.referenceHeader}>
                  <div style={styles.referenceIcon}>i</div>

                  <div>
                    <h3 style={styles.referenceTitle}>
                      Valores de Referência do Perfil Lipídico
                    </h3>
                    <p style={styles.referenceSubtitle}>
                      Faixas gerais para adultos, considerando apenas os parâmetros calculados nesta ferramenta.
                    </p>
                  </div>
                </div>

                <div style={styles.referenceTableWrapper}>
                  <table style={styles.referenceTable}>
                    <thead>
                      <tr>
                        <th style={styles.referenceTh}>Componente</th>
                        <th style={styles.referenceTh}>Desejável</th>
                        <th style={styles.referenceTh}>Limítrofe</th>
                        <th style={styles.referenceTh}>Alterado</th>
                      </tr>
                    </thead>

                    <tbody>
                      <tr style={styles.referenceTrOdd}>
                        <td style={styles.referenceTdLabel}>Colesterol Total</td>
                        <td style={styles.referenceTd}>&lt; 200 mg/dL</td>
                        <td style={styles.referenceTd}>200–239 mg/dL</td>
                        <td style={styles.referenceTd}>≥ 240 mg/dL</td>
                      </tr>

                    

                      <tr style={styles.referenceTrOdd}>
                        <td style={styles.referenceTdLabel}>HDL-c</td>
                        <td style={styles.referenceTd}>≥ 60 mg/dL</td>
                        <td style={styles.referenceTd}>40–59 mg/dL</td>
                        <td style={styles.referenceTd}>&lt; 40 mg/dL</td>
                      </tr>

                    

                      <tr style={styles.referenceTrOdd}>
                        <td style={styles.referenceTdLabel}>VLDL-c (estimado)</td>
                        <td style={styles.referenceTd}>&lt; 30 mg/dL</td>
                        <td style={styles.referenceTd}>—</td>
                        <td style={styles.referenceTd}>≥ 30 mg/dL</td>
                      </tr>

                      <tr style={styles.referenceTrEven}>
                        <td style={styles.referenceTdLabel}>Relação TG / HDL-c</td>
                        <td style={styles.referenceTd}>&lt; 2</td>
                        <td style={styles.referenceTd}>2–3,9</td>
                        <td style={styles.referenceTd}>≥ 4</td>
                      </tr>

                      <tr style={styles.referenceTrOdd}>
                        <td style={styles.referenceTdLabel}>Relação Colesterol Total / HDL-c</td>
                        <td style={styles.referenceTd}>&lt; 4,5</td>
                        <td style={styles.referenceTd}>4,5–5,9</td>
                        <td style={styles.referenceTd}>≥ 6</td>
                      </tr>

                      <tr style={styles.referenceTrEven}>
                        <td style={styles.referenceTdLabel}>Índice TyG</td>
                        <td style={styles.referenceTd}>&lt; 4,65</td>
  <td style={styles.referenceTd}>—</td>
  <td style={styles.referenceTd}>≥ 4,65</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <p style={styles.referenceNote}>
                  Nota: estes são valores gerais para adultos. As metas podem variar conforme
                  risco cardiovascular, histórico clínico e orientação profissional.
                </p>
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
    background: "linear-gradient(135deg, #dff4ef 0%, #66c6bb 100%)",
  },

  header: {
    width: "100%",
    maxWidth: "1280px",
    margin: "0 auto",
    padding: "20px 28px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "20px",
    flexWrap: "wrap",
  },

  logoContainer: {
    display: "flex",
    alignItems: "center",
  },

  logoImage: {
    height: "58px",
    objectFit: "contain",
    display: "block",
    cursor: "pointer",
  },

  nav: {
    display: "flex",
    alignItems: "center",
    gap: "18px",
    flexWrap: "wrap",
  },

  navLink: {
    background: "transparent",
    border: "none",
    color: "#0f172a",
    fontSize: "15px",
    cursor: "pointer",
    padding: "8px 0",
  },

  activeLink: {
    color: "#0f172a",
    borderBottom: "2px solid #0f172a",
    fontWeight: 700,
  },

  main: {
    width: "100%",
    maxWidth: "1280px",
    margin: "0 auto",
    padding: "8px 28px 40px",
  },

  box: {
    width: "100%",
    maxWidth: "1180px",
    background: "#ffffff",
    borderRadius: "20px",
    padding: "28px",
    boxShadow: "0 10px 30px rgba(15, 23, 42, 0.10)",
  },

  title: {
    margin: 0,
    fontSize: "32px",
    color: "#0f172a",
  },

  subtitle: {
    marginTop: "10px",
    marginBottom: "24px",
    color: "#475569",
    fontSize: "16px",
    lineHeight: 1.5,
  },

  form: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "16px",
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
    padding: "14px 16px",
    borderRadius: "12px",
    border: "1px solid #cbd5e1",
    outline: "none",
    fontSize: "15px",
    background: "#ffffff",
    color: "#0f172a",
  },

  button: {
    alignSelf: "flex-start",
    background: "#2563eb",
    color: "#ffffff",
    border: "none",
    borderRadius: "12px",
    padding: "14px 20px",
    fontWeight: 700,
    fontSize: "16px",
    cursor: "pointer",
    boxShadow: "0 8px 18px rgba(37, 99, 235, 0.22)",
  },

  actions: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
  },

  secondaryButton: {
    background: "#0f766e",
    boxShadow: "0 8px 18px rgba(15, 118, 110, 0.22)",
  },

  disabledButton: {
    opacity: 0.6,
    cursor: "not-allowed",
    boxShadow: "none",
  },

  error: {
    marginTop: "18px",
    background: "#fff7ed",
    color: "#9a3412",
    border: "1px solid #fdba74",
    borderRadius: "12px",
    padding: "14px",
  },

  infoPaciente: {
    marginTop: "24px",
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: "14px",
    padding: "16px",
  },

  infoPacienteTitulo: {
    margin: 0,
    marginBottom: "8px",
    fontSize: "18px",
    color: "#0f172a",
  },

  infoPacienteTexto: {
    margin: 0,
    color: "#334155",
    lineHeight: 1.5,
  },

  resultsGrid: {
    marginTop: "24px",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "16px",
  },
  

  resultadoCard: {
    borderRadius: "16px",
    padding: "18px",
    background: "#f8fafc",
  },

  resultadoTitulo: {
    margin: 0,
    marginBottom: "10px",
    fontSize: "18px",
  },

  resultadoValor: {
    margin: 0,
    fontSize: "24px",
    fontWeight: 700,
  },

  resultadoStatus: {
    marginTop: "8px",
    marginBottom: "8px",
    fontWeight: 700,
  },

  resultadoExplicacao: {
    marginTop: "10px",
    marginBottom: "8px",
    lineHeight: 1.5,
    fontSize: "14px",
  },

  resultadoReferencia: {
    marginTop: "8px",
    marginBottom: "0",
    lineHeight: 1.5,
    fontSize: "13px",
  },

  resultadoObservacao: {
    marginTop: "10px",
    marginBottom: 0,
    fontSize: "14px",
    lineHeight: 1.5,
  },

  explanationBox: {
    marginTop: "28px",
    background: "#eff6ff",
    border: "1px solid #bfdbfe",
    borderRadius: "16px",
    padding: "20px",
  },

  explanationTitle: {
    marginTop: 0,
    marginBottom: "10px",
    color: "#1e3a8a",
  },

  explanationText: {
    margin: "8px 0",
    color: "#1e293b",
    lineHeight: 1.6,
  },

  referenceSection: {
    marginTop: "32px",
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "20px",
    padding: "24px",
    boxShadow: "0 8px 24px rgba(15, 23, 42, 0.05)",
  },

  referenceHeader: {
    display: "flex",
    alignItems: "flex-start",
    gap: "14px",
    marginBottom: "20px",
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
    border: "1px solid #a5f3fc",
  },

  referenceTitle: {
    margin: 0,
    fontSize: "24px",
    color: "#0f172a",
  },

  referenceSubtitle: {
    margin: "6px 0 0 0",
    color: "#64748b",
    fontSize: "14px",
    lineHeight: 1.5,
  },

  referenceTableWrapper: {
    width: "100%",
    overflowX: "auto",
    border: "1px solid #e2e8f0",
    borderRadius: "16px",
    background: "#ffffff",
  },

  referenceTable: {
    width: "100%",
    borderCollapse: "separate",
    borderSpacing: 0,
    minWidth: "760px",
  },

  referenceTh: {
    background: "#f8fafc",
    color: "#0f172a",
    fontSize: "14px",
    fontWeight: 700,
    textAlign: "left",
    padding: "15px 16px",
    borderBottom: "1px solid #e2e8f0",
  },

  referenceTd: {
    padding: "14px 16px",
    fontSize: "14px",
    color: "#334155",
    borderBottom: "1px solid #e2e8f0",
    lineHeight: 1.5,
  },

  referenceTdLabel: {
    padding: "14px 16px",
    fontSize: "14px",
    color: "#0f172a",
    fontWeight: 600,
    borderBottom: "1px solid #e2e8f0",
    lineHeight: 1.5,
  },

  referenceTrOdd: {
    background: "#ffffff",
  },

  referenceTrEven: {
    background: "#fcfdff",
  },

  referenceNote: {
    marginTop: "14px",
    marginBottom: 0,
    fontSize: "13px",
    color: "#64748b",
    lineHeight: 1.6,
  },
};
