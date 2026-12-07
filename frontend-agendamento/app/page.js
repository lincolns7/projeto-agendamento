
"use client";

import { useState, useEffect } from "react";
import styles from "./page.module.css";

export default function Home() {
  const [logado, setLogado] = useState(false);
  const [nome, setNome] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    const cliente = localStorage.getItem("clienteLogado");

    if (token) {
      setLogado(true);

      if (cliente) {
        setNome(JSON.parse(cliente).nome);
      }
    }
  }, []);

  function sair() {
    localStorage.removeItem("token");
    localStorage.removeItem("clienteLogado");

    setLogado(false);
    setNome("");

    alert("Você saiu da sua conta!");
  }

  return (
    <div className={styles.container}>

      <header className={styles.header}>
        <div className={styles.logo}>BarberTime</div>

        <nav className={styles.menu}>
          {logado ? (
            <>
              <a href="/agendamento">Agendar</a>
              <a href="/meus-agendamentos">Meus Agendamentos</a>
              <span>Olá, {nome}!</span>
              <button onClick={sair}>Sair</button>
            </>
          ) : (
            <>
              <a href="/login">Entrar</a>
              <a href="/cadastro">Cadastrar</a>
              <a href="/login-barbeiro">Área do barbeiro</a>
            </>
          )}
        </nav>
      </header>

      <main>
        <section className={styles.conteudo}>
          <h1>Seu estilo começa aqui.</h1>

          <p>
            Agende seu horário de forma rápida e fácil.
            Escolha seu serviço e encontre o melhor horário para você.
          </p>

          {logado ? (
            <div className={styles.botoes}>
              <a href="/agendamento" className={styles.botaoPrincipal}>
                Agendar horário
              </a>

              <a href="/meus-agendamentos" className={styles.botaoSecundario}>
                Meus agendamentos
              </a>
            </div>
          ) : (
            <div className={styles.botoes}>
              <a href="/login" className={styles.botaoPrincipal}>
                Entrar como cliente
              </a>

              <a href="/cadastro" className={styles.botaoSecundario}>
                Criar conta
              </a>

              <a href="/login-barbeiro" className={styles.botaoTerciario}>
                Entrar como barbeiro
              </a>
            </div>
          )}
        </section>

        <section className={styles.beneficios}>
          <h2>Mais facilidade para cuidar do seu visual</h2>

          <div className={styles.cards}>
            <div className={styles.card}>
              <h3>Agendamento fácil</h3>
              <p>Marque seu horário sem precisar sair de casa.</p>
            </div>

            <div className={styles.card}>
              <h3>Escolha seu serviço</h3>
              <p>Confira os serviços disponíveis e escolha o seu.</p>
            </div>

            <div className={styles.card}>
              <h3>Organização</h3>
              <p>Consulte seus agendamentos sempre que precisar.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <p>BarberTime - Agendamento simples e rápido.</p>
      </footer>

    </div>
  );
}
