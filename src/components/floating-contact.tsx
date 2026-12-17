import { SITE } from "@/lib/site";

/**
 * Floating contact buttons: WhatsApp and email, fixed to the right edge of every
 * page, above the "Request an Offer" button.
 *
 * Plain links with inline icons and no script, so they cost no JavaScript and work
 * before the page has hydrated. The WhatsApp link opens a chat with a first line
 * already written; the email link opens the visitor's mail app. Hidden when printing.
 * Sits above the product pages' bottom bar on phones (5rem) and the quote button.
 *
 * Motion (CSS only, see .fab-* in globals.css): the buttons slide in one after
 * another once the page has settled; WhatsApp sends out a soft ring every couple of
 * seconds and the email button gives a small hop now and then, to draw the eye
 * without being a distraction; on hover or keyboard focus a label slides out
 * beside the button. All of it is switched off for visitors who ask for reduced
 * motion, and only transform and opacity are animated, so it costs no layout work.
 */
export function FloatingContact() {
  const whatsapp = SITE.whatsapp?.replace(/\D/g, "");
  const greeting = encodeURIComponent("Hello Ramani Steel House, I would like an offer.");

  const button =
    "group relative isolate grid size-12 place-items-center rounded-full text-white shadow-lg ring-1 ring-black/5 transition-transform duration-200 hover:scale-110 focus-visible:scale-110 fab-in";
  const label =
    "pointer-events-none absolute right-full top-1/2 mr-3 -translate-y-1/2 translate-x-2 whitespace-nowrap rounded-md bg-steel-900 px-3 py-1.5 text-sm font-semibold text-white opacity-0 shadow-lg transition duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100";

  return (
    <aside aria-label="Quick contact" className="fixed bottom-[5.25rem] right-4 z-30 flex flex-col gap-3 print:hidden">
      {whatsapp && (
        <a
          href={`https://wa.me/${whatsapp}?text=${greeting}`}
          target="_blank"
          rel="noopener"
          data-analytics="whatsapp_click"
          aria-label="Chat with us on WhatsApp"
          className={`${button} bg-[#25D366]`}
          style={{ animationDelay: "1.1s" }}
        >
          <span aria-hidden="true" className="fab-ring absolute inset-0 -z-10 rounded-full bg-[#25D366]" />
          <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
          </svg>
          <span aria-hidden="true" className={label}>Chat on WhatsApp</span>
        </a>
      )}
      <a
        href={`mailto:${SITE.email}`}
        data-analytics="email_click"
        aria-label={`Email us at ${SITE.email}`}
        className={`${button} bg-steel-800`}
        style={{ animationDelay: "1.3s" }}
      >
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="fab-hop">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3.5 7l8.5 6 8.5-6" />
        </svg>
        <span aria-hidden="true" className={label}>Email us</span>
      </a>
    </aside>
  );
}
