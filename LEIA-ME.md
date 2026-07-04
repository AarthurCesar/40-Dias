# Uma Vida com Propósito — 40 Dias 📖

App para acompanhar a jornada de 40 dias do livro **"Uma Vida com Propósito"**, de Rick Warren.

Para cada um dos 40 dias você tem:

- **Título do dia** (já preenchido)
- 💭 **Um ponto para reflexão**
- 📖 **Versículo para memorizar** (com referência)
- 🤔 **Uma pergunta para meditar** — com espaço para **sua anotação** (salva automaticamente)
- ✅ Botão para **marcar o dia como concluído**, com barra de progresso na tela inicial

Tudo fica salvo **no seu celular** (localStorage) — funciona offline e ninguém mais vê suas anotações.

## Sobre o conteúdo dos 40 dias

Os 40 dias já vêm preenchidos com **reflexões e perguntas originais**, escritas com base no tema de cada capítulo (o texto exato do livro tem direitos autorais e não foi copiado), além de **versículos bíblicos** que combinam com cada dia.

Se você quiser usar o texto idêntico ao do seu exemplar do livro, é só substituir:

1. **Pelo próprio app** (mais fácil): abra o dia, toque no ícone **✏️** ao lado de cada seção, copie o trecho do seu livro e toque em **Salvar**.
2. **Pelo arquivo [days.js](days.js)**: edite os campos `reflexao`, `versiculo`, `referencia` e `pergunta` de cada dia antes de publicar. O que for alterado no arquivo vale para qualquer celular; o que for alterado no app fica só naquele aparelho.

## Como testar no computador

Abra um terminal nesta pasta e rode:

```
python -m http.server 8317
```

Depois abra `http://localhost:8317` no navegador.

## Como instalar no seu Android

Um PWA precisa estar num endereço **https** para ser instalado. O jeito mais fácil e gratuito:

### Opção A — Netlify Drop (sem conta de programador)

1. Acesse https://app.netlify.com/drop
2. Arraste a pasta inteira do projeto para a página
3. Ele te dá um link (ex.: `https://seu-app.netlify.app`)
4. Abra esse link no **Chrome do celular**
5. Toque no menu **⋮ → Adicionar à tela inicial** (ou "Instalar app")
6. Pronto! O ícone "40 dias" aparece na tela inicial e funciona offline

### Opção B — GitHub Pages

1. Crie um repositório no GitHub e envie estes arquivos
2. Em *Settings → Pages*, ative o GitHub Pages na branch principal
3. Abra o link gerado no Chrome do celular e instale como acima

## Arquivos do projeto

| Arquivo | O que é |
|---|---|
| `index.html` | Tela e visual do app |
| `app.js` | Funcionamento (navegação, salvar, concluir, editar) |
| `days.js` | Os 40 dias (títulos já preenchidos; conteúdo a completar) |
| `sw.js` | Faz o app funcionar offline |
| `manifest.webmanifest` | Permite instalar como app no Android |
| `icons/` | Ícones do app |
