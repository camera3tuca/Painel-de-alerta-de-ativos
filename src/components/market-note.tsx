import { useSyncExternalStore } from "react";
import { getMarketRevision, getMarketStatus, subscribeMarket } from "@/lib/market";

export function MarketNote() {
  useSyncExternalStore(subscribeMarket, getMarketRevision, getMarketRevision);
  const status = getMarketStatus();
  if (status.state === "idle" || status.state === "loading") {
    return <p className="text-xs text-faint">Buscando cotações na Yahoo Finance…</p>;
  }
  if (status.state === "error") {
    return <p className="text-xs text-faint">Sem conexão com a cotação. Mostrando a última cópia salva.</p>;
  }
  const when = status.asOf
    ? new Date(status.asOf).toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "America/Sao_Paulo",
      })
    : "agora";
  const closed = status.asOf != null && Date.now() - status.asOf > 20 * 60 * 1000;
  return (
    <p className="text-xs text-faint">
      Yahoo Finance · último negócio {when}
      {closed ? " · pregão fechado" : " · atraso de até 15 min"} · atualiza a cada 1 min
    </p>
  );
}
