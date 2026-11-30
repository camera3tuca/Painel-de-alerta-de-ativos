import { createServerFn } from "@tanstack/react-start";

export type SendResult = { ok: boolean; detail: string };

function digits(value: string) {
  return value.replace(/\D/g, "");
}

export const sendWhatsapp = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const data = (input ?? {}) as { phone?: unknown; token?: unknown; phoneNumberId?: unknown; text?: unknown };
    const phone = digits(String(data.phone ?? ""));
    const token = String(data.token ?? "").trim();
    const phoneNumberId = digits(String(data.phoneNumberId ?? ""));
    const text = String(data.text ?? "").trim().slice(0, 1500);
    if (phone.length < 10 || phone.length > 15) throw new Error("Informe o celular com DDI e DDD.");
    if (token.length < 20) throw new Error("Cole o token da API do WhatsApp.");
    if (phoneNumberId.length < 8) throw new Error("Informe o Phone number ID da Meta.");
    if (!text) throw new Error("A mensagem ficou vazia.");
    return { phone, token, phoneNumberId, text };
  })
  .handler(async ({ data }): Promise<SendResult> => {
    const url = `https://graph.facebook.com/v21.0/${data.phoneNumberId}/messages`;
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          authorization: `Bearer ${data.token}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: data.phone,
          type: "text",
          text: { preview_url: false, body: data.text },
        }),
        signal: AbortSignal.timeout(20_000),
      });
      const body = (await response.json().catch(() => null)) as {
        messages?: Array<{ id?: string }>;
        error?: { message?: string; code?: number };
      } | null;
      if (response.ok && body?.messages?.[0]?.id) {
        return { ok: true, detail: "Mensagem aceita pela API do WhatsApp." };
      }
      const message = body?.error?.message || `A API respondeu HTTP ${response.status}.`;
      return { ok: false, detail: message.slice(0, 280) };
    } catch {
      return { ok: false, detail: "Não consegui falar com a API do WhatsApp." };
    }
  });
