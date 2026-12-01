
"use client";

import { useState } from "react";
import styles from "./page.module.css";

export default function LoginBarbeiro() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function entrar() {
    if (!email || !senha) {
      alert("Preencha todos os campos!");
      return;
    }

    setCarregando(true);

    try {
      const resposta = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, senha })
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        alert(dados.mensagem);
        return;
      }

      if (dados.usuario.tipo !== "BARBEIRO") {
        alert("Essa conta não é de barbeiro!");
        return;
      }

      localStorage.setItem("token", dados.token);
      localStorage.setItem(
        "clienteLogado",
        JSON.stringify(dados.usuario)
      );

      window.location.href = "/painel-barbeiro";

    } catch (error) {
      alert("Erro ao conectar com o servidor!");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className={styles.container}>
      <a href="/">← Voltar para o início</a>

      <h1>BarberTime</h1>
      <p>Área exclusiva dos barbeiros</p>

      <div className={styles.formulario}>
        <h2>Entrar como barbeiro</h2>

        <label>E-mail:</label>
        <input
          type="email"
          placeholder="Digite seu e-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label>Senha:</label>
        <input
          type="password"
          placeholder="Digite sua senha"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
        />

        <button onClick={entrar} disabled={carregando}>
          {carregando ? "Entrando..." : "Entrar"}
        </button>

        <a href="/cadastro-barbeiro">
          Ainda não tenho cadastro
        </a>
      </div>
    </div>
  );
}
