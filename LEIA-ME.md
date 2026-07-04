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

## 💑 Modo casal (ver as respostas um do outro)

O app tem um modo casal: cada um responde no seu celular e a resposta do outro aparece logo abaixo da sua, na pergunta de cada dia. A sincronização usa o **Firebase** (serviço gratuito do Google — o plano usado não pede cartão de crédito).

### Configuração (uma única vez, feita por um dos dois)

1. Acesse https://console.firebase.google.com e entre com sua conta Google
2. Clique em **Criar projeto** (ou "Adicionar projeto"), dê um nome (ex.: `quarenta-dias`), pode **desativar o Google Analytics**, e conclua
3. No menu lateral, abra **Criação → Realtime Database** e clique em **Criar banco de dados**
   - Local: pode deixar o padrão (Estados Unidos)
   - Regras de segurança: escolha **Iniciar no modo de teste**
4. Abra a aba **Regras**, apague o que estiver lá, cole o texto abaixo e clique em **Publicar** (isso evita que o banco trave após 30 dias):

```json
{
  "rules": {
    "casais": {
      "$codigo": { ".read": true, ".write": true }
    }
  }
}
```

5. Volte na aba **Dados** e copie o endereço que aparece no topo (algo como `https://quarenta-dias-default-rtdb.firebaseio.com`)

### No app

1. **Quem criou o banco**: toque em 💑 → digite seu nome → cole o endereço do banco → **Criar código do casal** → toque em **Copiar** e envie o código para a outra pessoa (WhatsApp)
2. **A outra pessoa**: toque em 💑 → digite o nome → cole o código em **"Já tenho um código"** → **Conectar**
3. Pronto! As respostas e o progresso passam a aparecer nos dois celulares

O código do casal é a "chave" de vocês: quem tiver o código consegue ler as respostas, então só compartilhem entre si. As anotações também ficam sempre salvas no próprio celular — sem internet, o app continua funcionando e sincroniza depois.

## Arquivos do projeto

| Arquivo | O que é |
|---|---|
| `index.html` | Tela e visual do app |
| `app.js` | Funcionamento (navegação, salvar, concluir, editar) |
| `days.js` | Os 40 dias (títulos já preenchidos; conteúdo a completar) |
| `sw.js` | Faz o app funcionar offline |
| `manifest.webmanifest` | Permite instalar como app no Android |
| `icons/` | Ícones do app |
