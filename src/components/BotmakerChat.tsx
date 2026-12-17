"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { CHAT_DNI_ENABLED } from "@/lib/feature-flags";
import { useChatAtencionDni } from "@/lib/use-chat-atencion-dni";

const BOTMAKER_SCRIPT_ID = "botmaker-webchat-loader";
const BOTMAKER_SCRIPT_SRC =
  "https://go.botmaker.com/rest/webchat/p/I6GSOHZQO4/init.js";
const HIDE_BODY_ATTRIBUTE = "data-hide-botmaker";

// Controla si el widget de chat se carga. Poné
// NEXT_PUBLIC_SHOW_BOTMAKER_CHAT=false en el .env para desactivarlo por completo.
const SHOW_BOTMAKER_CHAT = process.env.NEXT_PUBLIC_SHOW_BOTMAKER_CHAT !== "false";

export function BotmakerChat() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Va antes de cargar el script: registra el onload del chat.
  useChatAtencionDni(pathname, SHOW_BOTMAKER_CHAT && CHAT_DNI_ENABLED);

  useEffect(() => {
    if (!SHOW_BOTMAKER_CHAT || document.getElementById(BOTMAKER_SCRIPT_ID)) {
      return;
    }

    const script = document.createElement("script");
    script.id = BOTMAKER_SCRIPT_ID;
    script.src = BOTMAKER_SCRIPT_SRC;
    script.async = true;
    script.type = "text/javascript";

    document.body.appendChild(script);
  }, []);

  useEffect(() => {
    if (!SHOW_BOTMAKER_CHAT) {
      return;
    }

    // Solo se muestra en el Inicio de Socios (sin vista o "dashboard"); en CORA no va.
    const view = searchParams.get("view");
    const isInicio =
      pathname === "/socios" && (!view || view === "dashboard");

    document.body.toggleAttribute(HIDE_BODY_ATTRIBUTE, !isInicio);

    return () => {
      document.body.removeAttribute(HIDE_BODY_ATTRIBUTE);
    };
  }, [pathname, searchParams]);

  return null;
}
