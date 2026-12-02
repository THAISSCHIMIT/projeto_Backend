const express = require("express");

const app = express();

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

app.get("/livros", (req, res) => {

  const autor = req.query.autor;

  if (autor) {
    const resultado = livros.filter(l =>
      l.autor.toLowerCase().includes(autor.toLowerCase())
    );

    return res.json(resultado);
  }

  res.json(livros);

});

// Rota inexistente
app.use((req, res) => {
  res.status(404).json({
    erro: "rota inexistente"
  });
});

app.listen(3000, () => {
  console.log("Servidor Express na 3000");
});