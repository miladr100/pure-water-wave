import type { UserLanguage } from "@/lib/user-languages";

// The HJ Team panel's copy. The panel serves the Brazilian teams, so
// Portuguese is the reference and, for now, the only text; the other two
// languages fall back to it until the group asks for translations. Every
// screen reads copy through `usePainelMessages()`.
export type PainelMessages = {
  areas: { painel: string; rm: string; rmShort: string; testemunho: string; contabilidade: string; academia: string; avaliacoes: string; biblioteca: string; admin: string; switchLabel: string };
  shell: {
    painelTitle: string;
    adminTitle: string;
    libraryTitle: string;
    collapse: string;
    expand: string;
    more: string;
    library: string;
    logout: string;
  };
  nav: {
    inicio: string;
    arrecadacao: string;
    testemunho: string;
    equipe: string;
    pessoas: string;
    academia: string;
    equipes: string;
    organizacao: string;
    configuracoes: string;
    perfil: string;
    biblioteca: string;
    materiais: string;
    videos: string;
    ferramentas: string;
    ia: string;
    relatorioDia: string;
    minhaEquipe: string;
    convidados: string;
    caixa: string;
    reunioes: string;
    porArea: string;
    movimentos: string;
    informes: string;
    ajustes: string;
    visaoGeral: string;
    alunos: string;
    cursos: string;
    perguntas: string;
    correcoes: string;
    verComoAluno: string;
  };
  common: {
    loading: string;
    error: string;
    retry: string;
    save: string;
    saving: string;
    edit: string;
    cancel: string;
    close: string;
    back: string;
    search: string;
    all: string;
    none: string;
    today: string;
    day: (n: number, total: number) => string;
    rest: string;
    noProject: string;
    noTeam: string;
  };
  estados: Record<"enviado" | "validado" | "devolvido", string>;
  inicio: {
    greeting: (name: string) => string;
    pending: string;
    pendingBody: string;
    sentBody: string;
    validatedBody: string;
    returnedBody: string;
    returnedList: (n: number) => string;
    restBody: string;
    fill: string;
    fix: string;
    view: string;
    goal: string;
    goalHint: (media: string, recorde: string) => string;
    totalProject: string;
    last7: string;
    testemunho: string;
    guests: (n: number) => string;
    needAttention: (n: number) => string;
    seeGuests: string;
    teamToday: string;
    teamSent: (sent: number, total: number) => string;
    teamPending: (n: number) => string;
    openTeam: string;
    academyContinue: string;
    academyOpen: string;
  };
  relatorio: {
    title: string;
    description: string;
    dayLabel: string;
    dinheiro: string;
    pix: string;
    despesas: string;
    despesasTitle: string;
    despesasHint: string;
    addDespesa: string;
    removeDespesa: (nome: string) => string;
    liquido: string;
    itens: string;
    contatos: string;
    observacoes: string;
    send: string;
    resend: string;
    sending: string;
    sent: string;
    resent: string;
    returnedReason: string;
    history: string;
    noHistory: string;
    alreadyValidated: string;
    projectOff: string;
    projectOffShort: string;
    numbersHint: string;
    whatsapp: string;
    copy: string;
    copied: string;
  };
  equipe: {
    title: string;
    captain: string;
    educator: string;
    membersToday: string;
    pending: string;
    noPending: string;
    validate: string;
    sendBack: string;
    reason: string;
    reasonPlaceholder: string;
    validated: string;
    returned: string;
    history: string;
    totalToday: string;
    notSent: string;
    meta: string;
    media: string;
    total: string;
    notCaptain: string;
  };
  testemunho: {
    title: string;
    mine: string;
    team: string;
    add: string;
    newGuest: string;
    name: string;
    phone: string;
    city: string;
    origin: string;
    stage: string;
    firstContact: string;
    nextGoal: string;
    notes: string;
    create: string;
    created: string;
    empty: string;
    conferences: (n: number) => string;
    lastContact: (text: string) => string;
    noContact: string;
    journey: string;
    timeline: string;
    suggestions: string;
    register: string;
    registerContact: string;
    registerConference: string;
    registerGateway: string;
    registerFicha: string;
    registerNote: string;
    noteText: string;
    date: string;
    saved: string;
    moveTo: (stage: string) => string;
    responsible: string;
    stageDates: string;
    edit: string;
    filterStage: string;
    filterAlert: string;
    onlyAlerts: string;
    responsibleHint: string;
    remove: string;
    removeConfirm: (nome: string) => string;
    removed: string;
  };
  admin: {
    homeTitle: string;
    raised: string;
    ofGoal: (goal: string) => string;
    members: string;
    teams: string;
    sentToday: string;
    pendingValidation: string;
    returned: string;
    byProgram: string;
    byTeam: string;
    testemunhoSummary: string;
    alerts: (n: number) => string;
    generalTitle: string;
    timeHj: string;
    people: (n: number) => string;
    ofTimeHj: string;
    boys: string;
    girls: string;
    noGender: (n: number) => string;
    avgAge: string;
    years: (n: number) => string;
    withBirthday: (n: number) => string;
    rmHighlights: string;
    testemunhoHighlights: string;
    noHighlights: string;
    guestsOf: (n: number, jardim: number) => string;
    projectsToday: string;
    noProjectToday: string;
    noProjectTodayLast: string;
    teamsWithAttention: (n: number) => string;
    resultsTab: string;
    reportsTab: string;
    goalsTab: string;
    accountingTab: string;
    areasTab: string;
    areasTitle: string;
    areasBody: string;
    byRegion: string;
    byCountry: string;
    regions: string;
    countries: string;
    gross: string;
    avgPerReport: string;
    avgShort: string;
    reportsShort: string;
    reportsCounted: (n: number) => string;
    share: string;
    noAreaData: string;
    exportCsv: string;
    filters: string;
    project: string;
    program: string;
    team: string;
    educator: string;
    searchMember: string;
    perDay: string;
    totals: string;
    cash: string;
    pix: string;
    expenses: string;
    net: string;
    dayReports: string;
    noReports: string;
    peopleTitle: string;
    membersTab: string;
    educatorsTab: string;
    adminsTab: string;
    pastorsTab: string;
    newMember: string;
    newEducator: string;
    importCsv: string;
    makeEducator: string;
    seeAllMembers: string;
    seeOwnMembers: string;
    seesEveryone: string;
    removeEducator: string;
    makeAdmin: string;
    removeAdmin: string;
    rolesSaved: string;
    teamsReleased: (n: number) => string;
    teamsTitle: string;
    newTeam: string;
    editTeam: string;
    teamName: string;
    captain: string;
    noCaptain: string;
    membersLabel: string;
    addMember: string;
    removeMember: string;
    saveTeam: string;
    teamSaved: string;
    deleteTeam: string;
    teamDeleted: string;
    orgTitle: string;
    projectsTitle: string;
    newProject: string;
    editProject: string;
    projectName: string;
    projectType: string;
    start: string;
    end: string;
    active: string;
    activeHint: string;
    teamMoves: string;
    restDays: string;
    restDaysHint: string;
    dailyGoal: string;
    totalGoal: string;
    programGoals: string;
    newGoalRule: string;
    factor: string;
    rounding: string;
    minimum: string;
    copyTeamsFrom: string;
    dontCopy: string;
    projectSaved: string;
    tipos: Record<"arrecadacao" | "testemunho", string>;
    settingsTitle: string;
    settingsBody: string;
    academyTitle: string;
    academyBody: string;
    arrecadacaoSection: string;
    testemunhoSection: string;
    noTestemunhoProject: string;
    guestsByTeam: string;
    recentEvents: string;
    noRecentEvents: string;
  };
  pessoa: {
    followedBy: string;
    followedByHint: string;
    followedByNone: string;
    followedBySaved: string;
    profileTitle: string;
    basicData: string;
    age: (n: number) => string;
    noAge: string;
    gender: string;
    male: string;
    female: string;
    genderUnknown: string;
    birthday: string;
    program: string;
    cohort: string;
    noProgram: string;
    noCohort: string;
    memberSince: string;
    memberFor: (years: number) => string;
    course: string;
    courseHint: string;
    formation: string;
    formationHint: string;
    educatorSection: string;
    educatorSectionBody: string;
    cheonBo: string;
    secondGen: string;
    secondGenYes: string;
    jacobChild: string;
    parents: string;
    liberated: string;
    faithPattern: string;
    notes: string;
    notesHint: string;
    yes: string;
    no: string;
    unknown: string;
    saved: string;
    myHjSection: string;
    myHjBody: string;
    team: string;
    educator: string;
    guests: string;
    rmSummary: string;
    academyLink: string;
    allPrograms: string;
    allCohorts: string;
    programsTitle: string;
    programsBody: string;
    cohorts: string;
    newCohort: string;
    cohortName: string;
    inactive: string;
    programSaved: string;
  };
  indicadores: {
    kit1: string;
    fichas: string;
    kit2: string;
    jardim: string;
    attention: string;
    attentionBody: string;
    teamsWithAttention: (n: number) => string;
    teamsTitle: string;
    teamsBody: string;
    orientation: string;
    lastOrientation: string;
    noOrientation: string;
    addOrientation: string;
    orientationHint: string;
    orientationDate: string;
    orientationSaved: string;
    orientationDeleted: string;
    history: string;
    innerGoal: string;
    innerGoalHint: string;
    innerGoalMember: string;
    innerGoalsTeam: (n: number) => string;
    noInnerGoal: string;
    setInnerGoal: string;
    teamOrientationMember: string;
    givenBy: (name: string, date: string) => string;
  };
  reunioes: {
    title: string;
    bodyMember: string;
    bodyEducator: string;
    ask: string;
    asked: string;
    with: string;
    mine: string;
    reason: string;
    reasonHint: string;
    availability: string;
    availabilityHint: string;
    send: string;
    emptyMember: string;
    emptyEducator: string;
    estados: Record<"solicitada" | "confirmada" | "remarcar" | "recusada" | "cancelada" | "realizada", string>;
    acoes: Record<"confirmar" | "remarcar" | "recusar", string>;
    answer: string;
    when: string;
    where: string;
    whereHint: string;
    message: string;
    reply: string;
    markDone: string;
    cancel: string;
    cancelConfirm: string;
    saved: string;
    new: string;
    askedOn: (date: string) => string;
    notified: (channels: string) => string;
    noChannel: string;
    closed: (n: number) => string;
    homeCard: string;
    homeBody: string;
    homePending: (n: number) => string;
  };
  caixa: {
    title: string;
    body: string;
    adminTitle: string;
    adminBody: string;
    balance: string;
    in: string;
    out: string;
    newEntry: string;
    type: string;
    tipos: Record<"entrada" | "saida", string>;
    category: string;
    categorias: Record<"rm" | "doacao" | "estadia" | "alimentacao" | "transporte" | "material" | "outro", string>;
    amount: string;
    description: string;
    date: string;
    posted: string;
    deleted: string;
    deleteConfirm: string;
    noEntries: string;
    stayFee: string;
    stayFeeHint: string;
    stayFeeMissing: string;
    postStay: string;
    postStayBody: (membros: number, taxa: string) => string;
    from: string;
    to: string;
    stayPosted: string;
    byCategory: string;
    readOnly: string;
    automatic: string;
    team: string;
    entries: string;
    lastEntry: string;
    total: string;
    noTeam: string;
    saveFee: string;
  };
  config: {
    body: string;
    testemunhoModule: string;
    visibleNow: string;
    hiddenNow: string;
    projectRunning: (nome: string, periodo: string) => string;
    modos: Record<"auto" | "visivel" | "oculto", { title: string; body: string }>;
    educatorsAlways: string;
    laterTitle: string;
    saved: string;
    academiaModule: string;
    academiaBody: string;
    academiaModos: Record<"visivel" | "oculto", { title: string; body: string }>;
  };
  avaliacoes: {
    myTitle: string;
    myDescription: string;
    none: string;
    todo: string;
    done: string;
    start: string;
    seeResult: string;
    questions: (n: number) => string;
    minimum: (pct: number) => string;
    passed: string;
    notPassed: string;
    awaitingReview: string;
    oneAttempt: string;
    retakesAllowed: string;
    backToList: string;
    introTitle: string;
    introOnce: string;
    introRetake: string;
    introWritten: string;
    onceLine: string;
    retakeLine: string;
    noScore: string;
    writtenOnly: string;
    minimumIs: (pct: number) => string;
    retry: string;
    pendingCard: (n: number) => string;
    descriptionAdmin: string;
    descriptionEducator: string;
    new: string;
    titleLabel: string;
    titlePlaceholder: string;
    create: string;
    noneAdmin: string;
    noneEducator: string;
    draft: string;
    published: string;
    assignedCount: (n: number) => string;
    doneOf: (done: number, total: number) => string;
    approvedOf: (approved: number, done: number) => string;
    average: (pct: number) => string;
    averageLabel: string;
    askRetake: string;
    sentHeadline: string;
    changedWhileAnswering: string;
    leaveConfirm: string;
    doneChip: string;
    unsavedConfirm: string;
    hasAttemptsNote: string;
    thresholdInvalid: string;
    editReview: string;
    undoReview: string;
    cancelEdit: string;
    showReviewed: string;
    attemptN: (n: number, pct: number) => string;
    sittingCounts: (n: number, total: number) => string;
    sittingOther: (n: number, total: number, counting: number, pct: number) => string;
    counts: string;
    cancelRetake: string;
    retakePending: string;
    retakeAsked: string;
    retakeCancelled: string;
    retakeRequested: string;
    retakeAction: string;
    feedbackPlaceholder: string;
    approvedLabel: string;
    doneLabel: string;
    toCorrect: (n: number) => string;
    settings: string;
    descriptionLabel: string;
    descriptionHint: string;
    passThreshold: string;
    allowRetakes: string;
    allowRetakesHint: string;
    publish: string;
    unpublish: string;
    draftHint: string;
    publishedHint: string;
    questionsTitle: string;
    preview: string;
    previewNote: string;
    backToEvaluation: string;
    deleteTitle: string;
    deleteBody: string;
    members: string;
    membersAdmin: string;
    membersEducator: string;
    assign: string;
    search: string;
    selectAll: (n: number) => string;
    selectedCount: (n: number) => string;
    clearAll: (n: number) => string;
    noneAssigned: string;
    noMatch: string;
    noMembers: string;
    publishFirst: string;
    results: string;
    resultsNone: string;
    member: string;
    result: string;
    notTaken: string;
    attempts: (n: number) => string;
    seeAnswers: string;
    answersOf: (name: string) => string;
    byQuestion: string;
    rightOf: (right: number, total: number) => string;
    corrections: string;
    correctionsDescription: string;
    noCorrections: string;
  };
  missao: {
    title: string;
    body: string;
    resultsTitle: string;
    resultsBody: string;
    regiao: string;
    pais: string;
    local: string;
    equipe: string;
    semArea: string;
    addRegiao: string;
    addPais: string;
    addLocal: string;
    name: string;
    byProgram: string;
    guests: string;
    forms: string;
    alerts: string;
    members: string;
    membersWithGuest: string;
    noTeams: string;
    areaLabel: string;
    noArea: string;
    saved: string;
    deleted: string;
    expandAll: string;
    collapseAll: string;
  };
  biblioteca: {
    title: string;
    description: string;
    add: string;
    editItem: string;
    tipos: Record<"livro" | "material" | "video", string>;
    tipo: string;
    idioma: string;
    titulo: string;
    subtitulo: string;
    url: string;
    urlHint: string;
    urlVideo: string;
    urlVideoHint: string;
    thumbnail: string;
    published: string;
    hidden: string;
    hide: string;
    publish: string;
    saved: string;
    remove: string;
    removed: string;
    empty: string;
    shipped: string;
    shippedHint: string;
    addedBooks: string;
    addedVideos: string;
    open: string;
  };
};

const pt: PainelMessages = {
  areas: { painel: "Painel", rm: "Restauração Material", rmShort: "RM", testemunho: "Testemunho", contabilidade: "Contabilidade", academia: "Academia", avaliacoes: "Avaliações", biblioteca: "Biblioteca", admin: "Administração", switchLabel: "Módulo" },
  shell: {
    painelTitle: "Painel HJ Team",
    adminTitle: "Administração",
    libraryTitle: "Biblioteca Água Pura",
    collapse: "Recolher",
    expand: "Expandir",
    more: "Mais",
    library: "Biblioteca",
    logout: "Sair",
  },
  nav: {
    inicio: "Início",
    arrecadacao: "Arrecadação",
    testemunho: "Testemunho",
    equipe: "Equipe",
    pessoas: "Pessoas",
    academia: "Academia",
    equipes: "Equipes",
    organizacao: "Organização",
    configuracoes: "Configurações",
    perfil: "Perfil",
    biblioteca: "Biblioteca",
    materiais: "Materiais",
    videos: "Vídeos",
    ferramentas: "Ferramentas",
    ia: "Fale com a IA",
    relatorioDia: "Relatório do dia",
    minhaEquipe: "Minha equipe",
    convidados: "Convidados",
    caixa: "Caixa",
    reunioes: "Reuniões",
    porArea: "Por área",
    movimentos: "Movimentos",
    informes: "Informes",
    ajustes: "Ajustes",
    visaoGeral: "Visão geral",
    alunos: "Alunos",
    cursos: "Cursos",
    perguntas: "Perguntas",
    correcoes: "Correções",
    verComoAluno: "Ver como aluno",
  },
  common: {
    loading: "Carregando…",
    error: "Algo deu errado. Tente de novo.",
    retry: "Tentar de novo",
    save: "Salvar",
    saving: "Salvando…",
    edit: "Editar",
    cancel: "Cancelar",
    close: "Fechar",
    back: "Voltar",
    search: "Buscar",
    all: "Todos",
    none: "Nenhum",
    today: "hoje",
    day: (n, total) => `dia ${n} de ${total}`,
    rest: "dia de descanso",
    noProject: "Não há um projeto de arrecadação ativo no momento.",
    noTeam: "Você ainda não está em uma equipe deste projeto. Fale com o seu educador.",
  },
  estados: { enviado: "Enviado", validado: "Validado", devolvido: "Devolvido" },
  inicio: {
    greeting: (name) => `Olá, ${name}`,
    pending: "Pendente",
    pendingBody: "Você ainda não enviou o resultado de hoje. Leva menos de dois minutos.",
    sentBody: "Resultado de hoje enviado. O capitão vai validar.",
    validatedBody: "Resultado de hoje validado.",
    returnedBody: "O capitão devolveu o seu relatório de hoje:",
    returnedList: (n) => (n === 1 ? "1 dia devolvido para corrigir" : `${n} dias devolvidos para corrigir`),
    restBody: "Hoje é dia de descanso. Nada para enviar.",
    fill: "Preencher relatório de RM",
    fix: "Corrigir e reenviar",
    view: "Ver relatório",
    goal: "Minha meta diária",
    goalHint: (media, recorde) => `média ${media} · recorde ${recorde}`,
    totalProject: "Total no projeto",
    last7: "Últimos 7 dias",
    testemunho: "Testemunho",
    guests: (n) => (n === 1 ? "1 convidado" : `${n} convidados`),
    needAttention: (n) => (n === 1 ? "1 precisa de atenção" : `${n} precisam de atenção`),
    seeGuests: "Ver meus convidados",
    teamToday: "Minha equipe hoje",
    teamSent: (sent, total) => `${sent} de ${total} enviaram`,
    teamPending: (n) => (n === 1 ? "1 relatório para validar" : `${n} relatórios para validar`),
    openTeam: "Abrir equipe",
    academyContinue: "Academia · continuar",
    academyOpen: "Ir para a academia",
  },
  relatorio: {
    title: "Relatório de RM",
    description: "Os mesmos campos da mensagem de WhatsApp, uma vez por dia.",
    dayLabel: "Dia",
    dinheiro: "Dinheiro",
    pix: "Pix",
    despesas: "Despesas",
    despesasTitle: "Despesas do dia",
    despesasHint: "Depois que o capitão valida, as despesas entram na contabilidade da equipe.",
    addDespesa: "Adicionar outra despesa",
    removeDespesa: (nome) => `Remover ${nome}`,
    liquido: "Líquido",
    itens: "Itens vendidos",
    contatos: "Contatos",
    observacoes: "Observações",
    send: "Enviar relatório",
    resend: "Reenviar relatório",
    sending: "Enviando…",
    sent: "Relatório enviado. O capitão vai validar.",
    resent: "Relatório reenviado.",
    returnedReason: "Devolvido pelo capitão",
    history: "Meus dias",
    noHistory: "Nenhum relatório ainda neste projeto.",
    alreadyValidated: "Este dia já foi validado. Para alterar, fale com o capitão.",
    projectOff: "Este projeto de arrecadação não está ativo agora, então não recebe relatórios. Os dias que você já enviou continuam aqui.",
    projectOffShort: "projeto desativado",
    numbersHint: "Em reais: 350, 1.250 ou 18,50",
    whatsapp: "Mensagem para o grupo",
    copy: "Copiar mensagem",
    copied: "Mensagem copiada",
  },
  equipe: {
    title: "Equipe",
    captain: "Capitã(o)",
    educator: "Educador(a)",
    membersToday: "Membros hoje",
    pending: "Para validar",
    noPending: "Nada para validar agora.",
    validate: "Validar",
    sendBack: "Devolver",
    reason: "Motivo",
    reasonPlaceholder: "O que precisa corrigir?",
    validated: "Relatório validado",
    returned: "Relatório devolvido",
    history: "Histórico da equipe",
    totalToday: "Total hoje",
    notSent: "não enviou",
    meta: "meta",
    media: "média",
    total: "total",
    notCaptain: "A página da equipe é da capitã ou do capitão. Os seus resultados estão em Arrecadação.",
  },
  testemunho: {
    title: "Testemunho",
    mine: "Meus convidados",
    team: "Da equipe",
    add: "Novo convidado",
    newGuest: "Novo convidado",
    name: "Nome",
    phone: "Telefone",
    city: "Cidade",
    origin: "Como conheceu",
    stage: "Etapa",
    firstContact: "Primeiro contato",
    nextGoal: "Próximo objetivo",
    notes: "Notas",
    create: "Salvar convidado",
    created: "Convidado salvo",
    empty: "Nenhum convidado ainda. Comece pelo primeiro contato.",
    conferences: (n) => `${n} de 16 conferências`,
    lastContact: (text) => `último contato ${text}`,
    noContact: "sem contato registrado",
    journey: "Jornada",
    timeline: "Acontecimentos",
    suggestions: "Próximo passo",
    register: "Registrar",
    registerContact: "Contato",
    registerConference: "Conferência",
    registerGateway: "Gateway",
    registerFicha: "Ficha assinada",
    registerNote: "Nota",
    noteText: "O que aconteceu?",
    date: "Data",
    saved: "Registrado",
    moveTo: (stage) => `Passar para ${stage}`,
    responsible: "Responsável",
    stageDates: "Datas",
    edit: "Editar dados",
    filterStage: "Etapa",
    filterAlert: "Atenção",
    onlyAlerts: "Só quem precisa de atenção",
    responsibleHint: "Quem da equipe acompanha este convidado.",
    remove: "Apagar convidado",
    removeConfirm: (nome) => `Apagar ${nome} e todo o histórico? Não dá para desfazer.`,
    removed: "Convidado apagado",
  },
  admin: {
    homeTitle: "Visão geral",
    raised: "Arrecadado",
    ofGoal: (goal) => `de ${goal}`,
    members: "membros",
    teams: "equipes",
    sentToday: "enviaram hoje",
    pendingValidation: "para validar",
    returned: "devolvidos",
    byProgram: "Por programa",
    byTeam: "Por equipe",
    testemunhoSummary: "Testemunho",
    alerts: (n) => (n === 1 ? "1 convidado precisa de atenção" : `${n} convidados precisam de atenção`),
    generalTitle: "Dados gerais do curso",
    timeHj: "Time HJ",
    people: (n) => (n === 1 ? "1 pessoa" : `${n} pessoas`),
    ofTimeHj: "do Time HJ",
    boys: "Meninos",
    girls: "Meninas",
    noGender: (n) => (n === 1 ? "1 sem informar" : `${n} sem informar`),
    avgAge: "Média de idade",
    years: (n) => `${String(n).replace(".", ",")} anos`,
    withBirthday: (n) => (n === 1 ? "de 1 pessoa com data de nascimento" : `de ${n} pessoas com data de nascimento`),
    rmHighlights: "Destaques na RM até agora",
    testemunhoHighlights: "Destaques no testemunho até agora",
    noHighlights: "Ainda sem resultados.",
    guestsOf: (n, jardim) => `${n === 1 ? "1 convidado" : `${n} convidados`}${jardim > 0 ? ` · ${jardim} no Jardim` : ""}`,
    projectsToday: "Projeto em andamento",
    noProjectToday: "Nenhum projeto em andamento hoje.",
    noProjectTodayLast: "Nenhum projeto em andamento hoje. Este é o mais recente.",
    teamsWithAttention: (n) => (n === 1 ? "1 equipe com ponto de atenção" : `${n} equipes com ponto de atenção`),
    resultsTab: "Resultados",
    reportsTab: "Relatórios do dia",
    goalsTab: "Metas",
    accountingTab: "Dinheiro e Pix",
    areasTab: "Por região e país",
    areasTitle: "Por região e país",
    areasBody: "Os números da RM somados pela região e pelo país do local de cada equipe (Organização › Áreas). Seguem os filtros.",
    byRegion: "Por região",
    byCountry: "Por país",
    regions: "Regiões",
    countries: "Países",
    gross: "Bruto",
    avgPerReport: "Média por relatório",
    avgShort: "Média",
    reportsShort: "Relatórios",
    reportsCounted: (n) => (n === 1 ? "1 relatório enviado" : `${n.toLocaleString("pt-BR")} relatórios enviados`),
    share: "% do total",
    noAreaData: "Nenhuma equipe com esses filtros.",
    exportCsv: "Exportar CSV",
    filters: "Filtros",
    project: "Projeto",
    program: "Programa",
    team: "Equipe",
    educator: "Educador",
    searchMember: "Buscar membro",
    perDay: "Por dia",
    totals: "Totais",
    cash: "Dinheiro",
    pix: "Pix",
    expenses: "Despesas",
    net: "Líquido",
    dayReports: "Relatórios do dia",
    noReports: "Nenhum relatório neste dia.",
    peopleTitle: "Pessoas",
    membersTab: "Membros",
    educatorsTab: "Educadores",
    adminsTab: "Administradores",
    pastorsTab: "Pastores",
    newMember: "Novo membro",
    newEducator: "Novo educador(a)",
    importCsv: "Importar CSV",
    makeEducator: "Tornar educador",
    seeAllMembers: "Ver todos os membros",
    seeOwnMembers: "Ver só os seus membros",
    seesEveryone: "Vê todos os membros",
    removeEducator: "Tirar de educador",
    makeAdmin: "Tornar administrador",
    removeAdmin: "Tirar de administrador",
    rolesSaved: "Papéis atualizados",
    teamsReleased: (n) => (n === 1 ? "1 equipe ficou sem educador" : `${n} equipes ficaram sem educador`),
    teamsTitle: "Equipes",
    newTeam: "Nova equipe",
    editTeam: "Editar equipe",
    teamName: "Nome da equipe",
    captain: "Capitã(o)",
    noCaptain: "Sem capitão",
    membersLabel: "Membros",
    addMember: "Adicionar membro",
    removeMember: "Tirar",
    saveTeam: "Salvar equipe",
    teamSaved: "Equipe salva",
    deleteTeam: "Apagar equipe",
    teamDeleted: "Equipe apagada",
    orgTitle: "Organização",
    projectsTitle: "Projetos",
    newProject: "Novo projeto",
    editProject: "Editar projeto",
    projectName: "Nome",
    projectType: "Tipo",
    start: "Início",
    end: "Fim",
    active: "Ativo",
    activeHint: "Vários projetos podem estar ativos ao mesmo tempo (uma RM e um testemunho, por exemplo). Cada equipe trabalha no seu projeto: escolha-o em Equipes.",
    teamMoves: "Ao salvar, a equipe passa para este projeto. Os membros veem o módulo do projeto da sua equipe.",
    restDays: "Dias de descanso",
    restDaysHint: "Uma data por linha (aaaa-mm-dd)",
    dailyGoal: "Meta diária inicial",
    totalGoal: "Meta total",
    programGoals: "Metas por programa",
    newGoalRule: "Regra da nova meta",
    factor: "Fator",
    rounding: "Arredondar para",
    minimum: "Mínimo",
    copyTeamsFrom: "Copiar equipes de",
    dontCopy: "Não copiar",
    projectSaved: "Projeto salvo",
    tipos: { arrecadacao: "Arrecadação", testemunho: "Testemunho" },
    settingsTitle: "Configurações",
    settingsBody: "Lembretes, horários e integrações ficam aqui quando forem definidos com o grupo.",
    academyTitle: "Academia",
    academyBody: "A administração da academia continua como está: alunos, cursos, perguntas e correções.",
    arrecadacaoSection: "Arrecadação",
    testemunhoSection: "Testemunho",
    noTestemunhoProject: "Não há um projeto de testemunho ativo.",
    guestsByTeam: "Convidados por equipe",
    recentEvents: "Últimos acontecimentos",
    noRecentEvents: "Nenhum acontecimento registrado ainda.",
  },
  pessoa: {
    followedBy: "Educador(a) que acompanha",
    followedByHint: "Além do educador da equipe. Quem for escolhido aqui abre a ficha deste membro e pode atribuir avaliações a ele.",
    followedByNone: "Ninguém além do educador da equipe",
    followedBySaved: "Educador(a) atualizado(a).",
    profileTitle: "Perfil",
    basicData: "Dados básicos",
    age: (n) => `${n} anos`,
    noAge: "Idade não informada",
    gender: "Sexo",
    male: "Masculino",
    female: "Feminino",
    genderUnknown: "Não informado",
    birthday: "Nascimento",
    program: "Programa",
    cohort: "Turma",
    noProgram: "Sem programa",
    noCohort: "Sem turma",
    memberSince: "Membro desde",
    memberFor: (years) => (years === 0 ? "há menos de 1 ano" : years === 1 ? "há 1 ano" : `há ${years} anos`),
    course: "Curso universitário",
    courseHint: "Em que curso se formou (ou está cursando).",
    formation: "Outras formações",
    formationHint: "Cursos, especializações, idiomas.",
    educatorSection: "Informações do educador",
    educatorSectionBody: "Só educadores veem e preenchem esta parte. A pessoa não a vê no próprio perfil.",
    cheonBo: "Família Cheon Bo",
    secondGen: "2ª geração ou filho Jacob",
    secondGenYes: "2ª geração",
    jacobChild: "Filho Jacob",
    parents: "Pais",
    liberated: "Espíritos centrais libertados",
    faithPattern: "Padrão de vida de fé",
    notes: "Anotações do educador",
    notesHint: "Como foi o contato, o que combinar, o que acompanhar.",
    yes: "Sim",
    no: "Não",
    unknown: "Não sei",
    saved: "Perfil salvo",
    myHjSection: "HJ Team",
    myHjBody: "Programa e turma são definidos pelo educador. Os outros campos são seus.",
    team: "Equipe",
    educator: "Educador(a) responsável",
    guests: "Convidados",
    rmSummary: "Restauração Material",
    academyLink: "Ver na academia",
    allPrograms: "Todos os programas",
    allCohorts: "Todas as turmas",
    programsTitle: "Programas e turmas",
    programsBody: "As siglas são fixas (as equipes e as metas usam). Nome, situação e turmas são seus.",
    cohorts: "Turmas",
    newCohort: "Nova turma",
    cohortName: "Nome da turma",
    inactive: "Inativa",
    programSaved: "Programa salvo",
  },
  indicadores: {
    kit1: "Kit 1",
    fichas: "Fichas",
    kit2: "Kit 2",
    jardim: "Jardim",
    attention: "Ponto de atenção",
    attentionBody: "Os quatro indicadores (Kit 1, fichas assinadas, Kit 2, confirmados para o Jardim) devem andar juntos. Uma queda grande entre dois deles é um ponto de atenção: vale conversar com a equipe.",
    teamsWithAttention: (n) => (n === 1 ? "1 equipe com ponto de atenção" : `${n} equipes com ponto de atenção`),
    teamsTitle: "Equipes",
    teamsBody: "Os quatro indicadores de cada equipe e a última orientação que o educador deu.",
    orientation: "Orientação",
    lastOrientation: "Última orientação",
    noOrientation: "Nenhuma orientação registrada ainda.",
    addOrientation: "Registrar orientação",
    orientationHint: "O que foi combinado com a capitã ou com a equipe, para lembrar na próxima conversa.",
    orientationDate: "Data da conversa",
    orientationSaved: "Orientação registrada",
    orientationDeleted: "Orientação apagada",
    history: "Histórico",
    innerGoal: "Meta interna",
    innerGoalHint: "A meta interna da semana ou o conselho da consulta, para o membro lembrar. Vale na RM e no testemunho.",
    innerGoalMember: "Sua meta interna",
    innerGoalsTeam: (n) => `Metas internas dos membros (${n})`,
    noInnerGoal: "Sem meta interna",
    setInnerGoal: "Registrar meta interna",
    teamOrientationMember: "Orientação do educador para a equipe",
    givenBy: (name, date) => `${name} · ${date}`,
  },
  reunioes: {
    title: "Reuniões",
    bodyMember: "Peça uma conversa individual com o seu educador. Ele responde por aqui e você recebe aviso.",
    bodyEducator: "Pedidos de reunião dos membros. Confirme um horário, sugira outro ou responda.",
    ask: "Pedir reunião",
    asked: "Pedido enviado. Seu educador foi avisado.",
    with: "Com quem",
    mine: "meu educador",
    reason: "Motivo",
    reasonHint: "O que você quer conversar?",
    availability: "Quando você pode",
    availabilityHint: "Ex.: qualquer dia depois das 19h, sábado de manhã",
    send: "Enviar pedido",
    emptyMember: "Você ainda não pediu nenhuma reunião.",
    emptyEducator: "Nenhum pedido de reunião por enquanto.",
    estados: { solicitada: "Pedido enviado", confirmada: "Confirmada", remarcar: "Outro horário", recusada: "Não confirmada", cancelada: "Cancelada", realizada: "Realizada" },
    acoes: { confirmar: "Confirmar", remarcar: "Sugerir outro horário", recusar: "Não agora" },
    answer: "Responder",
    when: "Data e hora",
    where: "Onde",
    whereHint: "Centro, chamada de vídeo, link…",
    message: "Mensagem",
    reply: "Resposta",
    markDone: "Realizada",
    cancel: "Cancelar",
    cancelConfirm: "Cancelar esta reunião?",
    saved: "Reunião atualizada",
    new: "Novo",
    askedOn: (date) => `Pedido em ${date}`,
    notified: (channels) => `aviso por ${channels}`,
    noChannel: "sino",
    closed: (n) => (n === 1 ? "1 reunião encerrada" : `${n} reuniões encerradas`),
    homeCard: "Falar com o educador",
    homeBody: "Está com dificuldade? Peça uma reunião individual. Seu educador recebe o pedido na hora.",
    homePending: (n) => (n === 1 ? "1 pedido aguardando resposta" : `${n} pedidos aguardando resposta`),
  },
  caixa: {
    title: "Caixa da equipe",
    body: "O dinheiro da equipe durante o testemunho: o que entra, o que sai e quanto sobra.",
    adminTitle: "Caixa das equipes",
    adminBody: "Saldo de cada equipe no testemunho. Abra uma equipe para ver e lançar.",
    balance: "Saldo",
    in: "Entradas",
    out: "Saídas",
    newEntry: "Novo lançamento",
    type: "Tipo",
    tipos: { entrada: "Entrada", saida: "Saída" },
    category: "Categoria",
    categorias: { rm: "Resultado de RM", doacao: "Doação", estadia: "Estadia", alimentacao: "Alimentação", transporte: "Transporte", material: "Material", outro: "Outro" },
    amount: "Valor",
    description: "Descrição",
    date: "Data",
    posted: "Lançamento feito",
    deleted: "Lançamento apagado",
    deleteConfirm: "Apagar este lançamento?",
    noEntries: "Nenhum lançamento ainda.",
    stayFee: "Taxa de estadia",
    stayFeeHint: "Por membro, por dia. O educador define; a capitã lança o período.",
    stayFeeMissing: "Sem taxa de estadia definida para esta equipe.",
    postStay: "Lançar estadia do período",
    postStayBody: (membros, taxa) => `${membros} membros × dias × ${taxa} por dia, como uma saída.`,
    from: "De",
    to: "Até",
    stayPosted: "Estadia lançada",
    byCategory: "Por categoria",
    readOnly: "Só a capitã, o capitão e o educador lançam no caixa; você vê.",
    automatic: "automático",
    team: "Equipe",
    entries: "Lançamentos",
    lastEntry: "Último",
    total: "Total",
    noTeam: "Você não está em uma equipe do testemunho.",
    saveFee: "Salvar taxa",
  },
  config: {
    body: "O que aparece para os membros e como o painel se comporta.",
    testemunhoModule: "Módulo Testemunho",
    visibleNow: "Visível para os membros",
    hiddenNow: "Oculto para os membros",
    projectRunning: (nome, periodo) => `Projeto de testemunho ativo: ${nome} (${periodo}).`,
    modos: {
      auto: { title: "Automático", body: "Aparece para os membros cuja equipe está num projeto de testemunho ativo; quem está numa equipe de RM continua só com a RM." },
      visivel: { title: "Sempre visível", body: "Todos os membros veem o módulo, estejam ou não numa equipe de testemunho." },
      oculto: { title: "Oculto", body: "Os membros não veem o módulo; os convidados ficam guardados." },
    },
    educatorsAlways: "Educadores e administradores sempre veem o módulo, para preparar o próximo testemunho.",
    laterTitle: "Lembretes e integrações",
    saved: "Configuração salva",
    academiaModule: "Módulo Academia",
    academiaBody: "Os cursos com vídeos. As avaliações não dependem deste módulo.",
    academiaModos: {
      visivel: { title: "Visível", body: "A Academia aparece no menu de membros e educadores." },
      oculto: { title: "Oculta", body: "Ninguém vê a Academia; os cursos e o progresso ficam guardados." },
    },
  },
  avaliacoes: {
    myTitle: "Minhas avaliações",
    myDescription: "As provas das conferências que os educadores pediram para você fazer.",
    none: "Nenhuma avaliação foi atribuída a você ainda.",
    todo: "Para fazer",
    done: "Feitas",
    start: "Fazer a avaliação",
    seeResult: "Ver resultado",
    questions: (n) => (n === 1 ? "1 pergunta" : `${n} perguntas`),
    minimum: (pct) => `Mínimo ${pct}%`,
    passed: "Aprovado",
    notPassed: "Não aprovado",
    awaitingReview: "Aguardando revisão",
    oneAttempt: "Só pode ser feita uma vez",
    retakesAllowed: "Pode refazer",
    backToList: "Voltar para as avaliações",
    introTitle: "Antes de começar",
    introOnce:
      "As perguntas de múltipla escolha são corrigidas na hora. As respostas escritas são lidas por um educador e não contam na nota. Esta avaliação só pode ser enviada uma vez.",
    introRetake:
      "As perguntas de múltipla escolha são corrigidas na hora. As respostas escritas são lidas por um educador e não contam na nota. Você pode refazer a avaliação depois de enviar.",
    introWritten: "As respostas são lidas por um educador. Esta avaliação não tem nota.",
    onceLine: "Ela só pode ser enviada uma vez.",
    retakeLine: "Você pode refazê-la depois de enviar.",
    noScore: "Sem nota",
    writtenOnly: "Respostas escritas, sem nota.",
    minimumIs: (pct) => `A nota mínima é ${pct}%.`,
    retry: "Refazer a avaliação",
    pendingCard: (n) => (n === 1 ? "1 avaliação para fazer" : `${n} avaliações para fazer`),
    descriptionAdmin: "Escreva as provas das conferências. Os educadores atribuem cada uma aos membros das suas equipes.",
    descriptionEducator: "Atribua as provas aos membros das suas equipes e acompanhe os resultados.",
    new: "Nova avaliação",
    titleLabel: "Título",
    titlePlaceholder: "Ex.: Princípio da Criação",
    create: "Criar",
    noneAdmin: "Nenhuma avaliação ainda.",
    noneEducator: "Nenhuma avaliação publicada ainda.",
    draft: "Rascunho",
    published: "Publicada",
    assignedCount: (n) => (n === 1 ? "1 membro atribuído" : `${n} membros atribuídos`),
    doneOf: (done, total) => `${done} de ${total} fizeram`,
    approvedOf: (approved, done) => `${approved} de ${done} aprovados`,
    average: (pct) => `Média ${pct}%`,
    averageLabel: "Média",
    askRetake: "Pedir para refazer",
    sentHeadline: "Respostas enviadas",
    changedWhileAnswering: "A avaliação foi atualizada enquanto você respondia. Confira as perguntas; o que você já respondeu continua aqui.",
    leaveConfirm: "Se você sair agora, as respostas desta avaliação se perdem. Sair mesmo assim?",
    doneChip: "Feita",
    unsavedConfirm: "Há alterações que ainda não foram salvas. Sair sem salvar?",
    hasAttemptsNote: "Esta avaliação já foi respondida. O que mudar aqui vale para as próximas tentativas; as já enviadas ficam como foram corrigidas.",
    thresholdInvalid: "A nota mínima é um número inteiro de 0 a 100.",
    editReview: "Editar",
    undoReview: "Desfazer revisão",
    cancelEdit: "Cancelar",
    showReviewed: "Mostrar também as já revisadas",
    attemptN: (n, pct) => `${n}ª tentativa · ${pct}%`,
    sittingCounts: (n, total) => `Esta é a sua ${n}ª tentativa de ${total}, a que vale como resultado.`,
    sittingOther: (n, total, counting, pct) => `Esta é a sua ${n}ª tentativa de ${total}. O resultado que vale é o da ${counting}ª tentativa (${pct}%).`,
    counts: "vale",
    cancelRetake: "Cancelar pedido",
    retakePending: "Vai refazer",
    retakeAsked: "O membro já pode refazer a avaliação.",
    retakeCancelled: "Pedido cancelado.",
    retakeRequested: "Seu educador pediu para refazer",
    retakeAction: "Refazer a avaliação",
    feedbackPlaceholder: "Comentário para o membro (opcional)",
    approvedLabel: "Aprovados",
    doneLabel: "Fizeram",
    toCorrect: (n) => (n === 1 ? "1 resposta para corrigir" : `${n} respostas para corrigir`),
    settings: "Dados da avaliação",
    descriptionLabel: "Descrição",
    descriptionHint: "Aparece para o membro na lista de avaliações.",
    passThreshold: "Nota mínima (%)",
    allowRetakes: "Permitir refazer",
    allowRetakesHint: "Desligado, cada membro envia a avaliação uma única vez.",
    publish: "Publicar",
    unpublish: "Voltar a rascunho",
    draftHint: "Só os administradores veem um rascunho.",
    publishedHint: "Os educadores já podem atribuí-la aos membros.",
    questionsTitle: "Perguntas",
    preview: "Ver como membro",
    previewNote: "Pré-visualização: as respostas não são guardadas.",
    backToEvaluation: "Voltar para a avaliação",
    deleteTitle: "Excluir a avaliação?",
    deleteBody: "A avaliação e as atribuições são apagadas. Não é possível excluir uma avaliação que já tem respostas.",
    members: "Membros",
    membersAdmin: "Quem deve fazer esta avaliação.",
    membersEducator: "Os membros que você acompanha e que devem fazer esta avaliação.",
    assign: "Atribuir membros",
    search: "Nome, equipe, programa ou turma",
    selectAll: (n) => (n === 1 ? "Marcar o único da lista" : `Marcar os ${n} da lista`),
    clearAll: (n) => (n === 1 ? "Desmarcar o único da lista" : `Desmarcar os ${n} da lista`),
    selectedCount: (n) => (n === 1 ? "1 selecionado" : `${n} selecionados`),
    noneAssigned: "Nenhum membro atribuído ainda.",
    noMatch: "Nenhum membro encontrado.",
    noMembers: "Você ainda não acompanha nenhuma equipe com membros.",
    publishFirst: "Publique a avaliação para atribuí-la aos membros.",
    results: "Resultados",
    resultsNone: "Os resultados aparecem aqui quando a avaliação for atribuída.",
    member: "Membro",
    result: "Resultado",
    notTaken: "Não fez",
    attempts: (n) => (n === 1 ? "1 tentativa" : `${n} tentativas`),
    seeAnswers: "Ver respostas",
    answersOf: (name) => `Respostas de ${name}`,
    byQuestion: "Acertos por pergunta",
    rightOf: (right, total) => `${right} de ${total}`,
    corrections: "Correções",
    correctionsDescription: "As respostas escritas dos seus membros, para ler e comentar.",
    noCorrections: "Nenhuma resposta para corrigir.",
  },
  missao: {
    title: "Áreas de missão",
    body: "Região → país → local (centro de testemunho). Cada equipe aponta para um local; o país e a região vêm daí.",
    resultsTitle: "Resultados por área",
    resultsBody: "Convidados por região, país, local e equipe no projeto de testemunho ativo.",
    regiao: "Região",
    pais: "País",
    local: "Local",
    equipe: "Equipe",
    semArea: "Sem área definida",
    addRegiao: "Nova região",
    addPais: "Novo país",
    addLocal: "Novo local",
    name: "Nome",
    byProgram: "Por programa",
    guests: "Convidados",
    forms: "Fichas",
    alerts: "Atenção",
    members: "Membros",
    membersWithGuest: "Com convidado",
    noTeams: "Nenhuma equipe no projeto de testemunho ainda.",
    areaLabel: "Área de missão (local)",
    noArea: "Sem área",
    saved: "Área salva",
    deleted: "Área apagada",
    expandAll: "Abrir tudo",
    collapseAll: "Fechar tudo",
  },
  biblioteca: {
    title: "Biblioteca",
    description: "Livros, materiais e vídeos que aparecem na biblioteca para pastores, membros e educadores. Os que vêm com o site ficam listados abaixo; aqui você adiciona novos por link.",
    add: "Adicionar à biblioteca",
    editItem: "Editar item",
    tipos: { livro: "Livros", material: "Materiais", video: "Vídeos" },
    tipo: "Tipo",
    idioma: "Idioma",
    titulo: "Título",
    subtitulo: "Subtítulo",
    url: "Link do arquivo",
    urlHint: "Um PDF ou documento acessível por link (Google Drive, Bunny, site). Abre em uma nova aba.",
    urlVideo: "Link do vídeo",
    urlVideoHint: "YouTube (a miniatura vem sozinha) ou outro link de vídeo.",
    thumbnail: "Link da miniatura (opcional)",
    published: "Publicado na biblioteca",
    hidden: "Oculto",
    hide: "Ocultar",
    publish: "Publicar",
    saved: "Item salvo",
    remove: "Apagar da biblioteca",
    removed: "Item apagado",
    empty: "Nada adicionado ainda neste tipo. Use \"Adicionar à biblioteca\".",
    shipped: "Já na biblioteca (vem com o site)",
    shippedHint: "Estes itens fazem parte do código do site e mudam em uma atualização, não por aqui.",
    addedBooks: "Outros livros",
    addedVideos: "Outros vídeos",
    open: "Abrir",
  },
};

const MESSAGES: Record<UserLanguage, PainelMessages> = { pt, en: pt, es: pt };

export function getPainelMessages(language: UserLanguage) {
  return MESSAGES[language] ?? pt;
}
