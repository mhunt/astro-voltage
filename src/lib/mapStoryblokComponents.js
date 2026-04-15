import path from "path";
import { globSync } from "glob";

// Absolute path to the folder containing all Storyblok component .astro files
const storyblokDir = path.resolve(process.cwd(), "src/storyblok");

/**
 * Convert a CamelCase or PascalCase string into snake_case.
 *
 * Examples:
 *   "CallToActionSection" -> "call_to_action_section"
 *   "TeamMembersItem"     -> "team_members_item"
 */
const camelToSlug = (str) =>
  str
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1_$2")
    .toLowerCase();

/**
 * Build the Storyblok components map dynamically by scanning the /src/storyblok directory.
 *
 * Storyblok requires a mapping object like:
 * {
 *   "call_to_action_section": "storyblok/CallToActionSection",
 *   "team_members_item": "storyblok/nested/TeamMembersItem",
 *   ...
 * }
 */
export const buildComponentsMap = () => {
  const files = globSync("**/*.astro", {
    cwd: storyblokDir,
    absolute: true,
    nodir: true,
  });

  const pairs = files.map((file) => {
    const relPath = path.relative(storyblokDir, file); // e.g. "nested/TeamMembersItem.astro"
    const base = path.basename(relPath, ".astro"); // "TeamMembersItem"
    const key = camelToSlug(base); // "team_members_item"

    // remove .astro and prepend "storyblok/"
    const importPath = `storyblok/${relPath.replace(/\.astro$/, "")}`;

    return [key, importPath];
  });

  return Object.fromEntries(pairs);
};
