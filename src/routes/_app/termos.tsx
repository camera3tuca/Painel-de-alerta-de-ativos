import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/pages/legal-page";

export const Route = createFileRoute("/_app/termos")({
  component: Termos,
});

function Termos() {
  return (
    <LegalPage
      title="Termos"
      paragraphs={[
        "O Pulso é uma demonstração. As cotações são ilustrativas, congeladas num pregão de exemplo, e não servem para decidir compra ou venda.",
        "A conversa de WhatsApp mostrada no painel não envia mensagem para o seu número. O celular fica salvo só neste navegador.",
        "Planos, limites e alertas existem para você experimentar o produto. Ativar um plano não gera cobrança.",
      ]}
    />
  );
}
