// Estrutura dos 40 dias de "Uma Vida com Propósito" (Rick Warren).
// As reflexões e perguntas abaixo são resumos originais inspirados no tema de
// cada capítulo (o texto exato do livro tem direitos autorais). Os versículos
// são passagens bíblicas que combinam com cada dia.
// Você pode substituir qualquer campo pelo texto do seu exemplar — direto
// aqui neste arquivo OU pelo botão ✏️ dentro do app.
const DAYS = [
  // ── Para que estou aqui na Terra? (dias 1–7) ──
  {
    dia: 1, secao: "Para que estou aqui na Terra?",
    titulo: "Tudo começa com Deus",
    reflexao: "A vida não gira em torno de você: você foi criado por Deus e para os propósitos dele.",
    versiculo: "Porque nele foram criadas todas as coisas... tudo foi criado por ele e para ele.",
    referencia: "Colossenses 1.16",
    pergunta: "Apesar de toda a propaganda ao meu redor, como posso me lembrar hoje de que a vida é viver para Deus, e não para mim mesmo?"
  },
  {
    dia: 2, secao: "Para que estou aqui na Terra?",
    titulo: "Você não é um acidente",
    reflexao: "Você não é um acaso: Deus planejou cada detalhe seu antes mesmo de você nascer.",
    versiculo: "Assim diz o Senhor que te criou e te formou desde o ventre.",
    referencia: "Isaías 44.2",
    pergunta: "Sabendo que Deus me criou de forma única e intencional, que áreas da minha vida eu preciso parar de criticar e começar a agradecer?"
  },
  {
    dia: 3, secao: "Para que estou aqui na Terra?",
    titulo: "O que guia a sua vida?",
    reflexao: "Viver guiado pelo propósito de Deus traz sentido, simplicidade, foco e paz; viver sem propósito é vagar sem direção.",
    versiculo: "Muitos propósitos há no coração do homem, porém o desígnio do Senhor permanecerá.",
    referencia: "Provérbios 19.21",
    pergunta: "O que eu gostaria que fosse a força que guia a minha vida — e o que de fato tem me guiado até hoje?"
  },
  {
    dia: 4, secao: "Para que estou aqui na Terra?",
    titulo: "Fomos feitos para viver eternamente",
    reflexao: "Esta vida não é tudo: você foi feito para a eternidade, e isso muda a forma de viver o hoje.",
    versiculo: "Tudo fez formoso em seu tempo; também pôs a eternidade no coração do homem.",
    referencia: "Eclesiastes 3.11",
    pergunta: "Já que fui feito para viver para sempre, o que eu deveria parar de fazer — e o que deveria começar a fazer — hoje?"
  },
  {
    dia: 5, secao: "Para que estou aqui na Terra?",
    titulo: "Vendo a vida da perspectiva de Deus",
    reflexao: "A vida na terra é uma prova, uma responsabilidade confiada por Deus e um preparo para a eternidade.",
    versiculo: "Que é a vossa vida? É um vapor que aparece por um pouco e depois se desvanece.",
    referencia: "Tiago 4.14",
    pergunta: "Que situação recente eu agora percebo que era um teste de Deus? Quais são as maiores responsabilidades que ele confiou a mim?"
  },
  {
    dia: 6, secao: "Para que estou aqui na Terra?",
    titulo: "A vida é uma missão temporária",
    reflexao: "Você é um peregrino: a terra não é o seu lar definitivo, então não se apegue demais a ela.",
    versiculo: "Sou peregrino na terra; não escondas de mim os teus mandamentos.",
    referencia: "Salmos 119.19",
    pergunta: "Como o fato de a terra não ser o meu lar definitivo deveria mudar a forma como estou vivendo agora?"
  },
  {
    dia: 7, secao: "Para que estou aqui na Terra?",
    titulo: "A razão de tudo",
    reflexao: "Tudo existe para a glória de Deus — inclusive você; viver para essa glória é o maior propósito da vida.",
    versiculo: "Porque dele, e por ele, e para ele são todas as coisas; glória, pois, a ele eternamente.",
    referencia: "Romanos 11.36",
    pergunta: "Em que parte da minha rotina diária eu posso me tornar mais consciente da glória de Deus?"
  },

  // ── Propósito 1: Você foi planejado para agradar a Deus (dias 8–14) ──
  {
    dia: 8, secao: "Propósito 1 · Planejado para agradar a Deus",
    titulo: "Planejados para agradar a Deus",
    reflexao: "Você foi planejado para alegrar o coração de Deus: adorar não é só música, é toda a vida vivida para ele.",
    versiculo: "Porque o Senhor agrada-se do seu povo.",
    referencia: "Salmos 149.4",
    pergunta: "Que atividade comum do meu dia eu posso começar a fazer como se a fizesse para Deus?"
  },
  {
    dia: 9, secao: "Propósito 1 · Planejado para agradar a Deus",
    titulo: "O que faz Deus sorrir?",
    reflexao: "Deus sorri quando o amamos, confiamos nele, obedecemos, o louvamos e usamos o que ele nos deu.",
    versiculo: "O Senhor agrada-se dos que o temem e dos que esperam na sua misericórdia.",
    referencia: "Salmos 147.11",
    pergunta: "Já que Deus sabe o que é melhor para mim, em que área da minha vida eu preciso confiar mais nele?"
  },
  {
    dia: 10, secao: "Propósito 1 · Planejado para agradar a Deus",
    titulo: "O coração da adoração",
    reflexao: "O coração da adoração é a entrega: render-se a Deus por completo, sem reservas.",
    versiculo: "Apresentai-vos a Deus, como vivos dentre os mortos.",
    referencia: "Romanos 6.13",
    pergunta: "Que área da minha vida eu ainda estou segurando e preciso entregar a Deus?"
  },
  {
    dia: 11, secao: "Propósito 1 · Planejado para agradar a Deus",
    titulo: "Tornando-se o melhor amigo de Deus",
    reflexao: "Deus deseja mais do que a sua religião: ele quer a sua amizade, uma conversa constante ao longo do dia.",
    versiculo: "O segredo do Senhor é para os que o temem; e ele lhes fará saber a sua aliança.",
    referencia: "Salmos 25.14",
    pergunta: "O que posso fazer, na prática, para me lembrar de que Deus está comigo em todos os momentos do dia?"
  },
  {
    dia: 12, secao: "Propósito 1 · Planejado para agradar a Deus",
    titulo: "Desenvolvendo sua amizade com Deus",
    reflexao: "A amizade com Deus se aprofunda com honestidade, obediência e o desejo sincero de conhecê-lo mais.",
    versiculo: "Chegai-vos a Deus, e ele se chegará a vós.",
    referencia: "Tiago 4.8",
    pergunta: "Que escolhas práticas eu vou fazer hoje para me aproximar mais de Deus?"
  },
  {
    dia: 13, secao: "Propósito 1 · Planejado para agradar a Deus",
    titulo: "A adoração que agrada a Deus",
    reflexao: "Deus não busca uma adoração perfeita, e sim um coração sincero, que o ama por inteiro.",
    versiculo: "Amarás, pois, ao Senhor, teu Deus, de todo o teu coração, de toda a tua alma, de todo o teu entendimento e de todas as tuas forças.",
    referencia: "Marcos 12.30",
    pergunta: "O que agrada mais a Deus neste momento: a minha adoração pública ou a minha vida particular? Por quê?"
  },
  {
    dia: 14, secao: "Propósito 1 · Planejado para agradar a Deus",
    titulo: "Quando Deus parece distante",
    reflexao: "A fé verdadeira continua confiando e adorando mesmo quando Deus parece em silêncio.",
    versiculo: "Não te deixarei, nem te desampararei.",
    referencia: "Hebreus 13.5",
    pergunta: "Como posso manter os olhos fixos em Deus e continuar adorando, mesmo quando ele parece distante?"
  },

  // ── Propósito 2: Você foi formado para a família de Deus (dias 15–21) ──
  {
    dia: 15, secao: "Propósito 2 · Formado para a família de Deus",
    titulo: "Formados para a família de Deus",
    reflexao: "Você foi formado para pertencer à família de Deus: a fé cristã não é uma jornada solitária.",
    versiculo: "E nos predestinou para filhos de adoção por Jesus Cristo, para si mesmo, segundo o beneplácito de sua vontade.",
    referencia: "Efésios 1.5",
    pergunta: "Como eu tenho tratado a família de Deus? O que posso fazer para me envolver de verdade com ela?"
  },
  {
    dia: 16, secao: "Propósito 2 · Formado para a família de Deus",
    titulo: "O que importa mais",
    reflexao: "No fim da vida, o que fica não é o que você conquistou, mas o quanto você amou.",
    versiculo: "Porque toda a lei se cumpre numa só palavra, nesta: Amarás o teu próximo como a ti mesmo.",
    referencia: "Gálatas 5.14",
    pergunta: "Sendo honesto: os relacionamentos são a minha prioridade? Como posso mostrar que amar é a melhor forma de usar a vida?"
  },
  {
    dia: 17, secao: "Propósito 2 · Formado para a família de Deus",
    titulo: "Um lugar ao qual pertencer",
    reflexao: "A igreja não é um lugar aonde se vai: é uma família à qual se pertence.",
    versiculo: "Já não sois estrangeiros, nem forasteiros, mas concidadãos dos santos e da família de Deus.",
    referencia: "Efésios 2.19",
    pergunta: "O meu envolvimento na minha igreja local mostra que eu amo e me comprometo com a família de Deus?"
  },
  {
    dia: 18, secao: "Propósito 2 · Formado para a família de Deus",
    titulo: "Vivendo a vida em comunhão",
    reflexao: "A vida cristã de verdade acontece na partilha: comunhão exige autenticidade, não aparência.",
    versiculo: "Levai as cargas uns dos outros e assim cumprireis a lei de Cristo.",
    referencia: "Gálatas 6.2",
    pergunta: "Com quem eu posso ser totalmente sincero? Que passo darei para cultivar uma comunhão verdadeira?"
  },
  {
    dia: 19, secao: "Propósito 2 · Formado para a família de Deus",
    titulo: "Cultivando a vida em comunidade",
    reflexao: "Comunidade se cultiva com honestidade, humildade, cortesia, confidencialidade e presença constante.",
    versiculo: "Conhecemos o amor nisto: que ele deu a sua vida por nós, e nós devemos dar a vida pelos irmãos.",
    referencia: "1 João 3.16",
    pergunta: "O que eu posso fazer nesta semana para cultivar mais comunhão com meus irmãos?"
  },
  {
    dia: 20, secao: "Propósito 2 · Formado para a família de Deus",
    titulo: "Restaurando a comunhão quebrada",
    reflexao: "Relacionamentos sempre valem a pena ser restaurados: tome a iniciativa e seja o pacificador.",
    versiculo: "Se for possível, quanto estiver em vós, tende paz com todos os homens.",
    referencia: "Romanos 12.18",
    pergunta: "Com quem eu preciso restaurar um relacionamento quebrado? Que passo vou dar hoje?"
  },
  {
    dia: 21, secao: "Propósito 2 · Formado para a família de Deus",
    titulo: "Protegendo sua igreja",
    reflexao: "Proteger a unidade da igreja é responsabilidade de cada um de nós — inclusive sua.",
    versiculo: "Procurando guardar a unidade do Espírito pelo vínculo da paz.",
    referencia: "Efésios 4.3",
    pergunta: "O que eu, pessoalmente, estou fazendo para proteger e promover a unidade da minha igreja?"
  },

  // ── Propósito 3: Você foi criado para se tornar semelhante a Cristo (dias 22–28) ──
  {
    dia: 22, secao: "Propósito 3 · Criado para ser semelhante a Cristo",
    titulo: "Criados para nos tornarmos semelhantes a Cristo",
    reflexao: "O grande propósito de Deus para a sua vida é formar em você o caráter de Cristo.",
    versiculo: "Somos transformados de glória em glória, na mesma imagem, como pelo Espírito do Senhor.",
    referencia: "2 Coríntios 3.18",
    pergunta: "Em que área da minha vida eu preciso pedir ao Espírito de Deus poder para me tornar mais parecido com Cristo?"
  },
  {
    dia: 23, secao: "Propósito 3 · Criado para ser semelhante a Cristo",
    titulo: "Como crescemos",
    reflexao: "Crescimento espiritual não é automático: Deus faz a obra, mas espera a sua decisão e cooperação.",
    versiculo: "Transformai-vos pela renovação do vosso entendimento.",
    referencia: "Romanos 12.2",
    pergunta: "Em que área do meu crescimento espiritual eu tenho sido passivo e preciso tomar uma decisão?"
  },
  {
    dia: 24, secao: "Propósito 3 · Criado para ser semelhante a Cristo",
    titulo: "Transformados pela verdade",
    reflexao: "A Palavra de Deus é o alimento que renova a mente e transforma a vida — receba-a, reflita nela e pratique-a.",
    versiculo: "Nem só de pão viverá o homem, mas de toda palavra que sai da boca de Deus.",
    referencia: "Mateus 4.4",
    pergunta: "O que a leitura da Bíblia já mudou em mim — e que hábito diário com a Palavra eu vou assumir?"
  },
  {
    dia: 25, secao: "Propósito 3 · Criado para ser semelhante a Cristo",
    titulo: "Transformados pelos problemas",
    reflexao: "Deus usa até os problemas para desenvolver em você o caráter de Cristo: nada é desperdiçado.",
    versiculo: "Sabemos que todas as coisas contribuem juntamente para o bem daqueles que amam a Deus.",
    referencia: "Romanos 8.28",
    pergunta: "Que problema na minha vida agora pode ser Deus me moldando? O que ele quer me ensinar por meio dele?"
  },
  {
    dia: 26, secao: "Propósito 3 · Criado para ser semelhante a Cristo",
    titulo: "Crescendo por meio da tentação",
    reflexao: "Toda tentação é também uma oportunidade: cada vez que você escolhe o bem, o caráter de Cristo cresce em você.",
    versiculo: "Deus é fiel e não vos deixará tentar acima do que podeis; antes, com a tentação dará também o escape.",
    referencia: "1 Coríntios 10.13",
    pergunta: "Que qualidade do caráter de Cristo pode estar sendo desenvolvida em mim por meio da tentação que mais enfrento?"
  },
  {
    dia: 27, secao: "Propósito 3 · Criado para ser semelhante a Cristo",
    titulo: "Derrotando a tentação",
    reflexao: "A tentação se vence mudando o foco, fugindo das situações de risco e andando acompanhado.",
    versiculo: "Sujeitai-vos, pois, a Deus; resisti ao diabo, e ele fugirá de vós.",
    referencia: "Tiago 4.7",
    pergunta: "A quem eu posso pedir para ser meu parceiro de oração e me ajudar a vencer uma tentação recorrente?"
  },
  {
    dia: 28, secao: "Propósito 3 · Criado para ser semelhante a Cristo",
    titulo: "Leva tempo",
    reflexao: "Não há atalho para a maturidade: crescimento leva tempo, e Deus não tem pressa — ele completa o que começou.",
    versiculo: "Aquele que em vós começou a boa obra a aperfeiçoará até ao Dia de Jesus Cristo.",
    referencia: "Filipenses 1.6",
    pergunta: "Em que área do meu crescimento eu preciso ser mais paciente e persistente?"
  },

  // ── Propósito 4: Você foi moldado para servir a Deus (dias 29–35) ──
  {
    dia: 29, secao: "Propósito 4 · Moldado para servir a Deus",
    titulo: "Aceitando sua missão",
    reflexao: "Você foi colocado na terra para contribuir: servir a Deus servindo as pessoas não é opcional.",
    versiculo: "Somos feitura sua, criados em Cristo Jesus para as boas obras, as quais Deus preparou para que andássemos nelas.",
    referencia: "Efésios 2.10",
    pergunta: "O que está me impedindo de aceitar o chamado de Deus para servir? Que desculpas eu tenho dado?"
  },
  {
    dia: 30, secao: "Propósito 4 · Moldado para servir a Deus",
    titulo: "Moldados para servir a Deus",
    reflexao: "Deus moldou você de um jeito único — dons, coração, habilidades, personalidade e experiências — para um serviço que só você pode fazer.",
    versiculo: "Cada um administre aos outros o dom como o recebeu, como bons despenseiros da multiforme graça de Deus.",
    referencia: "1 Pedro 4.10",
    pergunta: "De que maneiras eu consigo me ver servindo outras pessoas com alegria e paixão?"
  },
  {
    dia: 31, secao: "Propósito 4 · Moldado para servir a Deus",
    titulo: "Entendendo sua forma",
    reflexao: "Seus dons, paixões, habilidades, personalidade e experiências — inclusive as dolorosas — apontam para o seu ministério.",
    versiculo: "Eu te louvarei, porque de um modo terrível e tão maravilhoso fui formado; maravilhosas são as tuas obras.",
    referencia: "Salmos 139.14",
    pergunta: "Que experiências da minha vida — inclusive as difíceis — Deus pode usar para ajudar outras pessoas?"
  },
  {
    dia: 32, secao: "Propósito 4 · Moldado para servir a Deus",
    titulo: "Usando o que Deus lhe deu",
    reflexao: "Descubra, desenvolva e use o que Deus lhe deu: ninguém pode cumprir o seu papel por você.",
    versiculo: "Prove cada um a sua própria obra e terá glória só em si mesmo e não noutro.",
    referencia: "Gálatas 6.4",
    pergunta: "Que dom ou habilidade que Deus me deu eu ainda não estou usando para servir?"
  },
  {
    dia: 33, secao: "Propósito 4 · Moldado para servir a Deus",
    titulo: "Como agem os verdadeiros servos",
    reflexao: "Servos de verdade servem com disponibilidade, atenção, fidelidade e discrição, aproveitando cada oportunidade.",
    versiculo: "Qualquer que entre vós quiser ser grande será vosso serviçal.",
    referencia: "Marcos 10.43",
    pergunta: "As pessoas me veem como alguém disponível para servir? Que oportunidade de servir eu tenho adiado?"
  },
  {
    dia: 34, secao: "Propósito 4 · Moldado para servir a Deus",
    titulo: "Pensando como um servo",
    reflexao: "Servir começa na mente: pensar mais nos outros do que em si mesmo é a verdadeira humildade.",
    versiculo: "De sorte que haja em vós o mesmo sentimento que houve também em Cristo Jesus.",
    referencia: "Filipenses 2.5",
    pergunta: "Eu costumo pensar mais em servir ou em ser servido? Como posso mudar isso a partir de hoje?"
  },
  {
    dia: 35, secao: "Propósito 4 · Moldado para servir a Deus",
    titulo: "O poder de Deus em sua fraqueza",
    reflexao: "Deus prefere usar pessoas fracas: a sua fraqueza é o palco onde o poder dele aparece.",
    versiculo: "A minha graça te basta, porque o meu poder se aperfeiçoa na fraqueza.",
    referencia: "2 Coríntios 12.9",
    pergunta: "Estou limitando o poder de Deus ao tentar esconder minhas fraquezas? Qual delas eu preciso entregar a ele?"
  },

  // ── Propósito 5: Você foi feito para uma missão (dias 36–40) ──
  {
    dia: 36, secao: "Propósito 5 · Feito para uma missão",
    titulo: "Feitos para uma missão",
    reflexao: "Deus chama você para uma missão que vai além da sua própria vida: apresentar Cristo às pessoas.",
    versiculo: "Assim como o Pai me enviou, também eu vos envio a vós.",
    referencia: "João 20.21",
    pergunta: "Que medos têm me impedido de compartilhar as boas-novas? Quem Deus colocou perto de mim para ouvi-las?"
  },
  {
    dia: 37, secao: "Propósito 5 · Feito para uma missão",
    titulo: "Compartilhando a mensagem de sua vida",
    reflexao: "Sua história — seu testemunho, suas lições e suas paixões — é uma mensagem que Deus quer usar para alcançar outros.",
    versiculo: "Estai sempre preparados para responder a todo aquele que vos pedir a razão da esperança que há em vós.",
    referencia: "1 Pedro 3.15",
    pergunta: "Ao refletir sobre a minha história, quem Deus pode querer alcançar por meio do meu testemunho?"
  },
  {
    dia: 38, secao: "Propósito 5 · Feito para uma missão",
    titulo: "Tornando-se um cristão de classe mundial",
    reflexao: "Pense como Deus pensa: enxergue o mundo inteiro, não apenas o seu pedaço dele.",
    versiculo: "Ide, portanto, e fazei discípulos de todas as nações.",
    referencia: "Mateus 28.19",
    pergunta: "Que passo eu posso dar para participar da missão global de Deus — orar, contribuir ou ir?"
  },
  {
    dia: 39, secao: "Propósito 5 · Feito para uma missão",
    titulo: "Equilibrando sua vida",
    reflexao: "Uma vida com propósito mantém os cinco propósitos em equilíbrio: adoração, comunhão, discipulado, ministério e missão.",
    versiculo: "Andai prudentemente, não como néscios, mas como sábios, remindo o tempo.",
    referencia: "Efésios 5.15-16",
    pergunta: "Qual dos cinco propósitos mais precisa da minha atenção neste momento? O que farei a respeito?"
  },
  {
    dia: 40, secao: "Propósito 5 · Feito para uma missão",
    titulo: "Vivendo com propósito",
    reflexao: "Viver com propósito é viver para aquilo que Deus criou você para ser e fazer — a partir de hoje e todos os dias.",
    versiculo: "Davi, na sua geração, tendo servido conforme a vontade de Deus, adormeceu.",
    referencia: "Atos 13.36",
    pergunta: "Qual será a minha resposta à pergunta mais importante da vida: para que estou aqui na Terra?"
  },
];
