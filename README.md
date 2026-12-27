<a id="topo"></a>

<h1 align="center">🎭 Toolshop - Playwright + TypeScript + Cucumber</h1>

<p align="center">
  <img alt="Playwright" src="https://img.shields.io/badge/Playwright-E2E%20%2B%20API-2EAD33">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white">
  <img alt="Cucumber" src="https://img.shields.io/badge/Cucumber-BDD-23D96C?logo=cucumber&logoColor=white">
  <img alt="GitHub Actions" src="https://img.shields.io/badge/GitHub%20Actions-CI-2088FF?logo=githubactions&logoColor=white">
</p>

<p align="center">
  <strong>Autor / Author: <a href="https://github.com/eduardomussulini">Eduardo Mussulini</a></strong>
</p>

<p align="center">
  🇧🇷 <strong>Você está lendo em português</strong>
  &nbsp;|&nbsp;
  🇺🇸 <a href="#english"><strong>Want to read it in English? Click here</strong></a>
</p>

---

<a id="portugues"></a>

## 🇧🇷 Português

Framework de automação de testes de interface e de API para o [Practice Software Testing (Toolshop)](https://practicesoftwaretesting.com), uma loja virtual de ferramentas criada para treino de testes de software.

**Nesta página:** [Cobertura](#pt-cobertura) • [Tecnologias](#pt-tecnologias) • [Como executar](#pt-executar) • [Comandos](#pt-comandos) • [Arquitetura](#pt-arquitetura) • [Exemplo de cenário](#pt-exemplo) • [Decisões técnicas](#pt-decisoes) • [Pipeline](#pt-pipeline) • [Limitações](#pt-limitacoes) • [Autor](#pt-autor)

<a id="pt-cobertura"></a>

### ✅ Cobertura

O projeto tem **duas suítes equivalentes, uma em português e outra em inglês**. Os cenários, os passos e os nomes dos testes existem nas duas línguas e usam o mesmo código de base. Uma verificação automática garante que as duas continuem com o mesmo conteúdo.

| Camada   | Testes por idioma | Conteúdo                                                                                       |
| -------- | ----------------- | ---------------------------------------------------------------------------------------------- |
| `api`    | 55                | Autenticação, cadastro, produtos, marcas, carrinho, pagamento, faturas, permissões e contratos |
| `bdd`    | 66                | Login, cadastro, catálogo, carrinho, checkout, favoritos, contato, navegação e administração   |
| `ui`     | 14                | Backend simulado, testes híbridos (API + tela) e acessibilidade                                |
| `mobile` | 2                 | Menu e layout em tela de celular                                                               |
| `visual` | 2                 | Comparação de imagens (execução à parte)                                                       |

<a id="pt-tecnologias"></a>

### 🛠️ Tecnologias

| Ferramenta         | Uso no projeto                                       |
| ------------------ | ---------------------------------------------------- |
| Playwright         | Automação de interface e de API                      |
| TypeScript         | Linguagem, em modo estrito                           |
| Cucumber / Gherkin | Cenários de negócio, integrados com `playwright-bdd` |
| Zod                | Validação dos contratos da API                       |
| Faker              | Geração de massa de dados                            |
| axe-core           | Testes de acessibilidade                             |
| ESLint e Prettier  | Qualidade e padrão de código                         |
| GitHub Actions     | Integração contínua                                  |

<a id="pt-executar"></a>

### ▶️ Como executar

Pré-requisitos: [Node.js](https://nodejs.org) 22.13 ou superior e Git.

```bash
git clone https://github.com/eduardomussulini/toolshop-playwright.git
cd toolshop-playwright
npm install
npx playwright install chromium
npm run test:pt
npm run report
```

O último comando abre o relatório HTML. Para usar outro ambiente, como o Toolshop em Docker, copie `.env.example` para `.env` e ajuste os endereços.

<a id="pt-comandos"></a>

### 🏷️ Comandos

| Comando                      | O que faz                                                            |
| ---------------------------- | -------------------------------------------------------------------- |
| `npm run test:pt`            | Suíte completa em português (API, BDD, interface e mobile)           |
| `npm run test:en`            | Suíte completa em inglês                                             |
| `npm run test:pt:smoke`      | Só os testes principais (`@smoke`)                                   |
| `npm run test:pt:headed`     | Cenários em Gherkin com o navegador visível                          |
| `npm run test:ui-mode`       | Modo interativo do Playwright                                        |
| `npm run test:browsers`      | Smoke em Chromium, Firefox e WebKit (exige `npx playwright install`) |
| `npm run test:visual:update` | Cria as imagens de referência do teste visual                        |
| `npm run test:visual`        | Compara a tela com as imagens de referência                          |
| `npm run report`             | Abre o relatório HTML                                                |
| `npm run verify`             | Lint, tipos, formatação e paridade entre as suítes                   |

Os comandos com `:pt` também existem com `:en`. Para rodar uma camada só, use `npx playwright test --project=pt-api`. No caso da camada `bdd`, rode antes `npm run bdd`, que gera os testes a partir dos arquivos `.feature`.

<a id="pt-arquitetura"></a>

### 🏗️ Arquitetura

```text
Feature (Gherkin) → Step → Page / Component → Playwright → Toolshop
Teste de API ───────────→ ToolshopApi ───────→ API REST
```

```text
pt/                suíte em português
  features/        cenários em Gherkin
  steps/           ligação entre os cenários e o código
  tests/           testes sem Gherkin: api, ui, mobile e visual
en/                a mesma suíte, em inglês
src/               código comum às duas suítes (em inglês)
  api/             cliente da API
  components/      partes comuns a várias páginas
  data/            geração de massa de dados
  fixtures/        preparo e limpeza de cada teste
  pages/           Page Objects
  schemas/         contratos da API
  utils/           ambiente, preços, mocks e reinício do banco
scripts/           verificação de paridade entre as suítes
docs/              achados para investigação
```

<a id="pt-exemplo"></a>

### 📝 Exemplo de cenário

A loja dá 5% de desconto quando **mais da metade** das unidades do carrinho é ecológica. O cenário testa os valores em volta desse limite:

```gherkin
Esquema do Cenário: Desconto ecológico de 5% - <caso>
  Dado que tenho <eco> unidade ecológica e <comum> comum no carrinho
  Então o desconto ecológico <resultado> aparecer
  E o total do carrinho deve corresponder a <eco> unidades ecológicas e <comum> comum

  Exemplos:
    | caso               | eco | comum | resultado |
    | só ecológicos      | 1   | 0     | deve      |
    | acima da metade    | 2   | 1     | deve      |
    | exatamente metade  | 1   | 1     | não deve  |
    | abaixo da metade   | 1   | 2     | não deve  |
```

<a id="pt-decisoes"></a>

### 🎯 Decisões técnicas

- **Cada teste que precisa de um cliente cria o seu pela API.** A conta trava após três senhas erradas, então um usuário compartilhado faria um teste derrubar outro.
- **Produtos são escolhidos pela característica, nunca por id.** A base é pública e reiniciada de hora em hora.
- **Os totais esperados saem da regra de negócio** aplicada ao preço atual, e não de números fixos.
- **Gherkin só nos fluxos de tela.** Nos testes de API, ele seria uma camada a mais sem leitor de negócio.
- **Nenhuma espera por tempo fixo nos testes.** Eles esperam o evento certo, como a resposta da API.
- **Um código, duas línguas.** Só o texto dos testes é duplicado. Páginas, API e dados existem uma vez só.
- **Bug conhecido vira teste.** Com a tag `@fail`, o cenário documenta o defeito e avisa quando o site for corrigido.

<a id="pt-pipeline"></a>

### 🔄 Pipeline

A cada push ou pull request para a `main`, o GitHub Actions verifica lint, tipos, formatação e paridade, e depois roda a suíte em português e a suíte em inglês. Os relatórios ficam disponíveis para download por 14 dias, inclusive quando há falha.

<a id="pt-limitacoes"></a>

### ⚠️ Limitações conhecidas

- O banco do site público é apagado **de hora em hora, na hora cheia**. Clientes e carrinhos criados pelos testes somem, e a API pode responder erro 500 por alguns segundos. A pipeline espera esse momento passar; no computador, o projeto só avisa.
- O site é compartilhado e pode ficar lento. Para resultados mais estáveis, use a versão em Docker.
- As imagens do teste visual dependem do sistema operacional. Por isso, são geradas localmente e ficam fora da pipeline.

<a id="pt-autor"></a>

### 👤 Autor

**Eduardo Mussulini** - [github.com/eduardomussulini](https://github.com/eduardomussulini)

<p align="right"><a href="#topo">⬆️ Voltar ao topo</a> &nbsp;|&nbsp; <a href="#english">🇺🇸 Read in English</a></p>

---

<a id="english"></a>

## 🇺🇸 English

<p>🇧🇷 <a href="#topo"><strong>Prefere ler em português? Clique aqui</strong></a></p>

UI and API test automation framework for [Practice Software Testing (Toolshop)](https://practicesoftwaretesting.com), an online tool store built for software testing practice.

**On this page:** [Coverage](#en-coverage) • [Tech stack](#en-stack) • [Getting started](#en-start) • [Commands](#en-commands) • [Architecture](#en-architecture) • [Scenario example](#en-example) • [Technical decisions](#en-decisions) • [Pipeline](#en-pipeline) • [Limitations](#en-limitations) • [Author](#en-author)

<a id="en-coverage"></a>

### ✅ Coverage

The project has **two equivalent test suites, one in Portuguese and one in English**. Scenarios, steps and test names exist in both languages and share the same underlying code. An automated check keeps the two suites in line with each other.

| Layer    | Tests per language | Scope                                                                                              |
| -------- | ------------------ | -------------------------------------------------------------------------------------------------- |
| `api`    | 55                 | Authentication, registration, products, brands, cart, payment, invoices, permissions and contracts |
| `bdd`    | 66                 | Login, registration, catalog, cart, checkout, favorites, contact, navigation and admin area        |
| `ui`     | 14                 | Mocked backend, hybrid tests (API + UI) and accessibility                                          |
| `mobile` | 2                  | Menu and layout on a phone screen                                                                  |
| `visual` | 2                  | Image comparison (run separately)                                                                  |

<a id="en-stack"></a>

### 🛠️ Tech stack

| Tool                | Role in the project                                     |
| ------------------- | ------------------------------------------------------- |
| Playwright          | UI and API automation                                   |
| TypeScript          | Language, in strict mode                                |
| Cucumber / Gherkin  | Business scenarios, integrated through `playwright-bdd` |
| Zod                 | API contract validation                                 |
| Faker               | Test data generation                                    |
| axe-core            | Accessibility testing                                   |
| ESLint and Prettier | Code quality and style                                  |
| GitHub Actions      | Continuous integration                                  |

<a id="en-start"></a>

### ▶️ Getting started

Prerequisites: [Node.js](https://nodejs.org) 22.13 or later and Git.

```bash
git clone https://github.com/eduardomussulini/toolshop-playwright.git
cd toolshop-playwright
npm install
npx playwright install chromium
npm run test:en
npm run report
```

The last command opens the HTML report. To target another environment, such as Toolshop running in Docker, copy `.env.example` to `.env` and adjust the URLs.

<a id="en-commands"></a>

### 🏷️ Commands

| Command                      | What it does                                                                    |
| ---------------------------- | ------------------------------------------------------------------------------- |
| `npm run test:en`            | Full suite in English (API, BDD, UI and mobile)                                 |
| `npm run test:pt`            | Full suite in Portuguese                                                        |
| `npm run test:en:smoke`      | Core tests only (`@smoke`)                                                      |
| `npm run test:en:headed`     | Gherkin scenarios with a visible browser                                        |
| `npm run test:ui-mode`       | Playwright's interactive UI mode                                                |
| `npm run test:browsers`      | Smoke tests on Chromium, Firefox and WebKit (requires `npx playwright install`) |
| `npm run test:visual:update` | Creates the baseline images for visual tests                                    |
| `npm run test:visual`        | Compares the page against the baseline images                                   |
| `npm run report`             | Opens the HTML report                                                           |
| `npm run verify`             | Lint, type check, formatting and suite parity                                   |

To run a single layer, use `npx playwright test --project=en-api`. For the `bdd` layer, run `npm run bdd` first: it generates the tests from the `.feature` files.

<a id="en-architecture"></a>

### 🏗️ Architecture

```text
Feature (Gherkin) → Step → Page / Component → Playwright → Toolshop
API test ───────────────→ ToolshopApi ───────→ REST API
```

```text
en/                English suite
  features/        Gherkin scenarios
  steps/           glue between scenarios and code
  tests/           tests without Gherkin: api, ui, mobile and visual
pt/                the same suite, in Portuguese
src/               code shared by both suites (in English)
  api/             API client
  components/      parts shared by several pages
  data/            test data generation
  fixtures/        setup and cleanup for each test
  pages/           Page Objects
  schemas/         API contracts
  utils/           environment, prices, mocks and database reset
scripts/           parity check between the suites
docs/              findings to investigate
```

<a id="en-example"></a>

### 📝 Scenario example

The store gives a 5% discount when **more than half** of the units in the cart are eco-friendly. The scenario covers the values around that boundary:

```gherkin
Scenario Outline: 5% eco-friendly discount - <case>
  Given I have <eco> eco-friendly and <regular> regular units in the cart
  Then the eco-friendly discount <result> be displayed
  And the cart total should match <eco> eco-friendly and <regular> regular units

  Examples:
    | case              | eco | regular | result     |
    | eco-friendly only | 1   | 0       | should     |
    | above half        | 2   | 1       | should     |
    | exactly half      | 1   | 1       | should not |
    | below half        | 1   | 2       | should not |
```

<a id="en-decisions"></a>

### 🎯 Technical decisions

- **Each test that needs a customer creates its own through the API.** Accounts lock after three wrong passwords, so a shared user would let one test break another.
- **Products are picked by their characteristics, never by id.** The database is public and reset every hour.
- **Expected totals come from the business rule** applied to the current price, not from hardcoded numbers.
- **Gherkin only for UI journeys.** In API tests it would be an extra layer with no business reader.
- **No fixed waits in tests.** They wait for the right event, such as the API response.
- **One codebase, two languages.** Only the test text is duplicated. Pages, API client and data exist once.
- **Known bugs become tests.** With the `@fail` tag, a scenario documents the defect and tells us when the site is fixed.

<a id="en-pipeline"></a>

### 🔄 Pipeline

On every push or pull request to `main`, GitHub Actions checks lint, types, formatting and parity, then runs the Portuguese suite and the English suite. Reports can be downloaded for 14 days, even when a test fails.

<a id="en-limitations"></a>

### ⚠️ Known limitations

- The public website wipes its database **every hour, on the hour**. Customers and carts created by the tests vanish, and the API may answer 500 for a few seconds. The pipeline waits for that moment to pass; on a local machine the project only warns.
- The site is shared and may be slow. For steadier results, use the Docker version.
- Visual test images depend on the operating system, so they are generated locally and kept out of the pipeline.

<a id="en-author"></a>

### 👤 Author

**Eduardo Mussulini** - [github.com/eduardomussulini](https://github.com/eduardomussulini)

<p align="right"><a href="#english">⬆️ Back to top</a> &nbsp;|&nbsp; <a href="#topo">🇧🇷 Ler em português</a></p>
