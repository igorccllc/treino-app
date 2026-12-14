/*
 * Catálogo de exercícios — fonte única de verdade.
 *
 * Carregado tanto pela página (<script src>) quanto pelo service worker
 * (importScripts). É por isso que ele se anexa a `self` em vez de usar
 * `const`: a lista de imagens a pré-cachear é derivada daqui, e não
 * reescrita à mão no sw.js. Adicionar exercício = mexer só neste arquivo
 * e, quando não houver `visualId`, incluir os dois JPGs em ./exercises/.
 *
 * Campos por exercício:
 *   id          usado na chave do histórico e no nome das imagens
 *   name        rótulo exibido
 *   detail      musculatura envolvida, em texto livre
 *   target      região destacada no body-map (classe CSS target-*)
 *   targetLabel foco principal, por extenso
 *   sets        número de séries sugerido
 *   optional    fora da seleção padrão do grupo
 *   visualId    exercício existente usado como referência visual equivalente
 *   noVisual    sem foto fiel: usa a ilustração animada de figures.js, se houver,
 *               ou só o mapa muscular e os passos
 *   tips        passos exibidos no "Ver movimento"
 */
self.REP_WORKOUT_PLAN = [
  { id: "peito", label: "Peito", icon: "◒", code: "Treino A", exercises: [
    { id: "supino-reto", name: "Supino reto", detail: "Peitoral • Tríceps", target: "chest", targetLabel: "peitoral", sets: 4, tips: ["Apoie os pés e mantenha as escápulas firmes.", "Desça a barra com controle até a linha do peito.", "Empurre sem tirar os ombros do banco."] },
    { id: "supino-inclinado", name: "Supino inclinado", detail: "Peitoral superior", target: "chest", targetLabel: "peitoral superior", sets: 3, tips: ["Ajuste o banco entre 30° e 45°.", "Desça os halteres ao lado do peito.", "Suba mantendo os punhos alinhados."] },
    { id: "crucifixo", name: "Crucifixo com halteres", detail: "Peitoral", target: "chest", targetLabel: "peitoral", sets: 3, tips: ["Mantenha uma leve flexão nos cotovelos.", "Abra até sentir o peitoral alongar.", "Feche os braços sem bater os halteres."] },
    { id: "crossover", name: "Crossover", detail: "Peitoral • Core", target: "chest", targetLabel: "peitoral", sets: 3, tips: ["Incline o tronco levemente.", "Traga as mãos à frente do corpo.", "Retorne devagar, sem perder a postura."] },
    { id: "dips-peito", name: "Paralelas para peito", detail: "Peitoral inferior • Tríceps", target: "chest", targetLabel: "peitoral inferior", sets: 3, optional: true, tips: ["Incline o tronco levemente à frente.", "Desça até sentir o peitoral alongar.", "Suba sem travar os cotovelos."] },
    { id: "flexao", name: "Flexão de braços", detail: "Peitoral • Tríceps", target: "chest", targetLabel: "peitoral", sets: 3, optional: true, tips: ["Mantenha o corpo alinhado.", "Desça o peito com os cotovelos controlados.", "Empurre o chão mantendo o abdômen firme."] },
    { id: "supino-declinado", name: "Supino declinado", detail: "Peitoral inferior", target: "chest", targetLabel: "peitoral inferior", sets: 3, optional: true, tips: ["Prenda os pés e estabilize as escápulas.", "Desça os halteres na linha inferior do peito.", "Suba com controle e punhos alinhados."] },
    { id: "chest-press-maquina", name: "Chest press na máquina", detail: "Peitoral • Tríceps", target: "chest", targetLabel: "peitoral", sets: 3, optional: true, noVisual: true, tips: ["Ajuste o banco para as manoplas ficarem na linha do peito.", "Empurre sem tirar as costas do encosto.", "Retorne com controle até sentir o peitoral alongar."] },
    { id: "peck-deck", name: "Crucifixo na máquina (Peck deck / Butterfly)", detail: "Peitoral", target: "chest", targetLabel: "peitoral", sets: 3, optional: true, noVisual: true, tips: ["Ajuste o banco para os cotovelos ficarem na linha do peito.", "Feche os braços contraindo o peitoral.", "Abra devagar sem deixar os ombros avançarem."] },
    { id: "supino-inclinado-maquina", name: "Supino inclinado na máquina (Incline chest press)", detail: "Peitoral superior • Ombros • Tríceps", target: "chest", targetLabel: "peitoral superior", sets: 3, optional: true, noVisual: true, tips: ["Ajuste o banco para as manoplas ficarem na altura da parte de cima do peito.", "Empurre para cima e para a frente sem tirar as costas e a cabeça do encosto.", "Volte devagar até sentir o peitoral alongar, sem deixar a carga bater."] }
  ]},
  { id: "costas", label: "Costas", icon: "⌁", code: "Treino B", exercises: [
    { id: "puxada", name: "Puxada frontal", detail: "Dorsais • Bíceps", target: "back", targetLabel: "dorsais", sets: 4, tips: ["Segure a barra um pouco além dos ombros.", "Puxe em direção à parte alta do peito.", "Suba controlando sem encolher os ombros."] },
    { id: "remada", name: "Remada baixa", detail: "Dorsais • Romboides", target: "back", targetLabel: "dorsais e romboides", sets: 3, tips: ["Mantenha a coluna neutra.", "Puxe o cabo em direção ao abdômen.", "Aproxime as escápulas no fim do movimento."] },
    { id: "serrote", name: "Remada unilateral", detail: "Dorsais", target: "back", targetLabel: "dorsais", sets: 3, tips: ["Apoie mão e joelho no banco.", "Puxe o halter perto do quadril.", "Evite girar o tronco durante a repetição."] },
    { id: "pulldown", name: "Pulldown", detail: "Dorsais", target: "back", targetLabel: "dorsais", sets: 3, tips: ["Mantenha os braços quase estendidos.", "Leve a barra até as coxas.", "Controle a volta e preserve o tronco firme."] },
    { id: "barra-fixa", name: "Barra fixa", detail: "Dorsais • Bíceps", target: "back", targetLabel: "dorsais", sets: 3, optional: true, tips: ["Comece com os ombros encaixados.", "Puxe o peito em direção à barra.", "Desça de forma controlada até estender os braços."] },
    { id: "remada-t", name: "Remada T", detail: "Dorsais • Romboides", target: "back", targetLabel: "meio das costas", sets: 3, optional: true, tips: ["Mantenha o tronco estável.", "Puxe a carga em direção ao peito.", "Aproxime as escápulas sem encolher os ombros."] },
    { id: "hiperextensao", name: "Hiperextensão lombar", detail: "Lombar • Glúteos", target: "back", targetLabel: "lombar", sets: 3, optional: true, tips: ["Apoie o quadril no banco.", "Desça mantendo a coluna neutra.", "Suba até alinhar o tronco, sem hiperestender."] },
    { id: "puxada-neutra", name: "Puxada com pegada neutra", detail: "Dorsais • Bíceps", target: "back", targetLabel: "dorsais", sets: 3, optional: true, noVisual: true, tips: ["Segure o triângulo ou as manoplas com as palmas voltadas entre si.", "Puxe em direção à parte alta do peito.", "Estenda os braços controlando a subida dos ombros."] },
    { id: "puxada-aberta-supinada", name: "Puxada aberta supinada", detail: "Dorsais • Bíceps", target: "back", targetLabel: "dorsais", sets: 4, optional: true, noVisual: true, tips: ["Segure a barra aberta com as palmas voltadas para você.", "Puxe em direção à parte alta do peito, cotovelos para baixo.", "Suba controlando sem encolher os ombros."] },
    { id: "remada-articulada-neutra-unilateral", name: "Remada articulada neutra unilateral", detail: "Dorsais • Romboides", target: "back", targetLabel: "dorsais", sets: 3, optional: true, noVisual: true, tips: ["Apoie o peito e segure a manopla com pegada neutra.", "Puxe um braço por vez levando o cotovelo para trás do tronco.", "Retorne devagar sem girar o tronco."] },
    { id: "remada-articulada", name: "Remada sentada articulada (máquina de anilhas)", detail: "Dorsais • Trapézio • Romboides • Bíceps", target: "back", targetLabel: "dorsais e meio das costas", sets: 3, optional: true, noVisual: true, tips: ["Ajuste o banco para o peito encostar no apoio e as manoplas ficarem na altura do peito.", "Puxe as manoplas levando os cotovelos para trás e juntando as escápulas.", "Volte devagar até esticar os braços, sem tirar o peito do apoio."] },
    { id: "remada-media-polia", name: "Remada média na polia", detail: "Romboides • Trapézio médio • Dorsais", target: "back", targetLabel: "meio das costas", sets: 3, optional: true, noVisual: true, tips: ["Sente com a coluna neutra, peito aberto e pés firmes no apoio.", "Puxe o cabo na altura do meio do tronco, levando os cotovelos para trás.", "Aproxime as escápulas no fim e volte sem embalar o tronco."] }
  ]},
  { id: "pernas", label: "Pernas", icon: "⟋", code: "Treino C", exercises: [
    { id: "agachamento", name: "Agachamento livre", detail: "Quadríceps • Glúteos", target: "quads", targetLabel: "quadríceps", sets: 4, tips: ["Mantenha os pés firmes e o abdômen ativo.", "Desça com joelhos acompanhando a ponta dos pés.", "Suba empurrando o chão, sem curvar a coluna."] },
    { id: "legpress", name: "Leg press", detail: "Quadríceps • Glúteos", target: "quads", targetLabel: "quadríceps e glúteos", sets: 4, tips: ["Apoie toda a lombar no encosto.", "Desça a plataforma com controle.", "Estenda sem travar completamente os joelhos."] },
    { id: "extensora", name: "Cadeira extensora", detail: "Quadríceps", target: "quads", targetLabel: "quadríceps", sets: 3, tips: ["Alinhe o joelho ao eixo da máquina.", "Estenda as pernas sem tirar o quadril do banco.", "Desça lentamente até a posição inicial."] },
    { id: "flexora", name: "Mesa flexora", detail: "Posteriores", target: "hamstrings", targetLabel: "posteriores da coxa", sets: 3, tips: ["Mantenha o quadril apoiado.", "Flexione os joelhos até onde controlar.", "Retorne sem deixar o peso bater."] },
    { id: "panturrilha", name: "Panturrilha em pé", detail: "Panturrilhas", target: "calves", targetLabel: "panturrilhas", sets: 4, tips: ["Apoie a parte da frente dos pés.", "Suba o calcanhar o máximo possível.", "Desça devagar até alongar a panturrilha."] },
    { id: "stiff", name: "Stiff / Terra romeno", detail: "Posteriores • Glúteos", target: "hamstrings", targetLabel: "posteriores da coxa", sets: 3, optional: true, tips: ["Mantenha a coluna neutra e joelhos destravados.", "Leve o quadril para trás enquanto desce a barra.", "Suba contraindo glúteos e posteriores."] },
    { id: "afundo", name: "Afundo com halteres", detail: "Quadríceps • Glúteos", target: "quads", targetLabel: "quadríceps e glúteos", sets: 3, optional: true, tips: ["Dê um passo confortável à frente.", "Desça mantendo o joelho alinhado ao pé.", "Empurre o chão com a perna da frente."] },
    { id: "elevacao-pelvica", name: "Elevação pélvica", detail: "Glúteos • Posteriores", target: "hamstrings", targetLabel: "glúteos", sets: 4, optional: true, tips: ["Apoie as escápulas no banco.", "Eleve o quadril mantendo as costelas baixas.", "Contraia os glúteos no topo sem arquear a lombar."] },
    { id: "panturrilha-sentado", name: "Panturrilha sentado", detail: "Panturrilhas", target: "calves", targetLabel: "panturrilhas", sets: 4, optional: true, tips: ["Apoie a ponta dos pés na plataforma.", "Eleve os calcanhares até o máximo controle.", "Desça lentamente até alongar."] },
    { id: "agachamento-sumo", name: "Agachamento sumô", detail: "Glúteos • Adutores • Quadríceps", target: "quads", targetLabel: "glúteos e parte interna das coxas", sets: 3, optional: true, visualId: "agachamento", tips: ["Afaste os pés e aponte as pontas levemente para fora.", "Desça mantendo os joelhos alinhados aos pés.", "Suba contraindo glúteos e empurrando o chão."] },
    { id: "passada", name: "Passada com halteres", detail: "Quadríceps • Glúteos", target: "quads", targetLabel: "quadríceps e glúteos", sets: 3, optional: true, visualId: "afundo", tips: ["Dê passos estáveis e mantenha o tronco ereto.", "Desça o joelho de trás em direção ao chão.", "Impulsione com a perna da frente e avance."] },
    { id: "agachamento-smith", name: "Agachamento guiado (Smith)", detail: "Quadríceps • Glúteos", target: "quads", targetLabel: "quadríceps e glúteos", sets: 3, optional: true, noVisual: true, tips: ["Posicione os pés levemente à frente da barra.", "Desça mantendo o tronco firme e os joelhos alinhados aos pés.", "Suba empurrando o chão sem travar os joelhos."] }
  ]},
  { id: "ombros", label: "Ombros", icon: "◇", code: "Treino D", exercises: [
    { id: "desenvolvimento", name: "Desenvolvimento", detail: "Deltoides • Tríceps", target: "shoulders", targetLabel: "ombros", sets: 4, tips: ["Mantenha o tronco firme e os punhos alinhados.", "Empurre os halteres acima da cabeça.", "Desça até os cotovelos ficarem próximos de 90°."] },
    { id: "elevacao-lateral", name: "Elevação lateral", detail: "Deltoide lateral", target: "shoulders", targetLabel: "deltoides laterais", sets: 3, tips: ["Use uma leve flexão nos cotovelos.", "Eleve até a linha dos ombros.", "Desça controlando, sem embalar o corpo."] },
    { id: "facepull", name: "Face pull", detail: "Deltoide posterior", target: "rear-shoulders", targetLabel: "deltoides posteriores", sets: 3, tips: ["Posicione a corda na altura do rosto.", "Puxe separando as pontas da corda.", "Mantenha os cotovelos altos e controle a volta."] },
    { id: "arnold-press", name: "Desenvolvimento Arnold", detail: "Deltoides • Tríceps", target: "shoulders", targetLabel: "ombros", sets: 3, optional: true, tips: ["Comece com as palmas voltadas para você.", "Gire os braços enquanto empurra os halteres.", "Retorne pelo mesmo caminho com controle."] },
    { id: "elevacao-frontal", name: "Elevação frontal", detail: "Deltoide anterior", target: "shoulders", targetLabel: "deltoides anteriores", sets: 3, optional: true, tips: ["Mantenha uma leve flexão nos cotovelos.", "Eleve os halteres até a linha dos ombros.", "Desça sem embalar o tronco."] },
    { id: "voador-inverso", name: "Voador inverso (Butterfly invertido)", detail: "Deltoide posterior • Trapézio • Romboides", target: "rear-shoulders", targetLabel: "parte de trás do ombro e meio das costas", sets: 3, optional: true, tips: ["Na máquina Butterfly, gire os braços da máquina para trás e sente de frente para ela, com o peito no encosto.", "Segure as manoplas e abra os braços até quase alinharem com o peito, sem encolher os ombros.", "Volte devagar à posição inicial."] },
    { id: "desenvolvimento-maquina", name: "Desenvolvimento na máquina", detail: "Deltoides • Tríceps", target: "shoulders", targetLabel: "ombros", sets: 3, optional: true, noVisual: true, tips: ["Ajuste o banco para as manoplas começarem na altura dos ombros.", "Empurre mantendo as costas apoiadas.", "Desça com controle sem deixar os cotovelos fecharem."] },
    { id: "elevacao-lateral-polia", name: "Elevação lateral na polia", detail: "Deltoide lateral", target: "shoulders", targetLabel: "deltoides laterais", sets: 3, optional: true, noVisual: true, tips: ["Posicione a polia baixa e mantenha o tronco estável.", "Eleve o braço até a linha do ombro.", "Desça devagar mantendo tensão no cabo."] }
  ]},
  { id: "biceps", label: "Bíceps", icon: "⌇", code: "Treino E", exercises: [
    { id: "rosca-direta", name: "Rosca direta", detail: "Bíceps", target: "biceps", targetLabel: "bíceps", sets: 3, tips: ["Mantenha os cotovelos perto do tronco.", "Flexione sem projetar os ombros.", "Desça a barra de forma controlada."] },
    { id: "rosca-martelo", name: "Rosca martelo", detail: "Bíceps • Braquial", target: "biceps", targetLabel: "bíceps e braquial", sets: 3, tips: ["Segure os halteres com as palmas para dentro.", "Suba sem afastar os cotovelos.", "Controle toda a descida."] },
    { id: "rosca-scott", name: "Rosca Scott", detail: "Bíceps", target: "biceps", targetLabel: "bíceps", sets: 3, optional: true, tips: ["Apoie totalmente os braços no banco.", "Flexione os cotovelos sem levantar os ombros.", "Desça até quase estender os braços."] },
    { id: "rosca-concentrada", name: "Rosca concentrada", detail: "Bíceps", target: "biceps", targetLabel: "bíceps", sets: 3, optional: true, tips: ["Apoie o cotovelo na parte interna da coxa.", "Suba o halter contraindo o bíceps.", "Desça lentamente sem perder a posição."] },
    { id: "rosca-inclinada", name: "Rosca inclinada", detail: "Bíceps", target: "biceps", targetLabel: "bíceps", sets: 3, optional: true, tips: ["Mantenha as costas apoiadas no banco.", "Flexione sem projetar os cotovelos.", "Controle a descida até alongar o bíceps."] },
    { id: "rosca-alternada", name: "Rosca alternada", detail: "Bíceps", target: "biceps", targetLabel: "bíceps", sets: 3, optional: true, visualId: "rosca-direta", tips: ["Mantenha os cotovelos junto ao tronco.", "Suba um halter de cada vez girando a palma para cima.", "Desça controlando antes de alternar o braço."] },
    { id: "rosca-cabo", name: "Rosca bíceps no cabo", detail: "Bíceps • Tensão contínua", target: "biceps", targetLabel: "bíceps", sets: 3, optional: true, noVisual: true, tips: ["Use a polia baixa e mantenha os cotovelos fixos.", "Flexione até aproximar as mãos dos ombros.", "Retorne sem deixar as placas encostarem."] },
    { id: "rosca-bayesian", name: "Rosca Bayesian", detail: "Bíceps (cabeça longa)", target: "biceps", targetLabel: "bíceps", sets: 4, optional: true, noVisual: true, tips: ["De costas para a polia baixa, deixe o braço levemente atrás do tronco.", "Flexione o cotovelo sem trazer o ombro para frente.", "Desça até alongar bem o bíceps."] },
    { id: "rosca-martelo-corda", name: "Rosca martelo com corda na polia baixa", detail: "Bíceps • Braquial", target: "biceps", targetLabel: "bíceps e braquial", sets: 3, optional: true, noVisual: true, tips: ["Segure a corda com as palmas voltadas entre si.", "Suba mantendo os cotovelos colados ao corpo.", "Desça controlando sem deixar as placas encostarem."] },
    { id: "rosca-unilateral-halter", name: "Rosca unilateral com halter", detail: "Bíceps", target: "biceps", targetLabel: "bíceps", sets: 3, optional: true, noVisual: true, tips: ["Em pé, segure um halter com a palma para a frente e o outro braço relaxado.", "Suba o halter dobrando só o cotovelo, sem afastá-lo do corpo nem balançar o tronco.", "Desça devagar até esticar o braço. Faça todas as repetições e troque de lado."] }
  ]},
  { id: "triceps", label: "Tríceps", icon: "⌁", code: "Treino F", exercises: [
    { id: "triceps-polia", name: "Tríceps na polia", detail: "Tríceps", target: "triceps", targetLabel: "tríceps", sets: 3, tips: ["Trave os cotovelos junto ao corpo.", "Estenda os braços até o final.", "Volte sem deixar os ombros avançarem."] },
    { id: "triceps-frances", name: "Tríceps francês", detail: "Tríceps", target: "triceps", targetLabel: "tríceps", sets: 3, tips: ["Mantenha os cotovelos apontados para frente.", "Desça o halter atrás da cabeça.", "Estenda os braços sem arquear a lombar."] },
    { id: "paralelas-triceps", name: "Tríceps paralela livre", detail: "Tríceps • Peitoral", target: "triceps", targetLabel: "tríceps", sets: 3, optional: true, tips: ["Mantenha o tronco mais vertical.", "Desça com os cotovelos apontando para trás.", "Estenda os braços sem perder o controle."] },
    { id: "supino-fechado", name: "Supino fechado", detail: "Tríceps • Peitoral", target: "triceps", targetLabel: "tríceps", sets: 3, optional: true, tips: ["Use uma pegada na largura dos ombros.", "Desça a barra mantendo os cotovelos próximos.", "Empurre concentrando a força nos tríceps."] },
    { id: "triceps-testa", name: "Tríceps testa", detail: "Tríceps", target: "triceps", targetLabel: "tríceps", sets: 3, optional: true, tips: ["Mantenha os braços apontados para cima.", "Flexione apenas os cotovelos.", "Estenda sem deixar os cotovelos abrirem."] },
    { id: "triceps-corda", name: "Tríceps corda", detail: "Tríceps", target: "triceps", targetLabel: "tríceps", sets: 3, optional: true, noVisual: true, tips: ["Mantenha os cotovelos colados ao corpo.", "Estenda e separe as pontas da corda no final.", "Volte devagar sem mover os ombros."] },
    { id: "triceps-unilateral", name: "Tríceps unilateral na polia", detail: "Tríceps", target: "triceps", targetLabel: "tríceps", sets: 3, optional: true, visualId: "triceps-polia", tips: ["Posicione a polia alta e estabilize o ombro.", "Estenda um braço mantendo o cotovelo parado.", "Retorne com controle e repita do outro lado."] }
  ]},
  { id: "core", label: "Core", icon: "◎", code: "Treino G", exercises: [
    { id: "prancha", name: "Prancha", detail: "Core • Estabilidade", target: "core", targetLabel: "core", sets: 3, tips: ["Alinhe ombros, quadril e calcanhares.", "Contraia abdômen e glúteos.", "Respire normalmente sem deixar o quadril cair."] },
    { id: "abdominal-cabo", name: "Abdominal no cabo", detail: "Abdômen", target: "core", targetLabel: "abdômen", sets: 3, tips: ["Mantenha o quadril estável.", "Flexione o tronco aproximando costelas e quadril.", "Retorne devagar sem puxar apenas com os braços."] },
    { id: "elevacao-pernas", name: "Elevação de pernas", detail: "Abdômen inferior", target: "lower-core", targetLabel: "abdômen inferior", sets: 3, tips: ["Mantenha a lombar estável.", "Eleve as pernas com controle.", "Desça sem relaxar totalmente o abdômen."] },
    { id: "bicicleta", name: "Abdominal bicicleta", detail: "Abdômen • Oblíquos", target: "core", targetLabel: "abdômen e oblíquos", sets: 3, optional: true, tips: ["Mantenha a lombar próxima ao chão.", "Aproxime cotovelo e joelho opostos.", "Alterne os lados sem puxar o pescoço."] },
    { id: "russian-twist", name: "Russian twist", detail: "Oblíquos • Core", target: "core", targetLabel: "oblíquos", sets: 3, optional: true, tips: ["Incline o tronco mantendo a coluna neutra.", "Gire as costelas de um lado ao outro.", "Mantenha o abdômen ativo durante todo o movimento."] },
    { id: "decline-crunch", name: "Abdominal declinado", detail: "Abdômen", target: "core", targetLabel: "abdômen", sets: 3, optional: true, tips: ["Prenda os pés no banco.", "Flexione o tronco usando o abdômen.", "Desça com controle sem relaxar completamente."] },
    { id: "ab-wheel", name: "Roda abdominal", detail: "Core • Ombros", target: "core", targetLabel: "core", sets: 3, optional: true, tips: ["Contraia abdômen e glúteos.", "Role para frente sem deixar a lombar ceder.", "Puxe a roda de volta mantendo o tronco firme."] }
  ]}
];

/*
 * Treino em casa: só peso do corpo (no máximo uma cadeira ou o chão).
 * Exercícios que já existem no catálogo entram pelo mesmo id, então o
 * histórico de uma flexão feita em casa ou na academia é um só.
 */
(function () {
  const byId = id => self.REP_WORKOUT_PLAN.flatMap(group => group.exercises).find(exercise => exercise.id === id);
  const reuse = (id, overrides) => Object.assign({}, byId(id), overrides);
  self.REP_WORKOUT_PLAN.push({ id: "casa", label: "Em casa", icon: "⌂", code: "Treino Casa", exercises: [
    { id: "agachamento-livre-corpo", name: "Agachamento sem peso", detail: "Quadríceps • Glúteos", target: "quads", targetLabel: "quadríceps e glúteos", sets: 4, noVisual: true, tips: ["Pés na largura dos ombros, braços estendidos à frente para equilibrar.", "Leve o quadril para trás e desça até as coxas ficarem paralelas ao chão.", "Suba empurrando o chão com o pé inteiro, sem deixar os joelhos caírem para dentro."] },
    reuse("flexao", { optional: false }),
    { id: "afundo-livre", name: "Afundo sem peso", detail: "Quadríceps • Glúteos", target: "quads", targetLabel: "quadríceps e glúteos", sets: 3, visualId: "afundo", tips: ["Dê um passo largo à frente com as mãos na cintura.", "Desça até o joelho de trás quase encostar no chão.", "Volte empurrando com a perna da frente e troque de lado."] },
    { id: "ponte-gluteo", name: "Ponte de glúteo no chão", detail: "Glúteos • Posteriores", target: "hamstrings", targetLabel: "glúteos", sets: 3, noVisual: true, tips: ["Deite de barriga para cima, joelhos dobrados e pés apoiados no chão.", "Eleve o quadril até alinhar joelhos, quadril e ombros.", "Segure um segundo contraindo os glúteos e desça devagar."] },
    { id: "flexao-pike", name: "Flexão pike (ombros)", detail: "Deltoides • Tríceps", target: "shoulders", targetLabel: "ombros", sets: 3, noVisual: true, tips: ["Faça um V invertido: mãos e pés no chão, quadril lá em cima.", "Dobre os cotovelos levando o topo da cabeça em direção ao chão.", "Empurre de volta mantendo o quadril alto."] },
    { id: "triceps-cadeira", name: "Tríceps no banco ou cadeira", detail: "Tríceps", target: "triceps", targetLabel: "tríceps", sets: 3, noVisual: true, tips: ["Apoie as mãos na beirada de uma cadeira firme, de costas para ela.", "Desça dobrando os cotovelos para trás até uns 90°.", "Estenda os braços sem encolher os ombros. Pernas dobradas deixam mais fácil."] },
    { id: "superman", name: "Superman", detail: "Lombar • Costas • Glúteos", target: "back", targetLabel: "lombar e costas", sets: 3, noVisual: true, tips: ["Deite de bruços com os braços estendidos à frente.", "Eleve braços, peito e pernas do chão ao mesmo tempo.", "Segure dois segundos no alto e desça com controle."] },
    reuse("prancha", { optional: false }),
    { id: "flexao-diamante", name: "Flexão fechada (diamante)", detail: "Tríceps • Peitoral", target: "triceps", targetLabel: "tríceps", sets: 3, optional: true, visualId: "flexao", tips: ["Junte as mãos embaixo do peito formando um losango com os dedos.", "Desça mantendo os cotovelos perto do corpo.", "Empurre o chão com o corpo alinhado. Joelhos no chão deixam mais fácil."] },
    { id: "agachamento-bulgaro", name: "Agachamento búlgaro na cadeira", detail: "Quadríceps • Glúteos", target: "quads", targetLabel: "quadríceps e glúteos", sets: 3, optional: true, noVisual: true, tips: ["Apoie o peito do pé de trás no assento de uma cadeira.", "Desça com o tronco firme até a coxa da frente ficar paralela ao chão.", "Suba com a perna da frente e troque de lado."] },
    { id: "panturrilha-degrau", name: "Panturrilha no degrau", detail: "Panturrilhas", target: "calves", targetLabel: "panturrilhas", sets: 4, optional: true, noVisual: true, tips: ["Fique com a ponta dos pés na beirada de um degrau, segurando na parede.", "Suba o calcanhar o máximo possível.", "Desça devagar até abaixo da linha do degrau."] },
    { id: "prancha-lateral", name: "Prancha lateral", detail: "Oblíquos • Core", target: "core", targetLabel: "oblíquos", sets: 3, optional: true, noVisual: true, tips: ["Apoie o antebraço no chão embaixo do ombro, pernas estendidas.", "Eleve o quadril até o corpo formar uma linha reta.", "Segure o tempo combinado e troque de lado."] },
    reuse("bicicleta"),
    { id: "mountain-climber", name: "Escalador (mountain climber)", detail: "Core • Cardio", target: "core", targetLabel: "core", sets: 3, optional: true, noVisual: true, tips: ["Comece na posição de flexão, braços estendidos.", "Traga um joelho em direção ao peito e troque rápido de perna.", "Mantenha o quadril baixo e o abdômen firme o tempo todo."] },
    { id: "polichinelo", name: "Polichinelo", detail: "Cardio • Aquecimento", target: "calves", targetLabel: "corpo inteiro", sets: 3, optional: true, noVisual: true, tips: ["Comece em pé com os braços ao lado do corpo.", "Salte abrindo as pernas e levando os braços acima da cabeça.", "Salte de volta à posição inicial em ritmo constante."] }
  ]});
})();

/*
 * Movimentos equivalentes: mesmo músculo principal trabalhado do mesmo
 * jeito. Escolher dois do mesmo grupo na mesma ficha costuma ser
 * redundante, e o app avisa. Variações que mudam o ângulo ou a parte do
 * músculo (supino inclinado x reto, rosca Scott x rosca em pé) ficam em
 * grupos separados de propósito: combiná-las é escolha comum de treino.
 */
self.REP_PATTERNS = [
  { label: "supino / empurrar na horizontal", ids: ["supino-reto", "chest-press-maquina", "flexao"] },
  { label: "supino inclinado", ids: ["supino-inclinado", "supino-inclinado-maquina"] },
  { label: "supino declinado / paralelas para peito", ids: ["supino-declinado", "dips-peito"] },
  { label: "crucifixo", ids: ["crucifixo", "peck-deck", "crossover"] },
  { label: "puxada vertical", ids: ["puxada", "puxada-neutra", "puxada-aberta-supinada", "barra-fixa"] },
  { label: "remada com os dois braços", ids: ["remada", "remada-media-polia", "remada-articulada", "remada-t"] },
  { label: "remada unilateral", ids: ["serrote", "remada-articulada-neutra-unilateral"] },
  { label: "extensão de lombar", ids: ["hiperextensao", "superman"] },
  { label: "agachamento", ids: ["agachamento", "agachamento-smith", "agachamento-livre-corpo"] },
  { label: "afundo / passada", ids: ["afundo", "passada", "afundo-livre", "agachamento-bulgaro"] },
  { label: "elevação de quadril", ids: ["elevacao-pelvica", "ponte-gluteo"] },
  { label: "panturrilha em pé", ids: ["panturrilha", "panturrilha-degrau"] },
  { label: "desenvolvimento", ids: ["desenvolvimento", "arnold-press", "desenvolvimento-maquina", "flexao-pike"] },
  { label: "elevação lateral", ids: ["elevacao-lateral", "elevacao-lateral-polia"] },
  { label: "deltoide posterior", ids: ["facepull", "voador-inverso"] },
  { label: "rosca em pé", ids: ["rosca-direta", "rosca-alternada", "rosca-cabo", "rosca-unilateral-halter"] },
  { label: "rosca com braço apoiado", ids: ["rosca-scott", "rosca-concentrada"] },
  { label: "rosca com braço para trás", ids: ["rosca-inclinada", "rosca-bayesian"] },
  { label: "rosca martelo", ids: ["rosca-martelo", "rosca-martelo-corda"] },
  { label: "tríceps na polia", ids: ["triceps-polia", "triceps-corda", "triceps-unilateral"] },
  { label: "mergulho para tríceps", ids: ["paralelas-triceps", "triceps-cadeira"] },
  { label: "empurrar com pegada fechada", ids: ["supino-fechado", "flexao-diamante"] },
  { label: "abdominal", ids: ["abdominal-cabo", "decline-crunch"] },
  { label: "rotação de tronco", ids: ["bicicleta", "russian-twist"] }
];

/*
 * Exercícios que saíram do catálogo por repetirem outro. Quem já tinha um
 * deles marcado passa para o substituto; o histórico mantém o nome antigo.
 */
self.REP_RETIRED = {
  "remada-maquina": { name: "Remada na máquina", replacedBy: "remada-articulada" }
};

// Derivado do catálogo: consumido pelo service worker para montar a lista
// de assets e pelo app para busca por id.
self.REP_EXERCISE_IDS = [...new Set(self.REP_WORKOUT_PLAN.flatMap(group => group.exercises.filter(exercise => !exercise.noVisual).map(exercise => exercise.visualId || exercise.id)))];
