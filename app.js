const express = require("express");

const app = express();

app.use(express.json());
const carrinho = [];

const livros = [
  {
    id: "sally-adventure-book",
    titulo: "As Aventuras de Sally",
    autor: "A. Writer",
    descricao: "Uma expedição que muda tudo.",
    preco: 39.9,
    genero: "Aventura"
  },
  {
    id: "dave-cooking-book",
    titulo: "A Cozinha do Dave",
    autor: "D. Chef",
    descricao: "Receitas para quem queimou a primeira.",
    preco: 29.5,
    genero: "Culinária"
  }
];

// Listar livros
app.get("/livros", (req, res) => {
  res.json(livros);
});

// Adicionar livro ao carrinho
app.post("/carrinho", (req, res) => {
  const { livroId, quantidade } = req.body;

  // Verifica se os dados foram enviados
  if (!livroId || !quantidade) {
    return res.status(400).json({
      erro: "livroId e quantidade são obrigatórios"
    });
  }

  // Procura o livro pelo ID
  const livro = livros.find(l => l.id === livroId);

  if (!livro) {
    return res.status(404).json({
      erro: "Livro não encontrado"
    });
  }

  // Verifica se a quantidade é válida
  if (!Number.isInteger(quantidade) || quantidade <= 0) {
    return res.status(400).json({
      erro: "Quantidade inválida"
    });
  }

  // Adiciona ao carrinho
  carrinho.push({
    livroId,
    quantidade
  });

  res.status(201).json({
    mensagem: "Livro adicionado ao carrinho",
    carrinho
  });
});

// Finalizar compra
app.post("/checkout", (req, res) => {

  // Verifica se o carrinho está vazio
  if (carrinho.length === 0) {
    return res.status(400).json({
      erro: "carrinho vazio"
    });
  }

  // Busca os dados dos livros e calcula os subtotais
  const itens = carrinho.map(item => {
    const livro = livros.find(l => l.id === item.livroId);

    return {
      ...livro,
      quantidade: item.quantidade,
      subtotal: livro.preco * item.quantidade
    };
  });

  // Calcula o total da compra
  const total = itens.reduce((soma, item) => {
    return soma + item.subtotal;
  }, 0);

  // Limpa o carrinho
  carrinho.splice(0, carrinho.length);

  // Retorna o pedido
  res.status(200).json({
    numero: Date.now(),
    itens,
    total
  });
});

// Rota inexistente
app.use((req, res) => {
  res.status(404).json({
    erro: "rota inexistente"
  });
});

// Middleware para tratar erros
app.use((err, req, res, next) => {
  console.error(err);

  res.status(500).json({
    erro: "Erro interno do servidor"
  });
});

app.listen(3000, () => {
  console.log("Servidor Express na 3000");
});