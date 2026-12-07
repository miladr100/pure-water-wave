# Decisões pendentes

Perguntas abertas para o grupo. Cada uma tem a **premissa** adotada nos
requisitos enquanto não há resposta; se a resposta for outra, o documento
indicado muda. Atualizar a tabela de "Decisões já tomadas" no README quando
fechar.

| # | Pergunta | Para quem | Premissa adotada | Afeta |
|---|---|---|---|---|
| 1 | ~~**Equipes:** as equipes de RM são as mesmas do testemunho, ou cada projeto monta as suas?~~ **Decidido 06/11 (Victor):** cada projeto tem as suas. | — | Cada projeto tem as suas; "copiar do projeto anterior" cobre o caso de repetir. | P2 |
| 2 | ~~**Líquido:** vale a fórmula do relatório atual ou a da contabilidade? O dízimo entra?~~ **Decidido 06/11 (Victor):** dinheiro + pix − despesas, dízimo fora. | — | Fórmula A, parametrizável por projeto. | P3 |
| 3 | **Nova meta:** confirma média × 1,3, arredondado para cima a R$ 50, mínimo R$ 300? Com que frequência recalcular? | Yeseong | Sim; recálculo proposto a cada 10 dias, aplicado pelo educador. | P3 |
| 4 | **Material:** sem estoque, mantemos levou/voltou/restaurou no relatório? | Yeseong, Sr. Sérgio | Sim, informativo. | P3 |
| 5 | **Moeda:** equipes fora do Brasil reportam em reais ou na moeda local? | Yeseong | Uma moeda por projeto (R$); moeda estrangeira em espécie como texto. | P3, P7 |
| 6 | **Relatório do capitão:** quem valida o do próprio capitão? | Yeseong, Wang Song | O educador. | P3, P5 |
| 7 | **Ranking:** membros e equipes devem ver ranking (posição entre equipes/membros)? | Yeseong | Membro vê só a própria equipe vs. meta; ranking entre equipes só para educadores. | P3, P6 |
| 8 | **Meta do programa:** o membro vê a meta e o total do programa? | Yeseong | Não por padrão; interruptor no projeto. | P3 |
| 9 | **Projetos simultâneos:** pode haver um projeto de RM e um de testemunho ativos ao mesmo tempo? | Yeseong | **Decidido (Victor, 07/12/2026):** sim, quantos forem, de qualquer tipo; cada equipe pertence a um projeto, e cada membro vê os módulos dos projetos das suas equipes. | P2 |
| 10 | **Dia de descanso:** fixo (domingos) ou por projeto? Pode haver relatório em dia de descanso? | Yeseong | Por projeto; relatório em descanso só se o educador liberar. | P2, P3 |
| 11 | **Pré-Gateway:** quais dados o membro registra no primeiro contato? "Oração CSW – 1000x" é um acontecimento ou um campo? | Milad | Nome, telefone, cidade, interesses, disponibilidade; CSW é um tipo de acontecimento. | P4 |
| 12 | **Sugestões:** os textos e prazos (7 dias, 14 dias) estão bons? Quem os mantém? | Milad | Administrador edita em Configurações. | P4 |
| 13 | **Ficha em PDF:** continua sendo anexada pelo membro, ou só pelo educador? | Wang Song | Membro anexa; educador pode substituir. | P4 |
| 14 | **Dados de exemplo:** importar os 908 convidados e as 39 equipes do sistema de Wang Song para um ambiente de testes? | Wang Song | Sim, só em testes. | P7 |
| 15 | **Nome e domínio:** o painel se chama "Painel HJ Team"? Fica em purewaterwave.org/painel? Nome da PWA instalada? | Milad, Yeseong | "Painel HJ Team", `/painel`; a PWA se chama "Água Pura" (nome do site) e começa em `/login` — implementado assim em 09/11. | P6 |
| 16 | **Login do site:** o botão Login leva membros a `/painel` e pastores a `/biblioteca`; o site público não muda. OK? | Milad | Sim. | P1 |
| 17 | ~~**Educador = administrador?**~~ **Decidido 06/11 (Victor):** dois papéis e dois painéis ligeiramente diferentes; o administrador administra o site e é quem adiciona e remove educadores. | — | Ver P1 e P5. | P1, P5 |
| 18 | **Lembretes:** push/e-mail às 20h e resumo do capitão às 22h, fuso de São Paulo? | Yeseong | Sim, configurável por projeto. | P3, P6 |
| 19 | **Chatbot de WhatsApp:** o bot do Wang Song entra na primeira versão? | Wang Song, Yeseong | Não; PWA primeiro; bot depois se fizer falta. | — |
| 20 | **Backups e ambiente:** Mongo Atlas de quem (conta do Milad)? Quem tem acesso? | Milad | Atlas na conta do site; `dev`/`qa` em clusters free separados. | P7 |

| 21 | **Validação do próprio relatório:** o capitão valida o da sua equipe; o dele mesmo, quem valida? **Premissa adotada 09/11 (Victor/Claude):** o capitão não valida o próprio relatório — o educador da equipe (ou um administrador) valida. | Yeseong | Implementado assim na versão navegável; muda em uma linha se o grupo preferir. | P3 |

| 22 | **Perfil por programa:** os campos são estes mesmos — HJA: curso em que se formou; HJR: família Cheon Bo; PW: há quanto tempo é membro — ou faltam outros (formação, tempo de igreja)? | Yeseong | Os três, mais "outras formações" e "membro desde" para todos; o educador preenche família Cheon Bo, 2ª geração, pais, espíritos libertados e padrão de vida de fé, que o membro não vê. | P1 |
| 23 | **Equipes do testemunho:** o projeto de testemunho monta as suas equipes, ou usa as do RM que está rodando? | Yeseong, Wang Song | Enquanto o projeto de testemunho não tem equipes, o painel usa as do projeto de RM ativo (é assim no Início, em Por área e no Caixa). | P2, P4 |
| 24 | **Taxa de estadia:** por membro e por dia, lançada pela capitã por período (como está), ou automática aos domingos como no sistema do Wang Song? | Yeseong | Manual por período; automática depois, se fizer falta (não há worker na Vercel). | P4 |
| 25 | **WhatsApp para avisos:** de que número saem as mensagens — um número da Água Pura (novo portfólio Meta) ou o da FFPUM Marketing? Quem paga (cerca de US$ 0,007 por mensagem no Brasil)? Quais avisos valem a pena (reunião pedida/respondida; mudança de equipe; lembrete do relatório)? | Milad, Yeseong, Victor | Reunião pedida e respondida pela API quando houver número; o resto pelo sino e e-mail; link manual de WhatsApp sempre. | P8 |
| 26 | **Domínio e e-mail:** o Resend do site (contact@purewaterwave.org) manda os avisos de reunião? O demo (pww-painel) não tem RESEND_API_KEY. | Milad | Sim, o mesmo remetente; só precisa da chave no ambiente. | P8 |
| 27 | **Módulo Testemunho:** o modo "automático" (aparece com projeto ativo) é o padrão certo? | Milad | **Decidido (Victor, 15/11/2026):** sim. Desde 07/12/2026, em "automático" o membro vê Testemunho quando a sua equipe está num projeto de testemunho ativo; o administrador ainda pode trocar em Configurações ("sempre" ou "oculto"). | P6 |

| 28 | **Ponto de atenção:** a regra "o indicador seguinte abaixo de 30 % do anterior, a partir de 3 convidados" está boa, ou o grupo prefere outros limiares? | Yeseong | 3 e 30 % (`ATENCAO_MINIMO`, `ATENCAO_RAZAO`); mudam em um lugar. | P4 |
| 29 | **Dados gerais do curso:** quem conta como "Time HJ" — todo membro com conta, só quem está em equipe do RM ativo, ou quem tem programa no perfil? E o "destaque no testemunho" é quem mais levou ao Jardim (como está) ou quem mais convidou? | Yeseong | Equipes do RM ativo + quem tem programa; destaque = Jardim primeiro, depois convidados. O campo Sexo (masculino/feminino) é preenchido pelo membro ou pelo educador. | P5, P1 |

## Premissas gerais

- Interface em português do Brasil, com en/es pelos catálogos existentes.
- O site público não muda; só quem entra vê o painel.
- Nada de IA na primeira versão (sugestões por regra).
- Ordem de entrega: P1+P2 → P3 (RM) → P6 (PWA) → P4 (testemunho) → P5 completo.
- Papéis mudam no banco na hora; o cookie de sessão (7 dias) só acompanha no próximo login ou quando a pessoa edita o perfil. Tirar alguém de educador não derruba a sessão dele na academia até lá — aceito por enquanto (ver P1).
