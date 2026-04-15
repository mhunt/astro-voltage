/**
 * Formats a full address string with line breaks.
 *
 * @param {Object} params - The address components.
 * @param {string} params.streetAddress - Street address.
 * @param {string} params.addressLocality - City or locality.
 * @param {string} params.addressRegion - State or region.
 * @param {string} params.addressAbbreviation - Abbreviated state/region (if applicable).
 * @param {string} params.postalCode - Postal or ZIP code.
 * @returns {string} - A formatted address string with a `<br />` before the city/region line.
 *
 * @example
 * formatAddress({
 *   streetAddress: "123 Main St",
 *   addressLocality: "Orlando",
 *   addressRegion: "FL",
 *   addressAbbreviation: "USA",
 *   postalCode: "32801",
 * });
 * "123 Main St <br /> Orlando FL USA, 32801"
 */
export const formatAddress = ({
  streetAddress,
  addressLocality,
  addressRegion,
  addressAbbreviation,
  postalCode,
}) => {
  return `${streetAddress} <br /> ${addressLocality} ${addressRegion} ${addressAbbreviation}, ${postalCode}`;
};

/**
 * Formats a raw phone number string into dot format.
 *
 * - Strips non-digit characters.
 * - 10 digits → XXX.XXX.XXXX
 * - 7 digits  → XXX.XXXX
 * - Falls back to original input if other length.
 *
 * @param {string} input - The input phone number string.
 * @returns {string} - Dot formatted phone number or the original string if invalid.
 *
 * @example
 * formatPhoneNumber("5555555");
 * "555.5555"
 *
 * formatPhoneNumber("4077706000");
 * "407.770.6000"
 */
export const formatPhoneNumber = (input) => {
  const digits = input.replace(/\D/g, "");

  if (digits.length === 10) {
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  }
  if (digits.length === 7) {
    return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  }

  return input;
};

/**
 * Formats a date string into a human-readable format.
 *
 * @param {string} dateString - A valid date string (e.g. "YYYY-MM-DD" or full ISO).
 * @returns {string} - Formatted date in "MMMM D, YYYY" format (e.g. "July 8, 2025").
 *
 * @example
 * formattedDate("2025-07-08");
 * "July 8, 2025"
 *
 * @example
 * formattedDate("2025-09-07T18:11:29.315Z");
 * "Sept 7, 2025"
 */
export const formattedDate = (dateString) => {
  if (!dateString) return "";

  let date;

  // Handle YYYY-MM-DD safely as local date
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    const [year, month, day] = dateString.split("-").map(Number);
    date = new Date(year, month - 1, day);
  } else {
    // Fallback to full Date parse (handles ISO like 2025-09-07T18:11:29.315Z)
    date = new Date(dateString);
  }

  if (isNaN(date)) return "";

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

/**
 * Resolves the correct Storyblok version string ("published" or "draft")
 * based on the current Vercel environment.
 *
 * @returns {"published"|"draft"} - Storyblok API version to use.
 *
 * @example
 * getStoryblokVersion();
 * "draft" (on non-production) or "published" (on production)
 */
export const getStoryblokVersion = () =>
  import.meta.env.VERCEL_ENV === "production" ? "published" : "draft";

/**
 * Build an SEO metadata object from Storyblok-style content.
 *
 * Looks for common SEO fields on the `data` object and falls back to `pageName` or empty strings.
 *
 * @param {any} data - Content object that may include seo_title, seo_description, and seo_image.
 * @param {string} pageName - Optional fallback for the title if no seo_title is present.
 * @returns {{ title: string; description: string; image: string }} - An SEO object
 *          ready to pass into meta tags or structured data.
 *
 * @example
 * getSeoData({ seo_title: "Home", seo_description: "Welcome" }, "Homepage");
 * { title: "Home", description: "Welcome", image: "" }
 */
export const getSeoData = (data, pageName) => {
  const toPlainText = (value) => {
    if (value == null) return "";
    if (typeof value === "string") return value.trim();
    if (typeof value === "number" || typeof value === "boolean") {
      return String(value);
    }
    if (Array.isArray(value)) {
      return value.map(toPlainText).filter(Boolean).join(" ");
    }
    if (typeof value === "object") {
      if (typeof value.text === "string") return value.text.trim();
      if (value.value != null) return toPlainText(value.value);
      if (Array.isArray(value.content)) {
        return value.content.map(toPlainText).filter(Boolean).join(" ");
      }
    }
    return "";
  };

  const rawDescription =
    toPlainText(data?.seo_description) || toPlainText(data?.excerpt);

  const descriptionFallback =
    rawDescription ||
    "SEO Description Here";

  return {
    title:
      (typeof data?.seo_title === "string" && data.seo_title.trim()) ||
      `${pageName} - Company Name` ||
      "Company Name",
    description: descriptionFallback.trim(),
    image: data?.seo_image?.filename || data?.featured_image?.filename || "",
  };
};

export const convertNewlinesToBreaks = (input) => {
  const text = String(input || "");
  return text.replace(/\n\n/g, "<br /><br />").trim();
};

/**
 * buildGoogleMapsQuery
 *
 * Takes a normalized location object (as returned by `parseLocationGroups`)
 * and builds a usable Google Maps query string.
 *
 * Example:
 * Input:
 * {
 *   location_name: "Orlando",
 *   street_address: "801 N. Orange Avenue",
 *   suite: "800",
 *   city: "Orlando",
 *   state: "Florida",
 *   zip: "32801"
 * }
 *
 * Output:
 * "801 N. Orange Avenue Suite 800, Orlando, Florida 32801"
 */
export const buildGoogleMapsQuery = (loc) => {
  if (!loc) return "";

  const parts = [
    loc.street_address,
    loc.suite ? `Suite ${loc.suite}` : null,
    loc.city,
    loc.state,
    loc.zip,
  ].filter(Boolean);

  return parts.join(", ");
};

/**
 * Extracts code content from a Storyblok markdown field.
 *
 * Handles both plain string markdown with ~~~ code fences
 * and rich text objects with code_block nodes.
 *
 * @param {string|object} markdownField - The markdown field value from Storyblok.
 * @returns {string} - The extracted code content, or empty string if not found.
 *
 * @example
 * // Plain string with code fence
 * extractCodeFromMarkdown("~~~\n<svg>...</svg>\n~~~");
 * // "<svg>...</svg>"
 *
 * @example
 * // Rich text object with code_block
 * extractCodeFromMarkdown({ content: [{ type: "code_block", content: [...] }] });
 * // "<svg>...</svg>"
 */
export const extractCodeFromMarkdown = (markdownField) => {
  if (!markdownField) return "";

  if (typeof markdownField === "string") {
    // If it's a plain string, extract code from ~~~ blocks
    const codeMatch = markdownField.match(/~~~[\s\S]*?\n([\s\S]*?)~~~/s);
    return codeMatch ? codeMatch[1].trim() : "";
  }

  if (markdownField.content) {
    // If it's a rich text object, find code_block nodes
    const findCodeBlock = (content) => {
      for (const node of content) {
        if (node.type === "code_block" && node.content) {
          return node.content.map((textNode) => textNode.text || "").join("");
        }
        if (node.content) {
          const result = findCodeBlock(node.content);
          if (result) return result;
        }
      }
      return "";
    };
    return findCodeBlock(markdownField.content);
  }

  return "";
};

// No relations defined for this site
export const RELATIONSHIP_FIELDS = [];

// export const RELATIONSHIP_FIELDS = [
//   "partners_list.team",
//   "special_alert.authors",
//   "services_list.services",
//   "inflation_update.authors",
//   "onpoint_feature_article.authors",
//   "organization_types_list.organization_types",
//   "organization_types_links.organization_types",
//   "team_list.team",
//   "careers_list.careers",
//   "books_list.books",
//   "book.authors",
//   "web_briefing.authors",
//   "featured_books_resources.books",
// ];
