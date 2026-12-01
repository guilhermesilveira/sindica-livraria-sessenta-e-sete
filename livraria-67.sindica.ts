import {
  addLabel,
  assignAgent,
  comment,
  definePipeline,
  moveStatus,
  removeLabel,
} from "sindica";
import type { Issue } from "sindica";

const BASE_BRANCH = "main";
const TODO = "todo";
const IN_REVIEW = "in_review";
const VALIDATING_HOMOLOG = "a_validar_homolog";
const VALIDATION_COMMANDS = ["npm test", "npm run lint", "npm run typecheck", "npm run build"] as const;

const BLOCKED_LABEL = "blocked:human-help";
const PAUSED_LABEL = "autopilot:pause";
const FAST_FLOW_LABEL = "alexo";

function activeIssue(issue: Issue): boolean {
  return issue.open && issue.labels.nonePrefix("blocked:") && issue.labels.absent(PAUSED_LABEL);
}

function freshIssue(issue: Issue): boolean {
  return activeIssue(issue) && isTodo(issue) && issue.labels.nonePrefix("phase:");
}

function isTodo(issue: Issue): boolean {
  return issue.status === TODO || issue.status === "TODO";
}

function isInReview(issue: Issue): boolean {
  return issue.status === IN_REVIEW || issue.status === "In Review";
}

function isValidatingHomolog(issue: Issue): boolean {
  return issue.status === VALIDATING_HOMOLOG ||
    issue.status === "Validating Homolog" ||
    issue.status === "A validar Homolog";
}

function agentInstructions(params: {
  phase: string;
  skill: string;
  successStatus?: string;
  extra?: readonly string[];
}): string {
  const skillEntries = [
    `O branch base e ${BASE_BRANCH}. Crie seu proprio branch a partir dele.`,
    "",
    `Voce executa a fase de ${params.phase} para a issue que ja foi atribuida a voce.`,
    "",
    `Execute a skill ${params.skill} usando a issue atual como argumento e contexto.`,
    "",
    VALIDATION_COMMANDS.length > 0 ? `Comandos obrigatorios de validacao: ${VALIDATION_COMMANDS.join("; ")}.` : undefined,
    "",
    ...(params.extra ?? []),
    params.extra?.length ? "" : undefined,
    "Ao terminar:",
    "1. Comente o resultado, as validacoes e os links relevantes na issue.",
    `2. Mova a issue para ${params.successStatus ?? "In Review"}.`,
    "",
    "Se nao conseguir concluir:",
    "1. Comente o bloqueio de forma objetiva.",
    `2. Adicione o label ${BLOCKED_LABEL}.`,
  ].filter((line): line is string => line !== undefined).join("\n");

  return skillEntries;
}

export default definePipeline({
  name: "livraria-67-condominio",
  router: {
    name: "Livraria 67 Sindica",
    agentName: "Livraria 67 Sindica Router",
    description: "Roteia deterministicamente as issues da Livraria 67 entre o fluxo rapido Alexo e o fluxo completo Ralph.",
    instructions: [
      "Execute exatamente uma vez o roteador deterministico da Livraria 67:",
      "",
      "sindica-run run",
      "",
      "Reporte o resultado do comando. Nao mova issues manualmente fora do Sindica.",
    ].join("\n"),
    schedule: "*/10 * * * *",
    timezone: "America/Sao_Paulo",
    model: "gpt-5.5",
    thinkingLevel: "medium",
    command: "sindica-run run",
    runtimeProvider: "codex",
    customArgs: ["-c", 'sandbox_mode="danger-full-access"', "-c", 'approval_policy="never"'],
  },
  labels: [
    { name: FAST_FLOW_LABEL, color: "#14b8a6" },
    { name: "phase:alexo", color: "#14b8a6" },
    { name: "phase:refine", color: "#3b82f6" },
    { name: "phase:prd", color: "#6366f1" },
    { name: "phase:implement", color: "#f59e0b" },
    { name: "phase:code-validation", color: "#8b5cf6" },
    { name: "phase:security-validation", color: "#dc2626" },
    { name: "phase:homolog", color: "#0ea5e9" },
    { name: "phase:approval", color: "#10b981" },
    { name: "homolog:approved", color: "#16a34a" },
    { name: "homolog:rejected", color: "#dc2626" },
    { name: BLOCKED_LABEL, color: "#b91c1c" },
    { name: PAUSED_LABEL, color: "#64748b" },
  ],
  skills: [
    skill("condominio-alexo", "Implementa uma issue simples e publica um preview temporario."),
    skill("condominio-refinar", "Refina uma issue e identifica perguntas ou criterios ausentes."),
    skill("condominio-prd", "Escreve um PRD curto e testavel a partir da issue refinada."),
    skill("condominio-implementar", "Implementa a issue seguindo o PRD e os criterios aceitos."),
    skill("condominio-validar-codigo", "Revisa a implementacao, corrige problemas e valida o resultado."),
    skill("condominio-validar-seguranca", "Executa a validacao de seguranca antes da homologacao."),
    skill("condominio-homolog", "Prepara a homologacao e solicita a validacao humana."),
    skill("condominio-aprovar", "Executa o gate final depois da homologacao aprovada."),
  ],
  agents: [
    agent("Livraria 67 Alexo", "Resolve issues simples pelo fluxo rapido, com implementacao, testes e preview.", "Alexo", "condominio-alexo", [
      "Use este fluxo somente para issues marcadas com o label alexo.",
      "Nao passe pelo fluxo Ralph, nao escreva PRD e nao acione a homologacao completa.",
      "Ao terminar, inclua no comentario a URL do preview quando existir.",
    ]),
    agent("Livraria 67 Refinador", "Transforma pedidos em issues claras para o fluxo Ralph.", "refino", "condominio-refinar"),
    agent("Livraria 67 PRD", "Produz um PRD objetivo, implementavel e testavel.", "PRD", "condominio-prd"),
    agent("Livraria 67 Implementador", "Implementa issues priorizadas a partir do PRD aprovado.", "implementacao", "condominio-implementar"),
    agent("Livraria 67 Revisor", "Revisa o codigo, corrige problemas e valida as afirmacoes da implementacao.", "validacao de codigo", "condominio-validar-codigo"),
    agent("Livraria 67 Seguranca", "Valida seguranca e riscos OWASP antes da homologacao.", "validacao de seguranca", "condominio-validar-seguranca", [
      "Valide todos os riscos OWASP e as boas praticas aplicaveis as mudancas.",
    ]),
    agent("Livraria 67 Homologacao", "Prepara o ambiente e os criterios para a validacao humana.", "homologacao", "condominio-homolog", [
      "Adicione o label deploy-homolog ao pull request, nao a issue, para que o GitHub Actions possa publicar a homologacao.",
      "Depois de preparar a homologacao, oriente o humano a adicionar homolog:approved se passou ou homolog:rejected se falhou.",
    ], "Validating Homolog"),
    agent("Livraria 67 Aprovacao", "Executa o gate final depois da homologacao aprovada.", "aprovacao", "condominio-aprovar"),
  ],
  conflictPolicy: "fail",
  rules: [
    {
      id: "00-alexo-direto",
      priority: 5,
      match: (issue) => freshIssue(issue) && issue.labels.has(FAST_FLOW_LABEL),
      actions: [
        addLabel("phase:alexo"),
        assignAgent("Livraria 67 Alexo"),
        comment("sindica/00-alexo-direto: issue marcada com alexo e enviada ao fluxo rapido."),
      ],
    },
    {
      id: "01-ralph-refine",
      priority: 10,
      match: (issue) => freshIssue(issue) && issue.labels.absent(FAST_FLOW_LABEL),
      actions: [
        addLabel("phase:refine"),
        assignAgent("Livraria 67 Refinador"),
        comment("sindica/01-ralph-refino: issue enviada ao fluxo Ralph para refinamento."),
      ],
    },
    phaseRule("02-ralph-prd", 20, "phase:refine", "phase:prd", "Livraria 67 PRD", "sindica/02-ralph-prd: refino concluido, seguindo para PRD."),
    phaseRule("03-ralph-implementation", 30, "phase:prd", "phase:implement", "Livraria 67 Implementador", "sindica/03-ralph-implementacao: PRD concluido, seguindo para implementacao."),
    phaseRule("04-ralph-code-validation", 40, "phase:implement", "phase:code-validation", "Livraria 67 Revisor", "sindica/04-ralph-validacao-codigo: implementacao concluida, seguindo para revisao."),
    phaseRule("05-ralph-security-validation", 50, "phase:code-validation", "phase:security-validation", "Livraria 67 Seguranca", "sindica/05-ralph-seguranca: validacao de codigo concluida, seguindo para seguranca."),
    phaseRule("06-ralph-homolog", 60, "phase:security-validation", "phase:homolog", "Livraria 67 Homologacao", "sindica/06-ralph-homologacao: seguranca concluida, seguindo para homologacao."),
    {
      id: "07-ralph-homolog-approved",
      priority: 70,
      match: (issue) => activeIssue(issue) && isValidatingHomolog(issue) && issue.labels.has("phase:homolog") && issue.labels.has("homolog:approved"),
      actions: [
        removeLabel("phase:homolog"),
        removeLabel("homolog:approved"),
        addLabel("phase:approval"),
        moveStatus(TODO),
        assignAgent("Livraria 67 Aprovacao"),
        comment("sindica/07-ralph-homolog-aprovada: homologacao aprovada, seguindo para gate final."),
      ],
    },
    {
      id: "08-ralph-homolog-rejected",
      priority: 80,
      match: (issue) => activeIssue(issue) && isValidatingHomolog(issue) && issue.labels.has("phase:homolog") && issue.labels.has("homolog:rejected"),
      actions: [
        removeLabel("phase:homolog"),
        removeLabel("homolog:rejected"),
        addLabel("phase:implement"),
        moveStatus(TODO),
        assignAgent("Livraria 67 Implementador"),
        comment("sindica/08-ralph-homolog-rejeitada: homologacao rejeitada, retornando para implementacao."),
      ],
    },
  ],
});

function skill(name: string, description: string) {
  return { name, description, contentPath: `sindica/skills/${name}/SKILL.md` };
}

function agent(
  name: string,
  description: string,
  phase: string,
  skillName: string,
  extra?: readonly string[],
  successStatus?: string
) {
  return {
    name,
    description,
    instructions: agentInstructions({ phase, skill: skillName, successStatus, extra }),
    runtimeProvider: "codex",
    model: "gpt-5.5",
    thinkingLevel: "medium",
    skills: [skillName],
  };
}

function phaseRule(id: string, priority: number, fromLabel: string, toLabel: string, agentName: string, message: string) {
  return {
    id,
    priority,
    match: (issue: Issue) => activeIssue(issue) && isInReview(issue) && issue.labels.has(fromLabel),
    actions: [
      removeLabel(fromLabel),
      addLabel(toLabel),
      moveStatus(TODO),
      assignAgent(agentName),
      comment(message),
    ],
  };
}
