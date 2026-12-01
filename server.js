
const http = require("node:http");

function enviar(res, status, corpo) {
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8"
  });

  res.end(JSON.stringify(corpo));
}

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
  },
];

const carrinho = [];
const pedidos = [];

console.log(livros);
console.log("Catálogo com X livros: " + livros.length);

http.createServer((req, res) => {

  const [caminho, query] = req.url.split("?");
  const params = new URLSearchParams(query || "");

  let corpo, status = 200;

  // GET /carrinho
  if (caminho === "/carrinho" && req.method === "GET") {

    const itens = carrinho.map(item => {
      const livro = livros.find(l => l.id === item.livroId);

      return {
        livroId: item.livroId,
        titulo: livro.titulo,
        quantidade: item.quantidade,
        preco: livro.preco,
        subtotal: livro.preco * item.quantidade
      };
    });

    return enviar(res, 200, itens);
  }

  // POST /carrinho
  if (caminho === "/carrinho" && req.method === "POST") {

    let bruto = "";

    req.on("data", (pedaco) => {
      bruto += pedaco;
    });

    req.on("end", () => {

      let dados;

      // Validar JSON
      try {
        dados = JSON.parse(bruto);
      } catch (erro) {
        return enviar(res, 400, {
          erro: "corpo nao e JSON valido"
        });
      }

      // Validar campos
      if (dados === null || dados.livroId === undefined || dados.livroId === "") {
        return enviar(res, 400, {
          erro: "campo livroId ausente"
        });
      }

      if (dados.quantidade === undefined) {
        return enviar(res, 400, {
          erro: "campo quantidade ausente"
        });
      }

      // Verificar livro
      const livroEncontrado = livros.find(
        l => l.id === dados.livroId
      );

      if (livroEncontrado === undefined) {
        return enviar(res, 400, {
          erro: "livro inexistente: " + dados.livroId
        });
      }

      // Validar quantidade
      if (!Number.isInteger(dados.quantidade) || dados.quantidade <= 0) {
        return enviar(res, 400, {
          erro: "quantidade deve ser um numero inteiro maior que zero"
        });
      }

      // Adicionar ao carrinho
      const item = {
        livroId: dados.livroId,
        quantidade: dados.quantidade
      };

      carrinho.push(item);

      enviar(res, 201, {
        item,
        carrinho
      });

    });

    return;
  }

  // POST /checkout
  if (caminho === "/checkout" && req.method === "POST") {

    req.on("end", () => {

      // Verificar carrinho vazio
      if (carrinho.length === 0) {
        return enviar(res, 400, {
          erro: "carrinho vazio"
        });
      }

      // Montar itens do pedido
      const itens = carrinho.map(item => {
        const livro = livros.find(l => l.id === item.livroId);

        return {
          livroId: item.livroId,
          titulo: livro.titulo,
          quantidade: item.quantidade,
          preco: livro.preco,
          subtotal: livro.preco * item.quantidade
        };
      });

      // Calcular total
      const total = itens.reduce(
        (soma, item) => soma + item.subtotal,
        0
      );

      // Criar pedido
      const pedido = {
        numero: Date.now(),
        itens,
        total
      };

      pedidos.push(pedido);

      // Esvaziar carrinho
      carrinho.length = 0;

      enviar(res, 200, pedido);

    });

    return;
  }

  // GET /pedidos
  if (caminho === "/pedidos" && req.method === "GET") {
    return enviar(res, 200, pedidos);
  }

  // ROTA INICIAL
  if (caminho === "/") {
    console.log("Pedido recebido em: " + req.url);
    corpo = "Bem-vindo a API da XYZ Bookstore!";
  }

  // GET /livros
  else if (caminho === "/livros") {

    console.log("Pedido recebido em: " + req.url);

    const autor = params.get("autor");
    const genero = params.get("genero");

    let resultado = livros;

    if (autor) {
      resultado = resultado.filter(l =>
        l.autor.toLowerCase().includes(autor.toLowerCase())
      );
    }

    if (genero) {
      resultado = resultado.filter(l =>
        l.genero.toLowerCase().includes(genero.toLowerCase())
      );
    }

    corpo = resultado;
  }

  // GET /livros/:id
  else if (caminho.startsWith("/livros/")) {

    console.log("Pedido recebido em: " + req.url);

    const id = caminho.split("/")[2];

    const livroEncontrado = livros.find(
      livro => livro.id === id
    );

    if (livroEncontrado) {
      corpo = livroEncontrado;
    } else {
      status = 404;
      corpo = { erro: "Livro não encontrado" };
    }
  }

  // GET /autores
  else if (caminho === "/autores") {
    console.log("Pedido recebido em: " + req.url);
    corpo = "Rota de autores - em construcao.";
  }

  // ROTA INEXISTENTE
  else {
    status = 404;
    corpo = { erro: "rota inexistente" };
  }

  console.log("Pedido recebido em: " + req.url);

  enviar(res, status, corpo);

}).listen(3000);

console.log("XYZ Bookstore no ar em http://localhost:3000/livros");
