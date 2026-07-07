// ===== Firebase: login com Google + banco na nuvem =====
firebase.initializeApp(FIREBASE_CONFIG);
const auth = firebase.auth();
const DB = FIREBASE_CONFIG.databaseURL;
let usuario = null;     // usuário logado (conta Google)
let autenticou = false; // o Firebase já respondeu se há alguém logado?

// ===== Estado local (cache do aparelho; a conta na nuvem é a fonte principal) =====
const CHAVE = "uvcp-40dias";
const CASAL_CHAVE = "uvcp-casal";

function carregarJSON(chave, padrao) {
  try {
    return JSON.parse(localStorage.getItem(chave)) || padrao;
  } catch {
    return padrao;
  }
}
const estado = carregarJSON(CHAVE, { dias: {} });
const casal = carregarJSON(CASAL_CHAVE, { nome: "", codigo: "", cache: {}, meuConteudo: {} });
if (!casal.meuConteudo) casal.meuConteudo = {}; // dados salvos por versões antigas

// Migração de versões antigas: o código era uma URL completa; agora é só a parte final
if (casal.codigo && casal.codigo.includes("/casais/")) {
  casal.codigo = casal.codigo.split("/casais/")[1].replace(/\/+$/, "");
  casal.cache = {};
} else if (casal.codigo && /^https:/.test(casal.codigo)) {
  casal.codigo = "";
  casal.cache = {};
}

function salvarEstado() { localStorage.setItem(CHAVE, JSON.stringify(estado)); }
function salvarCasal() { localStorage.setItem(CASAL_CHAVE, JSON.stringify(casal)); }

// Campos do conteúdo do dia que, no modo casal, são compartilhados entre todos
const CAMPOS_CONTEUDO = ["titulo", "reflexao", "versiculo", "referencia", "pergunta"];

// No modo casal, junta as edições de conteúdo de todos: a mais recente vence
function conteudoCompartilhado(num) {
  if (!casal.codigo) return {};
  const fontes = [casal.meuConteudo || {}];
  for (const n in casal.cache || {}) fontes.push((casal.cache[n] && casal.cache[n].conteudo) || {});
  const melhor = {};
  for (const fonte of fontes) {
    const dia = fonte[num];
    if (!dia) continue;
    for (const campo of CAMPOS_CONTEUDO) {
      const e = dia[campo];
      if (e && typeof e === "object" && "v" in e && (!melhor[campo] || (e.t || 0) > (melhor[campo].t || 0))) {
        melhor[campo] = e;
      }
    }
  }
  const res = {};
  for (const campo in melhor) res[campo] = melhor[campo].v;
  return res;
}

// Dados de um dia = padrão do days.js + o que o usuário preencheu/editou
// + (no modo casal) a edição de conteúdo mais recente feita por qualquer um dos dois
function dadosDoDia(num) {
  const padrao = DAYS.find(d => d.dia === num);
  const salvo = estado.dias[num] || {};
  return { ...padrao, ...salvo, ...conteudoCompartilhado(num) };
}
function atualizarDia(num, mudancas) {
  estado.dias[num] = { ...(estado.dias[num] || {}), ...mudancas, t: Date.now() };
  salvarEstado();
  if (casal.codigo) {
    const agora = Date.now();
    let mudouConteudo = false;
    for (const campo of CAMPOS_CONTEUDO) {
      if (campo in mudancas) {
        casal.meuConteudo[num] = casal.meuConteudo[num] || {};
        casal.meuConteudo[num][campo] = { v: mudancas[campo], t: agora };
        mudouConteudo = true;
      }
    }
    if (mudouConteudo) salvarCasal();
  }
  agendarEnvioNuvem();
}

const app = document.getElementById("app");

function esc(t) {
  return String(t == null ? "" : t)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// ===== Conversa com o banco (REST autenticado) =====
async function nuvem(metodo, caminho, dados) {
  if (!usuario) throw new Error("sem login");
  const token = await usuario.getIdToken();
  const opts = { method: metodo };
  if (dados !== undefined) opts.body = JSON.stringify(dados);
  const r = await fetch(`${DB}/${caminho}.json?auth=${token}`, opts);
  if (!r.ok) {
    const erro = new Error(`${metodo} ${caminho} -> ${r.status}`);
    erro.status = r.status;
    throw erro;
  }
  return r.json();
}

function meuNome() {
  if (!usuario) return "";
  return (usuario.displayName || "Você").trim().split(/\s+/)[0];
}

// O Firebase devolve objetos com chaves numéricas como listas com buracos;
// isso aqui volta tudo para objeto e descarta entradas vazias
function normalizarDias(d) {
  const o = {};
  if (d) for (const k in d) if (d[k]) o[k] = d[k];
  return o;
}
// Junta os dias da nuvem com os do aparelho: em empate, vale o editado por último
function mesclarDias(daNuvem, doLocal) {
  const res = normalizarDias(daNuvem);
  const loc = normalizarDias(doLocal);
  for (const k in loc) {
    if (!res[k] || (loc[k].t || 0) >= (res[k].t || 0)) res[k] = loc[k];
  }
  return res;
}

// Junta minhas edições de conteúdo da nuvem com as do aparelho, campo a campo
function mesclarConteudo(daNuvem, doLocal) {
  const res = {};
  for (const fonte of [daNuvem || {}, doLocal || {}]) {
    for (const dia in fonte) {
      if (!fonte[dia]) continue;
      res[dia] = res[dia] || {};
      for (const campo in fonte[dia]) {
        const e = fonte[dia][campo];
        if (e && (!res[dia][campo] || (e.t || 0) >= (res[dia][campo].t || 0))) res[dia][campo] = e;
      }
    }
  }
  return res;
}

let timerNuvem;
function agendarEnvioNuvem() {
  clearTimeout(timerNuvem);
  timerNuvem = setTimeout(enviarParaNuvem, 800);
}

// Grava tudo na minha conta e, se houver casal, espelha minhas respostas lá
async function enviarParaNuvem() {
  if (!usuario) return false;
  try {
    await nuvem("PUT", `usuarios/${usuario.uid}`, {
      nome: meuNome(),
      foto: usuario.photoURL || "",
      codigo: casal.codigo || "",
      dias: estado.dias
    });
    if (casal.codigo) {
      const dias = {};
      for (const k in estado.dias) {
        const x = estado.dias[k];
        if (x && (x.anotacao || x.concluido)) dias[k] = { a: x.anotacao || "", c: !!x.concluido, t: x.t || 0 };
      }
      await nuvem("PUT", `casais/${casal.codigo}/pessoas/${usuario.uid}`, {
        nome: meuNome(),
        foto: usuario.photoURL || "",
        dias,
        conteudo: casal.meuConteudo || {}
      });
    }
    return true;
  } catch {
    return false;
  }
}

// Busca as respostas das outras pessoas do casal
async function puxarRespostas() {
  if (!casal.codigo || !usuario) return false;
  try {
    const grupo = (await nuvem("GET", `casais/${casal.codigo}`)) || {};
    const pessoas = grupo.pessoas || {};
    const novoCache = {};
    for (const ch in pessoas) {
      if (ch === usuario.uid) {
        // restaura minhas edições de conteúdo num aparelho novo
        casal.meuConteudo = mesclarConteudo(pessoas[ch] && pessoas[ch].conteudo, casal.meuConteudo);
        continue;
      }
      const d = pessoas[ch];
      if (d && d.nome) novoCache[d.nome] = { foto: d.foto || "", dias: normalizarDias(d.dias), conteudo: d.conteudo || {}, uid: ch };
    }
    casal.cache = novoCache;
    casal.dono = grupo.dono || "";
    // Grupos criados antes desta versão não têm dono: o primeiro a abrir assume
    if (!casal.dono) {
      try {
        await nuvem("PUT", `casais/${casal.codigo}/dono`, usuario.uid);
        casal.dono = usuario.uid;
      } catch {}
    }
    salvarCasal();
    return true;
  } catch (e) {
    // Acesso negado = fui removido do grupo: desconecta este aparelho
    if (e && (e.status === 401 || e.status === 403)) {
      casal.codigo = "";
      casal.cache = {};
      casal.meuConteudo = {};
      casal.dono = "";
      salvarCasal();
      enviarParaNuvem();
      rota();
    }
    return false;
  }
}

// Identificador usado pela versão antiga do app (sem login) — só para limpeza
function chavePessoa(nome) {
  const limpo = nome.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
  return "p_" + (limpo || "pessoa");
}

// Ao entrar na conta: junta o que está na nuvem com o que está no aparelho
async function aoEntrar() {
  try {
    const meu = await nuvem("GET", `usuarios/${usuario.uid}`);
    if (meu) {
      estado.dias = mesclarDias(meu.dias, estado.dias);
      salvarEstado();
      if (!casal.codigo && meu.codigo) casal.codigo = meu.codigo; // restaura o casal num aparelho novo
    }
  } catch {}
  // Limpeza da versão antiga: apaga o registro por nome (ex.: p_arthur) do casal
  if (casal.codigo && casal.nome) {
    try { await nuvem("DELETE", `casais/${casal.codigo}/pessoas/${chavePessoa(casal.nome)}`); } catch {}
    casal.nome = "";
  }
  salvarCasal();
  enviarParaNuvem();
}

// ===== Login =====
auth.onAuthStateChanged(async (u) => {
  usuario = u;
  autenticou = true;
  if (u) await aoEntrar();
  rota();
});

async function entrarComGoogle() {
  const provider = new firebase.auth.GoogleAuthProvider();
  const btn = document.getElementById("btn-google");
  if (btn) { btn.disabled = true; btn.textContent = "Abrindo o Google…"; }
  try {
    await auth.signInWithPopup(provider);
  } catch (e) {
    const codigo = e && e.code;
    if (codigo === "auth/popup-blocked") {
      try { await auth.signInWithRedirect(provider); return; } catch {}
    }
    if (btn) { btn.disabled = false; btn.textContent = "Entrar com Google"; }
    if (codigo !== "auth/popup-closed-by-user" && codigo !== "auth/cancelled-popup-request") {
      alert("Não consegui entrar: " + (e && e.message ? e.message : "erro desconhecido"));
    }
  }
}

function sairDaConta() {
  if (!confirm("Sair da conta neste aparelho? Suas respostas continuam salvas na sua conta Google.")) return;
  auth.signOut();
}

// ===== Roteamento (#/ = lista, #/dia/5 = dia 5, #/casal = casal e conta) =====
function rota() {
  if (!autenticou) return telaCarregando();
  if (!usuario) return telaLogin();
  // Sair do dia desliga o modo de edição
  if (edicaoDia !== null && location.hash !== `#/dia/${edicaoDia}`) edicaoDia = null;
  if (location.hash === "#/casal") return telaCasal();
  const m = location.hash.match(/^#\/dia\/(\d+)$/);
  if (m) {
    const num = parseInt(m[1], 10);
    if (num >= 1 && num <= 40) return telaDia(num);
  }
  telaLista();
}
window.addEventListener("hashchange", rota);

// ===== Telas de abertura =====
function telaCarregando() {
  app.innerHTML = `
    <header>
      <h1>Uma Vida com Propósito</h1>
      <div class="subtitulo">Jornada de 40 dias · Rick Warren</div>
    </header>
    <div class="tela-carregando">Carregando…</div>`;
}

function telaLogin() {
  app.innerHTML = `
    <header>
      <h1>Uma Vida com Propósito</h1>
      <div class="subtitulo">Jornada de 40 dias · Rick Warren</div>
    </header>
    <main>
      <div class="bloco tela-login">
        <div class="emblema">📖</div>
        <p>Entre com sua conta Google para suas respostas ficarem salvas com você — no celular, no computador, onde for. E, no modo casal, para lerem juntos e verem as respostas um do outro. ❤️</p>
        <button class="btn-google" id="btn-google" onclick="entrarComGoogle()">
          <svg width="20" height="20" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.5 5.4 2.5 13.2l7.8 6.1C12.2 13.4 17.6 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.3 28.7c-.5-1.5-.8-3-.8-4.7s.3-3.2.8-4.7l-7.8-6.1C.9 16.5 0 20.1 0 24s.9 7.5 2.5 10.8l7.8-6.1z"/><path fill="#34A853" d="M24 48c6.2 0 11.4-2 15.4-5.6l-7.5-5.8c-2.1 1.4-4.8 2.2-7.9 2.2-6.4 0-11.8-3.9-13.7-9.5l-7.8 6.1C6.5 42.6 14.6 48 24 48z"/></svg>
          Entrar com Google
        </button>
        <div class="bloco-vazio" style="margin-top:16px">Só você (e quem você conectar no modo casal) vê suas anotações.</div>
      </div>
    </main>`;
}

// ===== Tela: lista dos 40 dias =====
function htmlProgressoParceiros() {
  let html = "";
  for (const n of Object.keys(casal.cache || {})) {
    const dias = (casal.cache[n] && casal.cache[n].dias) || {};
    const feitos = Object.values(dias).filter(x => x && x.c).length;
    html += `<div class="progresso-info" style="margin-top:5px"><span>❤️ ${esc(n)}: ${feitos} de 40 dias</span></div>`;
  }
  return html;
}

function telaLista() {
  const concluidos = DAYS.filter(d => dadosDoDia(d.dia).concluido).length;
  const pct = Math.round((concluidos / 40) * 100);

  let corpo = "";
  let secaoAtual = "";
  for (const d of DAYS) {
    const dia = dadosDoDia(d.dia);
    if (dia.secao !== secaoAtual) {
      secaoAtual = dia.secao;
      corpo += `<div class="secao-titulo">${esc(secaoAtual)}</div>`;
    }
    const etiquetas = [];
    if (dia.anotacao) etiquetas.push("📝 com anotação");
    corpo += `
      <button class="dia-item ${dia.concluido ? "concluido" : ""}" onclick="location.hash='#/dia/${dia.dia}'">
        <span class="dia-numero">${dia.concluido ? "✓" : dia.dia}</span>
        <span class="dia-info">
          <span class="titulo">${esc(dia.titulo)}</span>
          ${etiquetas.length ? `<span class="etiquetas">${etiquetas.join(" · ")}</span>` : ""}
        </span>
        ${dia.concluido ? '<span class="dia-check">✓</span>' : ""}
      </button>`;
  }

  app.innerHTML = `
    <header>
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px">
        <div>
          <h1>Uma Vida com Propósito</h1>
          <div class="subtitulo">Jornada de 40 dias · Rick Warren</div>
        </div>
        <button class="btn-casal-header" title="Casal e conta" onclick="location.hash='#/casal'">💑</button>
      </div>
      <div class="progresso">
        <div class="progresso-info">
          <span>${esc(meuNome())}: ${concluidos} de 40 dias concluídos</span>
          <span>${pct}%</span>
        </div>
        <div class="progresso-barra"><div class="progresso-preenchido" style="width:${pct}%"></div></div>
        <div id="progresso-parceiros">${htmlProgressoParceiros()}</div>
      </div>
    </header>
    <main>${corpo}</main>`;
  window.scrollTo(0, 0);

  // Atualiza em segundo plano o progresso da outra pessoa
  if (casal.codigo) {
    puxarRespostas().then(() => {
      const el = document.getElementById("progresso-parceiros");
      if (el) el.innerHTML = htmlProgressoParceiros();
    });
  }
}

// ===== Tela: detalhe de um dia =====
function htmlParceiro(num) {
  if (!casal.codigo) {
    return `<button class="btn-modo-casal" onclick="location.hash='#/casal'">💑 Lendo com alguém? Ativar modo casal</button>`;
  }
  const nomes = Object.keys(casal.cache || {});
  if (!nomes.length) {
    return `<div class="resposta-parceira">
      <div class="parceira-nome">💑 Modo casal ativo</div>
      <div class="bloco-vazio">Aguardando a outra pessoa entrar com o código…</div>
    </div>`;
  }
  return nomes.map(n => {
    const dias = (casal.cache[n] && casal.cache[n].dias) || {};
    const resp = dias[num];
    return `<div class="resposta-parceira">
      <div class="parceira-nome">❤️ Resposta de ${esc(n)}</div>
      ${resp && resp.a
        ? `<div class="bloco-texto">${esc(resp.a)}</div>`
        : `<div class="bloco-vazio">Ainda não respondeu este dia.</div>`}
    </div>`;
  }).join("");
}

// Dia com o modo de edição ligado (null = nenhum): mostra os ✏️ de cada seção
let edicaoDia = null;
function alternarEdicao(num) {
  edicaoDia = edicaoDia === num ? null : num;
  telaDia(num);
}

// HTML do texto de um campo do conteúdo (usado ao montar a tela e ao sincronizar)
function htmlConteudoCampo(dia, campo) {
  const vazio = `<div class="bloco-vazio">Ainda não preenchido. Toque no ✏️ no topo da tela e copie este trecho do seu livro.</div>`;
  if (campo === "versiculo") {
    return dia.versiculo
      ? `<div class="versiculo-texto">“${esc(dia.versiculo)}”<span class="versiculo-ref">${esc(dia.referencia)}</span></div>`
      : vazio;
  }
  return dia[campo] ? `<div class="bloco-texto">${esc(dia[campo])}</div>` : vazio;
}

function telaDia(num) {
  const dia = dadosDoDia(num);
  const editando = edicaoDia === num;

  const bloco = (campo, rotulo, icone, conteudoHtml) => `
    <div class="bloco" id="bloco-${campo}">
      <div class="bloco-rotulo">${icone} ${rotulo}
        ${editando ? `<button class="btn-editar" title="Editar" onclick="editarCampo(${num}, '${campo}')">✏️</button>` : ""}
      </div>
      ${conteudoHtml}
    </div>`;

  const blocoReflexao = bloco("reflexao", "Um ponto para reflexão", "💭",
    `<div id="conteudo-reflexao">${htmlConteudoCampo(dia, "reflexao")}</div>`);

  const blocoVersiculo = bloco("versiculo", "Versículo para memorizar", "📖",
    `<div id="conteudo-versiculo">${htmlConteudoCampo(dia, "versiculo")}</div>`);

  const blocoPergunta = bloco("pergunta", "Uma pergunta para meditar", "🤔",
    `<div id="conteudo-pergunta">${htmlConteudoCampo(dia, "pergunta")}</div>` + `
      <div style="margin-top:14px">
        <div class="rotulo-resposta">✍️ Resposta de ${esc(meuNome())} (você)</div>
        <textarea class="anotacao" id="anotacao" placeholder="Escreva aqui sua anotação sobre a pergunta de hoje... (pode editar quando quiser)">${esc(dia.anotacao)}</textarea>
        <div class="linha-resposta">
          <div class="salvo-aviso" id="salvo-aviso"></div>
          ${dia.anotacao ? `<button class="btn-apagar-resposta" onclick="apagarResposta(${num})">🗑️ Apagar resposta</button>` : ""}
        </div>
        <div id="secao-parceiro">${htmlParceiro(num)}</div>
      </div>`);

  app.innerHTML = `
    <header>
      <div style="display:flex; justify-content:space-between; align-items:center; gap:10px">
        <button class="voltar" onclick="location.hash='#/'">← Todos os dias</button>
        <button class="btn-casal-header ${editando ? "ativo" : ""}" title="${editando ? "Concluir edição" : "Editar o conteúdo deste dia"}" onclick="alternarEdicao(${num})">${editando ? "✓" : "✏️"}</button>
      </div>
      <div class="dia-header-secao">Dia ${num} · ${esc(dia.secao)}</div>
      <div id="bloco-titulo">
        <h1 class="dia-header-titulo"><span id="texto-titulo">${esc(dia.titulo)}</span>
          ${editando ? `<button class="btn-editar" title="Editar título" onclick="editarCampo(${num}, 'titulo')">✏️</button>` : ""}
        </h1>
      </div>
    </header>
    <main>
      ${blocoReflexao}
      ${blocoVersiculo}
      ${blocoPergunta}
      <button class="btn-concluir ${dia.concluido ? "feito" : ""}" id="btn-concluir" onclick="alternarConcluido(${num})">
        ${dia.concluido ? "✓ Dia concluído — tocar para desmarcar" : "Marcar dia como concluído"}
      </button>
      <div class="nav-dias">
        <button ${num <= 1 ? "disabled" : ""} onclick="location.hash='#/dia/${num - 1}'">← Dia ${num - 1}</button>
        <button ${num >= 40 ? "disabled" : ""} onclick="location.hash='#/dia/${num + 1}'">Dia ${num + 1} →</button>
      </div>
    </main>`;
  window.scrollTo(0, 0);

  // Salva a anotação automaticamente enquanto digita (no aparelho e na conta)
  const anotacao = document.getElementById("anotacao");
  const aviso = document.getElementById("salvo-aviso");
  let timer;
  anotacao.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      atualizarDia(num, { anotacao: anotacao.value });
      aviso.textContent = "✓ Anotação salva";
      setTimeout(() => { if (document.getElementById("salvo-aviso")) aviso.textContent = ""; }, 2500);
    }, 500);
  });

  // Busca a resposta da outra pessoa em segundo plano
  if (casal.codigo) {
    puxarRespostas().then(() => {
      if (location.hash !== `#/dia/${num}`) return;
      const s = document.getElementById("secao-parceiro");
      if (s) s.innerHTML = htmlParceiro(num);
      // Se a outra pessoa editou o conteúdo do dia, mostra a versão mais recente
      // (os blocos em edição neste momento não existem na tela e ficam intactos)
      const atual = dadosDoDia(num);
      for (const campo of ["reflexao", "versiculo", "pergunta"]) {
        const el = document.getElementById(`conteudo-${campo}`);
        if (el) el.innerHTML = htmlConteudoCampo(atual, campo);
      }
      const tituloEl = document.getElementById("texto-titulo");
      if (tituloEl) tituloEl.textContent = atual.titulo;
    });
  }
}

// ===== Tela: casal e conta =====
function telaCasal() {
  const conectado = !!casal.codigo;
  const nomes = Object.keys(casal.cache || {});

  app.innerHTML = `
    <header>
      <button class="voltar" onclick="location.hash='#/'">← Voltar</button>
      <h1 class="dia-header-titulo">💑 Casal e conta</h1>
      <div class="subtitulo">Leiam juntos e vejam as respostas um do outro</div>
    </header>
    <main>
      <div class="bloco">
        <div class="bloco-rotulo">👤 Sua conta</div>
        <div class="conta-linha">
          ${usuario.photoURL ? `<img class="foto-perfil" src="${esc(usuario.photoURL)}" alt="" referrerpolicy="no-referrer">` : ""}
          <div>
            <div class="bloco-texto">${esc(usuario.displayName || "")}</div>
            <div class="etiquetas">${esc(usuario.email || "")}</div>
          </div>
        </div>
        <div class="editar-acoes">
          <button class="btn-cancelar" onclick="sairDaConta()">Sair da conta</button>
        </div>
      </div>
      ${conectado ? `
      <div class="bloco">
        <div class="bloco-rotulo">🔑 Código do casal</div>
        <div class="codigo-caixa">${esc(casal.codigo)}</div>
        <div class="editar-acoes">
          <button class="btn-salvar" onclick="copiarCodigo()">📋 Copiar código</button>
        </div>
        <div class="bloco-vazio" style="margin-top:10px">Envie este código para a outra pessoa. No aparelho dela, é só entrar com a conta Google dela, abrir 💑 e colar em "Já tenho um código".</div>
      </div>
      <div class="bloco">
        <div class="bloco-rotulo">❤️ Conectados</div>
        <div class="conectado-linha"><span class="bloco-texto">❤️ ${esc(meuNome())} (você)</span></div>
        ${nomes.length
          ? nomes.map(n => {
              const uid = (casal.cache[n] || {}).uid || "";
              const podeRemover = casal.dono === usuario.uid && uid;
              return `<div class="conectado-linha">
                <span class="bloco-texto">❤️ ${esc(n)}</span>
                ${podeRemover ? `<button class="btn-remover" onclick="removerDoCasal('${esc(uid)}')">✕ remover</button>` : ""}
              </div>`;
            }).join("")
          : '<div class="bloco-vazio">A outra pessoa ainda não entrou com o código.</div>'}
        <div class="editar-acoes">
          <button class="btn-cancelar" onclick="desconectarCasal()">Desativar modo casal</button>
        </div>
      </div>` : `
      <div class="bloco">
        <div class="bloco-rotulo">✨ Criar um código novo</div>
        <div class="bloco-vazio">Crie o código do casal e envie para a outra pessoa colar no app dela.</div>
        <div class="editar-acoes">
          <button class="btn-salvar" id="btn-criar" onclick="criarCodigoCasal()">💑 Criar código do casal</button>
        </div>
      </div>
      <div class="bloco">
        <div class="bloco-rotulo">🔑 Já tenho um código</div>
        <input class="campo-editar linha-unica" id="casal-codigo-input" placeholder="Cole o código aqui">
        <div class="editar-acoes">
          <button class="btn-salvar" onclick="conectarCodigoCasal()">Conectar</button>
        </div>
      </div>`}
    </main>`;
  window.scrollTo(0, 0);

  if (conectado) {
    puxarRespostas().then(ok => { if (ok && location.hash === "#/casal") telaCasal._atualizar(); });
  }
}
// Re-renderiza a tela do casal sem disparar nova sincronização (evita loop)
telaCasal._atualizar = function () {
  const puxar = puxarRespostas;
  window.puxarRespostas = async () => false;
  telaCasal();
  window.puxarRespostas = puxar;
};

async function criarCodigoCasal() {
  const btn = document.getElementById("btn-criar");
  btn.disabled = true;
  btn.textContent = "Criando…";
  const codigo = Math.random().toString(36).slice(2, 8) + Math.random().toString(36).slice(2, 8);
  casal.codigo = codigo;
  casal.cache = {};
  casal.meuConteudo = {};
  let funcionou = await enviarParaNuvem();
  if (funcionou) {
    try {
      await nuvem("PUT", `casais/${codigo}/dono`, usuario.uid);
      casal.dono = usuario.uid;
    } catch {}
    salvarCasal();
    telaCasal();
  } else {
    casal.codigo = "";
    alert("Não consegui criar o código agora. Verifique a internet e tente de novo.");
    btn.disabled = false;
    btn.textContent = "💑 Criar código do casal";
  }
}

async function conectarCodigoCasal() {
  let codigo = document.getElementById("casal-codigo-input").value.trim();
  if (codigo.includes("/casais/")) codigo = codigo.split("/casais/")[1];
  codigo = codigo.replace(/[^a-z0-9]/gi, "");
  if (!codigo) { alert("Cole o código que você recebeu."); return; }
  try {
    const pessoas = await nuvem("GET", `casais/${codigo}/pessoas`);
    if (!pessoas) throw new Error();
    casal.codigo = codigo;
    casal.cache = {};
    casal.meuConteudo = {};
    salvarCasal();
    await enviarParaNuvem();
    await puxarRespostas();
    telaCasal._atualizar();
  } catch {
    alert("Código não encontrado. Confira com quem te enviou (e a internet) e tente de novo.");
  }
}

function copiarCodigo() {
  const codigo = casal.codigo;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(codigo).then(
      () => alert("Código copiado! Agora é só enviar para a outra pessoa."),
      () => alert("Copie manualmente: " + codigo)
    );
  } else {
    alert("Copie manualmente: " + codigo);
  }
}

// Remove outra pessoa do grupo (só o dono do código consegue)
async function removerDoCasal(uid) {
  const nome = Object.keys(casal.cache).find(n => (casal.cache[n] || {}).uid === uid) || "essa pessoa";
  if (!confirm(`Remover ${nome} do grupo? Ela deixará de ver e enviar respostas neste código. As anotações da conta dela não são apagadas.`)) return;
  try {
    // Registros da versão antiga (p_...) não têm conta: basta apagar
    if (!uid.startsWith("p_")) {
      await nuvem("PUT", `casais/${casal.codigo}/removidos/${uid}`, true);
    }
    await nuvem("DELETE", `casais/${casal.codigo}/pessoas/${uid}`);
    await puxarRespostas();
    telaCasal._atualizar();
  } catch {
    alert("Não consegui remover agora. Verifique a internet e tente de novo.");
  }
}

async function desconectarCasal() {
  if (!confirm("Desativar o modo casal? Suas respostas continuam salvas na sua conta.")) return;
  try { await nuvem("DELETE", `casais/${casal.codigo}/pessoas/${usuario.uid}`); } catch {}
  casal.codigo = "";
  casal.cache = {};
  casal.meuConteudo = {};
  salvarCasal();
  enviarParaNuvem();
  telaCasal();
}

// ===== Ações =====
// Apaga a resposta do dia (no aparelho, na conta e na tela da outra pessoa)
function apagarResposta(num) {
  if (!confirm("Apagar sua resposta deste dia?")) return;
  atualizarDia(num, { anotacao: "" });
  telaDia(num);
}

function alternarConcluido(num) {
  const dia = dadosDoDia(num);
  atualizarDia(num, { concluido: !dia.concluido });
  telaDia(num);
}

// Edição de um campo do conteúdo (reflexão, versículo ou pergunta)
function editarCampo(num, campo) {
  const dia = dadosDoDia(num);
  const blocoEl = document.getElementById(`bloco-${campo}`);
  const rotulos = { titulo: "Título do dia", reflexao: "Um ponto para reflexão", versiculo: "Versículo para memorizar", pergunta: "Uma pergunta para meditar" };

  const extraReferencia = campo === "versiculo" ? `
    <textarea class="campo-editar linha-unica" id="editar-referencia"
      placeholder="Referência (ex.: Colossenses 1.16)" style="margin-top:8px">${esc(dia.referencia)}</textarea>` : "";

  blocoEl.innerHTML = `
    <div class="bloco-rotulo">✏️ Editando: ${rotulos[campo]}</div>
    <textarea class="campo-editar ${campo === "titulo" ? "linha-unica" : ""}" id="editar-texto" placeholder="Copie aqui o texto do seu livro">${esc(dia[campo])}</textarea>
    ${extraReferencia}
    <div class="editar-acoes">
      <button class="btn-cancelar" onclick="telaDia(${num})">Cancelar</button>
      <button class="btn-salvar" onclick="salvarCampo(${num}, '${campo}')">Salvar</button>
    </div>`;
  document.getElementById("editar-texto").focus();
}

function salvarCampo(num, campo) {
  const mudancas = { [campo]: document.getElementById("editar-texto").value.trim() };
  // Título apagado volta a ser o padrão do days.js (a tela precisa de um título)
  if (campo === "titulo" && !mudancas.titulo) {
    mudancas.titulo = (DAYS.find(d => d.dia === num) || {}).titulo || "";
  }
  if (campo === "versiculo") {
    mudancas.referencia = document.getElementById("editar-referencia").value.trim();
  }
  atualizarDia(num, mudancas);
  telaDia(num);
}

rota();
