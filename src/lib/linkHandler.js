/**
 * This script handles clicks on encoded email and telephone links to provide
 * bot protection while maintaining user functionality. It uses event delegation
 * with a single document-level listener to efficiently handle all contact links. Import once in your Astro layouts to ensure global availability
 */
if (!window.__astroLinkHandlerBound) {
  document.addEventListener("click", (e) => {
    const link = e.target.closest(".link.is-mail, .link.is-tel");
    if (!link) return;

    e.preventDefault();

    const contactHrefRaw = link.getAttribute("data-contact");
    if (contactHrefRaw) {
      const contactHref = atob(contactHrefRaw);
      window.location.href = contactHref;
    }
  });

  window.__astroLinkHandlerBound = true;
}
