"use client";

import { useEffect, useState } from "react";
import styles from "./page.module.css";

export default function PainelBarbeiro() {
  const [agendamentos, setAgendamentos] = useState([]);
  const [nome, setNome] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    const usuario = localStorage.getItem("clienteLogado");

    if (!token) {
      window.location.href = "/login";
      return;
    }

    if (usuario) {
      const dados = JSON.parse(usuario);

      if (dados.tipo !== "BARBEIRO") {
        window.location.href = "/";
        return;
      }

      setNome(dados.nome);
    }

    buscarAgendamentos(token);
  }, []);

  async function buscarAgendamentos(token) {
    try {
      const resposta = await fetch("/api/agendamento", {
        headers: {
          Authorization: "Bearer " + token
        }
      });

      const dados = await resposta.json();

      if (resposta.ok) {
        setAgendamentos(dados);
      } else {
        alert(dados.mensagem);
      }
    } catch {
      alert("Erro ao buscar agendamentos");
    }
  }

  function sair() {
    localStorage.removeItem("token");
    localStorage.removeItem("clienteLogado");
    window.location.href = "/";
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>BarberTime</h1>
        <div>
          <span>Olá, {nome}!</span>
          <button onClick={sair}>Sair</button>
        </div>
      </header>

      <main className={styles.conteudo}>
        <h2>Painel do Barbeiro</h2>
        <p>Confira os horários agendados com você.</p>

        <div className={styles.lista}>
          {agendamentos.length === 0 ? (
            <p>Nenhum agendamento encontrado.</p>
          ) : (
            agendamentos.map((item) => (
              <div className={styles.card} key={item.id}>
                <h3>{item.servico.nome}</h3>

                <p>
                  <strong>Cliente:</strong> {item.usuario.nome}
                </p>

                <p>
                  <strong>Data:</strong>{" "}
                  {new Date(item.data).toLocaleDateString("pt-BR", {
                    timeZone: "UTC"
                  })}
                </p>

                <p>
                  <strong>Horário:</strong> {item.horario}
                </p>

                <p>
                  <strong>Valor:</strong> R$ {item.servico.preco.toFixed(2)}
                </p>

                <p>
                  <strong>Status:</strong> {item.status}
                </p>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}