/**
 * relationFields
 *
 * A manual map of Storyblok components and their relational fields.
 * This tells the Storyblok API which UUID fields should be auto-resolved
 * into full story objects when calling `resolve_relations`.
 *
 * Example:
 *   partners_list: ["team"]  → resolves `blok.team` UUIDs into staff entries
 *   case_study:    ["authors"] → resolves `blok.authors` UUIDs into author stories
 *
 * Extend this object with new components/fields as needed:
 *   e.g. "case_study": ["authors", "related_articles"],
 */
export const relationFields = {
  partners_list: ["team"],
  special_alert: ["authors"],
  services_list: ["services"],
  inflation_update: ["authors"],
  onpoint_feature_article: ["authors"],
  organization_types_list: ["organization_types"],
  organization_types_links: ["organization_types"],
  team_list: ["team"],
  careers_list: ["careers"],
  books_list: ["books"],
  book: ["authors"],
  web_briefing: ["authors"],
  featured_books_resources: ["books"],
};

/**
 * Build the `resolve_relations` value required by Storyblok’s API.
 *
 * Converts relationFields into a flat, comma-separated string like:
 *   "partners_list.team,special_alert.authors,inflation_update.authors"
 *
 * This ensures Storyblok auto-resolves all referenced relations in one go.
 */
export const buildResolveRelations = (relations = relationFields) => {
  return Object.entries(relations)
    .map(([component, fields]) =>
      fields.map((field) => `${component}.${field}`)
    )
    .flat()
    .join(",");
};
