/* NutriPlan - Lógica interativa, cálculos nutricionais, telas e persistência */

(function () {
  const STORAGE_KEY = 'nutriplan_state_v1';

  const GOAL_LABELS = {
    lose: 'Perda de Peso',
    gain: 'Ganho de Massa Muscular',
    maintain: 'Manutenção da Saúde'
  };

  const ACTIVITY_FACTORS = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    intense: 1.725
  };

  const SCREEN_TITLES = {
    dashboard: ['Central de Acompanhamento', 'Visão em tempo real do seu progresso diário'],
    plan: ['Plano Alimentar Personalizado', 'Refeições sob medida com ajustes dinâmicos'],
    log: ['Registro de Refeições', 'Busca inteligente, código de barras e favoritos'],
    database: ['Tabela & Substituições Inteligentes', 'Base validada de alimentos e equivalências'],
    history: ['Histórico e Resultados', 'Monitoramento de evolução e marcos sustentáveis'],
    profile: ['Perfil Individualizado', 'Metas pessoais, restrições alimentares e hábitos']
  };

  function createInitialState() {
    return {
      authenticated: false,
      onboardingDone: true,
      currentScreen: 'dashboard',
      authMode: 'login',
      pendingEmail: 'usuario@nutriplan.com.br',
      pendingName: 'Marina Silva',
      user: {
        name: 'Marina Silva',
        email: 'usuario@nutriplan.com.br',
        goal: 'lose',
        initialWeight: 78.4,
        weight: 76.2,
        targetWeight: 72.0,
        height: 174,
        initialWaist: 86,
        waist: 83,
        activity: 'moderate',
        waterGoalMl: 2500,
        nextReminderTime: '15:30',
        restrictions: [],
        customRestrictions: [],
        twoFactorEnabled: true,
        calorieGoal: 2200,
        macroGoals: { carbs: 245, protein: 150, fat: 68 }
      },
      waterConsumedMl: 1500,
      streakDays: 12,
      mealPlan: JSON.parse(JSON.stringify(DEFAULT_MEAL_PLAN)),
      favorites: JSON.parse(JSON.stringify(DEFAULT_FAVORITES)),
      // Registros iniciais do dia somando exatamente 1.800 kcal, 210g C, 125g P, 55g G (conforme Slide 4)
      todayLogs: [
        {
          id: 'log-init-1',
          mealCategory: 'breakfast',
          name: 'Café da Manhã Completo (Pão Integral, Ovos e Mamão)',
          grams: 290,
          kcal: 450,
          carbs: 58,
          protein: 24,
          fat: 14,
          time: '07:35'
        },
        {
          id: 'log-init-2',
          mealCategory: 'lunch',
          name: 'Almoço Balanceado (Frango Grelhado, Arroz Integral, Feijão e Salada)',
          grams: 460,
          kcal: 820,
          carbs: 96,
          protein: 65,
          fat: 20,
          time: '12:40'
        },
        {
          id: 'log-init-3',
          mealCategory: 'snack',
          name: 'Shake & Frutas Pós-Treino',
          grams: 260,
          kcal: 530,
          carbs: 56,
          protein: 36,
          fat: 21,
          time: '15:10'
        }
      ],
      history: JSON.parse(JSON.stringify(DEFAULT_HISTORY)),
      chartPeriod: 'weekly'
    };
  }

  let state = loadState();
  let selectedLogFood = null;
  let cameraStream = null;
  let onboardingStep = 1;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw);
      return { ...createInitialState(), ...parsed };
    } catch {
      return createInitialState();
    }
  }

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    // Sincroniza também com o IndexedDB (NutriPlanDB)
    if (typeof NutriDB !== 'undefined' && state.user?.email) {
      NutriDB.put('users', {
        ...state.user,
        waterConsumedMl: state.waterConsumedMl,
        streakDays: state.streakDays,
        mealPlan: state.mealPlan,
        favorites: state.favorites
      });
    }
  } catch {
    // Ignora erro caso ocorra
  }
}

  /* =========================================================
     UTILITÁRIOS NUTRICIONAIS
     ========================================================= */
  function getFoodById(id) {
    return FOOD_DATABASE.find((f) => f.id === id);
  }

  function calcMacrosForGrams(food, grams) {
    const ratio = grams / food.portionGrams;
    return {
      kcal: Math.round(food.kcal * ratio),
      carbs: Math.round(food.carbs * ratio * 10) / 10,
      protein: Math.round(food.protein * ratio * 10) / 10,
      fat: Math.round(food.fat * ratio * 10) / 10
    };
  }

  function calculateNutritionTargets(user) {
    const bmr = 10 * user.weight + 6.25 * user.height - 5 * 29 + 5;
    const tdee = bmr * (ACTIVITY_FACTORS[user.activity] || 1.55);
    let calories = Math.round(tdee);

    if (user.goal === 'lose') calories = Math.round(tdee - 400);
    if (user.goal === 'gain') calories = Math.round(tdee + 300);

    calories = Math.max(1400, Math.min(3800, Math.round(calories / 10) * 10));

    const proteinRatio = user.goal === 'gain' ? 0.30 : user.goal === 'lose' ? 0.28 : 0.25;
    const fatRatio = 0.28;
    const carbsRatio = 1 - proteinRatio - fatRatio;

    return {
      calorieGoal: calories,
      macroGoals: {
        carbs: Math.round((calories * carbsRatio) / 4),
        protein: Math.round((calories * proteinRatio) / 4),
        fat: Math.round((calories * fatRatio) / 9)
      }
    };
  }

  function isFoodCompatible(food, restrictions) {
    if (!restrictions || restrictions.length === 0) return true;
    for (const rId of restrictions) {
      const rule = RESTRICTIONS_CATALOG.find((r) => r.id === rId);
      if (!rule) continue;
      if (rule.excludeTag && food.tags.includes(rule.excludeTag)) return false;
      if (rule.requireTag && !food.tags.includes(rule.requireTag)) return false;
    }
    return true;
  }

  function getSmartSubstitutes(sourceFood, sourceGrams, restrictions) {
    const sourceMacros = calcMacrosForGrams(sourceFood, sourceGrams);
    const compatibleFoods = FOOD_DATABASE.filter(
      (f) => f.id !== sourceFood.id && isFoodCompatible(f, restrictions)
    );

    const sameGroup = compatibleFoods.filter((f) => f.group === sourceFood.group);
    const fallbackGroup = compatibleFoods.filter((f) => {
      if (sourceFood.group === 'Proteína' || sourceFood.group === 'Snacks & Suplementos') {
        return f.protein >= 10;
      }
      if (sourceFood.group === 'Laticínios & Alternativas') {
        return f.group === 'Laticínios & Alternativas' || f.group === 'Proteína';
      }
      return true;
    });

    const pool = sameGroup.length >= 2 ? sameGroup : [...sameGroup, ...fallbackGroup];
    const uniquePool = Array.from(new Map(pool.map((f) => [f.id, f])).values());

    const scored = uniquePool.map((candidate) => {
      const rawGrams = (sourceMacros.kcal / Math.max(1, candidate.kcal)) * candidate.portionGrams;
      const eqGrams = Math.max(10, Math.round(rawGrams / 5) * 5);
      const eqMacros = calcMacrosForGrams(candidate, eqGrams);

      const macroDiff =
        Math.abs(eqMacros.protein - sourceMacros.protein) * 2 +
        Math.abs(eqMacros.carbs - sourceMacros.carbs) +
        Math.abs(eqMacros.fat - sourceMacros.fat) * 1.5;

      const sameGroupBonus = candidate.group === sourceFood.group ? 0 : 25;
      const score = macroDiff + sameGroupBonus;

      return {
        food: candidate,
        eqGrams,
        eqMacros,
        score,
        similarity: Math.max(72, Math.min(99, Math.round(99 - score * 0.45)))
      };
    });

    scored.sort((a, b) => a.score - b.score);
    return scored.slice(0, 4);
  }

  function getTodayTotals() {
    return state.todayLogs.reduce(
      (acc, item) => {
        acc.kcal += item.kcal;
        acc.carbs += item.carbs;
        acc.protein += item.protein;
        acc.fat += item.fat;
        return acc;
      },
      { kcal: 0, carbs: 0, protein: 0, fat: 0 }
    );
  }

  function formatNumber(n) {
    return Math.round(n).toLocaleString('pt-BR');
  }

  function showToast(message, variant = 'green') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${variant === 'orange' ? 'orange' : ''}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'all 0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, 3200);
  }

  /* =========================================================
     CONTROLE DE VISIBILIDADE DE VIEWS E TELAS
     ========================================================= */
  function renderRootView() {
    const viewAuth = document.getElementById('view-auth');
    const viewOnb = document.getElementById('view-onboarding');
    const viewApp = document.getElementById('view-app');

    viewAuth.classList.add('hidden');
    viewOnb.classList.add('hidden');
    viewApp.classList.add('hidden');

    if (!state.authenticated) {
      viewAuth.classList.remove('hidden');
    } else if (!state.onboardingDone) {
      viewOnb.classList.remove('hidden');
      renderOnboardingStep();
    } else {
      viewApp.classList.remove('hidden');
      navigateTo(state.currentScreen || 'dashboard');
    }
  }

  function navigateTo(screenId) {
    state.currentScreen = screenId;
    saveState();

    document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
    const target = document.getElementById(`screen-${screenId}`);
    if (target) target.classList.add('active');

    document.querySelectorAll('.nav-item, .mobile-nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.screen === screenId);
    });

    const [heading, sub] = SCREEN_TITLES[screenId] || ['NutriPlan', ''];
    document.getElementById('topbar-heading').textContent = heading;
    document.getElementById('topbar-sub').textContent = sub;

    if (screenId !== 'log') stopCameraScanner();
    window.scrollTo({ top: 0, behavior: 'instant' });

    renderAll();
  }

  function renderAll() {
    renderSidebarUser();
    renderDashboard();
    renderMealPlan();
    renderLogScreen();
    renderDatabaseScreen();
    renderHistoryScreen();
    renderProfileScreen();
  }

  function renderSidebarUser() {
    const u = state.user;
    document.getElementById('sidebar-avatar').textContent = (u.name || 'U')[0].toUpperCase();
    document.getElementById('sidebar-user-name').textContent = u.name || 'Usuário NutriPlan';
    document.getElementById('sidebar-user-goal').textContent = `Meta: ${formatNumber(u.calorieGoal)} kcal`;
    document.getElementById('topbar-streak-badge').textContent = `🔥 ${state.streakDays} dias na meta`;
  }

  /* =========================================================
     AUTENTICAÇÃO & 2FA (Slides 1 e 2)
     ========================================================= */
  function setupAuthEvents() {
    const tabLogin = document.getElementById('tab-login');
    const tabSignup = document.getElementById('tab-signup');
    const nameGroup = document.getElementById('signup-name-group');
    const authTitle = document.getElementById('auth-title');
    const submitBtn = document.getElementById('btn-auth-submit');

    function setAuthMode(mode) {
      state.authMode = mode;
      tabLogin.classList.toggle('active', mode === 'login');
      tabSignup.classList.toggle('active', mode === 'signup');
      nameGroup.classList.toggle('hidden', mode === 'login');
      authTitle.textContent = mode === 'login' ? 'Bem-vindo ao NutriPlan' : 'Crie sua conta NutriPlan';
      submitBtn.textContent = mode === 'login' ? 'Entrar com Segurança' : 'Cadastrar e Personalizar';
    }

    tabLogin.addEventListener('click', () => setAuthMode('login'));
    tabSignup.addEventListener('click', () => setAuthMode('signup'));

    document.getElementById('btn-forgot-pw').addEventListener('click', () => {
      const email = document.getElementById('auth-email').value || 'seu e-mail';
      showToast(`Link de redefinição enviado para ${email}!`);
    });

    document.getElementById('auth-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('auth-email').value.trim();
      const name = document.getElementById('auth-name').value.trim();
      const use2fa = document.getElementById('auth-enable-2fa').checked;

      state.pendingEmail = email || 'usuario@nutriplan.com.br';
      state.pendingName = state.authMode === 'signup' && name ? name : state.user.name;

      if (use2fa) {
        document.getElementById('tfa-email-label').textContent = state.pendingEmail;
        document.getElementById('modal-2fa').classList.remove('hidden');
      } else {
        completeLogin(state.authMode === 'signup');
      }
    });

    document.getElementById('btn-google-login').addEventListener('click', () => {
      state.pendingEmail = 'marina.silva@gmail.com';
      state.pendingName = 'Marina Silva';
      showToast('Conectado via Google! Verificando 2FA...');
      document.getElementById('tfa-email-label').textContent = state.pendingEmail;
      document.getElementById('modal-2fa').classList.remove('hidden');
    });

    document.getElementById('btn-apple-login').addEventListener('click', () => {
      state.pendingEmail = 'marina@icloud.com';
      state.pendingName = 'Marina Silva';
      showToast('Conectado via Apple ID! Verificando 2FA...');
      document.getElementById('tfa-email-label').textContent = state.pendingEmail;
      document.getElementById('modal-2fa').classList.remove('hidden');
    });

    document.getElementById('btn-quick-demo').addEventListener('click', () => {
      state.authenticated = true;
      state.onboardingDone = true;
      state.currentScreen = 'dashboard';
      saveState();
      renderRootView();
      showToast('Bem-vindo ao modo demonstração do NutriPlan!');
    });

    // OTP auto-advance
    const otpInputs = Array.from(document.querySelectorAll('.otp-digit'));
    otpInputs.forEach((inp, idx) => {
      inp.addEventListener('input', () => {
        if (inp.value.length === 1 && idx < otpInputs.length - 1) {
          otpInputs[idx + 1].focus();
        }
      });
    });

    document.getElementById('btn-verify-2fa').addEventListener('click', () => {
      const code = otpInputs.map((i) => i.value.trim()).join('');
      if (code.length < 6) {
        showToast('Preencha os 6 dígitos do código de verificação.', 'orange');
        return;
      }
      document.getElementById('modal-2fa').classList.add('hidden');
      completeLogin(state.authMode === 'signup');
    });

    document.querySelectorAll('[data-action="logout"]').forEach((btn) => {
      btn.addEventListener('click', handleLogout);
    });
  }

  function handleLogout() {
    state.authenticated = false;
    stopCameraScanner();
    saveState();
    renderRootView();
    showToast('Você saiu da sua conta com segurança.');
  }

  function completeLogin(isNewAccount) {
    state.authenticated = true;
    state.user.email = state.pendingEmail;
    state.user.name = state.pendingName || state.user.name;
    state.onboardingDone = !isNewAccount;
    onboardingStep = 1;
    saveState();
    renderRootView();
    showToast(isNewAccount ? 'Conta verificada! Vamos personalizar seu perfil.' : 'Acesso seguro confirmado!');
  }

  /* =========================================================
     ONBOARDING WIZARD (Slides 2, 3 e 8)
     ========================================================= */
  function setupOnboardingEvents() {
    document.querySelectorAll('#onb-step-1 .option-card').forEach((card) => {
      card.addEventListener('click', () => {
        document.querySelectorAll('#onb-step-1 .option-card').forEach((c) => c.classList.remove('selected'));
        card.classList.add('selected');
        state.user.goal = card.dataset.goal;
        updateOnboardingPreview();
      });
    });

    ['onb-weight', 'onb-height', 'onb-activity'].forEach((id) => {
      document.getElementById(id).addEventListener('change', updateOnboardingPreview);
    });

    document.getElementById('btn-onb-add-restriction').addEventListener('click', () => {
      const input = document.getElementById('onb-custom-restriction');
      const val = input.value.trim();
      if (!val) return;
      if (!state.user.customRestrictions.includes(val)) {
        state.user.customRestrictions.push(val);
      }
      input.value = '';
      renderRestrictionChips('onb-restrictions-chips');
    });

    document.getElementById('btn-onb-prev').addEventListener('click', () => {
      if (onboardingStep > 1) {
        onboardingStep -= 1;
        renderOnboardingStep();
      }
    });

    document.getElementById('btn-onb-next').addEventListener('click', () => {
      if (onboardingStep < 3) {
        onboardingStep += 1;
        renderOnboardingStep();
      } else {
        finishOnboarding();
      }
    });

    document.getElementById('btn-onb-skip').addEventListener('click', () => {
      state.onboardingDone = true;
      saveState();
      renderRootView();
    });
  }

  function updateOnboardingPreview() {
    const tempUser = {
      ...state.user,
      weight: parseFloat(document.getElementById('onb-weight').value) || 76,
      height: parseFloat(document.getElementById('onb-height').value) || 174,
      activity: document.getElementById('onb-activity').value
    };
    const targets = calculateNutritionTargets(tempUser);
    document.getElementById('onb-calc-preview').textContent =
      `Meta sugerida: ${formatNumber(targets.calorieGoal)} kcal / dia`;
    document.getElementById('onb-macros-preview').textContent =
      `Carboidratos: ${targets.macroGoals.carbs}g • Proteínas: ${targets.macroGoals.protein}g • Gorduras: ${targets.macroGoals.fat}g`;
  }

  function renderOnboardingStep() {
    [1, 2, 3].forEach((step) => {
      document.getElementById(`onb-step-${step}`).classList.toggle('hidden', step !== onboardingStep);
      const ind = document.getElementById(`step-ind-${step}`);
      ind.classList.toggle('active', step === onboardingStep);
      ind.classList.toggle('done', step < onboardingStep);
    });

    document.getElementById('btn-onb-prev').classList.toggle('hidden', onboardingStep === 1);
    document.getElementById('btn-onb-next').textContent =
      onboardingStep === 3 ? 'Concluir e Gerar Meu Plano ✔' : 'Próximo Passo →';

    if (onboardingStep === 2) renderRestrictionChips('onb-restrictions-chips');
    if (onboardingStep === 3) updateOnboardingPreview();
  }

  function finishOnboarding() {
    state.user.weight = parseFloat(document.getElementById('onb-weight').value) || state.user.weight;
    state.user.initialWeight = state.user.weight;
    state.user.targetWeight = parseFloat(document.getElementById('onb-target-weight').value) || state.user.targetWeight;
    state.user.height = parseFloat(document.getElementById('onb-height').value) || state.user.height;
    state.user.waist = parseFloat(document.getElementById('onb-waist').value) || state.user.waist;
    state.user.initialWaist = state.user.waist;
    state.user.activity = document.getElementById('onb-activity').value;
    state.user.waterGoalMl = parseInt(document.getElementById('onb-water-goal').value, 10) || 2500;

    const targets = calculateNutritionTargets(state.user);
    state.user.calorieGoal = targets.calorieGoal;
    state.user.macroGoals = targets.macroGoals;

    adaptMealPlanToRestrictions(false);
    state.onboardingDone = true;
    state.currentScreen = 'dashboard';
    saveState();
    renderRootView();
    showToast('Perfil configurado e plano adaptado com sucesso!');
  }

  function renderRestrictionChips(containerId) {
    const el = document.getElementById(containerId);
    el.innerHTML = '';

    RESTRICTIONS_CATALOG.forEach((item) => {
      const selected = state.user.restrictions.includes(item.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `chip-btn ${selected ? 'selected' : ''}`;
      btn.textContent = `${selected ? '✓ ' : ''}${item.label}`;
      btn.addEventListener('click', () => {
        if (selected) {
          state.user.restrictions = state.user.restrictions.filter((id) => id !== item.id);
        } else {
          state.user.restrictions.push(item.id);
        }
        renderRestrictionChips(containerId);
      });
      el.appendChild(btn);
    });

    state.user.customRestrictions.forEach((label) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip-btn selected';
      btn.textContent = `✓ ${label} ✕`;
      btn.addEventListener('click', () => {
        state.user.customRestrictions = state.user.customRestrictions.filter((c) => c !== label);
        renderRestrictionChips(containerId);
      });
      el.appendChild(btn);
    });
  }

  /* =========================================================
     DASHBOARD (Slide 4)
     ========================================================= */
  function renderDashboard() {
    const totals = getTodayTotals();
    const goal = state.user.calorieGoal;
    const pct = Math.min(100, Math.round((totals.kcal / goal) * 100));
    const remaining = goal - totals.kcal;

    document.getElementById('dash-goal-badge').textContent = GOAL_LABELS[state.user.goal] || 'Saúde';
    document.getElementById('dash-calories-text').textContent =
      `${formatNumber(totals.kcal)} / ${formatNumber(goal)} kcal`;

    document.getElementById('dash-calories-remaining').textContent =
      remaining >= 0
        ? `Restam ${formatNumber(remaining)} kcal para a meta de hoje`
        : `Você ultrapassou a meta em ${formatNumber(Math.abs(remaining))} kcal hoje`;

    document.getElementById('dash-calorie-pct').textContent = `${Math.round((totals.kcal / goal) * 100)}%`;

    const bar = document.getElementById('dash-calorie-bar');
    bar.style.width = `${pct}%`;
    bar.classList.toggle('over', totals.kcal > goal);

    const circumference = 251.3;
    const offset = circumference - (pct / 100) * circumference;
    const ring = document.getElementById('dash-calorie-ring');
    ring.setAttribute('stroke-dashoffset', offset.toFixed(1));
    ring.setAttribute('stroke', totals.kcal > goal ? '#f97316' : '#17c94e');

    document.getElementById('dash-carbs-val').textContent = `${Math.round(totals.carbs)}g consumidos`;
    document.getElementById('dash-carbs-goal').textContent = `Meta: ${state.user.macroGoals.carbs}g`;

    document.getElementById('dash-protein-val').textContent = `${Math.round(totals.protein)}g consumidas`;
    document.getElementById('dash-protein-goal').textContent = `Meta: ${state.user.macroGoals.protein}g`;

    document.getElementById('dash-fat-val').textContent = `${Math.round(totals.fat)}g consumidas`;
    document.getElementById('dash-fat-goal').textContent = `Meta: ${state.user.macroGoals.fat}g`;

    // Hidratação
    const waterPct = Math.min(100, Math.round((state.waterConsumedMl / state.user.waterGoalMl) * 100));
    document.getElementById('dash-water-text').textContent =
      `${formatNumber(state.waterConsumedMl)} / ${formatNumber(state.user.waterGoalMl)} ml`;
    document.getElementById('dash-water-pct').textContent = `${waterPct}%`;
    document.getElementById('dash-water-bar').style.width = `${waterPct}%`;
    document.getElementById('dash-water-reminder').textContent =
      state.waterConsumedMl >= state.user.waterGoalMl
        ? '🎉 Meta diária de hidratação atingida!'
        : `⏰ Próximo lembrete: 250ml às ${state.user.nextReminderTime}`;

    // Horários de Refeições
    const scheduleEl = document.getElementById('dash-meal-schedule');
    scheduleEl.innerHTML = '';
    const loggedCategories = new Set(state.todayLogs.map((l) => l.mealCategory));

    let nextFound = false;
    MEAL_CATEGORIES.forEach((cat) => {
      const done = loggedCategories.has(cat.id);
      const isNext = !done && !nextFound;
      if (isNext) nextFound = true;

      const row = document.createElement('div');
      row.className = `schedule-row ${isNext ? 'next' : ''}`;
      row.innerHTML = `
        <div>
          <strong style="font-size:0.88rem;color:var(--green-dark);">${cat.icon} ${cat.name}</strong>
          <div style="font-size:0.78rem;color:var(--text-muted);">
            ${isNext ? `• ${cat.name} sugerido para às ${cat.time}` : `Sugerido às ${cat.time}`}
          </div>
        </div>
        <button type="button" class="btn ${done ? 'btn-secondary' : 'btn-primary'} btn-sm">
          ${done ? '✔ Registrado' : 'Ir para Plano'}
        </button>
      `;
      row.querySelector('button').addEventListener('click', () => navigateTo('plan'));
      scheduleEl.appendChild(row);
    });
  }

  function setupDashboardEvents() {
    document.querySelectorAll('[data-add-water]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const delta = parseInt(btn.dataset.addWater, 10);
        state.waterConsumedMl = Math.max(0, state.waterConsumedMl + delta);
        saveState();
        renderDashboard();
        showToast(
          delta > 0 ? `+${delta}ml de água registrados! 💧` : `Removidos ${Math.abs(delta)}ml.`,
          delta > 0 ? 'green' : 'orange'
        );
      });
    });

    document.getElementById('btn-test-hydration-alert').addEventListener('click', () => {
      showToast(`💧 Lembrete NutriPlan: Hora de beber 250ml de água (${state.user.nextReminderTime})!`, 'orange');
    });
  }

  /* =========================================================
     PLANO ALIMENTAR PERSONALIZADO (Slide 5)
     ========================================================= */
  function getMealTotals(mealId) {
    const items = state.mealPlan[mealId] || [];
    return items.reduce(
      (acc, entry) => {
        const food = getFoodById(entry.foodId);
        if (!food) return acc;
        const grams = Math.round(food.portionGrams * entry.multiplier);
        const m = calcMacrosForGrams(food, grams);
        acc.kcal += m.kcal;
        acc.carbs += m.carbs;
        acc.protein += m.protein;
        acc.fat += m.fat;
        return acc;
      },
      { kcal: 0, carbs: 0, protein: 0, fat: 0 }
    );
  }

  function adaptMealPlanToRestrictions(notify = true) {
    let swaps = 0;
    MEAL_CATEGORIES.forEach((cat) => {
      state.mealPlan[cat.id] = state.mealPlan[cat.id].map((entry) => {
        const food = getFoodById(entry.foodId);
        if (!food || isFoodCompatible(food, state.user.restrictions)) return entry;

        const currentGrams = Math.round(food.portionGrams * entry.multiplier);
        const subs = getSmartSubstitutes(food, currentGrams, state.user.restrictions);
        if (subs.length > 0) {
          swaps += 1;
          const best = subs[0];
          return {
            foodId: best.food.id,
            multiplier: Math.max(0.5, Math.round((best.eqGrams / best.food.portionGrams) * 4) / 4)
          };
        }
        return entry;
      });
    });

    saveState();
    if (notify) {
      renderMealPlan();
      showToast(
        swaps > 0
          ? `${swaps} ingrediente(s) adaptados automaticamente às suas restrições!`
          : 'Seu plano já está 100% compatível com suas restrições!'
      );
    }
  }

  function renderMealPlan() {
    const todayTotals = getTodayTotals();
    let plannedKcal = 0;
    MEAL_CATEGORIES.forEach((cat) => {
      plannedKcal += getMealTotals(cat.id).kcal;
    });

    document.getElementById('plan-goal-kcal').textContent = `${formatNumber(state.user.calorieGoal)} kcal`;
    document.getElementById('plan-planned-kcal').textContent = `${formatNumber(plannedKcal)} kcal`;
    document.getElementById('plan-consumed-kcal').textContent = `${formatNumber(todayTotals.kcal)} kcal`;
    document.getElementById('plan-remaining-kcal').textContent =
      `${formatNumber(Math.max(0, state.user.calorieGoal - todayTotals.kcal))} kcal`;

    // Chips de restrições ativas
    const restWrap = document.getElementById('plan-active-restrictions');
    restWrap.innerHTML = '';
    if (state.user.restrictions.length === 0 && state.user.customRestrictions.length === 0) {
      restWrap.innerHTML = '<span class="badge badge-green">Sem restrições alimentares ativas</span>';
    } else {
      state.user.restrictions.forEach((rId) => {
        const rule = RESTRICTIONS_CATALOG.find((r) => r.id === rId);
        if (rule) {
          restWrap.innerHTML += `<span class="badge badge-orange">Restrição ativa: ${rule.label}</span>`;
        }
      });
      state.user.customRestrictions.forEach((c) => {
        restWrap.innerHTML += `<span class="badge badge-orange">${c}</span>`;
      });
    }

    const container = document.getElementById('meal-plan-container');
    container.innerHTML = '';

    MEAL_CATEGORIES.forEach((cat) => {
      const mealTotals = getMealTotals(cat.id);
      const items = state.mealPlan[cat.id] || [];

      const card = document.createElement('div');
      card.className = 'meal-card';

      card.innerHTML = `
        <div class="meal-card-head">
          <div class="meal-title-wrap">
            <span style="font-size:1.35rem;">${cat.icon}</span>
            <div>
              <h3>${cat.name}</h3>
              <span style="font-size:0.78rem;color:var(--text-muted);">Horário sugerido: ${cat.time}</span>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="badge badge-green">${formatNumber(mealTotals.kcal)} kcal</span>
            <span class="badge badge-blue">C ${Math.round(mealTotals.carbs)}g • P ${Math.round(mealTotals.protein)}g • G ${Math.round(mealTotals.fat)}g</span>
          </div>
        </div>
        <div class="meal-items-list"></div>
        <div class="meal-card-foot">
          <span style="font-size:0.82rem;color:var(--text-muted);">
            Ajuste as porções com <strong>- / +</strong> ou troque ingredientes mantendo o equilíbrio calórico.
          </span>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn btn-outline btn-sm btn-meal-details">Detalhes</button>
            <button type="button" class="btn btn-primary btn-sm btn-log-meal">✔ Registrar Refeição</button>
          </div>
        </div>
      `;

      const listEl = card.querySelector('.meal-items-list');

      items.forEach((entry, idx) => {
        const food = getFoodById(entry.foodId);
        if (!food) return;

        const grams = Math.round(food.portionGrams * entry.multiplier);
        const macros = calcMacrosForGrams(food, grams);
        const compatible = isFoodCompatible(food, state.user.restrictions);

        const row = document.createElement('div');
        row.className = 'meal-item-row';
        row.innerHTML = `
          <div class="meal-item-main">
            <strong>${food.name} ${compatible ? '' : '<span class="badge badge-danger">Fora da restrição</span>'}</strong>
            <div class="meal-item-meta">
              ${grams}g • <strong>${macros.kcal} kcal</strong> (C: ${macros.carbs}g | P: ${macros.protein}g | G: ${macros.fat}g)
            </div>
          </div>
          <div class="portion-stepper" title="Ajuste dinâmico de porção">
            <button type="button" class="portion-btn btn-dec">-</button>
            <span class="portion-value">${grams}g</span>
            <button type="button" class="portion-btn btn-inc">+</button>
          </div>
          <div class="meal-item-actions">
            <button type="button" class="btn btn-secondary btn-sm btn-swap">🔄 Substituir</button>
          </div>
        `;

        row.querySelector('.btn-dec').addEventListener('click', () => {
          entry.multiplier = Math.max(0.25, Math.round((entry.multiplier - 0.25) * 100) / 100);
          saveState();
          renderMealPlan();
        });

        row.querySelector('.btn-inc').addEventListener('click', () => {
          entry.multiplier = Math.min(3, Math.round((entry.multiplier + 0.25) * 100) / 100);
          saveState();
          renderMealPlan();
        });

        row.querySelector('.btn-swap').addEventListener('click', () => {
          openSubstitutionModal(cat.id, idx, food, grams);
        });

        listEl.appendChild(row);
      });

      card.querySelector('.btn-meal-details').addEventListener('click', () => {
        openMealDetailsModal(cat, items, mealTotals);
      });

      card.querySelector('.btn-log-meal').addEventListener('click', () => {
        const totalGrams = items.reduce((sum, it) => {
          const f = getFoodById(it.foodId);
          return sum + (f ? Math.round(f.portionGrams * it.multiplier) : 0);
        }, 0);

        state.todayLogs.push({
          id: `log-${Date.now()}`,
          mealCategory: cat.id,
          name: `${cat.name} (Plano Personalizado)`,
          grams: totalGrams,
          kcal: mealTotals.kcal,
          carbs: Math.round(mealTotals.carbs),
          protein: Math.round(mealTotals.protein),
          fat: Math.round(mealTotals.fat),
          time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
        });
        saveState();
        renderAll();
        showToast(`${cat.name} registrado (+${mealTotals.kcal} kcal)!`);
      });

      container.appendChild(card);
    });
  }

  function setupMealPlanEvents() {
    document.getElementById('btn-adapt-plan').addEventListener('click', () => {
      adaptMealPlanToRestrictions(true);
    });

    document.getElementById('btn-reset-plan').addEventListener('click', () => {
      state.mealPlan = JSON.parse(JSON.stringify(DEFAULT_MEAL_PLAN));
      saveState();
      renderMealPlan();
      showToast('Plano base restaurado!');
    });
  }

  function openSubstitutionModal(mealId, itemIdx, sourceFood, sourceGrams) {
    const subs = getSmartSubstitutes(sourceFood, sourceGrams, state.user.restrictions);
    const sourceMacros = calcMacrosForGrams(sourceFood, sourceGrams);

    document.getElementById('modal-sub-title').textContent = `Substituir: ${sourceFood.name}`;
    document.getElementById('modal-sub-desc').textContent =
      `Porção atual: ${sourceGrams}g (${sourceMacros.kcal} kcal • P: ${sourceMacros.protein}g • C: ${sourceMacros.carbs}g). Escolha uma alternativa equivalente:`;

    const list = document.getElementById('modal-sub-list');
    list.innerHTML = '';

    subs.forEach((sub) => {
      const card = document.createElement('div');
      card.className = 'sub-option-card';
      card.innerHTML = `
        <div>
          <strong style="color:var(--green-dark);">${sub.food.name}</strong>
          <div style="font-size:0.82rem;color:var(--text-muted);margin-top:2px;">
            Porção equivalente: <strong>${sub.eqGrams}g</strong> • ${sub.eqMacros.kcal} kcal
            (C: ${sub.eqMacros.carbs}g | P: ${sub.eqMacros.protein}g | G: ${sub.eqMacros.fat}g)
          </div>
          <span class="badge badge-green" style="margin-top:6px;">${sub.similarity}% de equivalência nutricional</span>
        </div>
        <button type="button" class="btn btn-primary btn-sm">Aplicar Troca</button>
      `;

      card.querySelector('button').addEventListener('click', () => {
        state.mealPlan[mealId][itemIdx] = {
          foodId: sub.food.id,
          multiplier: Math.max(0.25, Math.round((sub.eqGrams / sub.food.portionGrams) * 100) / 100)
        };
        saveState();
        document.getElementById('modal-sub').classList.add('hidden');
        renderMealPlan();
        showToast(`Substituído por ${sub.food.name} (${sub.eqGrams}g)!`);
      });

      list.appendChild(card);
    });

    document.getElementById('modal-sub').classList.remove('hidden');
  }

  function openMealDetailsModal(cat, items, mealTotals) {
    document.getElementById('modal-meal-title').textContent = `${cat.icon} ${cat.name} — ${cat.time}`;
    const body = document.getElementById('modal-meal-body');

    let rowsHtml = '';
    items.forEach((entry) => {
      const food = getFoodById(entry.foodId);
      if (!food) return;
      const grams = Math.round(food.portionGrams * entry.multiplier);
      const m = calcMacrosForGrams(food, grams);
      rowsHtml += `
        <tr>
          <td><strong>${food.name}</strong><br><small style="color:var(--text-muted);">${food.category}</small></td>
          <td>${grams}g</td>
          <td>${m.kcal} kcal</td>
          <td>${m.carbs}g / ${m.protein}g / ${m.fat}g</td>
        </tr>
      `;
    });

    body.innerHTML = `
      <div class="card card-mint" style="padding:14px;margin-bottom:14px;">
        <strong>Resumo da Refeição:</strong> ${formatNumber(mealTotals.kcal)} kcal •
        Carboidratos: ${Math.round(mealTotals.carbs)}g •
        Proteínas: ${Math.round(mealTotals.protein)}g •
        Gorduras: ${Math.round(mealTotals.fat)}g
      </div>
      <div class="table-wrap">
        <table class="nutri-table">
          <thead>
            <tr>
              <th>Ingrediente</th>
              <th>Porção</th>
              <th>Calorias</th>
              <th>C / P / G</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    `;
    document.getElementById('modal-meal-details').classList.remove('hidden');
  }

  /* =========================================================
     REGISTRO DE REFEIÇÕES (Slide 7)
     ========================================================= */
  function setupLogEvents() {
    // Abas dos 3 métodos
    document.querySelectorAll('[data-log-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-log-tab]').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        const target = tab.dataset.logTab;
        ['search', 'barcode', 'favorites'].forEach((pane) => {
          document.getElementById(`log-pane-${pane}`).classList.toggle('hidden', pane !== target);
        });
        if (target !== 'barcode') stopCameraScanner();
      });
    });

    // Busca Inteligente com autocompletar
    const searchInput = document.getElementById('log-search-input');
    const resultsEl = document.getElementById('log-autocomplete-list');

    function updateAutocomplete(query) {
      const q = query.trim().toLowerCase();
      if (!q) {
        resultsEl.classList.add('hidden');
        return;
      }

      const matches = FOOD_DATABASE.filter(
        (f) => f.name.toLowerCase().includes(q) || f.group.toLowerCase().includes(q)
      ).slice(0, 8);

      if (matches.length === 0) {
        resultsEl.innerHTML = '<div style="padding:12px;font-size:0.86rem;color:var(--text-muted);">Nenhum alimento encontrado.</div>';
        resultsEl.classList.remove('hidden');
        return;
      }

      resultsEl.innerHTML = '';
      matches.forEach((food) => {
        const compatible = isFoodCompatible(food, state.user.restrictions);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'autocomplete-item';
        btn.innerHTML = `
          <div>
            <strong style="color:var(--green-dark);">${food.name}</strong>
            <div style="font-size:0.78rem;color:var(--text-muted);">
              ${food.portionLabel} • C ${food.carbs}g | P ${food.protein}g | G ${food.fat}g
              ${compatible ? '' : ' • <span style="color:#b91c1c;font-weight:700;">Restrição ativa</span>'}
            </div>
          </div>
          <span class="badge badge-green">${food.kcal} kcal</span>
        `;
        btn.addEventListener('click', () => {
          selectLogFood(food);
          resultsEl.classList.add('hidden');
          searchInput.value = food.name;
        });
        resultsEl.appendChild(btn);
      });
      resultsEl.classList.remove('hidden');
    }

    searchInput.addEventListener('input', (e) => updateAutocomplete(e.target.value));
    searchInput.addEventListener('focus', (e) => updateAutocomplete(e.target.value));

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.autocomplete-wrap')) {
        resultsEl.classList.add('hidden');
      }
    });

    document.getElementById('log-grams-input').addEventListener('input', updateSelectedFoodCalc);

    document.getElementById('btn-confirm-add-food').addEventListener('click', () => {
      if (!selectedLogFood) return;
      const grams = Math.max(5, parseInt(document.getElementById('log-grams-input').value, 10) || selectedLogFood.portionGrams);
      const mealCat = document.getElementById('log-meal-select').value;
      addFoodToTodayLog(selectedLogFood, grams, mealCat);
    });

    document.getElementById('btn-save-food-fav').addEventListener('click', () => {
      if (!selectedLogFood) return;
      const grams = Math.max(5, parseInt(document.getElementById('log-grams-input').value, 10) || selectedLogFood.portionGrams);
      const mealCat = document.getElementById('log-meal-select').value;
      state.favorites.unshift({
        id: `fav-${Date.now()}`,
        name: `${selectedLogFood.name} (${grams}g)`,
        mealCategory: mealCat,
        items: [{ foodId: selectedLogFood.id, grams }]
      });
      saveState();
      renderLogScreen();
      showToast('Salvo em Refeições Favoritas! ⭐');
    });

    // Leitor de Código de Barras
    document.getElementById('btn-start-camera').addEventListener('click', startCameraScanner);
    document.getElementById('btn-stop-camera').addEventListener('click', stopCameraScanner);

    document.getElementById('btn-lookup-barcode').addEventListener('click', () => {
      const code = document.getElementById('barcode-manual-input').value.trim();
      lookupBarcode(code);
    });

    // Exemplos clicáveis de código de barras
    const sampleIds = ['whey-protein', 'barra-proteina', 'iogurte-zero-lactose', 'pao-integral', 'bebida-aveia'];
    const samplesWrap = document.getElementById('barcode-samples');
    samplesWrap.innerHTML = '';
    sampleIds.forEach((id) => {
      const f = getFoodById(id);
      if (!f) return;
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip-btn';
      chip.textContent = `📷 ${f.name.split('(')[0].trim()}`;
      chip.addEventListener('click', () => {
        document.getElementById('barcode-manual-input').value = f.barcode;
        lookupBarcode(f.barcode);
      });
      samplesWrap.appendChild(chip);
    });
  }

  function selectLogFood(food) {
    selectedLogFood = food;
    document.getElementById('log-selected-food-card').classList.remove('hidden');
    document.getElementById('selected-food-name').textContent = food.name;
    document.getElementById('selected-food-meta').textContent = `${food.group} • Porção padrão: ${food.portionLabel}`;
    document.getElementById('selected-food-badge').textContent = food.category;
    document.getElementById('log-grams-input').value = food.portionGrams;
    updateSelectedFoodCalc();
  }

  function updateSelectedFoodCalc() {
    if (!selectedLogFood) return;
    const grams = Math.max(5, parseInt(document.getElementById('log-grams-input').value, 10) || selectedLogFood.portionGrams);
    const m = calcMacrosForGrams(selectedLogFood, grams);
    document.getElementById('selected-food-calc').textContent =
      `Total para ${grams}g: ${m.kcal} kcal • Carboidratos: ${m.carbs}g • Proteínas: ${m.protein}g • Gorduras: ${m.fat}g`;
  }

  function addFoodToTodayLog(food, grams, mealCat) {
    const m = calcMacrosForGrams(food, grams);
    state.todayLogs.push({
      id: `log-${Date.now()}`,
      mealCategory: mealCat,
      name: food.name,
      grams,
      kcal: m.kcal,
      carbs: Math.round(m.carbs),
      protein: Math.round(m.protein),
      fat: Math.round(m.fat),
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    });
    saveState();
    renderAll();
    showToast(`${food.name} adicionado (+${m.kcal} kcal)!`);
  }

  async function startCameraScanner() {
    const video = document.getElementById('scanner-video');
    const reticle = document.getElementById('scanner-reticle');
    const btnStart = document.getElementById('btn-start-camera');
    const btnStop = document.getElementById('btn-stop-camera');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast('Câmera indisponível neste navegador. Use os produtos simulados abaixo!', 'orange');
      return;
    }

    try {
      cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      video.srcObject = cameraStream;
      video.classList.remove('hidden');
      reticle.classList.add('hidden');
      btnStart.classList.add('hidden');
      btnStop.classList.remove('hidden');
      showToast('Câmera ativada! Você também pode testar com um código abaixo.');
    } catch {
      showToast('Permissão de câmera não concedida. Use os botões de leitura simulada abaixo!', 'orange');
    }
  }

  function stopCameraScanner() {
    if (cameraStream) {
      cameraStream.getTracks().forEach((t) => t.stop());
      cameraStream = null;
    }
    const video = document.getElementById('scanner-video');
    if (video) {
      video.srcObject = null;
      video.classList.add('hidden');
    }
    const reticle = document.getElementById('scanner-reticle');
    if (reticle) reticle.classList.remove('hidden');
    document.getElementById('btn-start-camera')?.classList.remove('hidden');
    document.getElementById('btn-stop-camera')?.classList.add('hidden');
  }

  function lookupBarcode(code) {
    const box = document.getElementById('barcode-result-box');
    const food = FOOD_DATABASE.find((f) => f.barcode === code);
    if (!food) {
      box.classList.remove('hidden');
      box.innerHTML = `
        <strong>Código não encontrado (${code || 'vazio'})</strong>
        <p style="font-size:0.84rem;color:var(--text-muted);margin-top:4px;">
          Clique em um dos produtos embalados acima para simular a leitura pelo leitor de código de barras.
        </p>
      `;
      return;
    }

    box.classList.remove('hidden');
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
        <div>
          <span class="badge badge-orange">EAN ${food.barcode}</span>
          <h4 style="margin-top:6px;">${food.name}</h4>
          <p style="font-size:0.84rem;color:var(--text-muted);margin-top:4px;">
            Porção (${food.portionLabel}): <strong>${food.kcal} kcal</strong> • C: ${food.carbs}g | P: ${food.protein}g | G: ${food.fat}g
          </p>
        </div>
      </div>
      <div style="display:flex;gap:8px;margin-top:12px;">
        <button type="button" id="btn-barcode-add" class="btn btn-primary btn-sm">
          ✔ Adicionar 1 Porção ao Diário
        </button>
      </div>
    `;
    document.getElementById('btn-barcode-add').addEventListener('click', () => {
      addFoodToTodayLog(food, food.portionGrams, 'snack');
    });
  }

  function renderLogScreen() {
    // Favoritos
    const favWrap = document.getElementById('favorites-list');
    favWrap.innerHTML = '';
    state.favorites.forEach((fav) => {
      let kcal = 0;
      let carbs = 0;
      let protein = 0;
      let fat = 0;
      const names = [];
      fav.items.forEach((it) => {
        const f = getFoodById(it.foodId);
        if (!f) return;
        const m = calcMacrosForGrams(f, it.grams);
        kcal += m.kcal;
        carbs += m.carbs;
        protein += m.protein;
        fat += m.fat;
        names.push(`${f.name} (${it.grams}g)`);
      });

      const card = document.createElement('div');
      card.className = 'favorite-card';
      card.innerHTML = `
        <div style="flex:1;min-width:200px;">
          <strong style="color:var(--green-dark);">⭐ ${fav.name}</strong>
          <div style="font-size:0.8rem;color:var(--text-muted);margin-top:3px;">${names.join(' + ')}</div>
          <div style="font-size:0.82rem;font-weight:700;color:var(--green-dark);margin-top:4px;">
            ${kcal} kcal • C ${Math.round(carbs)}g | P ${Math.round(protein)}g | G ${Math.round(fat)}g
          </div>
        </div>
        <button type="button" class="btn btn-primary btn-sm">+ 1 Clique</button>
      `;

      card.querySelector('button').addEventListener('click', () => {
        const totalGrams = fav.items.reduce((s, it) => s + it.grams, 0);
        state.todayLogs.push({
          id: `log-${Date.now()}`,
          mealCategory: fav.mealCategory || 'snack',
          name: fav.name,
          grams: totalGrams,
          kcal,
          carbs: Math.round(carbs),
          protein: Math.round(protein),
          fat: Math.round(fat),
          time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
        });
        saveState();
        renderAll();
        showToast(`Favorita "${fav.name}" adicionada em 1 clique!`);
      });

      favWrap.appendChild(card);
    });

    // Registros de Hoje
    const totals = getTodayTotals();
    document.getElementById('log-today-total').textContent = `${formatNumber(totals.kcal)} kcal`;

    const logList = document.getElementById('today-log-list');
    logList.innerHTML = '';

    if (state.todayLogs.length === 0) {
      logList.innerHTML = '<p style="color:var(--text-muted);font-size:0.88rem;">Nenhuma refeição registrada hoje ainda.</p>';
      return;
    }

    state.todayLogs.slice().reverse().forEach((entry) => {
      const cat = MEAL_CATEGORIES.find((c) => c.id === entry.mealCategory);
      const row = document.createElement('div');
      row.className = 'log-entry-row';
      row.innerHTML = `
        <div style="flex:1;">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="badge badge-green">${cat ? cat.name : 'Refeição'}</span>
            <span style="font-size:0.76rem;color:var(--text-light);">${entry.time}</span>
          </div>
          <strong style="display:block;font-size:0.92rem;margin-top:4px;">${entry.name}</strong>
          <div style="font-size:0.8rem;color:var(--text-muted);">
            ${entry.grams}g • <strong>${entry.kcal} kcal</strong> (C: ${entry.carbs}g | P: ${entry.protein}g | G: ${entry.fat}g)
          </div>
        </div>
        <button type="button" class="btn btn-outline btn-sm" title="Remover registro">🗑</button>
      `;

      row.querySelector('button').addEventListener('click', () => {
        state.todayLogs = state.todayLogs.filter((item) => item.id !== entry.id);
        saveState();
        renderAll();
        showToast('Registro removido do diário.', 'orange');
      });

      logList.appendChild(row);
    });
  }

  /* =========================================================
     TABELA NUTRICIONAL COMPLETA & SUBSTITUIÇÕES (Slide 6)
     ========================================================= */
  function setupDatabaseEvents() {
    const sourceSelect = document.getElementById('sub-source-select');
    sourceSelect.innerHTML = FOOD_DATABASE.map(
      (f) => `<option value="${f.id}">${f.name} (${f.portionLabel})</option>`
    ).join('');

    sourceSelect.addEventListener('change', () => {
      const f = getFoodById(sourceSelect.value);
      if (f) document.getElementById('sub-source-grams').value = f.portionGrams;
    });

    document.getElementById('btn-run-smart-sub').addEventListener('click', runSmartSubSimulator);

    ['db-search', 'db-category-filter', 'db-group-filter', 'db-only-compatible'].forEach((id) => {
      document.getElementById(id).addEventListener('input', renderDatabaseTable);
      document.getElementById(id).addEventListener('change', renderDatabaseTable);
    });
  }

  function runSmartSubSimulator() {
    const sourceId = document.getElementById('sub-source-select').value;
    const food = getFoodById(sourceId) || FOOD_DATABASE[0];
    const grams = Math.max(10, parseInt(document.getElementById('sub-source-grams').value, 10) || food.portionGrams);
    const sourceMacros = calcMacrosForGrams(food, grams);
    const subs = getSmartSubstitutes(food, grams, state.user.restrictions);

    const out = document.getElementById('smart-sub-results');
    out.innerHTML = `
      <div style="font-size:0.86rem;color:var(--green-dark);font-weight:700;">
        Referência: ${food.name} (${grams}g = ${sourceMacros.kcal} kcal | C ${sourceMacros.carbs}g • P ${sourceMacros.protein}g • G ${sourceMacros.fat}g)
      </div>
    `;

    subs.forEach((sub) => {
      const card = document.createElement('div');
      card.className = 'sub-option-card';
      card.innerHTML = `
        <div>
          <strong style="color:var(--green-dark);">${sub.food.name}</strong>
          <div style="font-size:0.82rem;color:var(--text-muted);margin-top:2px;">
            Use <strong>${sub.eqGrams}g</strong> → ${sub.eqMacros.kcal} kcal
            (C: ${sub.eqMacros.carbs}g | P: ${sub.eqMacros.protein}g | G: ${sub.eqMacros.fat}g)
          </div>
          <span class="badge badge-green" style="margin-top:6px;">${sub.similarity}% perfil semelhante • ${sub.food.category}</span>
        </div>
        <button type="button" class="btn btn-primary btn-sm">+ Registrar Substituto</button>
      `;

      card.querySelector('button').addEventListener('click', () => {
        addFoodToTodayLog(sub.food, sub.eqGrams, 'lunch');
      });

      out.appendChild(card);
    });
  }

  function renderDatabaseScreen() {
    renderDatabaseTable();
    if (document.getElementById('smart-sub-results').children.length === 0) {
      runSmartSubSimulator();
    }
  }

  function renderDatabaseTable() {
    const q = document.getElementById('db-search').value.trim().toLowerCase();
    const cat = document.getElementById('db-category-filter').value;
    const grp = document.getElementById('db-group-filter').value;
    const onlyComp = document.getElementById('db-only-compatible').checked;

    const filtered = FOOD_DATABASE.filter((f) => {
      if (q && !f.name.toLowerCase().includes(q) && !f.group.toLowerCase().includes(q)) return false;
      if (cat !== 'all' && f.category !== cat) return false;
      if (grp !== 'all' && f.group !== grp) return false;
      if (onlyComp && !isFoodCompatible(f, state.user.restrictions)) return false;
      return true;
    });

    document.getElementById('db-count-badge').textContent = `${filtered.length} alimentos`;
    const tbody = document.getElementById('nutri-table-body');
    tbody.innerHTML = '';

    filtered.forEach((food) => {
      const compatible = isFoodCompatible(food, state.user.restrictions);
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>
          <strong>${food.name}</strong>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:3px;">
            <span class="badge ${food.category === 'In Natura' ? 'badge-green' : 'badge-orange'}" style="font-size:0.68rem;padding:2px 7px;">${food.category}</span>
            <span style="font-size:0.74rem;color:var(--text-muted);">${food.group} ${compatible ? '' : '• <span style="color:#b91c1c;">Restrição</span>'}</span>
          </div>
        </td>
        <td>${food.portionLabel}</td>
        <td><strong>${food.kcal} kcal</strong></td>
        <td>${food.carbs}g</td>
        <td>${food.protein}g</td>
        <td>${food.fat}g</td>
        <td>
          <div style="display:flex;gap:5px;white-space:nowrap;">
            <button type="button" class="btn btn-secondary btn-sm btn-db-sub" title="Substituições Inteligentes">🔄</button>
            <button type="button" class="btn btn-primary btn-sm btn-db-add" title="Adicionar ao diário">+</button>
          </div>
        </td>
      `;

      tr.querySelector('.btn-db-sub').addEventListener('click', () => {
        document.getElementById('sub-source-select').value = food.id;
        document.getElementById('sub-source-grams').value = food.portionGrams;
        runSmartSubSimulator();
        document.getElementById('screen-database').scrollIntoView({ behavior: 'smooth' });
      });

      tr.querySelector('.btn-db-add').addEventListener('click', () => {
        addFoodToTodayLog(food, food.portionGrams, 'lunch');
      });

      tbody.appendChild(tr);
    });
  }

  /* =========================================================
     HISTÓRICO E RESULTADOS (Slide 8)
     ========================================================= */
  function setupHistoryEvents() {
    document.querySelectorAll('.period-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.period-btn').forEach((b) => {
          b.classList.remove('active', 'btn-secondary');
          b.classList.add('btn-outline');
        });
        btn.classList.add('active', 'btn-secondary');
        btn.classList.remove('btn-outline');
        state.chartPeriod = btn.dataset.period;
        renderHistoryScreen();
      });
    });

    document.getElementById('btn-open-checkin').addEventListener('click', () => {
      document.getElementById('checkin-weight').value = state.user.weight;
      document.getElementById('checkin-waist').value = state.user.waist;
      document.getElementById('modal-checkin').classList.remove('hidden');
    });

    document.getElementById('checkin-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const w = parseFloat(document.getElementById('checkin-weight').value);
      const waist = parseFloat(document.getElementById('checkin-waist').value);
      if (!w) return;

      state.user.weight = w;
      state.user.waist = waist || state.user.waist;
      const todayLabel = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
      state.history.weightHistory.push({ date: todayLabel, weight: w, waist: state.user.waist });

      saveState();
      document.getElementById('modal-checkin').classList.add('hidden');
      renderAll();
      showToast('Nova medição registrada no seu histórico de evolução! 📈');
    });
  }

  function renderHistoryScreen() {
    const u = state.user;
    const bmi = (u.weight / Math.pow(u.height / 100, 2)).toFixed(1);
    const deltaWeight = (u.weight - u.initialWeight).toFixed(1);

    document.getElementById('hist-initial-stats').innerHTML = `
      <div>Peso inicial: <strong>${u.initialWeight} kg</strong> → Atual: <strong>${u.weight} kg</strong></div>
      <div>Meta: <strong>${u.targetWeight} kg</strong> • IMC atual: <strong>${bmi}</strong></div>
      <div>Cintura: <strong>${u.initialWaist} cm</strong> → <strong>${u.waist} cm</strong></div>
    `;

    const todayTotals = getTodayTotals();
    const series =
      state.chartPeriod === 'weekly'
        ? state.history.weeklyCalories.map((d, idx, arr) =>
            idx === arr.length - 1 ? { ...d, kcal: todayTotals.kcal, goal: u.calorieGoal } : { ...d, goal: u.calorieGoal }
          )
        : state.history.monthlyCalories.map((d) => ({ ...d, goal: u.calorieGoal }));

    const avgKcal = Math.round(series.reduce((s, d) => s + d.kcal, 0) / series.length);
    document.getElementById('hist-adherence-stats').innerHTML = `
      <div>Média do período: <strong>${formatNumber(avgKcal)} kcal/dia</strong></div>
      <div>Meta configurada: <strong>${formatNumber(u.calorieGoal)} kcal/dia</strong></div>
      <div>Refeições registradas hoje: <strong>${state.todayLogs.length}</strong></div>
    `;

    document.getElementById('hist-streak-display').textContent = `🔥 ${state.streakDays} dias seguidos na meta`;

    // Gráfico de Barras Calórico
    const barChart = document.getElementById('calories-bar-chart');
    barChart.innerHTML = '';
    const maxVal = Math.max(...series.map((d) => Math.max(d.kcal, d.goal)), 2400);

    series.forEach((d) => {
      const hPct = Math.max(8, Math.round((d.kcal / maxVal) * 100));
      const over = d.kcal > d.goal + 80;
      const col = document.createElement('div');
      col.className = 'bar-col';
      col.innerHTML = `
        <span class="bar-val">${d.kcal}</span>
        <div class="bar-fill ${over ? 'over' : ''}" style="height:${hPct}%;" title="${d.label}: ${d.kcal} kcal (Meta ${d.goal})"></div>
        <span class="bar-lbl">${d.label}</span>
      `;
      barChart.appendChild(col);
    });

    // Gráfico SVG de Evolução de Peso
    const wBadge = document.getElementById('weight-delta-badge');
    wBadge.textContent = `${deltaWeight > 0 ? '+' : ''}${deltaWeight} kg desde o início`;

    const pts = state.history.weightHistory;
    const svgWrap = document.getElementById('weight-svg-container');
    const width = 460;
    const height = 190;
    const padX = 36;
    const padY = 26;

    const weights = pts.map((p) => p.weight);
    const minW = Math.min(...weights) - 1;
    const maxW = Math.max(...weights) + 1;

    const coords = pts.map((p, idx) => {
      const x = pts.length === 1 ? width / 2 : padX + (idx / (pts.length - 1)) * (width - padX * 2);
      const y = padY + ((maxW - p.weight) / Math.max(0.5, maxW - minW)) * (height - padY * 2);
      return { x, y, ...p };
    });

    const polyPoints = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
    const areaPoints = `${coords[0].x},${height - padY} ${polyPoints} ${coords[coords.length - 1].x},${height - padY}`;

    svgWrap.innerHTML = `
      <svg viewBox="0 0 ${width} ${height}" style="width:100%;height:auto;display:block;">
        <defs>
          <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#17c94e" stop-opacity="0.32" />
            <stop offset="100%" stop-color="#17c94e" stop-opacity="0.02" />
          </linearGradient>
        </defs>
        <polygon points="${areaPoints}" fill="url(#weightGrad)" />
        <polyline fill="none" stroke="#135d2e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="${polyPoints}" />
        ${coords
          .map(
            (c) => `
          <circle cx="${c.x}" cy="${c.y}" r="5" fill="#17c94e" stroke="#ffffff" stroke-width="2" />
          <text x="${c.x}" y="${c.y - 10}" text-anchor="middle" font-size="11" font-weight="700" fill="#135d2e">${c.weight}kg</text>
          <text x="${c.x}" y="${height - 6}" text-anchor="middle" font-size="10" fill="#64748b">${c.date}</text>
        `
          )
          .join('')}
      </svg>
    `;

    // Conquistas
    const achGrid = document.getElementById('achievements-grid');
    achGrid.innerHTML = '';
    let unlockedCount = 0;
    ACHIEVEMENTS_LIST.forEach((a) => {
      if (a.unlocked) unlockedCount += 1;
      const card = document.createElement('div');
      card.className = `achievement-card ${a.unlocked ? 'unlocked' : 'locked'}`;
      card.innerHTML = `
        <span class="achievement-icon">${a.icon}</span>
        <div>
          <strong style="font-size:0.9rem;color:var(--green-dark);">${a.title}</strong>
          <p style="font-size:0.78rem;color:var(--text-muted);margin-top:2px;">${a.desc}</p>
        </div>
      `;
      achGrid.appendChild(card);
    });
    document.getElementById('achievements-count').textContent = `${unlockedCount} de ${ACHIEVEMENTS_LIST.length} desbloqueados`;
  }

  /* =========================================================
     PERFIL INDIVIDUALIZADO (Slide 3)
     ========================================================= */
  function renderProfileScreen() {
    const u = state.user;
    document.getElementById('prof-name').value = u.name;
    document.getElementById('prof-goal').value = u.goal;
    document.getElementById('prof-weight').value = u.weight;
    document.getElementById('prof-target-weight').value = u.targetWeight;
    document.getElementById('prof-height').value = u.height;
    document.getElementById('prof-waist').value = u.waist;
    document.getElementById('prof-activity').value = u.activity;
    document.getElementById('prof-water-goal').value = u.waterGoalMl;
    document.getElementById('prof-next-reminder').value = u.nextReminderTime;
    document.getElementById('prof-2fa-enabled').checked = u.twoFactorEnabled;

    renderRestrictionChips('prof-restrictions-chips');
  }

  function setupProfileEvents() {
    document.getElementById('btn-prof-add-restriction').addEventListener('click', () => {
      const inp = document.getElementById('prof-custom-restriction');
      const val = inp.value.trim();
      if (!val) return;
      if (!state.user.customRestrictions.includes(val)) {
        state.user.customRestrictions.push(val);
      }
      inp.value = '';
      renderRestrictionChips('prof-restrictions-chips');
    });

    document.getElementById('btn-save-profile').addEventListener('click', () => {
      state.user.name = document.getElementById('prof-name').value.trim() || state.user.name;
      state.user.goal = document.getElementById('prof-goal').value;
      state.user.weight = parseFloat(document.getElementById('prof-weight').value) || state.user.weight;
      state.user.targetWeight = parseFloat(document.getElementById('prof-target-weight').value) || state.user.targetWeight;
      state.user.height = parseFloat(document.getElementById('prof-height').value) || state.user.height;
      state.user.waist = parseFloat(document.getElementById('prof-waist').value) || state.user.waist;
      state.user.activity = document.getElementById('prof-activity').value;
      state.user.waterGoalMl = parseInt(document.getElementById('prof-water-goal').value, 10) || 2500;
      state.user.nextReminderTime = document.getElementById('prof-next-reminder').value || '15:30';
      state.user.twoFactorEnabled = document.getElementById('prof-2fa-enabled').checked;

      const targets = calculateNutritionTargets(state.user);
      state.user.calorieGoal = targets.calorieGoal;
      state.user.macroGoals = targets.macroGoals;

      saveState();
      renderAll();
      showToast(`Perfil salvo! Nova meta calórica: ${formatNumber(state.user.calorieGoal)} kcal/dia.`);
    });

    document.getElementById('btn-reset-demo-data').addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEY);
      state = createInitialState();
      state.authenticated = true;
      state.onboardingDone = true;
      saveState();
      renderAll();
      showToast('Dados de demonstração restaurados!');
    });
  }

  /* =========================================================
     NAVEGAÇÃO GLOBAL E MODAIS
     ========================================================= */
  function setupGlobalNavigation() {
    document.querySelectorAll('[data-screen]').forEach((btn) => {
      btn.addEventListener('click', () => navigateTo(btn.dataset.screen));
    });

    document.querySelectorAll('[data-goto]').forEach((btn) => {
      btn.addEventListener('click', () => navigateTo(btn.dataset.goto));
    });

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById(btn.dataset.closeModal).classList.add('hidden');
      });
    });

    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.classList.add('hidden');
      });
    });
  }

  /* =========================================================
     INICIALIZAÇÃO
     ========================================================= */
  document.addEventListener('DOMContentLoaded', () => {
    if (
      typeof NutriDB !== "undefined" &&
      typeof FOOD_DATABASE !== "undefined"
    ) {
      NutriDB.seedInitialData(FOOD_DATABASE);
    }
    setupGlobalNavigation();
    setupAuthEvents();
    setupOnboardingEvents();
    setupDashboardEvents();
    setupMealPlanEvents();
    setupLogEvents();
    setupDatabaseEvents();
    setupHistoryEvents();
    setupProfileEvents();
    renderRootView();
  });
})();
