# Pulso — painel de alerta de ativos

Painel em português para acompanhar ações, BDRs, FIIs e índices, com prévia da conversa e **envio real para o seu WhatsApp**.

O repositório é uma demo funcional. Não é o Informei e não opera ordem na corretora.

## Cotações

Os preços vêm da [Yahoo Finance](https://finance.yahoo.com/) (ações e BDRs com sufixo `.SA`, índices, dólar e Bitcoin).

- A tela pede cotação nova **a cada 1 minuto**.
- **No pregão da B3 o atraso é de até 15 minutos.**
- Fora do pregão aparece o último negócio, com data e hora.
- Dividendos e títulos do Tesouro continuam como exemplo. A fonte não entrega esses eventos com data confiável.

## Envio no WhatsApp

O disparo usa a [WhatsApp Cloud API](https://developers.facebook.com/docs/whatsapp/cloud-api) da Meta. A mensagem sai de um número de teste (ou do número da empresa) para o celular conectado no Pulso.

1. Crie um app em [developers.facebook.com](https://developers.facebook.com/) e adicione o produto **WhatsApp**.
2. Em **API Setup**, copie o **token temporário** e o **Phone number ID**.
3. Em destinatários de teste, cadastre o mesmo celular do Pulso (o padrão é +55 62 99975-5774) e confirme o código que a Meta envia.
4. No Pulso, abra **Alertas**, cole os dois valores e toque em **Enviar alerta agora**.

O token e o Phone number ID ficam só no navegador (`localStorage`). Não coloque o token neste repositório. O token temporário da Meta expira em cerca de 24 horas.

A mensagem leva o nome e os ativos que passaram do gatilho de variação, com o preço do último negócio. Fora da janela de teste, a Meta só aceita mensagem de modelo (template).


## Rodar

```bash
npm install
npm run dev
```

Abre em [http://localhost:8080](http://localhost:8080).

## Telas

| Rota | O que faz |
| --- | --- |
| `/home` | Índices, lista, gráfico dos últimos pregões e prévia do WhatsApp |
| `/ativos` | Carteira, busca e alvo de preço |
| `/configuracao` | Gatilho, tipos de alerta e envio real |
| `/planos` | Limite de ativos por plano (salvo neste aparelho) |

Comandos na prévia: `atualização`, `carteira`, `preço PETR4`, `adicionar VALE3`, `remover VALE3`, `alvo XPBR31 100`.

## Stack

React 19, TanStack Start, Zustand, Tailwind CSS v4.
