# Elite40+ — Landing + checkout

Landing da consultoria **Elite40+** (Marcos Aurílio) com fluxo de pagamento (mock / Asaas).

## Ver em tempo real

```bash
npm install
npm run dev
```

| Serviço | URL |
| --- | --- |
| Landing | [http://127.0.0.1:43123/index-v2.html](http://127.0.0.1:43123/index-v2.html) |
| Prévia pós-pagamento | [http://127.0.0.1:43123/pagamento/demo.html](http://127.0.0.1:43123/pagamento/demo.html) |
| API health | [http://127.0.0.1:43124/api/health](http://127.0.0.1:43124/api/health) |

Sem `ASAAS_API_KEY`, o checkout usa o **mock** (aprovar / pendente / falhar).

Detalhes: [`docs/PAGAMENTO.md`](docs/PAGAMENTO.md).

## Estrutura

```
index-v2.html
pagamento/         # demo, iniciar, mock-checkout, pendente, sucesso, erro, retorno
questionario/
server/            # API Hono (checkout, webhook, store)
shared/            # plans.js, payment.js
css/flow.css
js/flow/
```

## Imagens

| Arquivo | Onde |
| --- | --- |
| `assets/elite40-shield.png` | header, fluxo, CTA, rodapé |
| `assets/trainer-hero.jpg` | hero |
| `assets/trainer-founder.jpg` | Fundador |
