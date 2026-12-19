import {
  AppNotification,
  Course,
  DailyReflection,
  DigitalBook,
  StudentFreeNote,
  StudentProgressState,
  StudentRecord,
  TccExerciseTemplate,
  TccJournalEntry,
  UserSession,
} from '../types';

export const MOCK_STUDENT_USER: UserSession = {
  id: 'aluna-mariana-01',
  name: 'Mariana Costa',
  firstName: 'Mariana',
  role: 'student',
  avatarUrl:
    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=240&q=80',
  joinedAt: 'Outubro de 2026',
  bio: 'Em processo gentil de autoconhecimento, fortalecimento da autoestima e construção de limites seguros.',
  planType: 'Vitalício',
  expiresAtLabel: 'Acesso Vitalício',
  accessCode: 'ALMA-2026',
};

export const MOCK_ADMIN_USER: UserSession = {
  id: 'admin-fernanda-01',
  name: 'Dra. Fernanda Machado',
  firstName: 'Fernanda',
  role: 'admin',
  avatarUrl:
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=240&q=80',
  joinedAt: 'Fundadora • Psicóloga TCC',
  bio: 'Psicóloga clínica especialista em Terapia Cognitivo-Comportamental (TCC) voltada ao acolhimento de mulheres.',
};

export const INITIAL_COURSES: Course[] = [
  {
    id: 'curso-traumas',
    title: 'Superando Traumas e Feridas Emocionais',
    subtitle: 'Um caminho seguro pela TCC para ressignificar memórias da infância e vínculos difíceis',
    category: 'Traumas & Cura',
    instructor: 'Dra. Fernanda Machado',
    gentleBadge: 'No seu tempo: o Módulo 3 já está disponível',
    coverUrl:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=700&q=80',
    description:
      'Conduzido com delicadeza clínica e base sólida na Terapia Cognitivo-Comportamental, este curso ajuda você a compreender como experiências precoces moldaram suas crenças atuais — e como reconstruir um senso interno de segurança sem se apressar.',
    modules: [
      {
        id: 'mod-traumas-1',
        title: 'Módulo 1 — Compreendendo sua História sem Culpa',
        subtitle: 'Nomeando feridas emocionais com compaixão e clareza',
        lessons: [
          {
            id: 'aula-t1-1',
            title: 'Boas-vindas: este espaço é seguro para você',
            duration: '11 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary:
              'Como aproveitar as aulas respeitando seus limites emocionais, pausas necessárias e o ritmo do seu corpo.',
            gentleNote: 'Se algum tema despertar emoções intensas, pause, respire fundo e retome apenas quando sentir conforto.',
            materials: [
              {
                id: 'mat-t1-1',
                title: 'Guia de Ancoragem e Respiração Calmante',
                type: 'pdf',
                sizeLabel: '1.2 MB • PDF',
                description: 'Três técnicas rápidas de regulação emocional para usar antes ou depois das aulas.',
                contentPreview:
                  'Técnica 4-2-6: Inspire suavemente contando até 4, sustente por 2 segundos e solte o ar lentamente por 6 segundos. Observe três objetos ao seu redor que tragam sensação de presença e segurança no agora.',
              },
            ],
          },
          {
            id: 'aula-t1-2',
            title: 'O que aconteceu com você não define quem você é',
            duration: '18 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary:
              'Diferenciando responsabilidade adulta de culpas herdadas na infância ou em ambientes invalidantes.',
            materials: [
              {
                id: 'mat-t1-2',
                title: 'Folha de Reflexão: Separando Fatos de Culpas Antigas',
                type: 'worksheet',
                sizeLabel: '840 KB • Caderno',
                description: 'Exercício escrito para identificar frases internalizadas na infância.',
                contentPreview:
                  'Pergunta-guia: Se você olhasse hoje para a criança que você foi naquela situação, que palavras serenas e justas diria a ela?',
              },
            ],
          },
          {
            id: 'aula-t1-3',
            title: 'Como o trauma modela nossas crenças centrais na TCC',
            duration: '22 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary:
              'Entenda de forma acessível a tríade cognitiva: visão de si, do outro e do futuro quando passamos por dor prolongada.',
            materials: [],
          },
          {
            id: 'aula-t1-4',
            title: 'Reconhecendo mecanismos de sobrevivência que já cumpriram seu papel',
            duration: '16 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary:
              'Hipervigilância, agradar a todos e silêncio defensivo: agradecendo quem você precisou ser para sobreviver.',
            materials: [],
          },
        ],
      },
      {
        id: 'mod-traumas-2',
        title: 'Módulo 2 — Acolhendo Gatilhos e Memórias Difíceis',
        subtitle: 'Ferramentas práticas de regulação e presença',
        lessons: [
          {
            id: 'aula-t2-1',
            title: 'Identificando gatilhos emocionais no cotidiano',
            duration: '19 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary:
              'Por que pequenas situações atuais às vezes despertam dores antigas — e como perceber os sinais sutis.',
            materials: [],
          },
          {
            id: 'aula-t2-2',
            title: 'A janela de tolerância emocional na prática',
            duration: '17 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary:
              'Aprendendo a voltar ao eixo quando a ansiedade acelera ou quando o cansaço emocional paralisa.',
            materials: [],
          },
          {
            id: 'aula-t2-3',
            title: 'Dialogando com a criança ferida através da TCC compassiva',
            duration: '24 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary:
              'Exercício guiado de reescrita afetiva e validação das necessidades que não foram atendidas lá atrás.',
            materials: [],
          },
          {
            id: 'aula-t2-4',
            title: 'Desfazendo o hábito da autocrítica severa',
            duration: '15 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary:
              'Como substituir a voz punitiva interna por uma postura firme, realista e acolhedora consigo mesma.',
            materials: [],
          },
        ],
      },
      {
        id: 'mod-traumas-3',
        title: 'Módulo 3 — Reconstruindo a Autoestima',
        subtitle: 'Cultivando merecimento, dignidade e novos passos',
        lessons: [
          {
            id: 'aula-t3-1',
            title: 'Reconstruindo o senso de valor próprio após relações feridas',
            duration: '21 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary:
              'Nesta aula, trabalhamos como resgatar sua identidade para além dos rótulos que colocaram em você e construir evidências concretas do seu valor.',
            gentleNote: 'Você não precisa acreditar em frases mágicas; na TCC, construímos autoestima passo a passo, apoiadas na realidade e no autorrespeito.',
            materials: [
              {
                id: 'mat-t3-1',
                title: 'Caderno Prático: Inventário de Forças Silenciosas',
                type: 'pdf',
                sizeLabel: '1.5 MB • PDF',
                description: 'Roteiro estruturado para registrar qualidades, superações e valores pessoais.',
                contentPreview:
                  'Liste 3 momentos difíceis que você atravessou e identifique qual recurso interno (coragem, paciência, cuidado, busca por ajuda) esteve presente em você.',
              },
              {
                id: 'mat-t3-2',
                title: 'Mapa das Novas Crenças Saudáveis',
                type: 'worksheet',
                sizeLabel: '920 KB • Planilha TCC',
                description: 'Quadro comparativo entre crença antiga aprendida e nova crença realista.',
                contentPreview:
                  'Crença antiga: "Preciso aceitar tudo para não ser abandonada." -> Nova crença saudável: "Relações seguras respeitam minha voz e meus limites."',
              },
            ],
          },
          {
            id: 'aula-t3-2',
            title: 'Aprendendo a receber cuidado sem desconfiança ou culpa',
            duration: '16 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary:
              'Por que o afeto tranquilo pode parecer estranho para quem viveu em alerta — e como habituar-se à paz.',
            materials: [],
          },
          {
            id: 'aula-t3-3',
            title: 'Pequenos compromissos diários com o seu bem-estar',
            duration: '14 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary:
              'Microescolhas cotidianas que comunicam ao seu cérebro: "hoje eu cuido de mim".',
            materials: [],
          },
          {
            id: 'aula-t3-4',
            title: 'Carta de continuidade: honrando sua evolução no seu ritmo',
            duration: '13 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary:
              'Encerramento sereno do curso com plano pessoal de manutenção emocional.',
            materials: [],
          },
        ],
      },
    ],
  },
  {
    id: 'curso-autoestima-tcc',
    title: 'TCC Prática: Fortalecendo a Autoestima',
    subtitle: 'Reestruturação cognitiva aplicada à autocrítica, comparação e insegurança',
    category: 'Autoestima & TCC',
    instructor: 'Dra. Fernanda Machado',
    gentleBadge: 'No seu tempo: 10 aulas práticas e objetivas',
    coverUrl:
      'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=700&q=80',
    description:
      'Aprenda a identificar distorções cognitivas que corroem sua autoconfiança e utilize ferramentas clássicas e humanizadas da TCC para desenvolver uma relação mais justa e amorosa consigo.',
    modules: [
      {
        id: 'mod-auto-1',
        title: 'Módulo 1 — O Olhar da TCC sobre a Autocrítica',
        lessons: [
          {
            id: 'aula-a1-1',
            title: 'O que é autoestima realista (e por que não é perfeição)',
            duration: '14 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary: 'Desconstruindo a cobrança de estar sempre confiante para se respeitar.',
            materials: [],
          },
          {
            id: 'aula-a1-2',
            title: 'Pensamentos automáticos: ouvindo seu diálogo interno',
            duration: '18 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary: 'Como notar frases silenciosas de autodesvalorização no exato momento em que surgem.',
            materials: [],
          },
          {
            id: 'aula-a1-3',
            title: 'As 5 distorções cognitivas mais comuns em mulheres',
            duration: '20 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary: 'Leitura mental, filtro negativo, personalização, catastrofização e "deverias" rígidos.',
            materials: [],
          },
        ],
      },
      {
        id: 'mod-auto-2',
        title: 'Módulo 2 — Reestruturação Cognitiva e Autocompaixão',
        lessons: [
          {
            id: 'aula-a2-1',
            title: 'Questionamento socrático gentil: examinando evidências',
            duration: '19 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary: 'Perguntas práticas para tirar força de pensamentos injustos sobre sua capacidade.',
            materials: [],
          },
          {
            id: 'aula-a2-2',
            title: 'Lidando com a síndrome da impostora e a comparação',
            duration: '17 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary: 'Reconhecendo sua trajetória singular sem medir sua vida pela vitrine alheia.',
            materials: [],
          },
          {
            id: 'aula-a2-3',
            title: 'O erro como parte natural do aprendizado humano',
            duration: '15 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary: 'Saindo do perfeccionismo paralisante para a ação possível e suficiente.',
            materials: [],
          },
          {
            id: 'aula-a2-4',
            title: 'Construindo um cartão de enfrentamento compassivo',
            duration: '13 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary: 'Lembretes terapêuticos breves para ler em dias de vulnerabilidade.',
            materials: [],
          },
        ],
      },
      {
        id: 'mod-auto-3',
        title: 'Módulo 3 — Hábitos de Autorrespeito no Dia a Dia',
        lessons: [
          {
            id: 'aula-a3-1',
            title: 'Cuidando das suas necessidades básicas e emocionais',
            duration: '16 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary: 'Descanso, alimentação, pausas e escolhas alinhadas aos seus valores.',
            materials: [],
          },
          {
            id: 'aula-a3-2',
            title: 'Celebrando pequenas vitórias invisíveis',
            duration: '12 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary: 'Treinando o olhar para registrar avanços reais, mesmo sutis.',
            materials: [],
          },
          {
            id: 'aula-a3-3',
            title: 'Sustentando sua nova postura diante de críticas externas',
            duration: '18 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary: 'Como filtrar opiniões alheias sem perder seu centro.',
            materials: [],
          },
        ],
      },
    ],
  },
  {
    id: 'curso-voz-propria',
    title: 'Voz Própria: Superando a Insegurança e a Timidez',
    subtitle: 'Exposição gradual e habilidades sociais sem violentar sua sensibilidade',
    category: 'Timidez & Voz',
    instructor: 'Dra. Fernanda Machado',
    gentleBadge: 'Respeitando seu jeito tranquilo de ser',
    coverUrl:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&q=80',
    description:
      'Ser introvertida ou sensível não é um defeito. Este curso ajuda você a superar o medo paralisante do julgamento, expressar opiniões com serenidade e ocupar seu lugar em conversas, trabalho e relações.',
    modules: [
      {
        id: 'mod-voz-1',
        title: 'Módulo 1 — Desmistificando o Medo do Julgamento',
        lessons: [
          {
            id: 'aula-v1-1',
            title: 'Timidez, introversão e ansiedade social: qual a diferença?',
            duration: '15 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary: 'Acolhendo seu temperamento enquanto libertamos você do medo excessivo.',
            materials: [],
          },
          {
            id: 'aula-v1-2',
            title: 'O efeito holofote: será que todos estão nos julgando?',
            duration: '17 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary: 'Experimentos simples da TCC que reduzem o peso do olhar alheio.',
            materials: [],
          },
          {
            id: 'aula-v1-3',
            title: 'Por que evitar falar alivia agora, mas aumenta o medo depois',
            duration: '16 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary: 'Entendendo o ciclo da esquiva com gentileza e estratégia.',
            materials: [],
          },
          {
            id: 'aula-v1-4',
            title: 'Acolhendo sintomas físicos (voz trêmula, rosto quente)',
            duration: '14 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary: 'Como parar de lutar contra o corpo em momentos sociais.',
            materials: [],
          },
        ],
      },
      {
        id: 'mod-voz-2',
        title: 'Módulo 2 — Expressão Autêntica e Presença Segura',
        lessons: [
          {
            id: 'aula-v2-1',
            title: 'Montando sua escada de exposição gentil',
            duration: '20 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary: 'Do passo mais simples ao mais significativo, sempre no seu ritmo.',
            materials: [],
          },
          {
            id: 'aula-v2-2',
            title: 'Comunicação assertiva: dizer o que pensa sem agressividade',
            duration: '19 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary: 'Estruturas práticas de fala para pedir, discordar e posicionar-se.',
            materials: [],
          },
          {
            id: 'aula-v2-3',
            title: 'Sustentando o "não" sem longas justificativas',
            duration: '15 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary: 'Frases breves, educadas e firmes para proteger sua energia.',
            materials: [],
          },
          {
            id: 'aula-v2-4',
            title: 'Ocupando seu espaço com autenticidade',
            duration: '13 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary: 'Reconhecendo o valor único da sua escuta e da sua palavra.',
            materials: [],
          },
        ],
      },
    ],
  },
  {
    id: 'curso-limites-vinculos',
    title: 'Recomeçar em Segurança: Limites e Autonomia',
    subtitle: 'Fortalecimento emocional para mulheres que atravessaram relações abusivas',
    category: 'Limites & Vínculos',
    instructor: 'Dra. Fernanda Machado',
    gentleBadge: 'Acolhimento sigiloso e estruturado',
    coverUrl:
      'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=700&q=80',
    description:
      'Um percurso cuidadoso para restaurar sua percepção da realidade, superar a confusão emocional causada por manipulação ou violência doméstica e reconstruir sua autonomia afetiva.',
    modules: [
      {
        id: 'mod-lim-1',
        title: 'Módulo 1 — Restaurando a Confiança na Própria Percepção',
        lessons: [
          {
            id: 'aula-l1-1',
            title: 'Compreendendo a invalidação emocional e o gaslighting',
            duration: '21 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary: 'Por que você passou a duvidar do que sentia — e como retomar sua clareza.',
            materials: [],
          },
          {
            id: 'aula-l1-2',
            title: 'Desfazendo a culpa por ter permanecido ou demorado a sair',
            duration: '19 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary: 'Como funciona o vínculo traumático sob a ótica psicológica.',
            materials: [],
          },
          {
            id: 'aula-l1-3',
            title: 'Rede de apoio e plano pessoal de proteção emocional',
            duration: '16 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary: 'Identificando pessoas, canais e acordos que sustentam sua segurança.',
            materials: [],
          },
        ],
      },
      {
        id: 'mod-lim-2',
        title: 'Módulo 2 — Limites Claros e Vínculos Saudáveis',
        lessons: [
          {
            id: 'aula-l2-1',
            title: 'Sinais verdes e sinais de alerta nas relações',
            duration: '18 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary: 'O que esperar de vínculos baseados em respeito mútuo e constância.',
            materials: [],
          },
          {
            id: 'aula-l2-2',
            title: 'Lidando com a saudade ambivalente nos dias difíceis',
            duration: '17 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary: 'Técnica do registro completo da realidade para não idealizar o passado.',
            materials: [],
          },
          {
            id: 'aula-l2-3',
            title: 'Reconstruindo projetos, rotina e autonomia pessoal',
            duration: '20 min',
            videoUrl: 'https://www.youtube.com/embed/inpok4MKVLM',
            summary: 'Voltar a sonhar em voz alta e tomar pequenas decisões por si mesma.',
            materials: [],
          },
        ],
      },
    ],
  },
];

export const INITIAL_BOOKS: DigitalBook[] = [
  {
    id: 'livro-caminho-recomeco',
    title: 'O Caminho do Recomeço — Guia de TCC',
    subtitle: 'Passos gentis para reorganizar pensamentos, acolher emoções e retomar sua vida',
    author: 'Dra. Fernanda Machado',
    pages: 128,
    category: 'Guia Prático • TCC',
    coverTheme: 'river-path',
    fileUrl: '#leitura-interna-pdf',
    synopsis:
      'Um livro-companheiro escrito em linguagem calorosa e acessível. Reúne os fundamentos da Terapia Cognitivo-Comportamental para mulheres que desejam compreender seus padrões emocionais e construir um recomeço sólido, sem pressa e sem julgamentos.',
    chapters: [
      {
        id: 'cap-cr-1',
        title: 'Capítulo 1 • Todo recomeço começa por um lugar seguro',
        readingTime: '6 min de leitura',
        paragraphs: [
          'Recomeçar raramente acontece em linha reta. Muitas mulheres chegam ao consultório acreditando que deveriam "virar a página" de um dia para o outro, como se a dor vivida na infância ou em uma relação ferida pudesse simplesmente desaparecer por força de vontade.',
          'Na Terapia Cognitivo-Comportamental humanizada, partimos de outra premissa: antes de mudar qualquer pensamento, precisamos oferecer segurança à mulher que sentiu tudo aquilo. Seu sistema emocional aprendeu a se proteger da maneira que era possível na época.',
          'Quando olhamos para nossa história sem o chicote da culpa, abrimos espaço para a verdadeira transformação. Você não está atrasada. Cada pausa, cada respiração consciente e cada limite que você começa a enxergar já fazem parte da travessia.',
          'Ao longo destas páginas, caminharemos juntas por três pilares: reconhecer o que você sente com honestidade, examinar com gentileza as histórias que a dor contou sobre o seu valor e experimentar novas escolhas no seu cotidiano.',
        ],
        reflectionPrompt:
          'O que significaria, apenas no dia de hoje, tratar o seu processo com a mesma paciência que você ofereceria a uma grande amiga?',
      },
      {
        id: 'cap-cr-2',
        title: 'Capítulo 2 • Pensamentos não são sentenças',
        readingTime: '7 min de leitura',
        paragraphs: [
          'Quando atravessamos ambientes críticos, imprevisíveis ou abusivos, nossa mente registra frases rápidas de alerta: "É melhor ficar quieta", "Se algo deu errado, a culpa é minha", "Ninguém vai me compreender". Na TCC, chamamos essas frases de pensamentos automáticos.',
          'Eles surgem rápido e parecem verdades absolutas — mas são apenas hipóteses antigas tentando evitar nova dor. Um pensamento não é um fato, nem uma sentença sobre quem você é.',
          'O convite não é forçar um pensamento cor-de-rosa, e sim fazer perguntas serenas: "Quais são as evidências reais disso hoje?", "Estou me julgando por algo que não estava sob meu controle?", "Qual seria uma forma mais justa e equilibrada de enxergar essa situação?".',
        ],
        reflectionPrompt:
          'Qual frase automática costuma aparecer quando você se sente insegura — e que resposta justa sua versão adulta pode oferecer a ela hoje?',
      },
      {
        id: 'cap-cr-3',
        title: 'Capítulo 3 • Pequenos gestos de autorrespeito diário',
        readingTime: '5 min de leitura',
        paragraphs: [
          'A autoestima duradoura não nasce diante do espelho repetindo elogios nos quais ainda não conseguimos acreditar. Ela nasce quando cumprimos pequenos acordos conosco: respeitar o cansaço, encerrar uma conversa desrespeitosa, pedir ajuda, reservar quinze minutos de silêncio.',
          'Cada pequena ação coerente com sua dignidade envia uma mensagem concreta à sua mente: "Minha vida importa. Meu bem-estar merece lugar".',
        ],
        reflectionPrompt:
          'Qual pequeno acordo possível você deseja honrar consigo mesma ainda nesta semana?',
      },
    ],
  },
  {
    id: 'livro-florescer-na-dor',
    title: 'Florescer na Dor — Superando o Passado',
    subtitle: 'Reflexões clínicas e acolhedoras sobre trauma infantil, perdão próprio e liberdade',
    author: 'Dra. Fernanda Machado',
    pages: 154,
    category: 'Cura Emocional',
    coverTheme: 'botanical-bloom',
    fileUrl: '#leitura-interna-pdf',
    synopsis:
      'Dedicado às mulheres que carregam marcas silenciosas do passado familiar ou afetivo. Uma leitura delicada sobre como parar de carregar pesos que nunca pertenceram a você e permitir que novas raízes cresçam.',
    chapters: [
      {
        id: 'cap-fd-1',
        title: 'Capítulo 1 • As marcas invisíveis do que faltou',
        readingTime: '6 min de leitura',
        paragraphs: [
          'Nem todo trauma vem apenas do que aconteceu em excesso; muitas feridas profundas nascem daquilo que faltou: faltou escuta, faltou proteção, faltou alguém que dissesse que você podia ser criança sem precisar cuidar dos adultos ao redor.',
          'Reconhecer essa falta não é vitimismo — é honestidade terapêutica. Só conseguimos cuidar de uma ferida quando paramos de fingir que ela não doeu.',
          'Hoje, como mulher adulta, você possui recursos que aquela menina ainda não tinha. Você pode escolher quem entra na sua intimidade, pode buscar apoio seguro e pode oferecer a si mesma o acolhimento que antes não esteve disponível.',
        ],
        reflectionPrompt:
          'De qual palavra de validação ou proteção você mais sentiu falta lá atrás — e como pode oferecê-la a si mesma agora?',
      },
      {
        id: 'cap-fd-2',
        title: 'Capítulo 2 • Autoperdão: soltando a cobrança de ter sabido antes',
        readingTime: '6 min de leitura',
        paragraphs: [
          'Uma das dores mais frequentes entre minhas alunas é a frase: "Como eu permiti aquilo por tanto tempo?". Mas nós só conseguimos agir com a consciência e as ferramentas que tínhamos naquele momento.',
          'Julgar a mulher do passado com a maturidade que você conquistou hoje é injusto com a sua própria caminhada. Você fez o possível enquanto aprendia a enxergar. E agora que enxerga, está escolhendo diferente.',
        ],
        reflectionPrompt:
          'Escreva mentalmente uma frase de trégua e respeito pela mulher que você foi até chegar aqui.',
      },
    ],
  },
  {
    id: 'livro-voz-que-habita',
    title: 'A Voz que Habita em Mim',
    subtitle: 'Guia gentil para vencer a timidez, expressar desejos e posicionar-se sem culpa',
    author: 'Dra. Fernanda Machado',
    pages: 112,
    category: 'Timidez & Assertividade',
    coverTheme: 'sun-arch',
    fileUrl: '#leitura-interna-pdf',
    synopsis:
      'Para mulheres que muitas vezes engoliram as próprias palavras por receio de desagradar ou parecerem inadequadas. Aprenda diálogos práticos de comunicação assertiva que preservam sua doçura e sua firmeza.',
    chapters: [
      {
        id: 'cap-vh-1',
        title: 'Capítulo 1 • Silêncio escolhido versus silêncio por medo',
        readingTime: '5 min de leitura',
        paragraphs: [
          'Há uma grande beleza em ser uma mulher observadora, serena e cuidadosa com as palavras. O problema nunca foi a sua delicadeza — o sofrimento começa quando o silêncio deixa de ser escolha e vira prisão construída pelo medo de desagradar.',
          'Ter voz própria não exige falar alto nem endurecer o coração. Firmeza e gentileza podem caminhar de mãos dadas na mesma frase.',
        ],
        reflectionPrompt:
          'Em qual relação ou ambiente você sente vontade de expressar sua opinião com mais tranquilidade?',
      },
    ],
  },
  {
    id: 'livro-limites-que-curam',
    title: 'Limites que Curam — Guia de Autoproteção',
    subtitle: 'Como identificar relações saudáveis, dizer não com serenidade e preservar sua paz',
    author: 'Dra. Fernanda Machado',
    pages: 96,
    category: 'Limites & Vínculos',
    coverTheme: 'lotus-sanctuary',
    fileUrl: '#leitura-interna-pdf',
    synopsis:
      'Um manual direto e acolhedor com exemplos reais de frases, acordos e reflexões de TCC para mulheres que estão aprendendo a colocar limites sem carregar culpa.',
    chapters: [
      {
        id: 'cap-lc-1',
        title: 'Capítulo 1 • Limite não é muro, é porta com maçaneta por dentro',
        readingTime: '6 min de leitura',
        paragraphs: [
          'Muitas mulheres aprenderam desde cedo que ser boa significava estar sempre disponível, perdoar sem reparação e colocar as próprias dores em último lugar.',
          'Colocar limites não é afastar o amor; é ensinar às pessoas como o respeito funciona na sua vida. Quem ama de forma saudável agradece a clareza dos seus limites.',
        ],
        reflectionPrompt:
          'Qual limite simples traria alívio imediato para a sua rotina se fosse comunicado com calma?',
      },
    ],
  },
];

export const TCC_EXERCISES: TccExerciseTemplate[] = [
  {
    id: 'ex-rpd-acolhedor',
    title: 'Registro de Pensamentos (RPD Acolhedor)',
    subtitle: 'Observe um momento difícil, acolha a emoção e construa um olhar mais justo',
    category: 'Reestruturação Cognitiva',
    estimatedTime: '5 a 8 min',
    introduction:
      'O Registro de Pensamentos é uma das ferramentas mais valiosas da TCC. Aqui, adaptamos o modelo clínico para que você investigue seus pensamentos sem se julgar — como uma conversa honesta e cuidadosa no papel.',
    tccPrinciple: 'Situação -> Emoção -> Pensamento Automático -> Resposta Compassiva e Realista',
    fields: [
      {
        id: 'situacao',
        label: '1. O que aconteceu? (Apenas os fatos, sem julgamento)',
        placeholder: 'Ex.: Recebi uma mensagem curta no trabalho e pensei que fiz tudo errado...',
        multiline: true,
      },
      {
        id: 'emocao',
        label: '2. O que você sentiu no coração e no corpo?',
        placeholder: 'Ex.: Aperto no peito, insegurança, medo de decepcionar...',
      },
      {
        id: 'pensamentoAutomatico',
        label: '3. Qual pensamento automático passou pela sua mente?',
        placeholder: 'Ex.: "Eu nunca sou boa o bastante, vão perceber que sou incapaz."',
        multiline: true,
      },
      {
        id: 'evidenciasReais',
        label: '4. Olhando com calma: quais evidências mostram uma visão mais completa?',
        placeholder: 'Ex.: Já entreguei bons projetos antes e a pessoa apenas estava em reunião corrida.',
        helperText: 'Pense no que você diria a uma amiga querida na mesma situação.',
        multiline: true,
      },
      {
        id: 'pensamentoCompassivo',
        label: '5. Novo pensamento alternativo e acolhedor',
        placeholder: 'Ex.: "Uma mensagem curta não mede meu valor. Posso perguntar com tranquilidade se algo precisa de ajuste."',
        multiline: true,
      },
    ],
  },
  {
    id: 'ex-roda-limites',
    title: 'Roda de Limites Saudáveis',
    subtitle: 'Clareie o que precisa de proteção hoje e ensaie uma frase firme e serena',
    category: 'Autoproteção & Vínculos',
    estimatedTime: '4 a 6 min',
    introduction:
      'Quando passamos por invalidação ou abuso, sentir culpa ao dizer "não" é muito comum. Este exercício ajuda você a separar culpa aprendida de responsabilidade real e preparar sua fala com segurança.',
    tccPrinciple: 'Clareza de Valores -> Identificação do Desgaste -> Comunicação Assertiva',
    fields: [
      {
        id: 'ondeDoi',
        label: '1. Onde sua energia tem sido ultrapassada ultimamente?',
        placeholder: 'Ex.: Comentários invasivos de um familiar sobre minhas escolhas pessoais...',
        multiline: true,
      },
      {
        id: 'medoAoLimitar',
        label: '2. Qual receio aparece quando você pensa em colocar esse limite?',
        placeholder: 'Ex.: Receio de parecer egoísta ou gerar conflito...',
      },
      {
        id: 'fraseGentilFirme',
        label: '3. Escreva uma frase breve, gentil e firme que você pode usar',
        placeholder: 'Ex.: "Agradeço a preocupação, mas prefiro decidir essa questão com calma no meu tempo."',
        helperText: 'Lembre-se: limites claros não precisam de longas desculpas.',
        multiline: true,
      },
      {
        id: 'cuidadoPosLimite',
        label: '4. Como você vai se acolher depois de sustentar sua posição?',
        placeholder: 'Ex.: Respirar fundo, lembrar que fiz o certo por mim e tomar um chá tranquila.',
      },
    ],
  },
  {
    id: 'ex-diario-autocompaixao',
    title: 'Diário de Autocompaixão e Criança Interior',
    subtitle: 'Ofereça validação, presença e cuidado emocional para as partes suas que cansaram',
    category: 'Trauma & Acolhimento',
    estimatedTime: '5 min',
    introduction:
      'Nem todo dia pede análise; alguns dias pedem colo e validação. Use este espaço para escutar suas necessidades emocionais com ternura.',
    tccPrinciple: 'Validação Emocional -> Desativação da Autocrítica -> Gesto Concreto de Cuidado',
    fields: [
      {
        id: 'comoChegoHoje',
        label: '1. Como estou chegando neste momento, de verdade?',
        placeholder: 'Ex.: Hoje acordei mais sensível por lembrar de conversas antigas...',
        multiline: true,
      },
      {
        id: 'necessidadeHoje',
        label: '2. Do que minha alma mais precisa hoje (descanso, escuta, calma, limite)?',
        placeholder: 'Ex.: Preciso diminuir a cobrança e respeitar meu ritmo mais silencioso.',
      },
      {
        id: 'cartaAcolhimento',
        label: '3. Palavras da sua versão adulta e protetora para você mesma',
        placeholder: 'Ex.: "Você já atravessou dias muito difíceis e hoje está segura. Vamos um passo de cada vez."',
        multiline: true,
      },
    ],
  },
  {
    id: 'ex-escada-voz',
    title: 'Pequenos Passos de Voz Própria',
    subtitle: 'Planeje e celebre uma pequena exposição gentil contra a timidez ou insegurança',
    category: 'Timidez & Confiança',
    estimatedTime: '4 min',
    introduction:
      'Na TCC, superamos a insegurança social com passos graduais — pequenos o suficiente para serem seguros, e significativos o bastante para mostrarem sua coragem.',
    tccPrinciple: 'Exposição Gradual Gentil -> Registro de Desfecho Real -> Reforço Positivo',
    fields: [
      {
        id: 'pequenoPasso',
        label: '1. Qual pequeno passo possível você escolhe experimentar (ou já realizou)?',
        placeholder: 'Ex.: Compartilhar uma ideia breve na reunião da equipe sem pedir desculpas antes.',
        multiline: true,
      },
      {
        id: 'previsaoVsRealidade',
        label: '2. O que o medo dizia que aconteceria vs. o que é mais provável na realidade?',
        placeholder: 'Ex.: O medo dizia que iriam rir; na realidade, as pessoas costumam ouvir com naturalidade.',
        multiline: true,
      },
      {
        id: 'celebracao',
        label: '3. Pelo que você merece se orgulhar nessa tentativa?',
        placeholder: 'Ex.: Por não ter me escondido, mesmo sentindo o coração bater mais rápido.',
      },
    ],
  },
];

export const INITIAL_PROGRESS: StudentProgressState = {
  completedLessonIds: [
    'aula-t1-1',
    'aula-t1-2',
    'aula-t1-3',
    'aula-t1-4',
    'aula-t2-1',
    'aula-t2-2',
    'aula-t2-3',
    'aula-a1-1',
    'aula-a1-2',
    'aula-a1-3',
    'aula-v1-1',
  ],
  favoriteCourseIds: ['curso-traumas', 'curso-autoestima-tcc'],
  favoriteBookIds: ['livro-caminho-recomeco'],
  lastWatched: {
    courseId: 'curso-traumas',
    moduleId: 'mod-traumas-3',
    lessonId: 'aula-t3-1',
    partialOffset: 0.68,
  },
  bookBookmarks: {
    'livro-caminho-recomeco': 0,
  },
};

export const INITIAL_DAILY_REFLECTION: DailyReflection = {
  title: 'Reflexão do Dia',
  message:
    'Você não precisa resolver toda a sua vida hoje. Respire fundo, acolha o que está sentindo sem se julgar e honre um pequeno passo de cuidado consigo mesma. Isso já é evolução.',
  updatedAt: 'Hoje',
  author: 'Dra. Fernanda Machado',
};

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-demo-aluna-1',
    audience: 'students',
    category: 'reflexao',
    title: 'Nova Reflexão do Dia da Dra. Fernanda',
    message:
      '“Você não precisa resolver toda a sua vida hoje. Respire fundo e honre um pequeno passo de cuidado...”',
    createdAt: 'Hoje • 09:00',
    readByIds: [],
  },
  {
    id: 'notif-demo-aluna-2',
    audience: 'students',
    category: 'curso',
    title: 'Módulo 3 disponível: Reconstruindo a Autoestima',
    message:
      'No seu tempo: as novas aulas de Superando Traumas e Feridas Emocionais já estão liberadas.',
    createdAt: 'Ontem • 18:30',
    targetCourseId: 'curso-traumas',
    readByIds: [],
  },
  {
    id: 'notif-demo-dra-1',
    audience: 'admin',
    category: 'ocorrencia_aluna',
    title: 'Mariana Costa registrou uma anotação',
    message:
      'Sentimento: Esperançosa e mais calma — “Hoje consegui colocar um limite tranquilo numa conversa em casa...”',
    createdAt: 'Hoje • 14:20',
    studentName: 'Mariana Costa',
    readByIds: [],
  },
  {
    id: 'notif-demo-dra-2',
    audience: 'admin',
    category: 'ocorrencia_aluna',
    title: 'Cláudia Ribeiro registrou uma anotação',
    message:
      'Sentimento: Um pouco sensível hoje — “Acordei lembrando de algumas situações difíceis do passado...”',
    createdAt: 'Ontem • 20:45',
    studentName: 'Cláudia Ribeiro',
    readByIds: [],
  },
];

export const INITIAL_FREE_NOTES: StudentFreeNote[] = [
  {
    id: 'nota-livre-1',
    studentId: 'aluna-mariana-01',
    studentName: 'Mariana Costa',
    feeling: 'Esperançosa e mais calma',
    text: 'Hoje consegui colocar um limite tranquilo numa conversa em casa sem sentir aquela culpa enorme depois. Senti meu coração mais leve e quis registrar esse avanço.',
    createdAt: 'Hoje • 14:20',
    reviewedByPsychologist: false,
  },
  {
    id: 'nota-livre-2',
    studentId: 'aluna-claudia-02',
    studentName: 'Cláudia Ribeiro',
    feeling: 'Um pouco sensível hoje',
    text: 'Acordei lembrando de algumas situações difíceis do passado e fiquei mais calada pela manhã, mas fiz a respiração calmante e estou respeitando meu ritmo.',
    createdAt: 'Ontem • 20:45',
    reviewedByPsychologist: false,
  },
  {
    id: 'nota-livre-3',
    studentId: 'aluna-beatriz-03',
    studentName: 'Beatriz Nogueira',
    feeling: 'Orgulhosa de um pequeno passo',
    text: 'Consegui falar minha opinião na reunião sem pedir desculpas antes de começar. Minha voz tremeu um pouquinho no início, mas fui até o fim!',
    createdAt: '16 de dez. • 18:30',
    reviewedByPsychologist: true,
  },
];

export const INITIAL_JOURNAL_ENTRIES: TccJournalEntry[] = [
  {
    id: 'entry-demo-1',
    exerciseId: 'ex-diario-autocompaixao',
    exerciseTitle: 'Diário de Autocompaixão e Criança Interior',
    createdAt: '16 de dez. • 21:10',
    moodTag: 'Mais serena e acolhida',
    answers: {
      comoChegoHoje:
        'Senti um pouco de ansiedade ao final da tarde depois de uma conversa familiar, mas percebi o gatilho antes de me culpar.',
      necessidadeHoje: 'Silêncio, chá quente e não responder mensagens no impulso.',
      cartaAcolhimento:
        'Mariana, você não precisa resolver o humor de todo mundo. Hoje você escolheu sua paz e isso é maturidade emocional.',
    },
  },
];

export const INITIAL_STUDENTS: StudentRecord[] = [
  {
    id: 'aluna-camila-nova',
    name: 'Camila Ferreira',
    birthDate: '22/08/1994',
    accessCode: 'ALMA-7391',
    inviteToken: 'convite-camila-7391',
    firstAccessConfirmed: false,
    joinedAt: 'Hoje',
    lastAccess: 'Aguardando 1º acesso pelo link/código',
    progressPercent: 0,
    status: 'Ativo',
    planType: 'Mensal',
    expiresAtIso: '2027-01-18T23:59:59.000Z',
    expiresAtLabel: 'Válido até 18/01/2027',
  },
  {
    id: 'aluna-mariana-01',
    name: 'Mariana Costa',
    birthDate: '14/05/1991',
    accessCode: 'ALMA-2026',
    inviteToken: 'convite-mariana-2026',
    firstAccessConfirmed: true,
    activatedAt: '12/10/2026',
    joinedAt: '12/10/2026',
    lastAccess: 'Hoje, 18:10',
    progressPercent: 64,
    status: 'Ativo',
    planType: 'Vitalício',
    expiresAtLabel: 'Acesso Vitalício',
  },
  {
    id: 'aluna-claudia-02',
    name: 'Cláudia Ribeiro',
    birthDate: '03/11/1988',
    accessCode: 'ALMA-5184',
    inviteToken: 'convite-claudia-5184',
    firstAccessConfirmed: true,
    activatedAt: '28/11/2026',
    joinedAt: '28/11/2026',
    lastAccess: 'Ontem, 21:40',
    progressPercent: 42,
    status: 'Ativo',
    planType: 'Mensal',
    expiresAtIso: '2027-01-18T23:59:59.000Z',
    expiresAtLabel: 'Válido até 18/01/2027',
  },
  {
    id: 'aluna-beatriz-03',
    name: 'Beatriz Nogueira',
    birthDate: '19/02/1996',
    accessCode: 'ALMA-9042',
    inviteToken: 'convite-beatriz-9042',
    firstAccessConfirmed: true,
    activatedAt: '04/11/2026',
    joinedAt: '04/11/2026',
    lastAccess: 'Há 2 dias',
    progressPercent: 85,
    status: 'Ativo',
    planType: 'Anual',
    expiresAtIso: '2027-11-04T23:59:59.000Z',
    expiresAtLabel: 'Válido até 04/11/2027',
  },
  {
    id: 'aluna-helena-04',
    name: 'Helena Martins',
    birthDate: '09/07/1985',
    accessCode: 'ALMA-3610',
    inviteToken: 'convite-helena-3610',
    firstAccessConfirmed: true,
    activatedAt: '19/09/2026',
    joinedAt: '19/09/2026',
    lastAccess: 'Há 18 dias',
    progressPercent: 30,
    status: 'Pausado',
    planType: 'Mensal',
    expiresAtLabel: 'Acesso pausado',
  },
];
