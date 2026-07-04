// ===== Estado (salvo no localStorage do celular) =====
const CHAVE = "uvcp-40dias";
const CASAL_CHAVE = "uvcp-casal";
// A sincronização usa o Firebase Realtime Database via REST.
// O "código do casal" é a URL do banco + um caminho aleatório secreto,
// ex.: https://meu-projeto-default-rtdb.firebaseio.com/casais/ab12cd34

function carregarJSON(chave, padrao) {
  try {
    return JSON.parse(localStorage.getItem(chave)) || padrao;
  } catch {
    return padrao;
  }
}
const estado = carregarJSON(CHAVE, { dias: {} });
// Modo casal: nome = quem sou eu, codigo = "cofre" compartilhado no kvdb.io,
// cache = últimas respostas vistas das outras pessoas (para funcionar offline)
const casal = carregarJSON(CASAL_CHAVE, { nome: "", codigo: "", cache: {} });
// Descarta códigos de versões antigas do app (que não eram uma URL completa)
if (casal.codigo && !/^https:\/\//.test(casal.codigo)) {
  casal.codigo = "";
  casal.cache = {};
}

function salvarEstado() { localStorage.setItem(CHAVE, JSON.stringify(estado)); }
function salvarCasal() { localStorage.setItem(CASAL_CHAVE, JSON.stringify(casal)); }

// Dados de um dia = padrão do days.js + o que o usuário preencheu/editou no app
function dadosDoDia(num) {
  const padrao = DAYS.find(d => d.dia === num);
  const salvo = estado.dias[num] || {};
  return { ...padrao, ...salvo };
}
function atualizarDia(num, mudancas) {
  estado.dias[num] = { ...(estado.dias[num] || {}), ...mudancas };
  salvarEstado();
}

const app = document.getElementById("app");

function esc(t) {
  return String(t == null ? "" : t)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// ===== Sincronização do modo casal =====
// Identificador simples e seguro para a chave da pessoa (só letras e números)
function chavePessoa(nome) {
  const limpo = nome.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
  return "p_" + (limpo || "pessoa");
}

// Envia minhas respostas e dias concluídos para o cofre do casal
async function empurrarMinhasRespostas() {
  if (!casal.codigo || !casal.nome) return false;
  const dias = {};
  for (const k in estado.dias) {
    const x = estado.dias[k];
    if (x && (x.anotacao || x.concluido)) dias[k] = { a: x.anotacao || "", c: !!x.concluido };
  }
  try {
    const r = await fetch(`${casal.codigo}/pessoas/${chavePessoa(casal.nome)}.json`, {
      method: "PUT",
      body: JSON.stringify({ nome: casal.nome, dias })
    });
    return r.ok;
  } catch {
    return false;
  }
}

// Busca as respostas das outras pessoas do cofre (uma requisição só)
async function puxarRespostas() {
  if (!casal.codigo) return false;
  try {
    const r = await fetch(`${casal.codigo}/pessoas.json`);
    if (!r.ok) return false;
    const pessoas = (await r.json()) || {};
    const novoCache = {};
    for (const ch in pessoas) {
      if (casal.nome && ch === chavePessoa(casal.nome)) continue;
      const dados = pessoas[ch];
      if (dados && dados.nome) novoCache[dados.nome] = dados.dias || {};
    }
    casal.cache = novoCache;
    salvarCasal();
    return true;
  } catch {
    return false;
  }
}

// ===== Roteamento simples por hash (#/ = lista, #/dia/5 = dia 5, #/casal) =====
function rota() {
  if (location.hash === "#/casal") return telaCasal();
  const m = location.hash.match(/^#\/dia\/(\d+)$/);
  if (m) {
    const num = parseInt(m[1], 10);
    if (num >= 1 && num <= 40) return telaDia(num);
  }
  telaLista();
}
window.addEventListener("hashchange", rota);

// ===== Tela: lista dos 40 dias =====
function htmlProgressoParceiros() {
  let html = "";
  for (const n of Object.keys(casal.cache || {})) {
    const feitos = Object.values(casal.cache[n] || {}).filter(x => x && x.c).length;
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
        <button class="btn-casal-header" title="Modo casal" onclick="location.hash='#/casal'">💑</button>
      </div>
      <div class="progresso">
        <div class="progresso-info">
          <span>${casal.nome ? esc(casal.nome) + ": " : ""}${concluidos} de 40 dias concluídos</span>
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
    const resp = (casal.cache[n] || {})[num];
    return `<div class="resposta-parceira">
      <div class="parceira-nome">❤️ Resposta de ${esc(n)}</div>
      ${resp && resp.a
        ? `<div class="bloco-texto">${esc(resp.a)}</div>`
        : `<div class="bloco-vazio">Ainda não respondeu este dia.</div>`}
    </div>`;
  }).join("");
}

function telaDia(num) {
  const dia = dadosDoDia(num);

  const bloco = (campo, rotulo, icone, conteudoHtml) => `
    <div class="bloco" id="bloco-${campo}">
      <div class="bloco-rotulo">${icone} ${rotulo}
        <button class="btn-editar" title="Editar" onclick="editarCampo(${num}, '${campo}')">✏️</button>
      </div>
      ${conteudoHtml}
    </div>`;

  const vazio = `<div class="bloco-vazio">Ainda não preenchido. Toque em ✏️ e copie este trecho do seu livro.</div>`;

  const blocoReflexao = bloco("reflexao", "Um ponto para reflexão", "💭",
    dia.reflexao ? `<div class="bloco-texto">${esc(dia.reflexao)}</div>` : vazio);

  const blocoVersiculo = bloco("versiculo", "Versículo para memorizar", "📖",
    dia.versiculo
      ? `<div class="versiculo-texto">“${esc(dia.versiculo)}”<span class="versiculo-ref">${esc(dia.referencia)}</span></div>`
      : vazio);

  const blocoPergunta = bloco("pergunta", "Uma pergunta para meditar", "🤔",
    (dia.pergunta ? `<div class="bloco-texto">${esc(dia.pergunta)}</div>` : vazio) + `
      <div style="margin-top:14px">
        <div class="rotulo-resposta">✍️ ${casal.nome ? "Resposta de " + esc(casal.nome) + " (você)" : "Minha resposta"}</div>
        <textarea class="anotacao" id="anotacao" placeholder="Escreva aqui sua anotação sobre a pergunta de hoje...">${esc(dia.anotacao)}</textarea>
        <div class="salvo-aviso" id="salvo-aviso"></div>
        <div id="secao-parceiro">${htmlParceiro(num)}</div>
      </div>`);

  app.innerHTML = `
    <header>
      <button class="voltar" onclick="location.hash='#/'">← Todos os dias</button>
      <div class="dia-header-secao">Dia ${num} · ${esc(dia.secao)}</div>
      <h1 class="dia-header-titulo">${esc(dia.titulo)}</h1>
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

  // Salva a anotação automaticamente enquanto digita (e sincroniza com o casal)
  const anotacao = document.getElementById("anotacao");
  const aviso = document.getElementById("salvo-aviso");
  let timer;
  anotacao.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      atualizarDia(num, { anotacao: anotacao.value });
      aviso.textContent = "✓ Anotação salva";
      if (casal.codigo) {
        empurrarMinhasRespostas().then(ok => {
          if (ok && document.getElementById("salvo-aviso")) aviso.textContent = "✓ Anotação salva e sincronizada";
        });
      }
      setTimeout(() => { if (document.getElementById("salvo-aviso")) aviso.textContent = ""; }, 2500);
    }, 500);
  });

  // Busca a resposta da outra pessoa em segundo plano
  if (casal.codigo) {
    puxarRespostas().then(() => {
      if (location.hash === `#/dia/${num}`) {
        const s = document.getElementById("secao-parceiro");
        if (s) s.innerHTML = htmlParceiro(num);
      }
    });
  }
}

// ===== Tela: modo casal =====
function telaCasal() {
  const conectado = !!casal.codigo;
  const nomes = Object.keys(casal.cache || {});

  app.innerHTML = `
    <header>
      <button class="voltar" onclick="location.hash='#/'">← Voltar</button>
      <h1 class="dia-header-titulo">💑 Modo casal</h1>
      <div class="subtitulo">Leiam juntos e vejam as respostas um do outro</div>
    </header>
    <main>
      <div class="bloco">
        <div class="bloco-rotulo">👤 Seu nome</div>
        <input class="campo-editar linha-unica" id="casal-nome" value="${esc(casal.nome)}" placeholder="Ex.: Arthur">
        <div class="bloco-vazio" style="margin-top:8px">Cada um usa o próprio nome, um em cada celular.</div>
      </div>
      ${conectado ? `
      <div class="bloco">
        <div class="bloco-rotulo">🔑 Código do casal</div>
        <div class="codigo-caixa">${esc(casal.codigo)}</div>
        <div class="editar-acoes">
          <button class="btn-cancelar" onclick="copiarCodigo()">📋 Copiar</button>
          <button class="btn-salvar" onclick="salvarNomeCasal()">Salvar nome</button>
        </div>
        <div class="bloco-vazio" style="margin-top:10px">Envie este código para a outra pessoa (WhatsApp, por exemplo). No celular dela, basta abrir 💑 e colar em "Já tenho um código". Guarde o código: ele é a chave de vocês dois.</div>
      </div>
      <div class="bloco">
        <div class="bloco-rotulo">❤️ Conectados</div>
        <div class="bloco-texto">❤️ ${esc(casal.nome)} (você)</div>
        ${nomes.length
          ? nomes.map(n => `<div class="bloco-texto">❤️ ${esc(n)}</div>`).join("")
          : '<div class="bloco-vazio">A outra pessoa ainda não entrou com o código.</div>'}
        <div class="editar-acoes">
          <button class="btn-cancelar" onclick="desconectarCasal()">Desativar modo casal</button>
        </div>
      </div>` : `
      <div class="bloco">
        <div class="bloco-rotulo">✨ Criar um código novo</div>
        <div class="bloco-vazio">Cole aqui o link do seu banco gratuito do Firebase (o passo a passo de como criar está no LEIA-ME do projeto). Depois é só criar o código e enviar para a outra pessoa.</div>
        <input class="campo-editar linha-unica" id="casal-fb-url" style="margin-top:10px"
          value="${esc(casal.urlBanco || "")}" placeholder="https://seu-projeto-default-rtdb.firebaseio.com">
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

// Aceita a URL do banco com ou sem barra ou ".json" no final e valida o formato
function normalizarUrlBanco(url) {
  let u = url.trim().replace(/\.json$/, "").replace(/\/+$/, "");
  if (!/^https:\/\/[a-z0-9.-]+\.(firebaseio\.com|firebasedatabase\.app)$/i.test(u)) return null;
  return u;
}

async function criarCodigoCasal() {
  const nome = document.getElementById("casal-nome").value.trim();
  if (!nome) { alert("Digite seu nome primeiro 🙂"); return; }
  const url = normalizarUrlBanco(document.getElementById("casal-fb-url").value);
  if (!url) { alert("Cole o link do banco do Firebase (parecido com https://seu-projeto-default-rtdb.firebaseio.com)."); return; }
  const btn = document.getElementById("btn-criar");
  btn.disabled = true;
  btn.textContent = "Criando…";
  const aleatorio = Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6);
  const codigo = `${url}/casais/${aleatorio}`;
  const anterior = { nome: casal.nome, codigo: casal.codigo };
  casal.nome = nome;
  casal.codigo = codigo;
  casal.urlBanco = url;
  casal.cache = {};
  const funcionou = await empurrarMinhasRespostas();
  if (funcionou) {
    salvarCasal();
    telaCasal();
  } else {
    casal.nome = anterior.nome;
    casal.codigo = anterior.codigo;
    alert("Não consegui gravar no banco. Confira se o link está certo, se as Regras foram publicadas (veja o LEIA-ME) e se há internet.");
    btn.disabled = false;
    btn.textContent = "💑 Criar código do casal";
  }
}

async function conectarCodigoCasal() {
  const nome = document.getElementById("casal-nome").value.trim();
  const codigo = document.getElementById("casal-codigo-input").value.trim().replace(/\/+$/, "");
  if (!nome) { alert("Digite seu nome primeiro 🙂"); return; }
  if (!codigo) { alert("Cole o código que você recebeu."); return; }
  if (!/^https:\/\/.+\/casais\/[a-z0-9]+$/i.test(codigo)) {
    alert("Esse código não parece completo. Peça para a outra pessoa copiar o código inteiro na tela 💑 dela.");
    return;
  }
  try {
    const r = await fetch(`${codigo}/pessoas.json`);
    if (!r.ok) throw new Error();
    casal.nome = nome;
    casal.codigo = codigo;
    casal.cache = {};
    salvarCasal();
    await empurrarMinhasRespostas();
    await puxarRespostas();
    telaCasal._atualizar();
  } catch {
    alert("Código inválido ou sem internet. Confira o código e tente de novo.");
  }
}

async function salvarNomeCasal() {
  const novo = document.getElementById("casal-nome").value.trim();
  if (!novo) { alert("O nome não pode ficar vazio 🙂"); return; }
  if (novo !== casal.nome) {
    // Remove a chave antiga do cofre para não aparecer como uma "pessoa fantasma"
    if (casal.codigo && casal.nome) {
      try { await fetch(`${casal.codigo}/pessoas/${chavePessoa(casal.nome)}.json`, { method: "DELETE" }); } catch {}
    }
    casal.nome = novo;
    salvarCasal();
    await empurrarMinhasRespostas();
  }
  alert("Nome salvo!");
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

function desconectarCasal() {
  if (!confirm("Desativar o modo casal neste celular? Suas anotações continuam salvas aqui.")) return;
  casal.codigo = "";
  casal.cache = {};
  salvarCasal();
  telaCasal();
}

// ===== Ações =====
function alternarConcluido(num) {
  const dia = dadosDoDia(num);
  atualizarDia(num, { concluido: !dia.concluido });
  if (casal.codigo) empurrarMinhasRespostas();
  telaDia(num);
}

// Edição de um campo do conteúdo (reflexão, versículo ou pergunta)
function editarCampo(num, campo) {
  const dia = dadosDoDia(num);
  const blocoEl = document.getElementById(`bloco-${campo}`);
  const rotulos = { reflexao: "Um ponto para reflexão", versiculo: "Versículo para memorizar", pergunta: "Uma pergunta para meditar" };

  const extraReferencia = campo === "versiculo" ? `
    <textarea class="campo-editar linha-unica" id="editar-referencia"
      placeholder="Referência (ex.: Colossenses 1.16)" style="margin-top:8px">${esc(dia.referencia)}</textarea>` : "";

  blocoEl.innerHTML = `
    <div class="bloco-rotulo">✏️ Editando: ${rotulos[campo]}</div>
    <textarea class="campo-editar" id="editar-texto" placeholder="Copie aqui o texto do seu livro">${esc(dia[campo])}</textarea>
    ${extraReferencia}
    <div class="editar-acoes">
      <button class="btn-cancelar" onclick="telaDia(${num})">Cancelar</button>
      <button class="btn-salvar" onclick="salvarCampo(${num}, '${campo}')">Salvar</button>
    </div>`;
  document.getElementById("editar-texto").focus();
}

function salvarCampo(num, campo) {
  const mudancas = { [campo]: document.getElementById("editar-texto").value.trim() };
  if (campo === "versiculo") {
    mudancas.referencia = document.getElementById("editar-referencia").value.trim();
  }
  atualizarDia(num, mudancas);
  telaDia(num);
}

rota();
