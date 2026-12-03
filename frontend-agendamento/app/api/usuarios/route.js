
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(request) {
  try {
    const dados = await request.json();

    const nome = dados.nome?.trim();
    const email = dados.email?.trim().toLowerCase();
    const senha = dados.senha;

    if (!nome || !email || !senha) {
      return Response.json(
        { mensagem: "Preencha todos os campos" },
        { status: 400 }
      );
    }

    if (nome.length < 3) {
      return Response.json(
        { mensagem: "O nome deve ter pelo menos 3 caracteres" },
        { status: 400 }
      );
    }

    const formatoEmail = /^[A-Za-z][A-Za-z0-9._%+-]*@[A-Za-z][A-Za-z0-9.-]*\.com(\.br)?$/i;

    if (!formatoEmail.test(email)) {
      return Response.json(
        { mensagem: "Digite um e-mail válido. Exemplo: nome@gmail.com" },
        { status: 400 }
      );
    }

    if (senha.length < 6) {
      return Response.json(
        { mensagem: "A senha deve ter pelo menos 6 caracteres" },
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

    const usuario = await prisma.usuario.create({
      data: {
        nome,
        email,
        senhaHash
      }
    });

    return Response.json({
      mensagem: "Usuário cadastrado com sucesso!",
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email
      }
    }, { status: 201 });

  } catch (error) {
    return Response.json(
      { mensagem: "Erro ao cadastrar usuário" },
      { status: 500 }
    );
  }
}
