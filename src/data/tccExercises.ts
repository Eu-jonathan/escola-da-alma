import { TccExerciseTemplate } from '../types';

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
