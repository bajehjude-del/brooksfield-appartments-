"use client";

import React, { useState } from "react";
import { X, MessageCircle } from "lucide-react";
import { PLATFORM_SUPPORT_WHATSAPP, createWhatsAppChatUrl } from "@/lib/whatsapp";

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.301-.15-1.782-.879-2.058-.98-.276-.101-.476-.15-.677.15-.201.301-.777.98-.953 1.18-.176.2-.351.226-.652.075-.301-.15-1.272-.469-2.423-1.495-.896-.799-1.501-1.787-1.677-2.088-.176-.301-.019-.464.132-.614.136-.135.301-.351.452-.527.15-.176.201-.301.301-.502.101-.201.05-.376-.025-.527-.075-.15-.677-1.631-.928-2.233-.244-.585-.492-.506-.677-.515l-.577-.01c-.201 0-.527.075-.803.376s-1.054 1.029-1.054 2.509c0 1.48 1.079 2.909 1.229 3.109.15.201 2.124 3.243 5.145 4.549.719.311 1.28.497 1.718.636.723.23 1.381.198 1.901.12.58-.087 1.782-.728 2.033-1.43.251-.702.251-1.304.176-1.43-.075-.125-.276-.201-.577-.351zM12.04 2C6.516 2 2.028 6.488 2.028 12.012c0 1.996.586 3.864 1.603 5.441L2 22l4.698-1.583c1.521.928 3.3 1.464 5.202 1.464 5.524 0 10.012-4.488 10.012-10.012C21.912 6.488 17.564 2 12.04 2zm0 18.293c-1.748 0-3.371-.527-4.734-1.434l-.339-.226-2.805.946.953-2.736-.247-.367c-1.004-1.492-1.543-3.254-1.543-5.076 0-4.686 3.811-8.497 8.497-8.497 4.686 0 8.497 3.811 8.497 8.497 0 4.686-3.811 8.497-8.497 8.497z" />
    </svg>
  );
}

export function FloatingWhatsApp() {
  const [showTooltip, setShowTooltip] = useState(true);
  const chatUrl = createWhatsAppChatUrl(
    PLATFORM_SUPPORT_WHATSAPP.number,
    PLATFORM_SUPPORT_WHATSAPP.defaultSupportMessage
  );

  return (
    <div className="fixed bottom-6 right-5 z-50 flex flex-col items-end sm:right-6">
      {showTooltip && (
        <div className="mb-3 max-w-[260px] bg-white rounded-2xl p-4 shadow-airbnb-lg border border-[#EBEBEB] text-xs relative hidden sm:block animate-in fade-in slide-in-from-bottom-2 duration-300">
          <button
            onClick={() => setShowTooltip(false)}
            className="absolute top-2.5 right-2.5 p-1 text-[#717171] hover:text-[#222222] rounded-full hover:bg-[#F7F7F7] transition-colors"
            aria-label="Close tooltip"
          >
            <X className="w-3.5 h-3.5" />
          </button>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-2 h-2 rounded-full bg-[#25D366]" />
            <span className="font-semibold text-[#222222]">Need help with a stay?</span>
          </div>
          <p className="text-[#717171] text-[11px] leading-relaxed pr-3">
            {chatUrl
              ? "Chat with our team on WhatsApp for instant booking help."
              : "WhatsApp support is available once the support number is configured."}
          </p>
        </div>
      )}

      {chatUrl ? (
        <a
          href={chatUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with support on WhatsApp"
          className="flex items-center gap-2.5 bg-[#25D366] hover:bg-[#1EBE5D] text-white px-4 py-3.5 rounded-full shadow-airbnb-md hover:shadow-airbnb-lg transition-all duration-300 hover:scale-105 active:scale-95 animate-whatsapp-pulse"
        >
          <WhatsAppIcon className="w-5 h-5 shrink-0" />
          <span className="font-semibold text-xs hidden sm:inline">Chat on WhatsApp</span>
        </a>
      ) : (
        <button
          type="button"
          onClick={() => setShowTooltip(true)}
          aria-label="WhatsApp support configuration required"
          title="Set NEXT_PUBLIC_WHATSAPP_SUPPORT_NUMBER to enable WhatsApp support"
          className="flex items-center gap-2.5 bg-[#25D366] text-white px-4 py-3.5 rounded-full shadow-airbnb-md transition-all duration-300 hover:scale-105 active:scale-95"
        >
          <MessageCircle className="w-5 h-5" />
          <span className="font-semibold text-xs hidden sm:inline">Chat on WhatsApp</span>
        </button>
      )}
    </div>
  );
}
