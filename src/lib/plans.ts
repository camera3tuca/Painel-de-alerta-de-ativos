export type PlanId = "gratis" | "profissional" | "visionario" | "private";

export type PrefKey =
  | "variation"
  | "close"
  | "dividends"
  | "reports"
  | "hourly"
  | "treasury"
  | "radar"
  | "target"
  | "weekly"
  | "events";

export const PLAN_RANK: Record<PlanId, number> = {
  gratis: 0,
  profissional: 1,
  visionario: 2,
  private: 3,
};

export function allows(plan: PlanId, min: PlanId) {
  return PLAN_RANK[plan] >= PLAN_RANK[min];
}

export type Plan = {
  id: PlanId;
  name: string;
  cap: number;
  monthly: number;
  annual: number;
  audience: string;
  points: string[];
};

export const PLANS: Plan[] = [
  {
    id: "gratis",
    name: "Grátis",
    cap: 8,
    monthly: 0,
    annual: 0,
    audience: "Pra experimentar a lista",
    points: ["Até 8 ativos", "Fechamento do pregão", "Proventos da própria lista"],
  },
  {
    id: "profissional",
    name: "Profissional",
    cap: 35,
    monthly: 29,
    annual: 23,
    audience: "Quem acompanha a carteira todo dia",
    points: [
      "Até 35 ativos",
      "Variação com gatilho seu",
      "Relatórios e fatos relevantes",
      "Proventos com data-com e pagamento",
    ],
  },
  {
    id: "visionario",
    name: "Visionário",
    cap: 60,
    monthly: 59,
    annual: 47,
    audience: "Quem não quer abrir a corretora",
    points: [
      "Até 60 ativos",
      "Cotações ao longo do pregão",
      "Tesouro Direto",
      "Radar de rendimentos do mercado",
      "Resumo de documentos pela IA",
    ],
  },
  {
    id: "private",
    name: "Private",
    cap: 110,
    monthly: 97,
    annual: 77,
    audience: "Quem quer o alerta antes da fila",
    points: [
      "Até 110 ativos",
      "Preço-alvo por ativo",
      "Máximas, mínimas e subscrições",
      "Relatório semanal da carteira",
      "Fila prioritária e suporte direto",
    ],
  },
];

export function planById(id: PlanId) {
  return PLANS.find((plan) => plan.id === id) ?? PLANS[0]!;
}

export const PREF_DEFS: {
  key: PrefKey;
  label: string;
  detail: string;
  min: PlanId;
  sample: string;
}[] = [
  {
    key: "variation",
    label: "Variação de preço",
    detail: "Avisa quando um ativo da lista passa do limite que você definir, pra cima ou pra baixo.",
    min: "profissional",
    sample: "WEGE3 subiu *+2,31%* e cruzou o seu gatilho de variação. Cotação agora em *R$ 54,80*.",
  },
  {
    key: "close",
    label: "Fechamento do mercado",
    detail: "No fim do pregão, um resumo da sua lista e os destaques de alta e queda.",
    min: "gratis",
    sample: "Pregão encerrado. Sua lista fechou em *+0,42%*. Destaque de alta: *PRIO3 +3,05%*. Destaque de queda: *BBAS3 −2,14%*.",
  },
  {
    key: "dividends",
    label: "Proventos",
    detail: "Valor, data-com e pagamento quando um ativo seu anuncia rendimento, dividendo ou JCP.",
    min: "gratis",
    sample: "*MXRF11* anunciou rendimento de *R$ 0,10* por cota. Data-com *28 nov*. Pagamento *14 dez*.",
  },
  {
    key: "reports",
    label: "Relatórios e fatos relevantes",
    detail: "Documento publicado vira um resumo curto. Você decide se abre o PDF.",
    min: "profissional",
    sample: "Fato relevante de *PETR4*. Leitura curta: produção estável no trimestre e dividendo extraordinário em estudo. O PDF segue no link.",
  },
  {
    key: "hourly",
    label: "Atualizações no pregão",
    detail: "Ao longo do dia, a variação dos ativos que você acompanha — sem esperar o fechamento.",
    min: "visionario",
    sample: "Meio-dia. *PETR4 +1,42%* · *VALE3 −0,86%* · *IVVB11 +0,28%*. O restante da lista segue dentro do gatilho.",
  },
  {
    key: "treasury",
    label: "Tesouro Direto",
    detail: "As taxas mudam sem hora marcada. O aviso sai quando a nova taxa é publicada.",
    min: "visionario",
    sample: "Tesouro IPCA+ 2035 atualizou a taxa. Preço de hoje *R$ 3.421,10* (*−0,18%*).",
  },
  {
    key: "radar",
    label: "Radar do mercado",
    detail: "Rendimentos anunciados no mercado inteiro, não só nos papéis da sua lista.",
    min: "visionario",
    sample: "Radar: *KNCR11* e mais 6 FIIs anunciaram rendimento hoje. Nenhum deles está na sua lista.",
  },
  {
    key: "target",
    label: "Preço-alvo",
    detail: "Você marca o preço em cada ativo. Quando o pregão encosta nesse número, a mensagem sai na hora.",
    min: "private",
    sample: "*PETR4* atingiu o seu alvo de *R$ 42,00*. Cotação *R$ 42,05* (*+1,10%* no dia).",
  },
  {
    key: "events",
    label: "Eventos do papel",
    detail: "Subscrição, máxima ou mínima de 52 semanas — preço, proporção e prazo no momento do anúncio.",
    min: "private",
    sample: "*XPML11* abriu subscrição. Preço *R$ 108,00*, proporção *1 para 6*, prazo até *19 dez*.",
  },
  {
    key: "weekly",
    label: "Relatório semanal",
    detail: "Todo sábado, a semana da sua carteira: macro, câmbio e o que mudou em cada ativo.",
    min: "private",
    sample: "Semana da sua lista. Bolsa firme, dólar mais fraco e *WEGE3* renovou máxima. Três proventos a receber até janeiro.",
  },
];

export const DEFAULT_PREFS: Record<PrefKey, boolean> = {
  variation: true,
  close: true,
  dividends: true,
  reports: true,
  hourly: true,
  treasury: false,
  radar: true,
  target: true,
  weekly: true,
  events: true,
};

export function prefByKey(key: PrefKey) {
  return PREF_DEFS.find((pref) => pref.key === key)!;
}
