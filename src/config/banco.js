const mysql = require("mysql2/promise");

const banco = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "doe_leia",
  password: process.env.DB_PASSWORD || "doe_leia",
  database: process.env.DB_NAME || "doe_leia",
  waitForConnections: true,
  connectionLimit: 10,
});

async function aguardarBanco(tentativas = 30) {
  for (let tentativa = 1; tentativa <= tentativas; tentativa += 1) {
    try {
      await banco.query("SELECT 1");
      return;
    } catch (erro) {
      if (tentativa === tentativas) throw erro;
      await new Promise((resolver) => setTimeout(resolver, 2000));
    }
  }
}

module.exports = { banco, aguardarBanco };
