import React from "react";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();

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
          <button
            type="button"
            style={{ ...styles.navLink, ...styles.activeLink }}
            onClick={() => navigate("/")}
          >
            Home
          </button>
          <button
            type="button"
            style={styles.navLink}
            onClick={() => navigate("/lipidograma")}
          >
            Lipidograma
          </button>
          <button
            type="button"
            style={styles.navLink}
            onClick={() => navigate("/hematologia")}
          >
            Hematologia
          </button>
          <button
            type="button"
            style={styles.navLink}
            onClick={() => navigate("/renal")}
          >
            Renal
          </button>
          <button
            type="button"
            style={styles.navLink}
            onClick={() => navigate("/importacao")}
          >
            Importação
          </button>
          <button
            type="button"
            style={styles.navLink}
            onClick={() => navigate("/")}
          >
            Contato
          </button>
        </nav>
      </header>

      <main style={styles.main}>
        <section style={styles.heroSection}>
          <div style={{ ...styles.heroBg, ...styles.colesterolBg }}>
            <div style={styles.overlay} />
            <div style={styles.heroInner}>
              <div style={styles.content}>
                <p style={styles.badge}>Bioquímica</p>
                <h1 style={styles.title}>Colesterol total e frações</h1>
                <p style={styles.subtitle}>
                  Acesse a calculadora para estimar LDL-c por Friedewald, Martin e
                  Sampson, além de IMC, colesterol não-HDL e relações lipídicas.
                </p>
              </div>

              <button
                type="button"
                style={styles.primaryButton}
                onClick={() => navigate("/lipidograma")}
              >
                Abrir calculadora
              </button>
            </div>
          </div>
        </section>

        <section style={styles.heroSection}>
          <div style={{ ...styles.heroBg, ...styles.hematologiaBg }}>
            <div style={styles.overlay} />
            <div style={styles.heroInner}>
              <div style={styles.contentSmall}>
                <p style={styles.badge}>Hematologia</p>
                <h2 style={styles.sectionTitle}>Parâmetros aterogênicos</h2>
                <p style={styles.sectionText}>
                  Acesse a calculadora para obter NLR, AIP, PLR, SII, SIRI, MHR,
                  TyG e TyG × IMC.
                </p>
              </div>

              <button
                type="button"
                style={styles.primaryButton}
                onClick={() => navigate("/hematologia")}
              >
                Abrir calculadora
              </button>
            </div>
          </div>
        </section>

        <section style={styles.heroSection}>
          <div style={{ ...styles.heroBg, ...styles.renalBg }}>
            <div style={styles.overlay} />
            <div style={styles.heroInner}>
              <div style={styles.contentSmall}>
                <p style={styles.badge}>Renal</p>
                <h2 style={styles.sectionTitle}>Função renal</h2>
                <p style={styles.sectionText}>
                  Acesse a calculadora para estimar parâmetros relacionados à
                  função renal e avaliação clínica complementar.
                </p>
              </div>

              <button
                type="button"
                style={styles.primaryButton}
                onClick={() => navigate("/renal")}
              >
                Abrir calculadora
              </button>
            </div>
          </div>
        </section>

        <section style={styles.catalogSection}>
          <div style={styles.importBanner}>
            <div>
              <p style={styles.importBadge}>Nova página</p>
              <h2 style={styles.importTitle}>
                Importar e editar planilhas exportadas
              </h2>
              <p style={styles.importText}>
                Carregue o arquivo gerado pelo sistema, revise os pacientes por
                categoria e reexporte a planilha com os dados ajustados.
              </p>
            </div>

            <button
              type="button"
              style={styles.importButton}
              onClick={() => navigate("/importacao")}
            >
              Abrir importação
            </button>
          </div>

          <div style={styles.catalogCard}>
            <div style={styles.catalogImageArea}>
              <img
                src="/banner.jpg"
                alt="Profissional realizando dosagem em laboratório"
                style={styles.catalogImage}
              />
            </div>

            <div style={styles.catalogContent}>
              <div style={styles.categoryBlock}>
                <h2 style={styles.categoryTitle}>Lipidograma</h2>

                {[
                  "Colesterol total e frações",
                  "Colesterol não-HDL",
                  "Relação TG / HDL-c",
                  "Relação CT / HDL-c",
                ].map((item) => (
                  <button
                    key={item}
                    type="button"
                    style={styles.linkButton}
                    onClick={() => navigate("/lipidograma")}
                  >
                    {item}
                  </button>
                ))}

                {[
                  "Índice Aterogênico de Plasma (AIP)",
                  "Índice TyG",
                  "TyG × IMC",
                ].map((item) => (
                  <button
                    key={item}
                    type="button"
                    style={styles.linkButton}
                    onClick={() => navigate("/hematologia")}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <div style={styles.categoryBlock}>
                <h2 style={styles.categoryTitle}>Hematologia</h2>

                {[
                  "Relação Neutrófilos / Linfócitos (NLR)",
                  "Relação Plaquetas / Linfócitos (PLR)",
                  "Índice Inflamatório Sistêmico (SII)",
                  "Índice de Resposta Inflamatória Sistêmica (SIRI)",
                  "Relação Monócitos / HDL-c (MHR)",
                ].map((item) => (
                  <button
                    key={item}
                    type="button"
                    style={styles.linkButton}
                    onClick={() => navigate("/hematologia")}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <div style={styles.categoryBlock}>
                <h2 style={styles.categoryTitle}>Renal</h2>

                {[
                  "Creatinina sérica",
                  "Creatinina urinária",
                  "Albuminúria",
                  "Ureia",
                  "Taxa de filtração glomerular",
                  "Relação Ureia/Creatinina",
                  "RACU = (Albumina urinária / Creatinina urinária)",
                  "Equação de Relação de Risco de Falha Renal (KRFE)",
                ].map((item) => (
                  <button
                    key={item}
                    type="button"
                    style={styles.linkButton}
                    onClick={() => navigate("/renal")}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#08111f",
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
    gap: "26px",
    flexWrap: "wrap",
  },
  navLink: {
    background: "transparent",
    border: "none",
    color: "rgba(255,255,255,0.65)",
    fontSize: "15px",
    cursor: "pointer",
    padding: "8px 0",
  },
  activeLink: {
    color: "#22c7c7",
    borderBottom: "2px solid #22c7c7",
  },
  main: {
    width: "100%",
    maxWidth: "1280px",
    margin: "0 auto",
    padding: "8px 28px 40px",
  },
  heroSection: {
    marginBottom: "24px",
  },
  heroBg: {
    position: "relative",
    minHeight: "220px",
    borderRadius: "24px",
    overflow: "hidden",
    backgroundSize: "cover",
    backgroundPosition: "center",
    boxShadow: "0 14px 40px rgba(0,0,0,0.18)",
    display: "flex",
    alignItems: "center",
  },
  heroInner: {
    position: "relative",
    zIndex: 1,
    width: "100%",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    flexWrap: "wrap",
    padding: "24px 28px",
  },
  colesterolBg: {
    backgroundImage: "url('/laboratorio.jpg')",
  },
  hematologiaBg: {
    backgroundImage: "url('/hemato.jpg')",
  },
  renalBg: {
    backgroundImage: "url('/Renal.png')",
  },
  overlay: {
    position: "absolute",
    inset: 0,
    background:
      "linear-gradient(90deg, rgba(7,15,30,0.86) 0%, rgba(7,15,30,0.72) 45%, rgba(7,15,30,0.54) 100%)",
  },
  content: {
    maxWidth: "760px",
    color: "#ffffff",
  },
  contentSmall: {
    maxWidth: "760px",
    color: "#ffffff",
  },
  badge: {
    display: "inline-block",
    margin: 0,
    marginBottom: "10px",
    padding: "8px 14px",
    borderRadius: "999px",
    background: "rgba(34, 199, 199, 0.14)",
    color: "#7ee7e7",
    fontSize: "14px",
    fontWeight: 700,
    border: "1px solid rgba(126, 231, 231, 0.28)",
  },
  title: {
    margin: 0,
    fontSize: "30px",
    lineHeight: 1.2,
    fontWeight: 800,
    letterSpacing: "-0.02em",
  },
  subtitle: {
    marginTop: "10px",
    marginBottom: "18px",
    fontSize: "15px",
    lineHeight: 1.6,
    color: "rgba(255,255,255,0.84)",
    maxWidth: "720px",
  },
  sectionTitle: {
    margin: 0,
    fontSize: "30px",
    lineHeight: 1.2,
    fontWeight: 800,
    letterSpacing: "-0.02em",
  },
  sectionText: {
    marginTop: "10px",
    marginBottom: "18px",
    fontSize: "15px",
    lineHeight: 1.6,
    color: "rgba(255,255,255,0.82)",
    maxWidth: "720px",
  },
  primaryButton: {
    background: "#22c7c7",
    color: "#06222a",
    border: "none",
    borderRadius: "14px",
    padding: "12px 18px",
    fontSize: "15px",
    fontWeight: 800,
    cursor: "pointer",
  },
  catalogSection: {
    marginTop: "42px",
    marginBottom: "10px",
  },
  importBanner: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    flexWrap: "wrap",
    marginBottom: "24px",
    background: "linear-gradient(135deg, #0f172a 0%, #164e63 100%)",
    borderRadius: "24px",
    padding: "24px 28px",
    boxShadow: "0 14px 40px rgba(0,0,0,0.18)",
  },
  importBadge: {
    margin: 0,
    marginBottom: "10px",
    color: "#67e8f9",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    fontSize: "12px",
  },
  importTitle: {
    margin: 0,
    color: "#ffffff",
    fontSize: "28px",
  },
  importText: {
    marginTop: "10px",
    marginBottom: 0,
    color: "rgba(255,255,255,0.78)",
    maxWidth: "760px",
    lineHeight: 1.6,
  },
  importButton: {
    background: "#22c7c7",
    color: "#06222a",
    border: "none",
    borderRadius: "14px",
    padding: "14px 22px",
    fontSize: "16px",
    fontWeight: 800,
    cursor: "pointer",
  },
  catalogCard: {
    display: "grid",
    gridTemplateColumns: "1.1fr 1fr",
    gap: "34px",
    background: "linear-gradient(135deg, #dff4ef 0%, #66c6bb 100%)",
    borderRadius: "30px",
    padding: "28px",
    boxShadow: "0 14px 40px rgba(15,23,42,0.18)",
  },
  catalogImageArea: {
    minHeight: "520px",
    borderRadius: "24px",
    overflow: "hidden",
  },
  catalogImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    display: "block",
  },
  catalogContent: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    gap: "42px",
    padding: "8px 6px",
  },
  categoryBlock: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
  },
  categoryTitle: {
    margin: 0,
    marginBottom: "16px",
    fontSize: "34px",
    color: "#0f172a",
    fontWeight: 800,
    letterSpacing: "-0.02em",
  },
  linkButton: {
    background: "transparent",
    border: "none",
    padding: 0,
    marginBottom: "10px",
    color: "#475569",
    fontSize: "18px",
    lineHeight: 1.55,
    textAlign: "left",
    cursor: "pointer",
    textDecoration: "underline",
    textUnderlineOffset: "3px",
  },
};
