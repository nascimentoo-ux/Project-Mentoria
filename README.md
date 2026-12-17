# Elite40+ — Landing + checkout

Landing da consultoria **Elite40+** (Marcos Aurílio) com fluxo de pagamento (mock / Asaas).

## Ver em tempo real

```bash
npm install
npm run dev
```

| Serviço | Porta | URL |
| --- | --- | --- |
| Landing (Vite) | **43125** | [http://127.0.0.1:43125/index-v2.html](http://127.0.0.1:43125/index-v2.html) |
| Prévia pós-pagamento | **43125** | [http://127.0.0.1:43125/pagamento/demo.html](http://127.0.0.1:43125/pagamento/demo.html) |
| API (Hono) | **43126** | [http://127.0.0.1:43126/api/health](http://127.0.0.1:43126/api/health) |

> **Nota:** neste Project as portas **43123/43124** ficam livres (ex.: Afeganistão). Elite40+ usa **43125/43126**.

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
|