/* NutriPlan - Base de dados nutricional, modelos de plano, favoritos e histórico */

const FOOD_DATABASE = [
  // Proteínas In Natura
  {
    id: 'frango-grelhado',
    name: 'Peito de Frango Grelhado',
    category: 'In Natura',
    group: 'Proteína',
    portionGrams: 120,
    portionLabel: '1 filé médio (120g)',
    kcal: 198,
    carbs: 0,
    protein: 37.2,
    fat: 4.3,
    fiber: 0,
    barcode: '7891000100011',
    tags: ['animal']
  },
  {
    id: 'tilapia-grelhada',
    name: 'Filé de Tilápia Grelhado',
    category: 'In Natura',
    group: 'Proteína',
    portionGrams: 120,
    portionLabel: '1 filé médio (120g)',
    kcal: 154,
    carbs: 0,
    protein: 31.4,
    fat: 3.1,
    fiber: 0,
    barcode: '7891000100028',
    tags: ['animal', 'seafood']
  },
  {
    id: 'salmao-assado',
    name: 'Salmão Assado',
    category: 'In Natura',
    group: 'Proteína',
    portionGrams: 120,
    portionLabel: '1 posta média (120g)',
    kcal: 250,
    carbs: 0,
    protein: 26.5,
    fat: 15.2,
    fiber: 0,
    barcode: '7891000100035',
    tags: ['animal', 'seafood']
  },
  {
    id: 'patinho-moido',
    name: 'Patinho Bovino Moído Refogado',
    category: 'In Natura',
    group: 'Proteína',
    portionGrams: 120,
    portionLabel: '4 col. sopa (120g)',
    kcal: 212,
    carbs: 0,
    protein: 34.8,
    fat: 7.4,
    fiber: 0,
    barcode: '7891000100042',
    tags: ['animal']
  },
  {
    id: 'ovo-cozido',
    name: 'Ovo de Galinha Cozido',
    category: 'In Natura',
    group: 'Proteína',
    portionGrams: 100,
    portionLabel: '2 unidades (100g)',
    kcal: 146,
    carbs: 1.1,
    protein: 12.6,
    fat: 9.5,
    fiber: 0,
    barcode: '7891000100059',
    tags: ['animal', 'vegetarian']
  },
  {
    id: 'tofu-firme',
    name: 'Tofu Firme Grelhado',
    category: 'In Natura',
    group: 'Proteína',
    portionGrams: 150,
    portionLabel: '2 fatias grossas (150g)',
    kcal: 135,
    carbs: 3.2,
    protein: 14.8,
    fat: 7.2,
    fiber: 1.5,
    barcode: '7891000100066',
    tags: ['vegan', 'vegetarian']
  },
  {
    id: 'grao-de-bico',
    name: 'Grão-de-Bico Cozido',
    category: 'In Natura',
    group: 'Proteína',
    portionGrams: 120,
    portionLabel: '4 col. sopa (120g)',
    kcal: 196,
    carbs: 32.8,
    protein: 10.6,
    fat: 3.1,
    fiber: 9.1,
    barcode: '7891000100073',
    tags: ['vegan', 'vegetarian']
  },
  {
    id: 'feijao-carioca',
    name: 'Feijão Carioca Cozido',
    category: 'In Natura',
    group: 'Proteína',
    portionGrams: 100,
    portionLabel: '1 concha média (100g)',
    kcal: 76,
    carbs: 13.6,
    protein: 4.8,
    fat: 0.5,
    fiber: 8.5,
    barcode: '7891000100080',
    tags: ['vegan', 'vegetarian']
  },
  {
    id: 'lentilha-cozida',
    name: 'Lentilha Cozida',
    category: 'In Natura',
    group: 'Proteína',
    portionGrams: 100,
    portionLabel: '1 concha média (100g)',
    kcal: 93,
    carbs: 16.3,
    protein: 6.3,
    fat: 0.5,
    fiber: 7.9,
    barcode: '7891000100097',
    tags: ['vegan', 'vegetarian']
  },

  // Carboidratos In Natura & Minimamente Processados
  {
    id: 'arroz-integral',
    name: 'Arroz Integral Cozido',
    category: 'In Natura',
    group: 'Carboidrato',
    portionGrams: 120,
    portionLabel: '4 col. sopa (120g)',
    kcal: 149,
    carbs: 31.0,
    protein: 3.1,
    fat: 1.2,
    fiber: 3.2,
    barcode: '7891000200018',
    tags: ['vegan', 'vegetarian']
  },
  {
    id: 'arroz-branco',
    name: 'Arroz Branco Cozido',
    category: 'In Natura',
    group: 'Carboidrato',
    portionGrams: 120,
    portionLabel: '4 col. sopa (120g)',
    kcal: 154,
    carbs: 33.8,
    protein: 3.0,
    fat: 0.3,
    fiber: 1.9,
    barcode: '7891000200025',
    tags: ['vegan', 'vegetarian']
  },
  {
    id: 'batata-doce',
    name: 'Batata-Doce Cozida',
    category: 'In Natura',
    group: 'Carboidrato',
    portionGrams: 150,
    portionLabel: '1 unidade média (150g)',
    kcal: 116,
    carbs: 27.6,
    protein: 1.8,
    fat: 0.2,
    fiber: 3.3,
    barcode: '7891000200032',
    tags: ['vegan', 'vegetarian']
  },
  {
    id: 'quinoa-cozida',
    name: 'Quinoa Cozida',
    category: 'In Natura',
    group: 'Carboidrato',
    portionGrams: 120,
    portionLabel: '4 col. sopa (120g)',
    kcal: 144,
    carbs: 25.5,
    protein: 5.3,
    fat: 2.3,
    fiber: 3.4,
    barcode: '7891000200049',
    tags: ['vegan', 'vegetarian']
  },
  {
    id: 'mandioca-cozida',
    name: 'Mandioca (Aipim) Cozida',
    category: 'In Natura',
    group: 'Carboidrato',
    portionGrams: 120,
    portionLabel: '2 pedaços médios (120g)',
    kcal: 150,
    carbs: 36.1,
    protein: 0.8,
    fat: 0.4,
    fiber: 1.9,
    barcode: '7891000200056',
    tags: ['vegan', 'vegetarian']
  },
  {
    id: 'aveia-flocos',
    name: 'Aveia em Flocos Finos',
    category: 'In Natura',
    group: 'Carboidrato',
    portionGrams: 40,
    portionLabel: '3 col. sopa (40g)',
    kcal: 158,
    carbs: 26.6,
    protein: 5.6,
    fat: 3.4,
    fiber: 3.6,
    barcode: '7891000200063',
    tags: ['vegan', 'vegetarian', 'gluten']
  },
  {
    id: 'cuscuz-milho',
    name: 'Cuscuz de Milho Cozido',
    category: 'In Natura',
    group: 'Carboidrato',
    portionGrams: 120,
    portionLabel: '1 fatia média (120g)',
    kcal: 136,
    carbs: 30.2,
    protein: 2.6,
    fat: 0.8,
    fiber: 2.5,
    barcode: '7891000200070',
    tags: ['vegan', 'vegetarian']
  },
  {
    id: 'tapioca-goma',
    name: 'Goma de Tapioca Hidratada',
    category: 'In Natura',
    group: 'Carboidrato',
    portionGrams: 60,
    portionLabel: '3 col. sopa (60g)',
    kcal: 144,
    carbs: 36.0,
    protein: 0.0,
    fat: 0.0,
    fiber: 0.2,
    barcode: '7891000200087',
    tags: ['vegan', 'vegetarian']
  },

  // Industrializados & Panificação
  {
    id: 'pao-integral',
    name: 'Pão de Forma 100% Integral',
    category: 'Industrializado',
    group: 'Carboidrato',
    portionGrams: 50,
    portionLabel: '2 fatias (50g)',
    kcal: 126,
    carbs: 22.8,
    protein: 5.2,
    fat: 1.8,
    fiber: 3.5,
    barcode: '7896004001234',
    tags: ['vegan', 'vegetarian', 'gluten']
  },
  {
    id: 'pao-sem-gluten',
    name: 'Pão de Forma Sem Glúten',
    category: 'Industrializado',
    group: 'Carboidrato',
    portionGrams: 50,
    portionLabel: '2 fatias (50g)',
    kcal: 132,
    carbs: 25.0,
    protein: 2.8,
    fat: 2.4,
    fiber: 2.6,
    barcode: '7896004005676',
    tags: ['vegan', 'vegetarian']
  },
  {
    id: 'granola-sem-acucar',
    name: 'Granola Crocante Zero Açúcar',
    category: 'Industrializado',
    group: 'Carboidrato',
    portionGrams: 40,
    portionLabel: '1/2 xícara (40g)',
    kcal: 168,
    carbs: 24.0,
    protein: 4.2,
    fat: 5.8,
    fiber: 4.1,
    barcode: '7896004008899',
    tags: ['vegan', 'vegetarian', 'gluten', 'nuts']
  },
  {
    id: 'whey-protein',
    name: 'Whey Protein Concentrado (Baunilha)',
    category: 'Industrializado',
    group: 'Snacks & Suplementos',
    portionGrams: 30,
    portionLabel: '1 scoop (30g)',
    kcal: 120,
    carbs: 3.0,
    protein: 24.0,
    fat: 1.5,
    fiber: 0,
    barcode: '7898951234567',
    tags: ['vegetarian', 'lactose']
  },
  {
    id: 'proteina-vegetal',
    name: 'Proteína Vegana de Ervilha e Arroz',
    category: 'Industrializado',
    group: 'Snacks & Suplementos',
    portionGrams: 30,
    portionLabel: '1 scoop (30g)',
    kcal: 118,
    carbs: 2.4,
    protein: 23.0,
    fat: 1.8,
    fiber: 1.5,
    barcode: '7898951239999',
    tags: ['vegan', 'vegetarian']
  },
  {
    id: 'barra-proteina',
    name: 'Barra de Proteína Chocolate & Amendoim',
    category: 'Industrializado',
    group: 'Snacks & Suplementos',
    portionGrams: 45,
    portionLabel: '1 barra (45g)',
    kcal: 174,
    carbs: 14.2,
    protein: 15.0,
    fat: 6.4,
    fiber: 4.5,
    barcode: '7898443210012',
    tags: ['vegetarian', 'lactose', 'nuts', 'sugar']
  },
  {
    id: 'biscoito-arroz',
    name: 'Biscoito de Arroz Integral',
    category: 'Industrializado',
    group: 'Carboidrato',
    portionGrams: 30,
    portionLabel: '4 unidades (30g)',
    kcal: 114,
    carbs: 24.5,
    protein: 2.3,
    fat: 0.7,
    fiber: 1.2,
    barcode: '7896112200334',
    tags: ['vegan', 'vegetarian']
  },

  // Laticínios & Alternativas
  {
    id: 'iogurte-natural',
    name: 'Iogurte Natural Desnatado',
    category: 'Industrializado',
    group: 'Laticínios & Alternativas',
    portionGrams: 170,
    portionLabel: '1 pote (170g)',
    kcal: 88,
    carbs: 8.8,
    protein: 8.2,
    fat: 2.1,
    fiber: 0,
    barcode: '7891025112233',
    tags: ['vegetarian', 'lactose']
  },
  {
    id: 'iogurte-zero-lactose',
    name: 'Iogurte Natural Zero Lactose',
    category: 'Industrializado',
    group: 'Laticínios & Alternativas',
    portionGrams: 170,
    portionLabel: '1 pote (170g)',
    kcal: 92,
    carbs: 9.0,
    protein: 8.4,
    fat: 2.3,
    fiber: 0,
    barcode: '7891025119988',
    tags: ['vegetarian']
  },
  {
    id: 'leite-desnatado',
    name: 'Leite Desnatado UHT',
    category: 'Industrializado',
    group: 'Laticínios & Alternativas',
    portionGrams: 200,
    portionLabel: '1 copo (200ml)',
    kcal: 68,
    carbs: 9.8,
    protein: 6.4,
    fat: 0.4,
    fiber: 0,
    barcode: '7891097001122',
    tags: ['vegetarian', 'lactose']
  },
  {
    id: 'bebida-aveia',
    name: 'Bebida Vegetal de Aveia',
    category: 'Industrializado',
    group: 'Laticínios & Alternativas',
    portionGrams: 200,
    portionLabel: '1 copo (200ml)',
    kcal: 84,
    carbs: 13.0,
    protein: 2.2,
    fat: 2.4,
    fiber: 1.6,
    barcode: '7898215151515',
    tags: ['vegan', 'vegetarian', 'gluten']
  },
  {
    id: 'bebida-amendoas',
    name: 'Bebida Vegetal de Amêndoas Sem Açúcar',
    category: 'Industrializado',
    group: 'Laticínios & Alternativas',
    portionGrams: 200,
    portionLabel: '1 copo (200ml)',
    kcal: 42,
    carbs: 1.6,
    protein: 1.4,
    fat: 3.4,
    fiber: 0.8,
    barcode: '7898215152222',
    tags: ['vegan', 'vegetarian', 'nuts']
  },
  {
    id: 'queijo-cottage',
    name: 'Queijo Cottage Tradicional',
    category: 'Industrializado',
    group: 'Laticínios & Alternativas',
    portionGrams: 60,
    portionLabel: '2 col. sopa (60g)',
    kcal: 59,
    carbs: 2.0,
    protein: 7.4,
    fat: 2.4,
    fiber: 0,
    barcode: '7891515400101',
    tags: ['vegetarian', 'lactose']
  },

  // Frutas & Vegetais
  {
    id: 'banana-prata',
    name: 'Banana Prata',
    category: 'In Natura',
    group: 'Frutas & Vegetais',
    portionGrams: 90,
    portionLabel: '1 unidade média (90g)',
    kcal: 88,
    carbs: 23.4,
    protein: 1.2,
    fat: 0.1,
    fiber: 1.8,
    barcode: '7891000300015',
    tags: ['vegan', 'vegetarian']
  },
  {
    id: 'maca-fuji',
    name: 'Maçã Fuji com Casca',
    category: 'In Natura',
    group: 'Frutas & Vegetais',
    portionGrams: 130,
    portionLabel: '1 unidade média (130g)',
    kcal: 73,
    carbs: 19.8,
    protein: 0.4,
    fat: 0.2,
    fiber: 2.6,
    barcode: '7891000300022',
    tags: ['vegan', 'vegetarian']
  },
  {
    id: 'mamao-papaia',
    name: 'Mamão Papaia',
    category: 'In Natura',
    group: 'Frutas & Vegetais',
    portionGrams: 140,
    portionLabel: '1/2 unidade (140g)',
    kcal: 56,
    carbs: 14.6,
    protein: 0.7,
    fat: 0.1,
    fiber: 1.4,
    barcode: '7891000300039',
    tags: ['vegan', 'vegetarian']
  },
  {
    id: 'morangos-frescos',
    name: 'Morangos Frescos',
    category: 'In Natura',
    group: 'Frutas & Vegetais',
    portionGrams: 150,
    portionLabel: '1 xícara (150g)',
    kcal: 45,
    carbs: 10.2,
    protein: 1.4,
    fat: 0.5,
    fiber: 2.6,
    barcode: '7891000300046',
    tags: ['vegan', 'vegetarian']
  },
  {
    id: 'brocolis-cozido',
    name: 'Brócolis Cozido no Vapor',
    category: 'In Natura',
    group: 'Frutas & Vegetais',
    portionGrams: 100,
    portionLabel: '1 xícara (100g)',
    kcal: 25,
    carbs: 4.4,
    protein: 2.1,
    fat: 0.5,
    fiber: 3.4,
    barcode: '7891000300053',
    tags: ['vegan', 'vegetarian']
  },
  {
    id: 'salada-folhas',
    name: 'Salada Mix de Folhas & Tomate Cereja',
    category: 'In Natura',
    group: 'Frutas & Vegetais',
    portionGrams: 120,
    portionLabel: '1 prato raso (120g)',
    kcal: 24,
    carbs: 4.5,
    protein: 1.4,
    fat: 0.2,
    fiber: 2.1,
    barcode: '7891000300060',
    tags: ['vegan', 'vegetarian']
  },
  {
    id: 'abobrinha-grelhada',
    name: 'Abobrinha Italiana Grelhada',
    category: 'In Natura',
    group: 'Frutas & Vegetais',
    portionGrams: 100,
    portionLabel: '4 col. sopa (100g)',
    kcal: 20,
    carbs: 3.6,
    protein: 1.2,
    fat: 0.3,
    fiber: 1.4,
    barcode: '7891000300077',
    tags: ['vegan', 'vegetarian']
  },

  // Gorduras Boas
  {
    id: 'abacate',
    name: 'Abacate In Natura',
    category: 'In Natura',
    group: 'Gordura',
    portionGrams: 80,
    portionLabel: '2 col. sopa cheias (80g)',
    kcal: 128,
    carbs: 4.8,
    protein: 1.6,
    fat: 11.8,
    fiber: 5.0,
    barcode: '7891000400012',
    tags: ['vegan', 'vegetarian']
  },
  {
    id: 'azeite-oliva',
    name: 'Azeite de Oliva Extra Virgem',
    category: 'Industrializado',
    group: 'Gordura',
    portionGrams: 10,
    portionLabel: '1 col. sopa (10ml)',
    kcal: 88,
    carbs: 0,
    protein: 0,
    fat: 10.0,
    fiber: 0,
    barcode: '7896001100222',
    tags: ['vegan', 'vegetarian']
  },
  {
    id: 'pasta-amendoim',
    name: 'Pasta de Amendoim Integral',
    category: 'Industrializado',
    group: 'Gordura',
    portionGrams: 20,
    portionLabel: '1 col. sopa (20g)',
    kcal: 121,
    carbs: 3.6,
    protein: 5.4,
    fat: 9.8,
    fiber: 1.6,
    barcode: '7898556677889',
    tags: ['vegan', 'vegetarian', 'nuts']
  },
  {
    id: 'castanha-para',
    name: 'Castanha-do-Pará e Amêndoas Mix',
    category: 'In Natura',
    group: 'Gordura',
    portionGrams: 20,
    portionLabel: '1 punhado pequeno (20g)',
    kcal: 128,
    carbs: 3.1,
    protein: 3.4,
    fat: 11.9,
    fiber: 1.8,
    barcode: '7891000400043',
    tags: ['vegan', 'vegetarian', 'nuts']
  },
  {
    id: 'chia-sementes',
    name: 'Sementes de Chia',
    category: 'In Natura',
    group: 'Gordura',
    portionGrams: 15,
    portionLabel: '1 col. sopa (15g)',
    kcal: 73,
    carbs: 6.3,
    protein: 2.5,
    fat: 4.6,
    fiber: 5.2,
    barcode: '7891000400050',
    tags: ['vegan', 'vegetarian']
  }
];

const RESTRICTIONS_CATALOG = [
  { id: 'lactose', label: 'Intolerância à Lactose', excludeTag: 'lactose' },
  { id: 'gluten', label: 'Sem Glúten', excludeTag: 'gluten' },
  { id: 'vegan', label: 'Dieta Vegana', requireTag: 'vegan' },
  { id: 'vegetarian', label: 'Dieta Vegetariana', requireTag: 'vegetarian' },
  { id: 'nuts', label: 'Alergia a Amendoim/Castanhas', excludeTag: 'nuts' },
  { id: 'seafood', label: 'Alergia a Frutos do Mar', excludeTag: 'seafood' },
  { id: 'sugar', label: 'Sem Açúcar Adicionado', excludeTag: 'sugar' }
];

const MEAL_CATEGORIES = [
  { id: 'breakfast', name: 'Café da Manhã', time: '07:30', icon: '☀️' },
  { id: 'lunch', name: 'Almoço', time: '12:30', icon: '🍽️' },
  { id: 'snack', name: 'Lanche da Tarde', time: '16:30', icon: '🍎' },
  { id: 'dinner', name: 'Jantar', time: '19:30', icon: '🌙' }
];

const DEFAULT_MEAL_PLAN = {
  breakfast: [
    { foodId: 'pao-integral', multiplier: 1 },
    { foodId: 'ovo-cozido', multiplier: 1 },
    { foodId: 'abacate', multiplier: 0.75 },
    { foodId: 'mamao-papaia', multiplier: 1 }
  ],
  lunch: [
    { foodId: 'frango-grelhado', multiplier: 1.25 },
    { foodId: 'arroz-integral', multiplier: 1.25 },
    { foodId: 'feijao-carioca', multiplier: 1 },
    { foodId: 'salada-folhas', multiplier: 1 },
    { foodId: 'azeite-oliva', multiplier: 1 }
  ],
  snack: [
    { foodId: 'iogurte-natural', multiplier: 1 },
    { foodId: 'aveia-flocos', multiplier: 0.75 },
    { foodId: 'banana-prata', multiplier: 1 },
    { foodId: 'pasta-amendoim', multiplier: 1 }
  ],
  dinner: [
    { foodId: 'salmao-assado', multiplier: 1 },
    { foodId: 'batata-doce', multiplier: 1 },
    { foodId: 'brocolis-cozido', multiplier: 1.2 },
    { foodId: 'abobrinha-grelhada', multiplier: 1 }
  ]
};

const DEFAULT_FAVORITES = [
  {
    id: 'fav-cafe-proteico',
    name: 'Café da Manhã Proteico Clássico',
    mealCategory: 'breakfast',
    items: [
      { foodId: 'pao-integral', grams: 50 },
      { foodId: 'ovo-cozido', grams: 100 },
      { foodId: 'banana-prata', grams: 90 }
    ]
  },
  {
    id: 'fav-bowl-almoco',
    name: 'Bowl Fit de Frango & Quinoa',
    mealCategory: 'lunch',
    items: [
      { foodId: 'frango-grelhado', grams: 150 },
      { foodId: 'quinoa-cozida', grams: 120 },
      { foodId: 'salada-folhas', grams: 120 },
      { foodId: 'azeite-oliva', grams: 10 }
    ]
  },
  {
    id: 'fav-shake-tarde',
    name: 'Shake Rápido Pós-Treino',
    mealCategory: 'snack',
    items: [
      { foodId: 'whey-protein', grams: 30 },
      { foodId: 'aveia-flocos', grams: 30 },
      { foodId: 'morangos-frescos', grams: 150 }
    ]
  },
  {
    id: 'fav-jantar-leve',
    name: 'Jantar Leve de Tilápia & Batata-Doce',
    mealCategory: 'dinner',
    items: [
      { foodId: 'tilapia-grelhada', grams: 140 },
      { foodId: 'batata-doce', grams: 150 },
      { foodId: 'brocolis-cozido', grams: 120 }
    ]
  }
];

const DEFAULT_HISTORY = {
  weeklyCalories: [
    { label: 'Seg', kcal: 2150, goal: 2200 },
    { label: 'Ter', kcal: 2080, goal: 2200 },
    { label: 'Qua', kcal: 2240, goal: 2200 },
    { label: 'Qui', kcal: 2190, goal: 2200 },
    { label: 'Sex', kcal: 2120, goal: 2200 },
    { label: 'Sáb', kcal: 2290, goal: 2200 },
    { label: 'Hoje', kcal: 1800, goal: 2200 }
  ],
  monthlyCalories: [
    { label: 'Sem 1', kcal: 2310, goal: 2200 },
    { label: 'Sem 2', kcal: 2240, goal: 2200 },
    { label: 'Sem 3', kcal: 2190, goal: 2200 },
    { label: 'Sem 4', kcal: 2145, goal: 2200 }
  ],
  weightHistory: [
    { date: '15/11', weight: 78.4, waist: 86 },
    { date: '22/11', weight: 77.7, waist: 85 },
    { date: '29/11', weight: 77.0, waist: 84 },
    { date: '06/12', weight: 76.2, waist: 83 }
  ]
};

const ACHIEVEMENTS_LIST = [
  {
    id: 'streak-7',
    title: '7 Dias na Meta',
    desc: 'Manteve o equilíbrio calórico por 1 semana inteira.',
    icon: '🔥',
    unlocked: true
  },
  {
    id: 'hydration-pro',
    title: 'Hidratação Exemplar',
    desc: 'Atingiu 100% da meta diária de água por 5 dias.',
    icon: '💧',
    unlocked: true
  },
  {
    id: 'smart-swap',
    title: 'Mestre das Substituições',
    desc: 'Usou Substituições Inteligentes sem perder o foco.',
    icon: '🔄',
    unlocked: true
  },
  {
    id: 'macro-balance',
    title: 'Equilíbrio de Macros',
    desc: 'Carboidratos, proteínas e gorduras dentro da faixa ideal.',
    icon: '🥗',
    unlocked: true
  },
  {
    id: 'milestone-weight',
    title: 'Marco de Evolução (-2 kg)',
    desc: 'Progresso sustentável registrado nas medições físicas.',
    icon: '🏆',
    unlocked: true
  },
  {
    id: 'streak-30',
    title: 'Hábito Consolidado (30 Dias)',
    desc: 'Continue registrando diariamente para desbloquear!',
    icon: '🌟',
    unlocked: false
  }
];
