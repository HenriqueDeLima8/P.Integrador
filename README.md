# Doe & Leia

Plataforma funcional de doação de livros e materiais educacionais.

## Executar com Docker

```bash
docker compose up --build
```

Acesse `http://localhost:3000`. O banco começa sem usuários, materiais, solicitações ou denúncias. Abra `http://localhost:3000/configurar-admin.html` uma única vez para cadastrar o primeiro administrador com dados reais. Depois do primeiro cadastro, essa configuração é bloqueada automaticamente. Usuários comuns são criados pela tela de cadastro e os dados permanecem no volume `mysql_data`.