import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/pages/legal-page";

export const Route = createFileRoute("/_app/politica")({
  component: Politica,
});

function Politica() {
  return (
    <LegalPage
      title="Privacidade"
      paragraphs={[
        "Nome, lista de ativos, plano e número de WhatsApp ficam no armazenamento local deste aparelho. Não há conta nem servidor de mensagens nesta demonstração.",
        "Restaurar a lista de exemplo apaga o que você alterou neste navegador.",
        "Não use um número ou dado que você não queira deixar gravado no próprio celular.",
      ]}
    />
  );
}
