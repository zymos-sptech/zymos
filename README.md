# ZYMOS: qualidade na fermentação

![Logo do Projeto](public/assets/branding/logotipo.png)

## O que é

O Zymos é um sistema para monitorar a temperatura da fermentação de cervejas Ale e Lager.

A fermentação é a etapa mais longa da produção de cerveja. As leveduras são sensíveis à temperatura. Se a temperatura sair da faixa certa, a fermentação pode travar ou a cerveja pode ficar com sabor ruim.

A ideia do projeto é usar um sensor LM35 ligado a um Arduino para ler a temperatura a cada 2 segundos. Essas leituras ficam salvas no banco de dados e aparecem em dashboards no site.

Com isso, a cervejaria consegue:

- ver a temperatura de cada tanque ao longo do tempo
- saber quando a temperatura saiu da faixa do tipo de cerveja
- consultar o histórico de cada lote

Este projeto foi feito para a faculdade (SPTech) e é baseado no modelo web-data-viz.

## O que tem no site

- Páginas públicas: início, serviços, planos, simulador financeiro, contato e suporte
- Cadastro (precisa de um código de ativação da empresa) e login
- Dashboards: Panorama, Monitor de Tanques e Dashboard do Lote
- Telas de cervejas, lotes, tanques, unidades e usuários
- Formulários de contato e suporte que abrem chamados no Jira

## Tecnologias

- HTML, CSS e JavaScript puro no front-end
- [Chart.js](https://www.chartjs.org/) para os gráficos (carregado por CDN)
- Font Awesome para os ícones (carregado por CDN)
- Node.js com Express no back-end
- MySQL como banco de dados
- dotenv para as variáveis de ambiente
- Jira para receber os chamados de contato e suporte
- Arduino com sensor LM35 para ler a temperatura

## Estrutura de pastas

```
app.js              -> inicia o servidor e registra as rotas
public/             -> front-end (páginas HTML, CSS, JS e imagens)
src/routes/         -> rotas da API
src/controllers/    -> recebem a requisição e chamam a model
src/models/         -> comandos SQL
src/database/       -> conexão com o banco e scripts SQL
*.yaml              -> coleções do Insomnia para testar a API
```

## Pré-requisitos

- [Node.js](https://nodejs.org/) (o projeto foi testado com a versão v24.21.0)
- MySQL Server

## Como instalar

1. Clone o repositório:

   ```bash
   git clone TODO: colocar a URL do repositório
   cd zymos
   ```

2. Instale as dependências:

   ```bash
   npm install
   ```

3. Crie o banco de dados. No MySQL Workbench ou no terminal, rode os dois scripts nesta ordem:

   - `src/database/script.sql` (cria o banco `zymos`, as tabelas e as views)
   - `src/database/script-insert.sql` (coloca dados de exemplo)

   Pelo terminal fica assim:

   ```bash
   mysql -u root -p < src/database/script.sql
   mysql -u root -p < src/database/script-insert.sql
   ```

   Atenção: o `script.sql` apaga o banco `zymos` se ele já existir.

4. Crie o arquivo de variáveis de ambiente. Em modo de desenvolvimento, o `app.js` lê o arquivo `.env.dev`. Copie o exemplo:

   ```bash
   cp .env.example .env.dev
   ```

5. Abra o `.env.dev` e preencha:

   | Variável | O que colocar |
   | --- | --- |
   | `AMBIENTE_PROCESSO` | deixe `desenvolvimento` |
   | `DB_HOST` | endereço do MySQL (ex: `localhost`) |
   | `DB_DATABASE` | `zymos` |
   | `DB_USER` | seu usuário do MySQL |
   | `DB_PASSWORD` | sua senha do MySQL |
   | `DB_PORT` | `3306` |
   | `APP_PORT` | porta do site (padrão `3333`) |
   | `APP_HOST` | `localhost` |
   | `JIRA_*` | dados do Jira (só para contato e suporte) |

   Se a senha tiver caracteres especiais, coloque ela entre aspas.

## Como rodar

```bash
npm start
```

Ou, para reiniciar sozinho quando você salvar um arquivo:

```bash
npm run dev
```

Depois abra no navegador: http://localhost:3333

## Como usar

1. Acesse a página de cadastro.
2. Use o código de ativação de exemplo `ZYMOS-HORIZ-2026`. Ele vem no `script-insert.sql` e vale até 31/12/2026.
3. Faça login com o e-mail e a senha que você cadastrou.
4. Abra as dashboards para ver os dados dos tanques e lotes.

O usuário de exemplo do `script-insert.sql` (`carlos.silva@cervejariahorizonte.com`) não tem senha válida. Por isso é melhor criar um usuário novo pelo cadastro.

Os dados de exemplo têm datas fixas. Algumas telas mostram só as últimas 24 horas, então podem aparecer vazias. O arquivo `CHECKLIST_TESTES.md` tem comandos SQL para atualizar essas datas.

## Leitura do sensor (Arduino)

O código do Arduino e o programa que envia as leituras para o banco não estão neste repositório. Ele grava as leituras na tabela `leitura_sensor`.

TODO: colocar o link do repositório da captura (Arduino / `dat-acqu-ino`) e explicar como rodar.

## Testes

O arquivo `CHECKLIST_TESTES.md` tem a lista de testes manuais de cada tela.

Os arquivos `.yaml` na raiz são coleções do Insomnia. Dá para importar no Insomnia e testar as rotas da API.

## Equipe

- Alexandre Ramos Maciel
- Einer Sulivan Mamani Choquetopa
- Eduardo Rodrigues Lima
- Elysvandro Reis dos Santos
- Pedro Ramos Paraiso
- Rafael Domingues Boccia

## Licença

MIT. Veja o arquivo `LICENSE`.

<small>Este projeto foi feito com fins acadêmicos.</small>
