/** Planos Elite40+ — alinhados à tabela por dias (vídeo / Asaas). */
export const PLANS = [
  {
    id: 'dias-45',
    name: '45 dias',
    days: 45,
    amountCents: 17700,
    description: '45 dias comigo te acompanhando. Ideal pra começar.',
    featured: false,
    popular: false,
  },
  {
    id: 'dias-90',
    name: '90 dias',
    days: 90,
    amountCents: 29700,
    description: '90 dias de evolução, com 2 ciclos de treino.',
    featured: false,
    popular: true,
  },
  {
    id: 'dias-135',
    name: '135 dias',
    days: 135,
    amountCents: 38700,
    description: '4 meses e meio de acompanhamento.',
    featured: false,
    popular: false,
  },
  {
    id: 'dias-270',
    name: '270 dias',
    days: 270,
    amountCents: 65700,
    description: '9 meses comigo. Pra quem quer resultado sólido.',
    featured: false,
    popular: false,
  },
  {
    id: 'dias-540',
    name: '540 dias',
    days: 540,
    amountCents: 119700,
    description: '1 ano e meio. Meu acompanhamento mais completo.',
    featured: true,
    popular: false,
  },
];

export function getPlan(planId) {
  return PLANS.find((p) => p.id === planId) || null;
}

export function formatBRL(cents) {
  return (cents / 100).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}
