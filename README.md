# 🥗 NutriPlan

**Organização alimentar personalizada em uma aplicação web/mobile.**

O **NutriPlan** é uma aplicação voltada ao planejamento de refeições, registro diário e acompanhamento nutricional, reunindo metas individuais, substituições inteligentes de alimentos e monitoramento de evolução em uma experiência prática, acessível e integrada.

---

## 🎯 Proposta do Projeto

Transformar a gestão nutricional do dia a dia em uma rotina simples e sustentável, apoiando escolhas alimentares mais organizadas e alinhadas aos objetivos, restrições e hábitos de cada usuário.

---

## ✨ Funcionalidades Principais

* **🔐 Onboarding & Segurança:**
  * Tela de acesso com login por e-mail/senha, criação de conta, autenticação em duas etapas (**2FA**) e opção de acesso rápido via **Modo Demo**.
* **📊 Dashboard Principal (Central de Acompanhamento):**
  * Visão em tempo real do consumo calórico diário e distribuição de macronutrientes (**Carboidratos, Proteínas e Gorduras**) em relação às metas.
  * **Alertas de Hidratação** com lembretes programados e botões rápidos de registro (`+250ml`, `+500ml`, `-250ml`).
  * Sugestões de **Horários de Refeições** (Café da Manhã, Almoço, Lanche da Tarde e Jantar) para manter a consistência da rotina.
* **🍽️ Plano Alimentar Personalizado:**
  * Organização de refeições sob medida com porções calculadas conforme o perfil do usuário.
  * Adaptação automática às restrições alimentares ativas e recálculo dinâmico de calorias e macronutrientes ao ajustar porções ou trocar itens.
* **⚡ Registro de Refeições em Segundos:**
  * **Busca Inteligente com Autocompletar** em tempo real para visualizar porções e macros instantaneamente.
  * Suporte a **Leitor de Código de Barras** e **Refeições Favoritas (1 Clique)**.
* **🔄 Tabela Nutricional & Simulador de Substituições Inteligentes:**
  * Base integrada de alimentos *in natura* e industrializados.
  * Cálculo automático de equivalência calórica e nutricional com percentual de semelhança de perfil (ex.: substituir *Peito de Frango Grelhado* por *Tofu Firme*, *Ovo Cozido*, *Lentilha* ou *Grão-de-Bico* com porções ajustadas).
* **📈 Histórico & Evolução:**
  * Relatórios visuais e gráficos interativos de **Aderência Calórica** (7 dias / 4 semanas) e **Evolução do Peso e Medidas** (IMC, cintura, peso inicial vs. meta).
  * Sistema de gamificação com **Sequência de Dias na Meta** e **Marcos Alcançados & Conquistas** (*Hidratação Exemplar*, *7 Dias na Meta*, *Mestre das Substituições*).
* **👤 Perfil Individualizado:**
  * Configuração de objetivo principal (ex.: *Ganho de Massa Muscular*), medidas corporais, nível de atividade física e meta diária de água.
  * Filtros de **Restrições Alimentares e Alergias** (*Intolerância à Lactose*, *Sem Glúten*, *Dieta Vegana*, *Dieta Vegetariana*, *Sem Açúcar Adicionado*, *Alergia a Amendoim/Castanhas*, *Frutos do Mar* e restrições personalizadas).

---

## 🛠️ Tecnologias e Estrutura do Projeto

O projeto foi desenvolvido utilizando tecnologias web padrão, sem necessidade de compilação complexa para execução local:

* **HTML5** (`index.html`) — Estrutura semântica das telas e navegação da aplicação.
* **CSS3** (`styles.css`) — Estilização responsiva para desktop e dispositivos móveis.
* **JavaScript (ES6+)** (`app.js`) — Lógica de negócios, cálculos nutricionais, simulador de substituições, filtros de restrições e interatividade.
* **Base de Dados Local** (`data.js`) — Estrutura de alimentos, valores nutricionais e dados iniciais de demonstração.

```text
App-NutriPlan/
├── index.html                           # Página principal e estrutura da interface
├── styles.css                           # Estilos e layout responsivo
├── app.js                               # Lógica da aplicação e interações
├── data.js                              # Base de alimentos e dados do sistema
├── NutriPlan - Pitch do Aplicativo.pdf  # Apresentação do projeto
├── .gitignore                           # Arquivos e pastas ignorados pelo Git
└── README.md                            # Documentação do projeto
```

---

## 🚀 Como Executar Localmente

1. **Clone este repositório:**
   ```bash
   git clone https://github.com/rafaeldavidsantana/App-NutriPlan.git
   ```
2. **Acesse a pasta do projeto:**
   ```bash
   cd App-NutriPlan
   ```
3. **Abra a aplicação:**
   * Abra o arquivo `index.html` diretamente no seu navegador de preferência (Google Chrome, Firefox, Edge), **ou**
   * Utilize a extensão **Live Server** no VS Code para rodar em um servidor local.

---

## 👨‍💻 Autor

Desenvolvido por **Rafael David Santana** — [@rafaeldavidsantana](https://github.com/rafaeldavidsantana)