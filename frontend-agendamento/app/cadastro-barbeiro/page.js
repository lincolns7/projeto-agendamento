
"use client";

import { useState } from "react";
import styles from "./page.module.css";

export default function CadastroBarbeiro() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function cadastrar() {
    if (!nome || !email || !senha) {
      alert("Preencha todos os campos!");
      return;
    }

    setCarregando(true);

    try {
      const resposta = await fetch("/api/barbeiros", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          nome,
          email,
          senha
        })
      });

      const dados = await resposta.json();

      if (resposta.ok) {
        alert("Barbeiro cadastrado com sucesso!");
        window.location.href = "/login";
      } else {
        alert(dados.mensagem);
      }

    } catch (error) {
      alert("Erro ao conectar com o servidor!");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className={styles.container}>
      <h1>BarberTime</h1>
      <p>Cadastro de barbeiro</p>

      <div className={styles.formulario}>
        <label>Nome:</label>
        <input
          type="text"
          placeholder="Digite seu nome"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
        />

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
          placeholder="Crie uma senha"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
        />

        <button onClick={cadastrar} disabled={carregando}>
          {carregando ? "Cadastrando..." : "Cadastrar"}
        </button>

        <a href="/login">Já tenho uma conta</a>
        <a href="/">Voltar para o início</a>
      </div>
    </div>
  );
}
