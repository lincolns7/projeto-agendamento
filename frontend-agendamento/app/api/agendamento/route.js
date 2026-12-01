
import prisma from "@/lib/prisma";
import jwt from "jsonwebtoken";

// BUSCAR AGENDAMENTOS
export async function GET(request) {
  try {
    const autorizacao = request.headers.get("authorization");
    const token = autorizacao?.split(" ")[1];

    if (!token) {
      return Response.json(
        { mensagem: "Você precisa fazer login" },
        { status: 401 }
      );
    }

    let usuario;

    try {
      usuario = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      return Response.json(
        { mensagem: "Token inválido" },
        { status: 401 }
      );
    }

    let agendamentos;

    if (usuario.tipo === "BARBEIRO") {
      agendamentos = await prisma.agendamento.findMany({
        where: {
          barbeiroId: usuario.id
        },
        include: {
          servico: true,
          usuario: true
        },
        orderBy: {
          data: "asc"
        }
      });
    } else {
      agendamentos = await prisma.agendamento.findMany({
        where: {
          usuarioId: usuario.id
        },
        include: {
          servico: true,
          barbeiro: true
        },
        orderBy: {
          data: "desc"
        }
      });
    }

    return Response.json(agendamentos);

  } catch (error) {
    console.log("ERRO AO BUSCAR AGENDAMENTOS:", error);

    return Response.json(
      { mensagem: "Erro ao buscar agendamentos" },
      { status: 500 }
    );
  }
}

// CRIAR AGENDAMENTO
export async function POST(request) {
  try {
    const autorizacao = request.headers.get("authorization");
    const token = autorizacao?.split(" ")[1];

    if (!token) {
      return Response.json(
        { mensagem: "Você precisa fazer login" },
        { status: 401 }
      );
    }

    let usuario;

    try {
      usuario = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      return Response.json(
        { mensagem: "Token inválido" },
        { status: 401 }
      );
    }

    const cliente = await prisma.usuario.findUnique({
      where: { id: usuario.id }
    });

    if (!cliente || cliente.tipo !== "CLIENTE") {
      return Response.json(
        { mensagem: "Somente clientes podem agendar" },
        { status: 403 }
      );
    }

    const dados = await request.json();
    const { servicoId, barbeiroId, data, horario } = dados;

    if (!servicoId || !barbeiroId || !data || !horario) {
      return Response.json(
        { mensagem: "Preencha todos os campos" },
        { status: 400 }
      );
    }

    const servico = await prisma.servico.findUnique({
      where: { id: Number(servicoId) }
    });

    if (!servico || !servico.status) {
      return Response.json(
        { mensagem: "Serviço não encontrado" },
        { status: 404 }
      );
    }

    const barbeiro = await prisma.usuario.findUnique({
      where: { id: Number(barbeiroId) }
    });

    if (!barbeiro || barbeiro.tipo !== "BARBEIRO") {
      return Response.json(
        { mensagem: "Barbeiro não encontrado" },
        { status: 404 }
      );
    }

    const dataAgendamento = new Date(`${data}T00:00:00.000Z`);

    const horarioOcupado = await prisma.agendamento.findFirst({
      where: {
        barbeiroId: Number(barbeiroId),
        data: dataAgendamento,
        horario,
        status: { not: "CANCELADO" }
      }
    });

    if (horarioOcupado) {
      return Response.json(
        { mensagem: "Esse horário já está ocupado para esse barbeiro!" },
        { status: 400 }
      );
    }

    const agendamento = await prisma.agendamento.create({
      data: {
        usuarioId: usuario.id,
        servicoId: Number(servicoId),
        barbeiroId: Number(barbeiroId),
        data: dataAgendamento,
        horario
      },
      include: {
        servico: true,
        barbeiro: true
      }
    });

    return Response.json(
      {
        mensagem: "Agendamento realizado com sucesso!",
        agendamento
      },
      { status: 201 }
    );

  } catch (error) {
    console.log("ERRO AO CRIAR AGENDAMENTO:", error);

    return Response.json(
      { mensagem: "Erro ao realizar agendamento" },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    const autorizacao = request.headers.get("authorization");
    const token = autorizacao?.split(" ")[1];

    if (!token) {
      return Response.json(
        { mensagem: "Você precisa fazer login" },
        { status: 401 }
      );
    }

    let usuario;

    try {
      usuario = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return Response.json(
        { mensagem: "Token inválido" },
        { status: 401 }
      );
    }

    const usuarioBanco = await prisma.usuario.findUnique({
      where: { id: usuario.id }
    });

    if (!usuarioBanco) {
      return Response.json(
        { mensagem: "Usuário não encontrado" },
        { status: 404 }
      );
    }

    const dados = await request.json();
    const { id, status } = dados;

    if (!id || !Number.isInteger(Number(id))) {
      return Response.json(
        { mensagem: "Agendamento inválido" },
        { status: 400 }
      );
    }

    const statusPermitidos = [
      "CONFIRMADO",
      "CONCLUIDO",
      "CANCELADO"
    ];

    if (!statusPermitidos.includes(status)) {
      return Response.json(
        { mensagem: "Status inválido" },
        { status: 400 }
      );
    }

    const agendamento = await prisma.agendamento.findUnique({
      where: { id: Number(id) }
    });

    if (!agendamento) {
      return Response.json(
        { mensagem: "Agendamento não encontrado" },
        { status: 404 }
      );
    }

    // VALIDAÇÕES DO BARBEIRO
    if (usuarioBanco.tipo === "BARBEIRO") {

      if (agendamento.barbeiroId !== usuarioBanco.id) {
        return Response.json(
          { mensagem: "Esse agendamento não pertence a você" },
          { status: 403 }
        );
      }

      if (agendamento.status === "CANCELADO" ||
          agendamento.status === "CONCLUIDO") {
        return Response.json(
          { mensagem: "Esse agendamento já foi finalizado" },
          { status: 400 }
        );
      }

      if (status === "CONCLUIDO" &&
          agendamento.status !== "CONFIRMADO") {
        return Response.json(
          { mensagem: "Confirme o agendamento antes de concluí-lo" },
          { status: 400 }
        );
      }

      if (status === "CONFIRMADO" &&
          agendamento.status !== "PENDENTE") {
        return Response.json(
          { mensagem: "Esse agendamento não pode ser confirmado" },
          { status: 400 }
        );
      }

      if (status === "CONFIRMADO") {
        const dataTexto = agendamento.data.toISOString().slice(0, 10);
        const dataHora = new Date(
          `${dataTexto}T${agendamento.horario}:00-03:00`
        );

        if (dataHora <= new Date()) {
          return Response.json(
            { mensagem: "Não é possível confirmar um horário que já passou" },
            { status: 400 }
          );
        }
      }

      if (status === "CONCLUIDO") {
        const dataTexto = agendamento.data.toISOString().slice(0, 10);
        const dataHora = new Date(
          `${dataTexto}T${agendamento.horario}:00-03:00`
        );

        if (dataHora > new Date()) {
          return Response.json(
            { mensagem: "O horário do atendimento ainda não chegou" },
            { status: 400 }
          );
        }
      }

    // VALIDAÇÕES DO CLIENTE
    } else if (usuarioBanco.tipo === "CLIENTE") {

      if (agendamento.usuarioId !== usuarioBanco.id) {
        return Response.json(
          { mensagem: "Esse agendamento não pertence a você" },
          { status: 403 }
        );
      }

      if (status !== "CANCELADO") {
        return Response.json(
          { mensagem: "Clientes só podem cancelar agendamentos" },
          { status: 403 }
        );
      }

      if (
        agendamento.status === "CANCELADO" ||
        agendamento.status === "CONCLUIDO"
      ) {
        return Response.json(
          { mensagem: "Esse agendamento não pode ser cancelado" },
          { status: 400 }
        );
      }

    } else {
      return Response.json(
        { mensagem: "Usuário sem permissão" },
        { status: 403 }
      );
    }

    const atualizado = await prisma.agendamento.update({
      where: { id: Number(id) },
      data: { status }
    });

    return Response.json({
      mensagem: "Status atualizado com sucesso!",
      agendamento: atualizado
    });

  } catch (error) {
    console.log("ERRO AO ATUALIZAR:", error);

    return Response.json(
      { mensagem: "Erro ao atualizar agendamento" },
      { status: 500 }
    );
  }
}
