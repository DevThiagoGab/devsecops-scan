# Consulta de pedidos | Shift Left

[![Contrato da API](https://github.com/DevThiagoGab/devsecops-scan/actions/workflows/ci.yml/badge.svg)](https://github.com/DevThiagoGab/devsecops-scan/actions/workflows/ci.yml)

A aplicação simula uma consulta de pedidos com dados fictícios em memória. O cliente precisa saber o estado da entrega e a quantidade de itens. A função publicOrder seleciona esses dois campos explicitamente. Assim, incluir uma nova anotação interna no cadastro não a torna pública por acidente.

## Execução local

Use Node.js 22. A aplicação usa apenas módulos nativos e dispensa instalação de pacotes.

~~~sh
node --test --test-reporter=tap
node app.mjs
~~~

Abra [o pedido 1001](http://127.0.0.1:3000/pedidos/1001) no navegador. A resposta esperada é:

~~~json
{"status":"em transporte","items":2}
~~~

O pedido 1002 está entregue. Um número inexistente retorna HTTP 404. Métodos diferentes de GET retornam 405. Encerre o servidor com Ctrl+C. Este exemplo local usa dados simulados e não inclui autenticação.

## Integração contínua

O [workflow de CI](.github/workflows/ci.yml) roda em cada push e pull request, com opção de execução manual. O GitHub Actions prepara o Node.js 22 no Ubuntu, verifica a sintaxe de app.mjs e executa app.test.mjs. Os testes iniciam a API em uma porta local temporária e encerram o servidor ao terminar.

Uma falha de sintaxe ou uma asserção incorreta deixa a execução vermelha. Por exemplo, se a resposta passar a incluir a observação interna, a comparação dos campos falha. O workflow não faz deploy nem configura bloqueios de merge.

## Resultados e evidências

Os [resultados locais em TAP](testes-locais.tap) registram cinco testes aprovados e zero falhas com Node.js 22.23.4.

| Regra verificada | Resultado local |
| --- | --- |
| Expor somente status e quantidade | Passou |
| Consultar o pedido 1001 em JSON | Passou |
| Informar pedido inexistente | Passou |
| Recusar alterações por POST | Passou |
| Aplicar no-store e nosniff em sucesso e erro | Passou |

O [histórico do Actions](https://github.com/DevThiagoGab/devsecops-scan/actions) permite conferir o evento, o commit e os logs de cada execução remota.

## Escopo da análise

Esta versão cobre testes de contrato e controles de privacidade. A etapa de análise automatizada de segurança da atividade continua pendente.

| Tipo | Objeto de análise | Situação |
| --- | --- | --- |
| SAST | Código da aplicação | Pendente |
| SCA | Componentes e dependências | Pendente |
| DAST | Aplicação em execução | Pendente |

Ainda não há relatório de ferramenta de segurança. Os cinco testes não permitem concluir que a aplicação esteja livre de vulnerabilidades.

## Conclusão

O projeto aplica Shift Left ao verificar a minimização de dados desde a primeira alteração, antes da entrega. A equipe consegue reproduzir a mesma regra localmente e revisar o resultado no pull request. Essa responsabilidade compartilhada entre desenvolvimento e operação é uma contribuição prática ao DevSecOps. A cobertura atual se limita às regras declaradas nos testes.
