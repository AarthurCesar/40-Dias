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

1. **Pelo próprio app** (mais fácil): abra o dia, toque no ícone **✏️** ao lado de cada seção, copie o trecho do seu livro e toque em **Salvar**. No **modo casal**, a correção feita por um aparece automaticamente para o outro — basta uma pessoa corrigir (vale sempre a edição mais recente).
2. **Pelo arquivo [days.js](days.js)**: edite os campos `reflexao`, `versiculo`, `referencia` e `pergunta` de cada dia antes de publicar. O que for alterado no arquivo vale para qualquer celular.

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

## 🔐 Login com Google e 💑 Modo casal

O app usa **login com Google** (Firebase Authentication, gratuito): as respostas e o progresso ficam salvos na conta de cada pessoa e aparecem em qualquer aparelho — celular, PC, tablet. No **modo casal**, a resposta de um aparece no app do outro, logo abaixo da pergunta de cada dia.

### Configuração no Firebase (uma única vez, pelo dono do projeto)

1. Acesse https://console.firebase.google.com e abra o seu projeto
2. **Ativar login Google**: menu **Criação → Authentication** → **Começar** → aba **Sign-in method** → **Google** → Ativar → Salvar
3. **Realtime Database**: menu **Criação → Realtime Database** → Criar banco de dados (se ainda não existir)
4. Na aba **Regras** do Realtime Database, cole o texto abaixo e clique em **Publicar**:

```json
{
  "rules": {
    "usuarios": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "casais": {
      "$codigo": {
        ".read": "auth != null && !data.child('removidos').child(auth.uid).exists()",
        "dono": {
          ".write": "auth != null && (!data.exists() || data.val() === auth.uid) && !root.child('casais').child($codigo).child('removidos').child(auth.uid).exists()"
        },
        "removidos": {
          "$removido": {
            ".write": "auth != null && root.child('casais').child($codigo).child('dono').val() === auth.uid"
          }
        },
        "pessoas": {
          "$pessoa": {
            ".write": "auth != null && !root.child('casais').child($codigo).child('removidos').child(auth.uid).exists() && (auth.uid === $pessoa || $pessoa.beginsWith('p_') || root.child('casais').child($codigo).child('dono').val() === auth.uid)"
          }
        }
      }
    }
  }
}
```

Essas regras garantem: cada pessoa só escreve nas próprias respostas; as respostas da conta só são lidas pelo dono da conta; o conteúdo do grupo só é visto por quem está logado e tem o código; quem criou o código é o "dono" do grupo e pode **remover pessoas** (a pessoa removida perde o acesso na hora, mas as anotações da conta dela não são apagadas).

5. **Registrar o app web** (gera as chaves do arquivo `firebase-config.js`): ⚙️ **Configurações do projeto → Seus apps →** ícone **`</>`** → registrar. Cole os valores no arquivo [firebase-config.js](firebase-config.js)
6. **Domínios autorizados**: em **Authentication → Settings → Domínios autorizados**, adicione o domínio onde o site está publicado (ex.: `seu-app.vercel.app`). `localhost` já vem liberado para testes

### Como usar

1. Cada um abre o site e toca em **Entrar com Google** (cada pessoa com a própria conta!)
2. **Um dos dois**: toca em 💑 → **Criar código do casal** → **Copiar** → envia para a outra pessoa
3. **A outra pessoa**: 💑 → cola o código em **"Já tenho um código"** → **Conectar**
4. Pronto — para sempre, em qualquer aparelho: basta entrar com a conta Google que tudo volta (respostas, progresso e o casal)

O código do casal é a "chave" de vocês: quem tiver o código e estiver logado consegue ler as respostas do casal, então só compartilhem entre si. Sem internet o app continua funcionando com o que está salvo no aparelho e sincroniza quando a conexão voltar.

## Arquivos do projeto

| Arquivo | O que é |
|---|---|
| `index.html` | Tela e visual do app |
| `app.js` | Funcionamento (navegação, salvar, concluir, editar) |
| `days.js` | Os 40 dias (títulos já preenchidos; conteúdo a completar) |
| `sw.js` | Faz o app funcionar offline |
| `manifest.webmanifest` | Permite instalar como app no Android |
| `icons/` | Ícones do app |
