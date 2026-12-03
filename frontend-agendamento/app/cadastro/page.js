
"use client";

import { useState } from "react";
import styles from "./page.module.css";

export default function Cadastro() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function cadastrar() {
    const emailDigitado = email.trim();

    if (nome.trim() === "" || emailDigitado === "" || senha === "") {
      alert("Preencha todos os campos!");
      return;
    }

    const formatoEmail = /^[A-Za-z][A-Za-z0-9._%+-]*@[A-Za-z][A-Za-z0-9.-]*\.com(\.br)?$/i;

    if (!formatoEmail.test(emailDigitado)) {
      alert("Digite um e-mail válido. Exemplo: nome@gmail.com");
      return;
    }

    setCarregando(true);

    try {
      const resposta = await fetch("/api/usuarios", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          nome: nome.trim(),
          email: emailDigitado.toLowerCase(),
          senha
        })
      });

      const dados = await resposta.json();

      alert(dados.mensagem);

      if (resposta.ok) {
        window.location.href = "/login";
      }

    } catch (error) {
      alert("Erro ao conectar com o servidor!");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className={styles.container}>
      <h1>BarberTime</h1>
      <p>Crie sua conta</p>

      <div className={styles.formulario}>
        <label>Nome completo:</label>
        <input
          type="text"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          placeholder="Digite seu nome"
        />

        <label>E-mail:</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="nome@gmail.com"
        />

        <label>Senha:</label>
        <input
          type="password"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          placeholder="Digite sua senha"
        />

        <button onClick={cadastrar} disabled={carregando}>
          {carregando ? "Cadastrando..." : "Cadastrar"}
        </button>

        <a href="/login">Já tenho uma conta</a>
      </div>
    </main>
  );
}
