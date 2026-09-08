const express = require("express");
const path = require("path");
const rotas = require("./routes");
const { tratarErros } = require("./middlewares/tratamentoErros");

const aplicacao = express();
const pastaPublica = path.join(__dirname, "public");

aplicacao.use(express.json({ limit: "1mb" }));
aplicacao.use(express.urlencoded({ extended: true }));
aplicacao.use("/api", rotas);
aplicacao.use(express.static(pastaPublica));
aplicacao.get("/", (requisicao, resposta) =>
  resposta.sendFile(path.join(pastaPublica, "index.html")),
);
aplicacao.use(tratarErros);

module.exports = aplicacao;
