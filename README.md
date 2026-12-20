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

## Análise automatizada de segurança

Os fluxos no GitHub Actions integram testes e segurança ao desenvolvimento. Rodam em push, pull request e, quando configurado, manualmente.

**SAST:** [CodeQL Advanced](.github/workflows/codeql.yml) analisa JavaScript. A [primeira execução](https://github.com/DevThiagoGab/devsecops-scan/actions/runs/50694218931) concluiu com sucesso. Consulte alertas em Security e logs no Actions.

**SCA:** [npm audit](.github/workflows/sca.yml) usa `--audit-level=high`. A execução SCA npm #1 reportou zero vulnerabilidades. O lockfile não contém dependências npm; esse resultado não avalia o runtime Node.js.

**DAST:** [ZAP Baseline](.github/workflows/dast.yml) analisa passivamente `/pedidos/1001` no runner local. A execução DAST local #1 gerou relatório: 66 PASS, zero FAIL e dois avisos. O spider recebeu 404 na raiz; o alvo retornou 200.

Os avisos foram Non-Storable Content (o `no-store` é intencional para proteger a resposta) e ausência de Cross-Origin-Resource-Policy. Foi adicionado `Cross-Origin-Resource-Policy: same-origin` e um teste para o cabeçalho. Consulte o [relatório da primeira execução](https://github.com/DevThiagoGab/devsecops-scan/actions/runs/50694425371) e as execuções posteriores no Actions.

O baseline é uma análise passiva e não substitui testes de segurança completos. O fluxo usa `fail_action: false`, então um resultado verde não significa ausência de avisos; revise o relatório. As análises cobrem apenas este exemplo local e não garantem segurança total.


Na [execução DAST local #5](https://github.com/DevThiagoGab/devsecops-scan/actions/runs/50694669757), após adicionar o cabeçalho, o alerta CORP não se repetiu: 67 PASS, zero FAIL e um WARN de Non-Storable Content em quatro respostas 404. O spider ainda registrou 404 na raiz. O teste do cabeçalho passou na execução Contrato da API #8.


## Fluxo e conclusão

Após push ou pull request na main, os workflows independentes executam no CI, sem deploy. O CodeQL analisa o código e publica alertas em Security; o npm audit falha a etapa para vulnerabilidades altas ou críticas. O fluxo DAST inicia a API local e gera um relatório, mas não falha a etapa por alertas com `fail_action: false`. Os fluxos por si só não configuram bloqueio de merge.

Ao incorporar verificações de segurança ao desenvolvimento, a solução aplica DevSecOps e antecipa a identificação e o tratamento de problemas (Shift Left). Os resultados precisam ser revisados e não substituem uma avaliação completa.
