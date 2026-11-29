# Painel de alerta de ativos

Demo do **Pulso**: painel de acompanhamento de ativos da B3 com alertas no estilo WhatsApp. Os dados, a carteira e as mensagens são simulados no navegador (localStorage). Não há envio real para o WhatsApp.

## Rodar localmente

```bash
npm install
npm run dev
```

Abre em [http://localhost:8080](http://localhost:8080).

## O que tem

- Início com índices, maiores variações e prévia da conversa
- Carteira de ativos, alvos e busca
- Preferências de alerta por plano
- Comandos na conversa: `atualização`, `carteira`, `preço TICKER`, `adicionar`, `remover`

## Stack

React 19, TanStack Start, Zustand, Tailwind CSS v4.
