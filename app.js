// ===== Estado (salvo no localStorage do celular) =====
const CHAVE = "uvcp-40dias";

function carregarEstado() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE)) || { dias: {} };
  } catch {
    return { dias: {} };
  }
}
function salvarEstado() {
  localStorage.setItem(CHAVE, JSON.stringify(estado));
}
const estado = carregarEstado();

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

// ===== Roteamento simples por hash (#/ = lista, #/dia/5 = dia 5) =====
function rota() {
  const m = location.hash.match(/^#\/dia\/(\d+)$/);
  if (m) {
    const num = parseInt(m[1], 10);
    if (num >= 1 && num <= 40) return telaDia(num);
  }
  telaLista();
}
window.addEventListener("hashchange", rota);

function esc(t) {
  const div = document.createElement("div");
  div.textContent = t || "";
  return div.innerHTML;
}

// ===== Tela: lista dos 40 dias =====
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
      <h1>Uma Vida com Propósito</h1>
      <div class="subtitulo">Jornada de 40 dias · Rick Warren</div>
      <div class="progresso">
        <div class="progresso-info">
          <span>${concluidos} de 40 dias concluídos</span>
          <span>${pct}%</span>
        </div>
        <div class="progresso-barra"><div class="progresso-preenchido" style="width:${pct}%"></div></div>
      </div>
    </header>
    <main>${corpo}</main>`;
  window.scrollTo(0, 0);
}

// ===== Tela: detalhe de um dia =====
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
        <textarea class="anotacao" id="anotacao" placeholder="Escreva aqui sua anotação sobre a pergunta de hoje...">${esc(dia.anotacao)}</textarea>
        <div class="salvo-aviso" id="salvo-aviso"></div>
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

  // Salva a anotação automaticamente enquanto digita
  const anotacao = document.getElementById("anotacao");
  const aviso = document.getElementById("salvo-aviso");
  let timer;
  anotacao.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      atualizarDia(num, { anotacao: anotacao.value });
      aviso.textContent = "✓ Anotação salva";
      setTimeout(() => (aviso.textContent = ""), 2000);
    }, 500);
  });
}

// ===== Ações =====
function alternarConcluido(num) {
  const dia = dadosDoDia(num);
  atualizarDia(num, { concluido: !dia.concluido });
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
