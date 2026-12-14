//Purpose: Asli offer aur answer SDP text ko collapsible blocks mein dikhata hai, taaki m=, a=candidate, a=fingerprint jaisi lines khud dekh sako.
function SdpBlock({ title, text }) {
  return (
    <details className="rounded-xl border border-sand bg-white">
      <summary className="cursor-pointer px-3 py-2 text-sm font-medium">
        {title}
      </summary>
      <pre className="max-h-80 overflow-auto border-t border-sand bg-cream p-3 text-xs">
        {text}
      </pre>
    </details>
  );
}

export default function SdpViewer({ sdp }) {
  if (!sdp) {
    return (
      <p className="text-sm text-charcoal/60">
        The offer and answer appear here after connecting.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <SdpBlock title="Offer (caller to callee)" text={sdp.offer} />
      <SdpBlock title="Answer (callee to caller)" text={sdp.answer} />
    </div>
  );
}