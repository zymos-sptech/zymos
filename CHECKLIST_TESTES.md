# Checklist Completo de Testes — Projeto Zymos

Este guia cobre os testes **ponta a ponta (Front-end + MySQL + Jira + Arduino IoT)** de todas as funcionalidades do projeto Zymos, restringindo a área de Dashboard exclusivamente às telas **Panorama**, **Monitor de Tanques** e **Dashboard do Lote (Micro)**.

---

## 0. Pré-requisitos e Preparação do Ambiente

- [ ] **Banco de Dados MySQL:**
  - **Ação:** Executar `src/database/script.sql` e em seguida `src/database/script-insert.sql` no MySQL Workbench / terminal.
  - **Resultado esperado:** Banco `zymos` criado com tabelas, views (`vw_*`) e carga inicial da empresa **Cervejaria Horizonte** (código de ativação `ZYMOS-HORIZ-2026`, 3 unidades ativas, 12 tanques, 3 receitas e lotes de teste).
- [ ] **Variáveis de Ambiente e Servidor Web:**
  - **Ação:** Conferir se `app.js` está com `var ambiente_processo = "desenvolvimento";` (lendo `.env.dev`), se as credenciais do MySQL e do **Jira** (`JIRA_HOST`, `JIRA_EMAIL`, `JIRA_API_TOKEN`, `JIRA_PROJECT_KEY`, `JIRA_DEFAULT_ISSUE_TYPE_ID`, `JIRA_DEFAULT_ISSUE_TYPE_ID_LEAD`) estão preenchidas no `.env.dev`, e rodar `npm start`.
  - **Resultado esperado:** Terminal exibe mensagem de servidor rodando em `http://localhost:3333` sem erros de conexão.
- [ ] **Captura IoT (Arduino LM35 / `dat-acqu-ino`):**
  - **Ação:** Conectar o Arduino com o sensor LM35 na porta serial correta e iniciar a API/script de captura apontando para um lote ativo (ex.: Sensor `1` -> Lote `100` [`101-A`, IPA, faixa `15°C–24°C`], Tanque `1` [`TQ-01`], Unidade `1` [`Matriz Ribeirao Preto`]).
  - **Resultado esperado:** Novas linhas sendo gravadas a cada ~2 segundos na tabela `leitura_sensor` com `dt_medicao` atual.

### Queries SQL de Apoio (Para Simular Janela de 24h e Forçar Desvios)

> **Por que usar?** Os dados do `script-insert.sql` possuem datas fixas em `2026-09-28`. Como os KPIs de **"Últimas 24 horas"** (Panorama e Monitor de Tanques) usam o relógio atual do computador (`new Date()`), rode os comandos abaixo quando quiser popular imediatamente os gráficos de 24h ou forçar/resolver alertas manualmente.

```sql
USE zymos;

-- 1) Trazer os alertas existentes da carga inicial para as últimas horas (ativa os KPIs e barras de 24h)
UPDATE alerta SET dt_alerta = DATE_SUB(NOW(), INTERVAL 2 HOUR), dt_resolucao = DATE_SUB(NOW(), INTERVAL 95 MINUTE) WHERE dt_resolucao IS NOT NULL;
UPDATE alerta SET dt_alerta = DATE_SUB(NOW(), INTERVAL 45 MINUTE) WHERE dt_resolucao IS NULL;

-- 2) Ajustar início do Lote 100 (101-A) para 5 dias atrás (para testar cálculo parcial de Progresso: Dia 6 de 14)
UPDATE lote SET dt_inicio = DATE_SUB(NOW(), INTERVAL 5 DAY) WHERE id = 100;

-- 3) Forçar manualmente uma leitura ACIMA da faixa no Lote 100 (IPA: máx 24°C) + abrir Alerta
INSERT INTO leitura_sensor (fk_lote, fk_tanque, temperatura, dt_medicao)
VALUES (100, 1, 26.4, NOW());

INSERT INTO alerta (fk_leitura, fk_tipo_alerta, descricao, dt_alerta, dt_resolucao)
VALUES (LAST_INSERT_ID(), 2, 'Temperatura acima do limite maximo (24.0 graus C)', NOW(), NULL);

-- 4) Resolver os alertas abertos do Lote 100 e voltar temperatura para dentro da faixa (19.5°C)
INSERT INTO leitura_sensor (fk_lote, fk_tanque, temperatura, dt_medicao)
VALUES (100, 1, 19.5, NOW());

UPDATE alerta a
JOIN leitura_sensor ls ON ls.id = a.fk_leitura
SET a.dt_resolucao = NOW()
WHERE ls.fk_lote = 100 AND a.dt_resolucao IS NULL;
```

---

## 1. Site Institucional e Navegação Pública

### 1.1 Página Inicial (`http://localhost:3333/index.html`)
- [ ] **Carregamento e Seções:**
  - **Ação:** Acessar `http://localhost:3333` e rolar até o fim da página.
  - **Resultado esperado:** Carrega sem imagens quebradas as seções Hero, Sensibilidade Biológica, Nossos Valores, Arquitetura de Solução, Chamada do Simulador e Footer.
- [ ] **Links da Navbar e CTAs da Home:**
  - **Ação:** Clicar nos links da Navbar (`Inicio`, `Serviços`, `Planos`, `Simulador`, `Contato`), nos botões `Entrar` e `Cadastre-se`, nos botões do Hero (`Conheça o serviço` e `Simular economia`) e no botão `Ir para o simulador`.
  - **Resultado esperado:** Todos direcionam para a página correspondente sem erro `404`, mantendo o item ativo destacado com a classe `.selecionado` na Navbar.
- [ ] **Links do Footer e Botão Suporte (Deslogado):**
  - **Ação:** No rodapé, testar os links da coluna "Navegação" e clicar em **Suporte** (`openModalSuporte()`).
  - **Resultado esperado:** O modal *"Teve um problema?"* abre normalmente e o campo `Seu email *` vem **vazio** (pois não há sessão ativa no `sessionStorage`). Fechar no botão `X`.

### 1.2 Página de Serviços (`/src/pages/servicos.html`)
- [ ] **Conteúdo e Navegação:**
  - **Ação:** Navegar até `Serviços`, conferir as seções (*Tecnologia Não Invasiva*, *Arquitetura de Conexão*, *O que você acompanha no dashboard*, *Jornada*) e usar Navbar/Footer para ir à página `Planos`.
  - **Resultado esperado:** Imagens `.webp` e ícones carregam corretamente e os links funcionam.

### 1.3 Página de Planos (`/src/pages/planos.html`)
- [ ] **Cards de Preços e Redirecionamento Comercial:**
  - **Ação:** Conferir valores exibidos nos 3 cards (**Básico**: 1 a 9 tanques, R$ 290,00/mês + setup R$ 1.200,00; **Padrão**: 10 a 49 tanques, R$ 240,00/mês + setup R$ 900,00; **Industrial**: 50+ tanques, R$ 190,00/mês + setup R$ 600,00) e clicar nos botões `Solicitar proposta`, `Falar com consultor` e `Falar com um especialista Zymos`.
  - **Resultado esperado:** Todos redirecionam para `contato.html`.
- [ ] **Interatividade do FAQ (Accordion Exclusivo):**
  - **Entrada -> Ação:**
    1. Clicar na pergunta 1 (*"O sensor interfere no controlador que já utilizo?"*).
    2. Com a 1 aberta, clicar na pergunta 2 (*"Preciso furar o tanque ou mexer na tubulação de glicol?"*).
    3. Clicar novamente na pergunta 2, e depois testar a pergunta 3.
  - **Resultado esperado:** Ao abrir uma pergunta, a resposta aparece e a seta gira (`upside`); ao clicar em outra pergunta, a anterior fecha automaticamente; ao clicar na mesma pergunta aberta, ela se recolhe (`hide`).

---

## 2. Simulador Financeiro (`/src/pages/simulador.html`) + Gabarito

### 2.1 Validações e Testes Negativos
- [ ] **Estilo não selecionado:**
  - **Entrada -> Ação:** Recarregar a página (sem clicar em Ale/Lager) e clicar em `Simular Impacto Financeiro`.
  - **Resultado esperado:** Toast de alerta `"Selecione o tipo da produção"`.
- [ ] **Produção anual vazia ou inválida:**
  - **Entrada -> Ação:** Selecionar `Ale (18°C - 22°C)`, deixar `Produção anual` vazia (ou digitar `-100`) e clicar em simular.
  - **Resultado esperado:** Toast de alerta `"Insira o valor da produção"` (quando vazio/`0`) ou `"A produção deve ser positiva"` (quando negativo).
- [ ] **Preço de venda e Custo de produção vazios ou negativos:**
  - **Entrada -> Ação:** Preencher `Produção = 10000` e testar simular com:
    1. `Preço médio de venda` vazio e depois `-10` (preenchendo custo válido).
    2. `Custo médio` vazio e depois `-5` (preenchendo preço válido).
  - **Resultado esperado:** Toasts respectivos impedindo o cálculo (`"Insira o valor de venda por litro"`, `"O valor de venda por litro não pode ser negativo"`, `"Insira o custo de produção"`, `"O custo de produção não pode ser negativo"`).
- [ ] **Taxa de descarte negativa:**
  - **Entrada -> Ação:** Preencher Produção `10000`, Custo `4`, Preço `15`, Estilo `Ale` e `Taxa média de descarte = -2`. Clicar em simular.
  - **Resultado esperado:** Toast de alerta `"A taxa de descarte deve ser positiva"`.

### 2.2 Cálculos Matemáticos Exatos (Caminho Feliz)
- [ ] **Cenário A — Taxa em branco (usa padrão de 5% do setor) + Estilo Ale:**
  - **Entrada:**
    - Produção anual: `10000`
    - Custo médio por litro: `4`
    - Preço médio de venda: `15`
    - Taxa média de descarte: *(deixar vazio)*
    - Estilo: `Ale (18°C - 22°C)`
  - **Ação:** Clicar em `Simular Impacto Financeiro`.
  - **Resultado esperado (Gabarito):**
    - **Volume (Litros):** `500.0 L` (`10000 × 0,05`)
    - **Impacto Relativo:** `5.0%` (`(500 / 10000) × 100`)
    - **Custo direto (R$):** `R$ 2.000,00` (`500 × 4`)
    - **Vendas brutas (R$):** `R$ 7.500,00` (`500 × 15`)
    - **Texto explicativo:** Exibe tipo **Ale**, `500.0 litro(s)`, `5.0%`, `R$ 2.000,00` e `R$ 7.500,00`.
- [ ] **Cenário B — Taxa customizada (8%) + Troca para Estilo Lager:**
  - **Entrada:**
    - Produção anual: `6000`
    - Custo médio por litro: `2.50`
    - Preço médio de venda: `12.00`
    - Taxa média de descarte: `8`
    - Estilo: Clicar em `Lager (8°C - 13°C)` (verificar que o botão Lager fica ativo e o Ale desativa).
  - **Ação:** Clicar em `Simular Impacto Financeiro`.
  - **Resultado esperado (Gabarito):**
    - **Volume (Litros):** `480.0 L` (`6000 × 0,08`)
    - **Impacto Relativo:** `8.0%`
    - **Custo direto (R$):** `R$ 1.200,00` (`480 × 2,50`)
    - **Vendas brutas (R$):** `R$ 5.760,00` (`480 × 12,00`)
    - **Texto explicativo:** Atualiza para cerveja do tipo **Lager**.
- [ ] **CTA Pós-Simulação:**
  - **Ação:** Clicar no botão `Falar com especialista` abaixo do simulador.
  - **Resultado esperado:** Redireciona para `contato.html`.

---

## 3. Formulário de Contato / Captação de Leads (`/src/pages/contato.html` + Jira)

- [ ] **Seleção Exclusiva de Quantidade de Tanques:**
  - **Ação:** Verificar que `5 a 14` já inicia selecionado; clicar em `1 a 4` e depois em `15 ou mais tanques`.
  - **Resultado esperado:** Apenas o botão clicado mantém o destaque visual (`.selecionado`).
- [ ] **Validações em Tempo Real e no Envio:**
  - **Entrada -> Ação:**
    1. Clicar em `Enviar mensagem` com tudo vazio e checkbox desmarcado.
    2. Digitar apenas um primeiro nome (`Carlos`) em `Nome completo *`.
    3. Digitar e-mail sem domínio (`carlos@empresa`) em `E-mail corporativo *`.
    4. Digitar apenas 1 letra (`A`) em `Cervejaria / Empresa *`.
  - **Resultado esperado:**
    - Nome sem sobrenome exibe `"Digite nome e sobrenome."`.
    - E-mail inválido exibe `"Digite um e-mail válido."`.
    - Empresa curta exibe `"O nome da empresa precisa ter pelo menos 2 caracteres."`.
    - Checkbox desmarcado exibe `"Aceite o termo de consentimento."`.
    - O foco vai automaticamente para o primeiro input inválido e a requisição não é disparada.
- [ ] **Envio de Lead com Sucesso (Integração Jira):**
  - **Entrada:**
    - Nome completo: `Henrique Bastos`
    - E-mail corporativo: `henrique@cervejariamalz.com.br`
    - Cervejaria / Empresa: `Cervejaria Malz`
    - Quantidade de tanques: `15 ou mais tanques`
    - Mensagem: `Temos 18 tanques fermentadores e queremos orçamento.`
    - Marcar checkbox de consentimento.
  - **Ação:** Clicar em `Enviar mensagem`.
  - **Resultado esperado:**
    - Toast verde `"Contato enviado com sucesso!"`.
    - Todos os campos de texto são limpos e o checkbox é desmarcado.
    - **No Jira:** Uma nova issue do tipo Lead/Tarefa é criada no projeto configurado com título `Novo Lead: Henrique Bastos - Cervejaria Malz`, labels `lead` e `site`, e todos os dados na descrição.

---

## 4. Cadastro de Usuário (`/src/pages/cadastro.html` + MySQL)

- [ ] **Alternância de Visibilidade de Senha (Ícone de Olho):**
  - **Ação:** Digitar texto em `Senha` e `Confirmar senha` e clicar nos ícones de olho aberto/fechado de cada campo.
  - **Resultado esperado:** Alterna os campos entre `type="password"` (oculto) e `type="text"` (visível) de forma independente.
- [ ] **Medidor de Força e Requisitos de Senha em Tempo Real:**
  - **Entrada -> Ação:** Digitar progressivamente no campo `Senha`:
    1. `abc` (1 requisito: minúscula)
    2. `Abcdefgh` (3 requisitos: tamanho >= 8, maiúscula, minúscula)
    3. `Abcdefg1@` (5 requisitos cumpridos: tamanho >= 8, maiúscula, minúscula, número, símbolo `!@#$%&*?;.,`)
  - **Resultado esperado:** Cada item da lista recebe classe `.ok` conforme cumprido e o indicador evolui por `"Senha fraca"` -> `"Senha média"` -> `"Senha forte"`. Se faltar qualquer um dos 5 requisitos, exibe `"A senha precisa cumprir todos os requisitos."`.
- [ ] **Validações Negativas de Cadastro:**
  - **Entrada -> Ação:**
    1. Código com caracteres especiais inválidos (`ZYMOS@2026!`) -> exibe `"Código inválido. Use apenas letras, números e hífen."`.
    2. Senha `Abcdefg1@` e Confirmação `Abcdefg2@` -> exibe `"As senhas não coincidem."`.
    3. Tentar cadastrar com código inexistente no banco (`CODIGO-FALSO-999`) e demais dados válidos -> retorna erro `400` e toast `"Não foi possível concluir o cadastro. Tente novamente."`.
    4. Tentar cadastrar usando e-mail já existente no `script-insert.sql` (`carlos.silva@cervejariahorizonte.com`) com código válido `ZYMOS-HORIZ-2026` -> bloqueia duplicidade com toast de alerta.
  - *(Nota de comportamento do código: enquanto digita no campo Código sem `sessionStorage.CODIGO`, o listener de `input` pode mostrar aviso visual, mas o botão de envio valida o formato e consulta o banco normalmente via `/usuarios/cadastrar`.)*
- [ ] **Cadastro Válido (Caminho Feliz + Vínculo com Empresa):**
  - **Entrada:**
    - Código de ativação: `ZYMOS-HORIZ-2026`
    - Nome completo: `Teste Cervejeiro`
    - E-mail: `teste.qa@cervejariahorizonte.com`
    - Senha: `Zymos@2026`
    - Confirmar senha: `Zymos@2026`
  - **Ação:** Submeter o formulário.
  - **Resultado esperado:**
    - Toast verde `"Cadastro realizado! Redirecionando para a página de login..."`.
    - Após 5 segundos, redireciona automaticamente para `/src/pages/login.html`.
    - **No MySQL:** `SELECT id, nome, email, fk_empresa, fk_cargo, senha FROM usuario WHERE email = 'teste.qa@cervejariahorizonte.com';` mostra o usuário vinculado à `fk_empresa = 1` (*Cervejaria Horizonte*), `fk_cargo = 1` (*Administrador*) e a senha armazenada em hash `SHA2` de 64 caracteres hexadecimais (nunca em texto puro).

---

## 5. Login, Sessão e Sidebar Global (`/src/pages/login.html` + `sidebar.js`)

- [ ] **Testes Negativos de Login:**
  - **Entrada -> Ação:**
    1. Clicar em entrar com e-mail e senha em branco -> exibe `"Digite seu e-amil."` / `"Digite sua senha."`.
    2. Tentar logar com `teste.qa@cervejariahorizonte.com` e senha errada `Errada@123` -> exibe erro `"Email ou senha incorretos."` e toast de alerta.
    3. Tentar logar com `carlos.silva@cervejariahorizonte.com` (que possui senha placeholder `SUBSTITUIR_POR_HASH_SEGURO` no SQL inicial) -> login negado com segurança.
- [ ] **Login com Sucesso e Gravação do `sessionStorage`:**
  - **Entrada -> Ação:** Informar `teste.qa@cervejariahorizonte.com` e senha `Zymos@2026` (testando antes o ícone de mostrar/ocultar senha) e entrar.
  - **Resultado esperado:**
    - Toast verde `"Bem-vindo à Zymos! Redirecionando para o panorama..."`.
    - No DevTools (`F12 -> Application -> Session Storage`), chaves gravadas:
      - `ID_USUARIO` = ID gerado
      - `NOME` = `Teste Cervejeiro`
      - `EMAIL` = `teste.qa@cervejariahorizonte.com`
      - `CARGO` = `Administrador`
      - `NOME_EMPRESA` = `Cervejaria Horizonte`
      - `ID_EMPRESA` = `1`
      - `PLANO` = `Padrao`
      - `QTD_UNIDADE` = `3`
    - Redireciona em 3 segundos para `/src/pages/dashboard/panorama.html`.
- [ ] **Funcionamento da Sidebar Global (Apenas nas 3 Páginas do Escopo):**
  - **Ação:** Na tela de Panorama:
    1. Conferir rodapé da sidebar: iniciais `TC` no avatar, nome `Teste Cervejeiro` e cargo `Administrador`.
    2. Clicar no botão `<` (`Recolher sidebar`) no topo da sidebar e depois no botão para expandir novamente.
    3. Navegar clicando apenas nos 3 itens de **MONITORAÇÃO & OPERAÇÃO**: `Panorama`, `Monitor de Tanques` e `Dashboard do Lote`. *(Ignorar os itens de Cadastros & Configurações conforme escopo definido).*
  - **Resultado esperado:**
    - Ao recolher, exibe a versão compacta com mini-logo, ícones com `title` e avatar `TC`.
    - Ao navegar entre `Panorama`, `Monitor de Tanques` e `Dashboard do Lote`, o item correspondente recebe destaque ativo (`.sidebar-link-active`).

---

## 6. Modal de Suporte / HelpDesk e Tratamento de Erros de Requisição

- [ ] **Abertura de Chamado Logado (`modalSuporte.js` + Jira):**
  - **Ação:** Com o usuário logado em qualquer uma das 3 dashboards, clicar em **Suporte** na sidebar (testar tanto com a sidebar aberta quanto recolhida).
  - **Resultado esperado:**
    - Modal abre com o campo `Seu email *` **já preenchido automaticamente** com `teste.qa@cervejariahorizonte.com`.
- [ ] **Validações do Modal de Suporte:**
  - **Entrada -> Ação:** Apagar o e-mail, deixar `Título *` e `Descrição *` vazios e clicar em `Enviar chamado`. Depois testar com e-mail inválido (`abc@`).
  - **Resultado esperado:** Mensagens `"Digite seu e-mail."` / `"Digite um e-mail válido."`, `"Digite o título do chamado."` e `"Descreva o problema enfrentado."`, focando no primeiro campo inválido.
- [ ] **Envio de Chamado HelpDesk Válido (Integração Jira):**
  - **Entrada:**
    - Seu email: `teste.qa@cervejariahorizonte.com`
    - Título: `Oscilação de leitura no sensor do TQ-01`
    - Descrição: `O gráfico ao vivo apresentou salto brusco acima de 25°C.`
  - **Ação:** Clicar em `Enviar chamado`.
  - **Resultado esperado:**
    - Modal fecha automaticamente e exibe toast `"Chamado enviado com sucesso! Nossa equipe entrará em contato."`.
    - **No Jira:** Novo ticket criado no projeto configurado contendo o e-mail do solicitante e a descrição formatada.
- [ ] **Modal de Falha na Requisição (`modalFetchErro.js` + `request.js`):**
  - **Ação:**
    1. Parar o servidor Node no terminal (`Ctrl + C`).
    2. Recarregar `panorama.html` (ou trocar a unidade em `monitor-tanques.html`).
    3. Quando o modal *"Falha na requisição"* aparecer, clicar em **Acionar suporte**.
    4. Religar o servidor (`npm start`), repetir ou clicar em **Tentar novamente**.
  - **Resultado esperado:**
    - Com o servidor desligado, o modal de alerta aparece informando erro ao carregar dados.
    - Clicar em `Acionar suporte` fecha o modal de erro e abre imediatamente o modal de **Suporte**.
    - Com o servidor religado, clicar em `Tentar novamente` recarrega a página e exibe os dados normalmente.

---

## 7. Dashboard 1 — Panorama (`/src/pages/dashboard/panorama.html`)

### 7.1 Cabeçalho e Badges Superiores
- [ ] **Saudação Dinâmica e Badges da Empresa:**
  - **Ação:** Acessar `panorama.html` logado com `Teste Cervejeiro`.
  - **Resultado esperado (base `script-insert.sql`):**
    - Título: `"Olá, Teste!"` (primeiro nome do usuário).
    - Subtítulo: `"Bem-vindo(a) ao painel da Cervejaria Horizonte · DD/MM/AAAA"` (data atual formatada em `pt-BR`).
    - Badges: `Plano Padrao`, `3 unidades ativas`, `12 tanques monitorados`.

### 7.2 Conferência dos 4 KPIs (Gabarito Matemático)
- [ ] **KPI 1 — Unidades ativas:**
  - **Fórmula:** Total de unidades com `fk_status_unidade = 3`; separa quantas têm ao menos 1 tanque com alerta aberto (`dt_resolucao IS NULL`) vs estáveis.
  - **Gabarito (carga inicial):** Valor **`3`** unidades · tags **`1 estável`** (*Unidade Sorocaba*) e **`2 com desvios`** (*Matriz Ribeirao Preto* e *Unidade Campinas*).
- [ ] **KPI 2 — Ocupação dos tanques:**
  - **Fórmula:** `Math.round((tanquesEmUso / totalTanquesUnidadesAtivas) * 100)`, onde `Em uso` tem `fk_status_tanque = 2`.
  - **Gabarito (carga inicial):** **`10 de 12 tanques`** (`TQ-09` e `TQ-10` em Campinas estão `Disponivel`, os outros 10 estão `Em uso`) -> barra em **`83%`** e rodapé **`83% de ocupação`** (`Math.round(10 / 12 * 100) = 83`).
- [ ] **KPI 3 — Fora da Faixa Ideal (Últimas 24 horas):**
  - **Fórmula:** Total de alertas com `dt_alerta` dentro das últimas 24h em relação a `new Date()`, separados em `resolvidos` (`dt_resolucao != null`) e `em aberto` (`dt_resolucao == null`).
  - **Gabarito:**
    - Sem rodar a Query SQL 1 (datas de set/2026): exibe **`0 ocorrências`** (`0 resolvidos`, `0 em aberto`).
    - Após rodar a **Query SQL 1** de apoio (todos os 10 alertas nas últimas 24h): exibe **`10 ocorrências`** (`4 resolvidos`, `6 em aberto`).
- [ ] **KPI 4 — Alerta pendente:**
  - **Fórmula:** Total geral de alertas com `dt_resolucao == null`, separados por `fk_tipo_alerta = 2` (*Acima do ideal*) e `fk_tipo_alerta = 1` (*Abaixo do ideal*).
  - **Gabarito (carga inicial):** **`6 alertas`**, card destacado em vermelho (`.kpi-card--alerta`), tags **`3 Acima do ideal`** e **`3 Abaixo do ideal`**, rodapé `"Desde HH:MM:SS · aguardando revisão"`.

### 7.3 Tabela "Unidades em desvio", Painel Lateral e Navegação Cruzada
- [ ] **Tabela Unidades em Desvio e Cálculo de Volume em Risco:**
  - **Fórmula do Volume em Risco:** Soma de `lote.volume_litros` das produções ativas (`dt_saida IS NULL`) dos tanques com alerta em aberto naquela unidade (sem duplicar o mesmo tanque).
  - **Gabarito (carga inicial):**
    - Contador: `Em desvio · 2`.
    - **Matriz Ribeirao Preto:** `TQ-01` (Lote 100 = `8.000 L`, acima) + `TQ-03` (Lote 102 = `6.000 L`, abaixo) -> Volume em risco = **`14.000 L`**, `2 em aberto`.
    - **Unidade Campinas:** `TQ-05` (`9.000 L`, acima) + `TQ-06` (`8.500 L`, acima) + `TQ-07` (`6.500 L`, abaixo) + `TQ-08` (`7.500 L`, abaixo) -> Volume em risco = **`31.500 L`**, `4 em aberto`.
    - **Unidade Sorocaba:** Não aparece na tabela por estar estável!
    - Rodapé resumo: `"2 de 3 unidades em desvio · 1 unidade estável fica fora desta lista"`.
- [ ] **Gráfico "Desvios por unidade" (24h) e Tempo Médio de Resposta:**
  - **Fórmulas:**
    - Barras: Após rodar a **Query SQL 1**, `Unidade Campinas` tem `5` desvios (`largura = 100%`, destaque) e `Matriz Ribeirao Preto` tem `5` desvios (`largura = 100%`), rodapé `"Demais 1 unidade · 0 desvios"`.
    - **Tempo médio de resposta:** Média de `(dt_resolucao - dt_alerta)` em minutos de todos os alertas resolvidos. Com a **Query SQL 1** (`2h` atrás até `95 min` atrás = `25 min` de duração em cada alerta resolvido), deve exibir **`25 min`**. (Se passar de 60 min, formata como `1h05`).
- [ ] **Teste de Estado Vazio (0 Unidades em Desvio):**
  - **Ação:** Resolver temporariamente todos os alertas no MySQL (`UPDATE alerta SET dt_resolucao = NOW() WHERE dt_resolucao IS NULL;`) e recarregar o Panorama. *(Depois pode reabrir ou rodar `script-insert.sql` novamente).*
  - **Resultado esperado:** KPI Alerta Pendente fica sem borda vermelha (`0 alertas` / `"Nenhum alerta pendente"`) e a tabela exibe `"Nenhuma unidade em desvio no momento."`.
- [ ] **Link Cruzado Panorama -> Monitor de Tanques (`?unidade=`):**
  - **Ação:** Na linha da **Unidade Campinas** na tabela do Panorama, clicar em **`Ver tanques →`**.
  - **Resultado esperado:** Abre `monitor-tanques.html?unidade=2` com **Unidade Campinas** já selecionada automaticamente no `<select>` de filtro!

---

## 8. Dashboard 2 — Monitor de Tanques (`/src/pages/dashboard/monitor-tanques.html`)

### 8.1 Filtro de Unidades e Parâmetro de URL
- [ ] **Seleção via URL vs Fallback Padrão:**
  - **Ação:**
    1. Verificar que vindo pelo link `?unidade=2` os dados carregados são da **Unidade Campinas**.
    2. Acessar `monitor-tanques.html` sem parâmetro na URL (ou com `?unidade=999` inexistente).
  - **Resultado esperado:** Sem parâmetro válido na URL, seleciona automaticamente a 1ª unidade ativa (**Matriz Ribeirao Preto**, `id = 1`).
- [ ] **Troca Dinâmica de Unidade no Select:**
  - **Ação:** Alternar o `<select id="select-unidade">` entre **Matriz Ribeirao Preto**, **Unidade Campinas** e **Unidade Sorocaba**.
  - **Resultado esperado:** Os 4 KPIs, a tabela de tanques e o ranking lateral de desvios atualizam imediatamente sem precisar recarregar a página inteira.

### 8.2 Conferência dos KPIs e Estados por Unidade (Gabarito)
- [ ] **Unidade 1 — Matriz Ribeirao Preto:**
  - **Tanques em uso:** **`4 de 4 tanques`** (`100% de ocupação`). Tags de lotes ativos: **`2 Ale`** (`TQ-01` IPA e `TQ-02` Red Ale) e **`1 Lager`** (`TQ-03` Pilsen) — *`TQ-04` não soma lote ativo pois sua produção do Lote 087 já tem `dt_saida` preenchida*.
  - **Alertas pendentes (baseados na última leitura fora da faixa):** **`2 alertas`** (`1 Acima do ideal` no `TQ-01` com `24.9°C` [faixa `15–24°C`]; `1 Abaixo do ideal` no `TQ-03` com `7.1°C` [faixa `8–14°C`]). `TQ-02` está em `21.7°C` (normal, fica fora da tabela de desvios).
- [ ] **Unidade 2 — Unidade Campinas:**
  - **Tanques em uso:** **`5 de 7 tanques`** (`Math.round(5 / 7 * 100)` = **`71% de ocupação`**), com **`3 Ale`** (`TQ-06`, `TQ-07`, `TQ-11`) e **`2 Lager`** (`TQ-05`, `TQ-08`).
  - **Alertas pendentes:** **`4 alertas`** (`2 Acima do ideal`: `TQ-05` a `15.1°C` e `TQ-06` a `24.5°C`; `2 Abaixo do ideal`: `TQ-07` a `14.1°C` e `TQ-08` a `7.7°C`). `TQ-11` está em `21.2°C` (dentro da faixa `15–24°C`, fica fora da tabela).
- [ ] **Unidade 3 — Unidade Sorocaba (Teste de Estado Estável / Vazio):**
  - **Ação:** Selecionar **Unidade Sorocaba** no filtro.
  - **Resultado esperado:**
    - **Tanques em uso:** `1 de 1 tanques` (`100% de ocupação`, `1 Ale` e `0 Lager`).
    - **Alerta mais antigo:** `—` / `"Nenhum tanque em desvio"`.
    - **Alertas pendentes:** `0 alertas` (sem destaque de alerta), rodapé `"Nenhum alerta pendente"`.
    - **Tabela de tanques:** Exibe `"Nenhum tanque está fora da faixa ideal de temperatura."` (`TQ-12` está a `19.1°C`, dentro da faixa `15–24°C`).

### 8.3 Expansão de Detalhes do Tanque e Link para o Dashboard do Lote
- [ ] **Abrir/Fechar Detalhes na Tabela + Cálculo de Aderência:**
  - **Ação:** Selecionar **Matriz Ribeirao Preto** e clicar no ícone de seta/play (`.btn-detalhes`) da linha do **`TQ-01`** (`IPA · Lote 101-A`). Clicar novamente para testar o recolhimento e reabrir.
  - **Resultado esperado (Gabarito do `TQ-01` / Lote `101-A` na carga inicial):**
    - Exibe resumo: `Resumo do lote · Lote 101-A` / `TQ-01 · IPA`.
    - **Tipo:** `Ale` | **Levedura:** `Saccharomyces cerevisiae` | **Volume do lote:** `8.000 litros`.
    - **Aderência térmica:** Das 11 leituras iniciais do Lote 100 (`19.4, 19.8, 25.3, 24.3, 23.0, 21.8, 21.2, 22.9, 24.6, 25.2, 24.9`), **6 leituras** estão entre `15°C` e `24°C` -> `Math.round((6 / 11) * 100)` = **`55%`**. *(Se o Arduino já tiver inserido novas leituras no Lote 100, conferir com `SELECT ROUND(SUM(temperatura BETWEEN 15 AND 24)/COUNT(*)*100) FROM leitura_sensor WHERE fk_lote = 100;`)*.
    - **Temperatura atual:** `24.9°C` (ou última enviada pelo Arduino) | **Status:** `Em desvio`.
- [ ] **Link Cruzado Monitor de Tanques -> Dashboard do Lote (`?lote=`):**
  - **Ação:** Dentro dos detalhes expandidos do `TQ-01`, clicar em **`Abrir no dashboard por lote →`**.
  - **Resultado esperado:** Redireciona para `dashboard-lote.html?lote=100`, carregando diretamente o **Lote 101-A**!

---

## 9. Dashboard 3 — Dashboard do Lote / Micro (`/src/pages/dashboard/dashboard-lote.html`)

### 9.1 Seleção de Lote, Cabeçalho e Pop-up "Detalhes do lote"
- [ ] **Carregamento via URL (`?lote=`) vs Abertura Direta:**
  - **Ação:**
    1. Verificar abertura via link `dashboard-lote.html?lote=100` -> deve carregar `Lote 101-A` | `India Pale Ale (IPA)` (regra especial de formatação de nome para `IPA`), badges `TQ-01 · Matriz Ribeirao Preto` e `Faixa 15–24 °C`.
    2. Acessar `dashboard-lote.html` diretamente pela Sidebar (sem query string) -> deve selecionar automaticamente o 1º lote em andamento da 1ª unidade ativa.
- [ ] **Pop-up "Detalhes do lote":**
  - **Ação:** Clicar no botão **`Detalhes do lote ▸`** no topo, conferir os campos, fechar pelo botão **`Fechar`**, abrir novamente e fechar clicando fora da caixa (no fundo escuro do modal).
  - **Resultado esperado:**
    - Modal abre e fecha nos dois modos.
    - Exibe **Volume:** `8.000 litros`, **Tanque:** `TQ-01`, **Unidade:** `Matriz Ribeirao Preto`, **Faixa Alvo:** `15°C a 24°C`, **Término Previsto:** `dt_inicio + 14 dias` (para `23/09/2026`, exibe `07/10/2026`), e **Status:** `Em andamento`.
- [ ] **Troca de Lote no Seletor Superior (Incluindo Lote Finalizado):**
  - **Ação:** Trocar no `<select id="lote">` para **`Lote 087 · IPA`** (lote finalizado, `id = 103`) e abrir o pop-up de detalhes. Trocar rapidamente entre `Lote 101-A`, `Lote 096` e `Lote 095`.
  - **Resultado esperado:**
    - No `Lote 087`, o status no pop-up muda para **`Finalizado`**, a aderência térmica vai para **`100,0%`** (11 de 11 leituras dentro de `15–24°C`) e a tabela de desvios mostra **`"Nenhum desvio registrado para este lote."`**.
    - Na troca rápida entre lotes, os gráficos não misturam curvas de lotes anteriores (controle de `versaoCarregamento`).

### 9.2 KPIs da Coluna Lateral (Gabarito Matemático)
- [ ] **KPI 1 — Alerta em aberto:**
  - **Fórmula:** Busca o alerta mais recente sem `dt_resolucao` para o lote. Calcula a diferença exata contra `temperatura_max` (se tipo 2) ou `temperatura_min` (se tipo 1).
  - **Gabarito (`Lote 101-A` na carga inicial):** Alerta `id = 2` ligado à leitura `1010` (`25,2 °C`, máx `24,0 °C`) -> exibe **`Acima do ideal`**, tag **`+1,2 °C acima do limite · 25,2 °C`** e rodapé `"desde HH:MM:SS · aguardando revisão"`.
  - **Gabarito (`Lote 096` ou `Lote 087` sem alerta aberto):** Card perde a classe de alerta, exibe **`Estável`** e rodapé `"Nenhum alerta pendente"`.
- [ ] **KPI 2 — Aderência à faixa ideal (1 casa decimal):**
  - **Fórmula:** `Math.round(((dentroFaixa / totalValidas) * 100) * 10) / 10`.
  - **Gabarito (carga inicial):**
    - `Lote 101-A` (6 de 11 na faixa): **`54,5%`** (`6 / 11 = 54,545%`).
    - `Lote 096` (10 de 11 na faixa `15–24°C`, só leitura `25.0°C` fora): **`90,9%`** (`10 / 11 = 90,909%`).
    - `Lote 087` (11 de 11 na faixa): **`100,0%`**.
- [ ] **KPI 3 — Progresso da fermentação:**
  - **Fórmula:** `diaAtual = Math.floor((hoje - dt_inicio) / 86400000) + 1`, limitado entre `1` e `tempo_fermentacao_dias`. Percentual = `Math.round((diaAtual / totalDias) * 100)`.
  - **Gabarito:** Após rodar a **Query SQL 2** (`dt_inicio = 5 dias atrás` no Lote 100 de 14 dias), exibe **`6 de 14 Dias`** e rodapé **`43% de progresso`** (`Math.round(6 / 14 * 100) = 43%`).

### 9.3 Gráfico Principal AO VIVO (2 Segundos) + Teste Prático com Arduino LM35
- [ ] **Renderização e Janela Deslizante de 10 Leituras:**
  - **Ação:** Selecionar o lote conectado ao Arduino (ex.: `Lote 101-A` no `TQ-01`) e observar o gráfico **"Temperatura real × Faixa ideal"**.
  - **Resultado esperado:**
    - Título exibe tag **`AO VIVO`**, subtítulo informa *"Leitura a cada 2 segundos · janela das últimas 10 leituras (tanque TQ-01)"*.
    - A área sombreada verde cobre exatamente a faixa da receita (`15,0–24,0°C`), e passar o mouse nos pontos mostra o tooltip formatado em `°C`.
- [ ] **Teste em Tempo Real com Sensor LM35 (Ciclo Normal -> Desvio -> Resolução):**
  - **Ação com o Arduino ligado:**
    1. **Estabilidade:** Manter o sensor LM35 em temperatura ambiente dentro da faixa (`15°C–24°C`) por ~10 segundos.
    2. **Provocar Desvio Térmico:** Segurar/aquecer o sensor LM35 com os dedos (para ultrapassar `24,0°C`) ou aproximar algo frio/gelo (para cair abaixo de `15,0°C`). *(Caso queira simular via banco, usar a **Query SQL 3**).*
    3. **Retorno à Faixa:** Soltar o sensor para retornar à temperatura ideal (ou rodar a **Query SQL 4**).
  - **Resultado esperado:**
    - A cada **2 segundos**, os horários no eixo X avançam automaticamente sem piscar a página (`animation: false`).
    - Nunca acumula mais de **10 pontos** visíveis no gráfico ao vivo.
    - Ao sair da faixa, o ponto aparece fora da área sombreada, a **Aderência à faixa ideal** recalcula na hora, o KPI **Alerta em aberto** muda para `Acima do ideal` / `Abaixo do ideal` e surge uma linha **`Aberto`** no topo da tabela **Histórico de desvios**.
    - Ao normalizar e resolver o alerta, o KPI volta para **`Estável`** e o status na tabela muda para **`Resolvido`** exibindo a duração calculada.

### 9.4 Gráfico "Comparativo histórico entre lotes" e Tabela de Desvios
- [ ] **Comparativo entre Mesma Receita e Cálculo de Correlação (Fit %):**
  - **Fórmula do Fit % (quando calculado no front):** Para cada dia com leitura nos dois lotes, `similaridadeDia = Math.max(0, 1 - |mediaA - mediaB| / (amplitudeFaixa * 1.5))`, tirando a média dos dias comparados × 100.
  - **Ação:** No `Lote 101-A` (IPA, faixa `15–24°C`, amplitude = `9`, divisor = `13,5`), verificar o seletor `Comparando:` ao lado direito do painel inferior.
  - **Resultado esperado:**
    - O `<select>` lista apenas lotes da **mesma receita IPA** na unidade (`Lote 087`), trazendo a linha tracejada laranja de referência junto à linha azul do lote atual.
    - Exibe a linha vertical tracejada **"Hoje"** marcando o dia atual da fermentação (e quando você seleciona o `Lote 087` finalizado como lote principal, a linha "Hoje" não é desenhada).
    - **Gabarito do Fit % inicial (`Lote 101-A` vs `Lote 087` antes de novas leituras):** Média do Lote 101-A = `23,0°C`, média do Lote 087 = `19,7°C` -> diferença `3,3°C` -> `1 - (3,3 / 13,5) = 0,7555...` -> rodapé exibe **`Correlação (fit) entre os lotes: 75,6%`**.
- [ ] **Receita sem Segundo Lote para Comparação (Caso de Borda):**
  - **Ação:** Na Matriz Ribeirão Preto, selecionar **`Lote 096 · Red Ale`** ou **`Lote 095 · Pilsen`** (únicos lotes dessas receitas na unidade 1).
  - **Resultado esperado:** O seletor comparativo exibe **`Sem outro lote`**, apenas a curva do lote atual é plotada, a legenda mostra **`Sem referência`** e a correlação exibe **`—`**.
- [ ] **Tabela "Histórico de desvios":**
  - **Ação:** Conferir as colunas `Início`, `Tipo`, `Pico`, `Duração` e `Status` no `Lote 101-A` e no `Lote 095`.
  - **Resultado esperado:** Eventos ordenados do mais recente para o mais antigo, data e hora em duas linhas (`DD/MM/AAAA` + `HH:MM:SS`), pico em negrito (`25,2°C`, `25,3°C`), duração `"Em aberto"` para alertas ativos e `"0 min"` / `"X min"` / `"XhYY"` para alertas resolvidos, com badges visuais diferenciados para `Aberto` e `Resolvido`.

---

## 10. Encerramento de Sessão (Logout)

- [ ] **Logout pela Sidebar:**
  - **Ação:** Clicar no ícone de sair (`Sair` / seta à direita do nome do usuário no rodapé da sidebar).
  - **Resultado esperado:**
    - Todas as chaves do `sessionStorage` são apagadas (`sessionStorage.clear()`).
    - O navegador redireciona imediatamente para `/src/pages/login.html`.
