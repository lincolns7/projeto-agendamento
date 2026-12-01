
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(request) {
  try {
    const dados = await request.json();

    const { nome, email, senha } = dados;

    if (!nome || !email || !senha) {
      return Response.json(
        { mensagem: "Preencha todos os campos" },
        { status: 400 }
      );
    }

    const usuarioExiste = await prisma.usuario.findUnique({
      where: { email }
    });

    if (usuarioExiste) {
      return Response.json(
        { mensagem: "Email já cadastrado" },
        { status: 400 }
      );
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    const barbeiro = await prisma.usuario.create({
      data: {
        nome,
        email,
        senhaHash,
        tipo: "BARBEIRO"
      }
    });

    return Response.json({
      mensagem: "Barbeiro cadastrado com sucesso!",
      barbeiro: {
        id: barbeiro.id,
        nome: barbeiro.nome,
        email: barbeiro.email,
        tipo: barbeiro.tipo
      }
    }, { status: 201 });

  } catch (error) {
    return Response.json({
      mensagem: "Erro ao cadastrar barbeiro",
      erro: error.message
    }, { status: 500 });
  }
  
}

export async function GET() {
  try {
    const barbeiros = await prisma.usuario.findMany({
      where: {
        tipo: "BARBEIRO"
      },
      select: {
        id: true,
        nome: true
      }
    });

    return Response.json(barbeiros);

  } catch (error) {
    return Response.json({
      mensagem: "Erro ao buscar barbeiros"
    }, { status: 500 });
  }
}
