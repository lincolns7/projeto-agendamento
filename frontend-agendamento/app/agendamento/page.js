
"use client";

import { useState, useEffect } from "react";
import styles from "./page.module.css";

export default function Agendamento() {
  const [servicos, setServicos] = useState([]);
  const [barbeiros, setBarbeiros] = useState([]);

  const [servicoId, setServicoId] = useState("");
  const [barbeiroId, setBarbeiroId] = useState("");
  const [data, setData] = useState("");
  const [horario, setHorario] = useState("");

  const [mensagem, setMensagem] = useState("");
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    async function buscarDados() {
      const token = localStorage.getItem("token");

      if (!token) {
        window.location.href = "/login";
        return;
      }

      try {
        const respostaServicos = await fetch("/api/servicos");
        const respostaBarbeiros = await fetch("/api/barbeiros");

        const dadosServicos = await respostaServicos.json();
        const dadosBarbeiros = await respostaBarbeiros.json();

        if (respostaServicos.ok && respostaBarbeiros.ok) {
          setServicos(dadosServicos);
          setBarbeiros(dadosBarbeiros);
        } else {
          alert("Erro ao carregar serviços ou barbeiros.");
        }
      } catch {
        alert("Erro ao conectar com o servidor.");
      }
    }

    buscarDados();
  }, []);

  async function agendar(event) {
    event.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      window.location.href = "/login";
      return;
    }

    const agora = new Date();
    const dataEscolhida = new Date(data + "T" + horario + ":00");
    const antecedencia = (dataEscolhida - agora) / 60000;

    if (antecedencia < 60) {
      setMensagem(
        "Escolha um horário com pelo menos 1 hora de antecedência."
      );
      return;
    }

    setCarregando(true);
    setMensagem("");

    try {
      const resposta = await fetch("/api/agendamento", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token
        },
        body: JSON.stringify({
          servicoId,
          barbeiroId,
          data,
          horario
        })
      });

      const dados = await resposta.json();

      if (resposta.ok) {
        setMensagem("Agendamento realizado com sucesso!");
        setServicoId("");
        setBarbeiroId("");
        setData("");
        setHorario("");
      } else {
        setMensagem(dados.mensagem);
      }
    } catch {
      setMensagem("Erro ao realizar agendamento.");
    } finally {
      setCarregando(false);
    }
  }

  const [dataMinima, setDataMinima] = useState("");

  useEffect(() => {
    const hoje = new Date();
  
    const data =
      hoje.getFullYear() + "-" +
      String(hoje.getMonth() + 1).padStart(2, "0") + "-" +
      String(hoje.getDate()).padStart(2, "0");
  
    setDataMinima(data);
  }, []);
  
  return (
    <main className={styles.container}>
      <div className={styles.formularioContainer}>
        <a href="/" className={styles.voltar}>
          ← Voltar para o início
        </a>

        <h1>Agendamento</h1>
        <p>Agende seu horário na nossa barbearia.</p>

        <form onSubmit={agendar} className={styles.formulario}>
          <label>Serviço:</label>

          <select
            value={servicoId}
            onChange={(e) => setServicoId(e.target.value)}
            required
          >
            <option value="">Selecione um serviço</option>

            {servicos.map((servico) => (
              <option key={servico.id} value={servico.id}>
                {servico.nome} - R$ {Number(servico.preco).toFixed(2)}
              </option>
            ))}
          </select>

          <label>Barbeiro:</label>

          <select
            value={barbeiroId}
            onChange={(e) => setBarbeiroId(e.target.value)}
            required
          >
            <option value="">Selecione um barbeiro</option>

            {barbeiros.map((barbeiro) => (
              <option key={barbeiro.id} value={barbeiro.id}>
                {barbeiro.nome}
              </option>
            ))}
          </select>

          <label>Data:</label>

          <input
            type="date"
            min={dataMinima}
            value={data}
            onChange={(e) => setData(e.target.value)}
            required
          />

          <label>Horário:</label>

          <select
            value={horario}
            onChange={(e) => setHorario(e.target.value)}
            required
          >
            <option value="">Selecione um horário</option>
            <option value="09:00">09:00</option>
            <option value="10:00">10:00</option>
            <option value="11:00">11:00</option>
            <option value="13:00">13:00</option>
            <option value="14:00">14:00</option>
            <option value="15:00">15:00</option>
            <option value="16:00">16:00</option>
          </select>

          <button type="submit" disabled={carregando}>
            {carregando ? "Agendando..." : "Confirmar agendamento"}
          </button>
        </form>

        {mensagem && <p className={styles.mensagem}>{mensagem}</p>}
      </div>
    </main>
  );
}
