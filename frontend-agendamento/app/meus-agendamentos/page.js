
"use client";

import { useState, useEffect } from "react";
import styles from "./page.module.css";

export default function MeusAgendamentos() {
  const [agendamentos, setAgendamentos] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function buscarAgendamentos() {
      const token = localStorage.getItem("token");

      if (!token) {
        window.location.href = "/login";
        return;
      }

      try {
        const resposta = await fetch("/api/agendamento", {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const dados = await resposta.json();

        if (resposta.ok) {
          setAgendamentos(dados);
        } else {
          alert(dados.mensagem);
        }
      } catch {
        alert("Erro ao buscar agendamentos.");
      } finally {
        setCarregando(false);
      }
    }

    buscarAgendamentos();
  }, []);

  async function cancelar(id) {
    const confirmar = confirm("Deseja cancelar esse agendamento?");

    if (!confirmar) return;

    const token = localStorage.getItem("token");

    const resposta = await fetch("/api/agendamento", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        id: id,
        status: "CANCELADO"
      })
    });

    const dados = await resposta.json();

    if (resposta.ok) {
      alert(dados.mensagem);
      setAgendamentos(
        agendamentos.map((item) =>
          item.id === id
            ? { ...item, status: "CANCELADO" }
            : item
        )
      );
    } else {
      alert(dados.mensagem);
    }
  }

  return (
    <main className={styles.container}>
      <div className={styles.conteudo}>
        <a href="/" className={styles.voltar}>
          ← Voltar para o início
        </a>

        <h1>Meus Agendamentos</h1>
        <p className={styles.descricao}>
          Confira os horários que você agendou.
        </p>

        {carregando ? (
          <p>Carregando agendamentos...</p>
        ) : agendamentos.length === 0 ? (
          <div className={styles.vazio}>
            Você ainda não possui agendamentos.
          </div>
        ) : (
          <div className={styles.lista}>
            {agendamentos.map((item) => (
              <div className={styles.card} key={item.id}>
                <h3>{item.servico.nome}</h3>

                <p>
                  Data: {new Date(item.data).toLocaleDateString("pt-BR", {
                    timeZone: "UTC"
                  })}
                </p>

                <p>Horário: {item.horario}</p>

                <p>
                  Valor: R$ {Number(item.servico.preco).toFixed(2)}
                </p>

                <p>Status: {item.status}</p>

                {item.status !== "CANCELADO" && item.status !== "CONCLUIDO" && (
                  <button onClick={() => cancelar(item.id)}>
                    Cancelar agendamento
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        <a href="/agendamento" className={styles.botao}>
          Fazer novo agendamento
        </a>
      </div>
    </main>
  );
}
