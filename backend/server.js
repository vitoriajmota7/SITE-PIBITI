import React, { useState } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import * as XLSX from 'xlsx'; // Importando o xlsx

export default function Lipidograma() {
  const navigate = useNavigate();
  const location = useLocation();

  // Definindo estado para armazenar os resultados de todas as abas
  const [results, setResults] = useState({
    renal: [],
    lipidograma: [],
    hematologia: [],
  });

  // Estado para armazenar os dados do formulário atual (exemplo: Lipidograma)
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

  function getNavStyle(path) {
    const ativo = location.pathname === path;
    return ativo ? { ...styles.navLink, ...styles.activeLink } : styles.navLink;
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  // Função para armazenar o resultado
  const salvarResultado = () => {
    setResults((prevResults) => ({
      ...prevResults,
      lipidograma: [...prevResults.lipidograma, form],
    }));
    setForm({
      sexo: "",
      idade: "",
      peso: "",
      altura: "",
      colesterolTotal: "",
      hdl: "",
      triglicerideos: "",
      glicose: "",
    });
  };

  // Função para exportar os resultados para a planilha Excel
  const exportarParaPlanilha = () => {
    const wb = XLSX.utils.book_new();

    // Aba Renal
    const renalData = results.renal.map((item) => ({
      Sexo: item.sexo,
      Idade: item.idade,
      Peso: item.peso,
      Altura: item.altura,
      CreatininaSerica: item.creatininaSerica,
      CreatininaUrinaria: item.creatininaUrinaria,
      Albuminuria: item.albuminuria,
      VolumeUrinario: item.volumeUrinario,
      Ureia: item.ureia,
    }));
    const renalWs = XLSX.utils.json_to_sheet(renalData);
    XLSX.utils.book_append_sheet(wb, renalWs, "Renal");

    // Aba Lipidograma
    const lipidogramaData = results.lipidograma.map((item) => ({
      Sexo: item.sexo,
      Idade: item.idade,
      Peso: item.peso,
      Altura: item.altura,
      ColesterolTotal: item.colesterolTotal,
      HDL: item.hdl,
      Triglicerídeos: item.triglicerideos,
      Glicose: item.glicose,
    }));
    const lipidogramaWs = XLSX.utils.json_to_sheet(lipidogramaData);
    XLSX.utils.book_append_sheet(wb, lipidogramaWs, "Lipidograma");

    // Aba Hematologia (essa aba precisa de um estado similar ao dos outros)
    const hematologiaData = results.hematologia.map((item) => ({
      // Campos específicos de Hematologia
      // Adicionar campos aqui para a aba de Hematologia
    }));
    const hematologiaWs = XLSX.utils.json_to_sheet(hematologiaData);
    XLSX.utils.book_append_sheet(wb, hematologiaWs, "Hematologia");

    // Gerar o arquivo e fazer o download
    XLSX.writeFile(wb, "resultados_bioclin.xlsx");
  };

  function renderResultado({
    titulo,
    valor,
    unidade,
    explicacao,
    referencia,
  }) {
    if (!valor) return null;

    const status = getStatus(Number(valor));

    return (
      <div
        style={{
          ...styles.resultadoCard,
          background: status.fundo,
          color: status.cor,
          border: `1px solid ${status.borda}`,
        }}
      >
        <h3 style={styles.resultadoTitulo}>{titulo}</h3>

        <p style={styles.resultadoValor}>
          {valor} {unidade}
        </p>

        <p style={styles.resultadoStatus}>{status.texto}</p>

        <p style={styles.resultadoTexto}>{explicacao}</p>

        <p style={styles.resultadoReferencia}>
          <strong>Referência usada:</strong> {referencia}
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
          onClick={() => navigate("/")}
        />
        <nav style={styles.nav}>
          <button style={getNavStyle("/")}>Home</button>
          <button style={getNavStyle("/lipidograma")} onClick={() => navigate("/lipidograma")}>Lipidograma</button>
          <button style={getNavStyle("/hematologia")} onClick={() => navigate("/hematologia")}>Hematologia</button>
          <button style={getNavStyle("/renal")} onClick={() => navigate("/renal")}>Renal</button>
          <button style={styles.navLink}>Contato</button>
        </nav>
      </header>

      <main style={styles.main}>
        <div style={styles.box}>
          <h1 style={styles.title}>Lipidograma</h1>
          <p style={styles.subtitle}>Preencha os dados abaixo para calcular os parâmetros lipídicos.</p>

          <form onSubmit={(e) => { e.preventDefault(); salvarResultado(); }} style={styles.form}>
            <div style={styles.grid}>
              {[
                ["sexo", "Sexo", "select"],
                ["idade", "Idade"],
                ["peso", "Peso (kg)"],
                ["altura", "Altura (cm)"],
                ["colesterolTotal", "Colesterol Total"],
                ["hdl", "HDL"],
                ["triglicerideos", "Triglicerídeos"],
                ["glicose", "Glicose"],
              ].map(([name, label, type]) => (
                <div key={name} style={styles.field}>
                  <label style={styles.label}>{label}</label>
                  {type === "select" ? (
                    <select name={name} value={form[name]} onChange={handleChange} style={styles.input}>
                      <option value="">Selecione</option>
                      <option value="Feminino">Feminino</option>
                      <option value="Masculino">Masculino</option>
                    </select>
                  ) : (
                    <input type="number" name={name} value={form[name]} onChange={handleChange} style={styles.input} />
                  )}
                </div>
              ))}
            </div>

            <button type="submit" style={styles.button}>Salvar Resultado</button>
            <button type="button" onClick={exportarParaPlanilha} style={styles.button}>Exportar para Planilha</button>
          </form>
        </div>
      </main>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg,#dff4ef 0%,#66c6bb 100%)",
  },
  header: {
    maxWidth: "1280px",
    margin: "0 auto",
    padding: "20px 28px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logo: {
    height: "58px",
    cursor: "pointer",
  },
  nav: {
    display: "flex",
    gap: "24px",
  },
  navLink: {
    background: "transparent",
    border: "none",
    fontSize: "15px",
    cursor: "pointer",
  },
  activeLink: {
    borderBottom: "2px solid #0f172a",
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
    gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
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
    border: "1px solid #cbd5e1",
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
};