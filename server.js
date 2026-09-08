require("dotenv").config();

const aplicacao = require("./src/app");
const { aguardarBanco } = require("./src/config/banco");

async function iniciarServidor() {
  await aguardarBanco();
  const porta = Number(process.env.PORT || 3000);
  aplicacao.listen(porta, () =>
    console.log(`Doe & Leia em http://localhost:${porta}`),
  );
}

iniciarServidor().catch((erro) => {
  console.error("Falha ao iniciar:", erro);
  process.exit(1);
});
