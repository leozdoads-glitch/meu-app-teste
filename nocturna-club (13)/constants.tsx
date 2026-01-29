
import { Intensity, WorkStatus, Book, ProgressionLevel } from './types';

export const APP_NAME = "NOCTURNA CLUB";
export const ADMIN_NAME = "NOCTURNA CURADORIA";

export const EMOTIONS = [
  { id: 'obsessive', label: 'Quero algo obsessivo', color: 'bg-red-900' },
  { id: 'dangerous', label: 'Proibido e perigoso', color: 'bg-orange-950' },
  { id: 'intense', label: 'Psicológico e intenso', color: 'bg-purple-950' },
  { id: 'villains', label: 'Vilões que você vai amar', color: 'bg-zinc-900' },
  { id: 'hurts', label: 'Histórias que machucam', color: 'bg-blue-950' },
  { id: 'power', label: 'Controle, tensão e poder', color: 'bg-rose-950' },
  { id: 'night', label: 'Para ler de madrugada', color: 'bg-indigo-950' },
];

export const PROGRESSION_LEVELS: ProgressionLevel[] = [
  {
    id: 'despertar-proibido',
    label: 'Despertar Proibido',
    minBooks: 1,
    title: 'O primeiro contato com o desejo.',
    description: 'Você sentiu o chamado. A curiosidade se transformou em necessidade, e agora o abismo te observa de volta.',
    badge: { name: 'O Despertar', description: 'A marca de quem não teme a primeira sombra.' }
  },
  {
    id: 'observador-penumbra',
    label: 'Observador da Penumbra',
    minBooks: 5,
    title: 'Você começa a enxergar o que outros evitam.',
    description: 'Suas pupilas se dilataram. O que era assustador agora é fascinante; o escuro é seu novo lar.',
    badge: { name: 'Visão Noturna', description: 'Habilidade de encontrar prazer no proibido.' }
  },
  {
    id: 'vinculo-sombrio',
    label: 'Vínculo Sombrio',
    minBooks: 12,
    title: 'A história já te envolve. Não há retorno.',
    description: 'Não é mais sobre ler, é sobre sentir. O pacto foi selado com cada página devorada.',
    badge: { name: 'Pacto de Sangue', description: 'Um compromisso eterno com o desejo absoluto.' }
  },
  {
    id: 'mente-obsessiva',
    label: 'Mente Obsessiva',
    minBooks: 25,
    title: 'Pensamentos que não pedem permissão.',
    description: 'Sua mente é um labirinto onde as sombras dominam. Você não busca mais a luz.',
    badge: { name: 'Labirinto Interno', description: 'Onde cada pensamento é uma obsessão.' }
  },
  {
    id: 'arquiteto-caos',
    label: 'Arquiteto do Caos',
    minBooks: 45,
    title: 'Você entende, constrói e destrói emoções.',
    description: 'Você domina as engrenagens da tensão. O controle é seu, mas a entrega é total.',
    badge: { name: 'Mestre da Tensão', description: 'Aquele que molda o desejo a partir do caos.' }
  },
  {
    id: 'entidade-desejo',
    label: 'Entidade do Desejo',
    minBooks: 70,
    title: 'O desejo já faz parte de quem você é.',
    description: 'Você transcendeu a carne. Sua essência é feita de palavras proibidas e suspiros contidos.',
    badge: { name: 'Essência Dark', description: 'A personificação do querer absoluto.' }
  },
  {
    id: 'icone-escuridao',
    label: 'Ícone da Escuridão',
    minBooks: 100,
    title: 'Seu gosto influencia. Seu perfil inspira.',
    description: 'Uma referência para as que buscam o abismo. Seu rastro é de pura devoção literária.',
    badge: { name: 'Soberana das Sombras', description: 'Um símbolo de poder e mistério.' }
  },
  {
    id: 'lenda-noturna',
    label: 'Lenda Noturna',
    minBooks: 150,
    title: 'Poucos chegam. Quem chega, permanece.',
    description: 'O mito. A autoridade máxima do Nocturna Club. Você é o próprio abismo.',
    badge: { name: 'O Eterno', description: 'A glória máxima sob o manto da noite.' }
  }
];

export const INITIAL_BOOKS: Book[] = [
  {
    id: '1',
    title: 'Sombras da Obsessão',
    subtitle: 'Onde o desejo encontra o perigo',
    author: 'Elena Thorne',
    synopsis: 'Ele não é o herói que você pediu, mas é o monstro que você deseja. Um arquiteto sombrio que constrói labirintos para prender o que ele mais cobiça.',
    coverUrl: 'https://picsum.photos/seed/dark1/400/600',
    intensity: Intensity.EXTREMO,
    tags: ['Stalker', 'Age Gap', 'Dark Romance'],
    status: WorkStatus.PUBLISHED,
    isOriginal: true,
    isNew: true,
    isPopular: true,
    totalChapters: 24,
    wordCount: 85000,
    triggerWarnings: ['Violência', 'Consentimento Dubitável', 'Linguagem Imprópria']
  },
  {
    id: '2',
    title: 'O Preço do Pecado',
    subtitle: 'Nenhuma alma sai ilesa',
    author: 'V.D. Knight',
    synopsis: 'Nas ruas de Chicago, a máfia não perdoa dívidas. Especialmente quando a dívida é paga com sangue e promessas quebradas sob a luz da lua.',
    coverUrl: 'https://picsum.photos/seed/dark2/400/600',
    intensity: Intensity.PESADO,
    tags: ['Máfia', 'Inimigos para Amantes', 'Vingança'],
    status: WorkStatus.PUBLISHED,
    isOriginal: false,
    isNew: false,
    isPopular: true,
    totalChapters: 18,
    wordCount: 62000,
    triggerWarnings: ['Máfia', 'Tortura Psicológica']
  },
  {
    id: '3',
    title: 'Toque de Vidro',
    subtitle: 'Frágil como a verdade',
    author: 'Sarah Moon',
    synopsis: 'Ela pensou que estava fugindo de seu passado, mas acabou caindo nos braços de um homem que conhece todos os seus segredos e planeja usá-los.',
    coverUrl: 'https://picsum.photos/seed/dark3/400/600',
    intensity: Intensity.MEDIO,
    tags: ['Suspense', 'Mistério', 'Protetor Possessivo'],
    status: WorkStatus.PUBLISHED,
    isOriginal: true,
    isNew: true,
    isPopular: false,
    totalChapters: 30,
    wordCount: 92000,
    triggerWarnings: ['Trauma']
  }
];
