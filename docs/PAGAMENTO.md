# Pagamento Elite40+ (Asaas + mock)

## Stack

| Serviço | Porta | Comando |
| --- | --- | --- |
| Site (Vite) | **43125** | `npm run dev:web` |
| API (Hono) | **43126** | `npm run dev:api` |
| Ambos | — | `npm run dev` (`concurrently`) |

O Vite faz proxy de `/api/*` → `http://127.0.0.1:43126`.

> Portas **43123/43124** não são usadas por este projeto (reservadas / Afeganistão).

## Fluxo

1. Landing → **Quero este plano** → `/pagamento/iniciar.html?plan=…` (ou JS `POST /api/checkout/start`)
2. Provider cria checkout:
   - **mock** (sem `ASAAS_API_KEY`) → `/pagamento/mock-checkout.html`
   - **asaas** → Checkout Session / `invoiceUrl` externo
3. Retorno → `/pagamento/retorno.html` consulta status
4. `paid` → sucesso → `/questionario/` → WhatsApp  
   `pending` → pendente (polling + botão **Verificar novamente**, expira em 1h)  
   `failed` / `canceled` → erro

Prévia sem WhatsApp: `/pagamento/demo.html` (também seção discreta `#previa-pagamento` na landing)

## Variáveis (`.env`)

Copie `.env.example`. Com chave Asaas:

```bash
PAYMENT_PROVIDER=asaas
ASAAS_API_KEY=$aact_hmlg_...
ASAAS_ENV=sandbox
ASAAS_WEBHOOK_TOKEN=um-segredo-forte
APP_BASE_URL=https://seu-dominio-publico
```

Webhook Asaas → `POST /api/webhooks/payment` com header `asaas-access-token`.

## Endpoints

- `GET /api/health`
- `GET /api/plans`
- `POST /api/checkout/start` `{ planId }`
- `GET /api/orders/:id` (header `X-Order-Token`)
- `POST /api/mock/complete`
- `POST /api/demo/seed`
- `POST /api/orders/:id/questionnaire`
- `POST /api/webhooks/payment`

Pedidos ficam em `.data/store.json` (gitignored).
