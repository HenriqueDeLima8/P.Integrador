(() => {
  const token = localStorage.getItem("doeLeiaToken");
  const user = JSON.parse(localStorage.getItem("doeLeiaUser") || "null");
  const api = async (url, options = {}) => {
    const headers = {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(url, { ...options, headers });
    const data = res.status === 204 ? null : await res.json().catch(() => ({}));
    if (!res.ok)
      throw new Error(data.error || "Não foi possível concluir a operação.");
    return data;
  };
  const esc = (value) =>
    String(value ?? "").replace(
      /[&<>'"]/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          "'": "&#39;",
          '"': "&quot;",
        })[c],
    );
  const notify = (message, error = false) => {
    let box = document.querySelector(".app-message");
    if (!box) {
      box = document.createElement("div");
      box.className = "app-message";
      document.body.prepend(box);
    }
    box.textContent = message;
    box.dataset.error = error;
    setTimeout(() => box.remove(), 4500);
  };
  const formData = (form) => Object.fromEntries(new FormData(form).entries());
  const path = location.pathname.split("/").pop() || "index.html";
  const adminPages = ["relatorio.html", "gestao.html", "solicitacoes.html"];
  if (adminPages.includes(path) && (!user || user.role !== "admin")) {
    location.replace("entrar.html");
    return;
  }
  const formatarData = (value) =>
    value
      ? new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" }).format(
          new Date(value),
        )
      : "—";
  const nomeDoPerfil = {
    admin: "Administrador",
    doador: "Doador",
    solicitante: "Solicitante",
  };
  const nomeDoStatus = {
    pendente: "Pendente",
    aceita: "Aceita",
    recusada: "Recusada",
    concluida: "Concluída",
    cancelada: "Cancelada",
  };
  const classeDoStatus = {
    pendente: "status-pending",
    aceita: "status-accepted",
    recusada: "status-rejected",
    concluida: "status-completed",
    cancelada: "status-cancelled",
  };
  const obterIniciais = (nome) =>
    String(nome || "U")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((parte) => parte[0])
      .join("")
      .toUpperCase();

  const navegacaoPrincipal = document.querySelector(".nav-links");
  if (user?.role === "admin" && !document.querySelector(".admin-nav")) {
    navegacaoPrincipal?.insertAdjacentHTML(
      "beforeend",
      '<a href="./relatorio.html">Administração</a>',
    );
  }
  if (user?.role === "doador") {
    navegacaoPrincipal?.insertAdjacentHTML(
      "beforeend",
      '<a href="./painel.html">Solicitações recebidas</a>',
    );
  }
  document.querySelectorAll(".nav-links a").forEach((link) => {
    if (
      !link.hasAttribute("aria-current") &&
      link.getAttribute("href")?.endsWith(path)
    ) {
      link.setAttribute("aria-current", "page");
    }
  });

  document.querySelectorAll(".nav-actions").forEach((el) => {
    if (user)
      el.innerHTML = `<span>Olá, ${esc(user.name.split(" ")[0])}</span><a href="#" data-logout>Sair</a>`;
  });
  document.addEventListener("click", async (e) => {
    if (e.target.closest("[data-logout]")) {
      e.preventDefault();
      localStorage.removeItem("doeLeiaToken");
      localStorage.removeItem("doeLeiaUser");
      location.href = "entrar.html";
    }
    const request = e.target.closest("[data-request]");
    if (request) {
      try {
        await api(`/api/materials/${request.dataset.request}/requests`, {
          method: "POST",
        });
        notify("Solicitação enviada com sucesso.");
        request.disabled = true;
      } catch (err) {
        notify(err.message, true);
      }
    }
    const status = e.target.closest("[data-request-status]");
    if (status) {
      try {
        await api(`/api/requests/${status.dataset.id}`, {
          method: "PATCH",
          body: JSON.stringify({ status: status.dataset.requestStatus }),
        });
        location.reload();
      } catch (err) {
        notify(err.message, true);
      }
    }
    const usr = e.target.closest("[data-user-status]");
    if (usr) {
      try {
        await api(`/api/admin/users/${usr.dataset.id}`, {
          method: "PATCH",
          body: JSON.stringify({ status: usr.dataset.userStatus }),
        });
        location.reload();
      } catch (err) {
        notify(err.message, true);
      }
    }
    const rep = e.target.closest("[data-report-status]");
    if (rep) {
      try {
        await api(`/api/admin/reports/${rep.dataset.id}`, {
          method: "PATCH",
          body: JSON.stringify({ status: rep.dataset.reportStatus }),
        });
        location.reload();
      } catch (err) {
        notify(err.message, true);
      }
    }
  });

  const login = document.querySelector("form.auth-form");
  if (path === "entrar.html" && login)
    login.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        const r = await api("/api/auth/login", {
          method: "POST",
          body: JSON.stringify(formData(login)),
        });
        localStorage.setItem("doeLeiaToken", r.token);
        localStorage.setItem("doeLeiaUser", JSON.stringify(r.user));
        location.href =
          r.user.role === "admin" ? "relatorio.html" : "materiais.html";
      } catch (err) {
        notify(err.message, true);
      }
    });
  if (path === "cadastro.html" && login)
    login.addEventListener("submit", async (e) => {
      e.preventDefault();
      const d = formData(login);
      if (d.password !== d["confirm-password"])
        return notify("As senhas não coincidem.", true);
      try {
        const r = await api("/api/auth/register", {
          method: "POST",
          body: JSON.stringify({
            name: d.name,
            email: d.email,
            password: d.password,
            location: d.location,
            role: d["user-type"],
          }),
        });
        localStorage.setItem("doeLeiaToken", r.token);
        localStorage.setItem("doeLeiaUser", JSON.stringify(r.user));
        location.href = "materiais.html";
      } catch (err) {
        notify(err.message, true);
      }
    });
  if (path === "configurar-admin.html" && login)
    (async () => {
      const status = await api("/api/auth/setup-status");
      if (!status.setupRequired) {
        login.innerHTML =
          '<p>A configuração inicial já foi concluída.</p><a class="button" href="entrar.html">Entrar</a>';
        return;
      }
      login.addEventListener("submit", async (e) => {
        e.preventDefault();
        const d = formData(login);
        if (d.password !== d.confirmPassword)
          return notify("As senhas não coincidem.", true);
        try {
          const r = await api("/api/auth/setup-admin", {
            method: "POST",
            body: JSON.stringify(d),
          });
          localStorage.setItem("doeLeiaToken", r.token);
          localStorage.setItem("doeLeiaUser", JSON.stringify(r.user));
          location.href = "relatorio.html";
        } catch (err) {
          notify(err.message, true);
        }
      });
    })().catch((e) => notify(e.message, true));

  async function categories(select) {
    const rows = await api("/api/categories");
    select.innerHTML =
      '<option value="">Selecione</option>' +
      rows
        .map((x) => `<option value="${x.id}">${esc(x.name)}</option>`)
        .join("");
  }
  const materialForm = document.querySelector("form.material-form");
  if (path === "material.html" && materialForm) {
    categories(materialForm.querySelector("[name=category]"));
    materialForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!token) return (location.href = "entrar.html");
      const d = formData(materialForm);
      try {
        await api("/api/materials", {
          method: "POST",
          body: JSON.stringify({
            title: d.title,
            author: d.author,
            category_id: d.category,
            item_condition: d.condition,
            location: d.location,
            description: d.description,
            additional_info: d["additional-info"],
            image_url: "",
          }),
        });
        notify("Material publicado.");
        setTimeout(() => (location.href = "doacoes.html"), 700);
      } catch (err) {
        notify(err.message, true);
      }
    });
  }

  const card = (m) =>
    `<article class="material-card"><h3>${esc(m.title)}</h3><p>${esc(m.author)}</p><div class="material-meta"><span>${esc(m.category)}</span><span>${esc(m.item_condition)}</span><span>${esc(m.location)}</span></div><p>${esc(m.description)}</p><a class="button button-secondary" href="item.html?id=${m.id}">Ver detalhes</a></article>`;
  if (path === "materiais.html")
    (async () => {
      const form = document.querySelector(".filter-form"),
        grid = document.querySelector(".material-grid");
      const load = async () => {
        const q = new URLSearchParams(formData(form));
        const rows = await api(`/api/materials?${q}`);
        grid.innerHTML = rows.length
          ? rows.map(card).join("")
          : '<div class="empty-state"><strong>Nenhum material encontrado</strong><p>Tente ajustar os filtros da busca.</p></div>';
      };
      await categories(form.querySelector("[name=category]"));
      const initial = new URLSearchParams(location.search);
      for (const [k, v] of initial) {
        if (form.elements[k]) form.elements[k].value = v;
      }
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        load().catch((x) => notify(x.message, true));
      });
      load();
    })().catch((e) => notify(e.message, true));
  if (path === "index.html") {
    const form = document.querySelector(".search-form");
    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      location.href = `materiais.html?search=${encodeURIComponent(form.search.value)}`;
    });
    (async () => {
      const s = await api("/api/stats"),
        stats = document.querySelector(".stats");
      stats.innerHTML = `<article><strong>${s.materials}</strong><span>Materiais disponíveis</span></article><article><strong>${s.users}</strong><span>Usuários ativos</span></article><article><strong>${s.requests}</strong><span>Solicitações realizadas</span></article>`;
    })().catch((e) => notify(e.message, true));
  }
  if (path === "item.html")
    (async () => {
      const id = new URLSearchParams(location.search).get("id");
      if (!id) return notify("Material não informado.", true);
      const m = await api(`/api/materials/${id}`),
        detail = document.querySelector(".material-detail");
      detail.innerHTML = `<div class="material-info"><span class="material-category">${esc(m.category)}</span><h2>${esc(m.title)}</h2><p class="material-author">Por ${esc(m.author)}</p><p class="material-description">${esc(m.description)}</p><div class="material-details"><div><span>Condição</span><strong>${esc(m.item_condition)}</strong></div><div><span>Localização</span><strong>${esc(m.location)}</strong></div><div><span>Doador</span><strong>${esc(m.donor_name)}</strong></div></div><button class="button material-request" data-request="${m.id}" ${m.status !== "disponivel" ? "disabled" : ""}>${m.status === "disponivel" ? "Solicitar este material" : "Material indisponível"}</button></div>`;
      document
        .querySelector('a[href="./usuario.html"]')
        ?.setAttribute("href", `usuario.html?id=${m.donor_id}`);
      document
        .querySelector('a[href="./denunciar-material.html"]')
        ?.setAttribute("href", `denunciar-material.html?id=${id}`);
    })().catch((e) => notify(e.message, true));
  if (path === "usuario.html")
    (async () => {
      const id = new URLSearchParams(location.search).get("id");
      if (!id) return notify("Usuário não informado.", true);
      const u = await api(`/api/users/${id}`),
        main = document.querySelector("main");
      main.innerHTML = `<section class="page-header"><h1>Perfil público</h1><p>Conheça quem participa da comunidade Doe & Leia.</p></section><section class="profile-card"><div class="profile-header"><div class="profile-avatar profile-avatar-fallback" aria-hidden="true">${esc(obterIniciais(u.name))}</div><div class="profile-info"><h2>${esc(u.name)}</h2><p>${esc(nomeDoPerfil[u.role] || u.role)}</p></div></div><div class="profile-details"><div><span>Localização</span><strong>${esc(u.location)}</strong></div><div><span>Participa desde</span><strong>${formatarData(u.created_at)}</strong></div><div><span>Doações concluídas</span><strong>${u.donated}</strong></div></div><div class="profile-actions"><a class="report-link" href="denunciar-usuario.html?id=${u.id}">Denunciar usuário</a></div></section>`;
    })().catch((e) => notify(e.message, true));
  if (path === "doacoes.html")
    (async () => {
      if (!token) return;
      const all = await api("/api/materials");
      const mine = all.filter((x) => x.donor_id === user.id),
        container =
          document.querySelector(".donation-list") ||
          document.querySelector("main section:last-of-type");
      container.innerHTML = `<div class="section-header"><h2>Materiais publicados</h2><p>Acompanhe o que você disponibilizou para a comunidade.</p></div><div class="material-grid">${mine.length ? mine.map(card).join("") : '<div class="empty-state"><strong>Nenhum material publicado</strong><p>Use o botão acima para cadastrar sua primeira doação.</p></div>'}</div>`;
    })().catch((e) => notify(e.message, true));
  if (path === "solicitacoes-usuario.html" || path === "painel.html")
    (async () => {
      if (!token) return;
      const rows = await api(
          `/api/requests?mode=${path === "painel.html" ? "donations" : "requests"}`,
        ),
        container =
          document.querySelector(".request-list") ||
          document.querySelector("main section:nth-of-type(2)");
      container.innerHTML = `<div class="section-header"><h2>Solicitações</h2><p>${path === "painel.html" ? "Pedidos recebidos para seus materiais." : "Pedidos realizados por você."}</p></div>${rows.length ? rows.map((r) => `<article class="request-card"><div class="request-header"><div><h3>${esc(r.title)}</h3><p>Solicitação #${r.id}</p></div><span class="status ${classeDoStatus[r.status] || ""}">${esc(nomeDoStatus[r.status] || r.status)}</span></div><div class="request-info"><div><span>${path === "painel.html" ? "Solicitante" : "Doador"}</span><strong>${esc(path === "painel.html" ? r.requester_name : r.donor_name)}</strong></div><div><span>Data da solicitação</span><strong>${formatarData(r.created_at)}</strong></div><div><span>Situação</span><strong>${esc(nomeDoStatus[r.status] || r.status)}</strong></div></div>${path === "painel.html" && r.status === "pendente" ? `<div class="request-actions"><button class="button" data-id="${r.id}" data-request-status="aceita">Aceitar solicitação</button><button class="button button-danger" data-id="${r.id}" data-request-status="recusada">Recusar</button></div>` : ""}</article>`).join("") : '<div class="empty-state"><strong>Nenhuma solicitação encontrada</strong><p>As solicitações aparecerão aqui quando forem realizadas.</p></div>'}`;
    })().catch((e) => notify(e.message, true));
  if (
    (path === "denunciar-material.html" || path === "denunciar-usuario.html") &&
    login
  )
    login.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!token) return (location.href = "entrar.html");
      const id = new URLSearchParams(location.search).get("id");
      try {
        await api("/api/reports", {
          method: "POST",
          body: JSON.stringify({
            reason: formData(login).motivo,
            [path === "denunciar-material.html"
              ? "material_id"
              : "reported_user_id"]: id,
          }),
        });
        notify("Denúncia enviada para análise.");
        login.reset();
      } catch (err) {
        notify(err.message, true);
      }
    });
  if (path === "gestao.html")
    (async () => {
      const form = document.querySelector(".filter-form"),
        table = document.querySelector("tbody");
      const load = async () => {
        const rows = await api(
          `/api/admin/users?${new URLSearchParams(formData(form))}`,
        );
        table.innerHTML = rows.length
          ? rows
              .map(
                (u) =>
                  `<tr><td><strong>${esc(u.name)}</strong><small class="user-since">Desde ${formatarData(u.created_at)}</small></td><td>${esc(u.email)}</td><td><span class="user-role role-${u.role === "admin" ? "admin" : u.role === "doador" ? "donor" : "requester"}">${esc(nomeDoPerfil[u.role] || u.role)}</span></td><td><span class="account-status status-${u.status === "ativo" ? "active" : "blocked"}">${u.status === "ativo" ? "Ativo" : "Bloqueado"}</span></td><td><div class="user-actions"><button class="button ${u.status === "ativo" ? "button-warning" : "button-secondary"}" data-id="${u.id}" data-user-status="${u.status === "ativo" ? "bloqueado" : "ativo"}">${u.status === "ativo" ? "Bloquear" : "Ativar"}</button></div></td></tr>`,
              )
              .join("")
          : '<tr><td colspan="5" class="empty-state">Nenhum usuário encontrado com esses filtros.</td></tr>';
      };
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        load();
      });
      load();
    })().catch((e) => notify(e.message, true));
  if (path === "solicitacoes.html")
    (async () => {
      const rows = await api("/api/admin/reports"),
        container = document.querySelector("[data-report-list]");
      container.innerHTML = rows.length
        ? rows
            .map(
              (r) =>
                `<article class="report-card"><div class="report-header"><div><h3>${esc(r.material_title || r.reported_name || "Conteúdo denunciado")}</h3><p>Denúncia #${r.id}</p></div><span class="report-status ${r.status === "resolvida" ? "status-resolved" : r.status === "arquivada" ? "status-archived" : ""}">${r.status === "pendente" ? "Pendente" : r.status === "resolvida" ? "Resolvida" : "Arquivada"}</span></div><p class="report-reason">${esc(r.reason)}</p><div class="report-info"><div><span>Denunciante</span><strong>${esc(r.reporter_name)}</strong></div><div><span>Alvo</span><strong>${esc(r.reported_name || r.material_title || "Conteúdo removido")}</strong></div><div><span>Recebida em</span><strong>${formatarData(r.created_at)}</strong></div></div>${r.status === "pendente" ? `<div class="report-actions"><button class="button" data-id="${r.id}" data-report-status="resolvida">Marcar como resolvida</button><button class="button button-secondary" data-id="${r.id}" data-report-status="arquivada">Arquivar</button></div>` : ""}</article>`,
            )
            .join("")
        : '<div class="empty-state"><strong>Nenhuma denúncia na fila</strong><p>Quando uma denúncia for enviada, ela aparecerá aqui.</p></div>';
    })().catch((e) => notify(e.message, true));
  if (path === "relatorio.html")
    (async () => {
      const s = await api("/api/admin/stats"),
        cards =
          document.querySelector(".stats-grid") ||
          document.querySelector("main section:nth-of-type(2)");
      cards.innerHTML = `<article class="stat-card"><span class="admin-stat-label">Comunidade</span><strong>${s.users}</strong><span>Usuários cadastrados</span></article><article class="stat-card"><span class="admin-stat-label">Acervo</span><strong>${s.materials}</strong><span>Materiais publicados</span></article><article class="stat-card"><span class="admin-stat-label">Atividade</span><strong>${s.requests}</strong><span>Solicitações realizadas</span></article><article class="stat-card"><span class="admin-stat-label">Atenção</span><strong>${s.pending_reports}</strong><span>Denúncias pendentes</span></article>`;
    })().catch((e) => notify(e.message, true));
})();
