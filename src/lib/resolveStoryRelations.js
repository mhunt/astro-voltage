// Static array of relations to resolve
import { RELATIONSHIP_FIELDS } from "./helpers";

/**
 * Resolve UUID relations in a story by fetching the referenced stories
 */
export async function resolveStoryRelations(story, sbApi) {
  if (!story?.content) return story;

  console.log("🔗 Resolving relations in story...");

  // Collect all UUIDs that need resolving
  const uuidsToFetch = new Set();
  const relationMap = {}; // Maps component.field to field names

  // Build relation map from our static array
  RELATIONSHIP_FIELDS.forEach((relation) => {
    const [component, field] = relation.split(".");
    if (!relationMap[component]) relationMap[component] = [];
    relationMap[component].push(field);
  });

  // Function to recursively find UUIDs in any object/array structure
  function findUUIDs(obj, currentComponent = null) {
    if (!obj || typeof obj !== "object") return;

    // If this is a block with a component, update current component
    if (obj.component) {
      currentComponent = obj.component;
    }

    // Check if we have relations to resolve for this component
    const componentRelations =
      currentComponent && relationMap[currentComponent]
        ? relationMap[currentComponent]
        : [];

    // If this is an array, process each item
    if (Array.isArray(obj)) {
      obj.forEach((item) => findUUIDs(item, currentComponent));
      return;
    }

    // Process object properties
    Object.keys(obj).forEach((key) => {
      const value = obj[key];

      // If this field should have relations resolved
      if (componentRelations.includes(key)) {
        if (Array.isArray(value)) {
          value.forEach((item) => {
            if (typeof item === "string" && item.match(/^[a-f0-9-]{36}$/)) {
              uuidsToFetch.add(item);
            }
          });
        } else if (
          typeof value === "string" &&
          value.match(/^[a-f0-9-]{36}$/)
        ) {
          uuidsToFetch.add(value);
        }
      }

      // Recursively search nested objects/arrays
      if (typeof value === "object" && value !== null) {
        findUUIDs(value, currentComponent);
      }
    });
  }

  // Start searching from the content
  findUUIDs(story.content);

  if (uuidsToFetch.size === 0) {
    console.log("✅ No UUIDs to resolve");
    return story;
  }

  console.log(
    `🔍 Found ${uuidsToFetch.size} UUIDs to resolve:`,
    Array.from(uuidsToFetch)
  );

  // Fetch all referenced stories
  try {
    const { data } = await sbApi.get("cdn/stories", {
      by_uuids: Array.from(uuidsToFetch).join(","),
      version: "draft",
    });

    const resolvedStories = data.stories;
    console.log(`✅ Fetched ${resolvedStories.length} resolved stories`);

    // Create lookup map by UUID
    const storyLookup = {};
    resolvedStories.forEach((resolvedStory) => {
      storyLookup[resolvedStory.uuid] = resolvedStory;
    });

    // Function to recursively replace UUIDs with resolved stories
    function replaceUUIDs(obj, currentComponent = null) {
      if (!obj || typeof obj !== "object") return obj;

      // Handle arrays
      if (Array.isArray(obj)) {
        return obj.map((item) => replaceUUIDs(item, currentComponent));
      }

      // Create new object for modifications
      const result = {};

      // Copy all properties first
      Object.keys(obj).forEach((key) => {
        result[key] = obj[key];
      });

      // If this is a block with a component, update current component
      if (result.component) {
        currentComponent = result.component;
      }

      // Check if we have relations to resolve for this component
      const componentRelations =
        currentComponent && relationMap[currentComponent]
          ? relationMap[currentComponent]
          : [];

      // Process each property
      Object.keys(result).forEach((key) => {
        const value = result[key];

        // If this field should have relations resolved
        if (componentRelations.includes(key)) {
          if (Array.isArray(value)) {
            result[key] = value.map((item) => {
              if (typeof item === "string" && storyLookup[item]) {
                console.log(
                  `🔄 Resolved ${key}[]:`,
                  storyLookup[item].name || item
                );
                return storyLookup[item];
              }
              return item;
            });
          } else if (typeof value === "string" && storyLookup[value]) {
            console.log(
              `🔄 Resolved ${key}:`,
              storyLookup[value].name || value
            );
            result[key] = storyLookup[value];
          }
        } else if (typeof value === "object" && value !== null) {
          // Recursively process nested objects/arrays
          result[key] = replaceUUIDs(value, currentComponent);
        }
      });

      return result;
    }

    // Create enhanced story with resolved relations
    const enhancedStory = {
      ...story,
      content: replaceUUIDs(story.content),
    };

    console.log("✅ Relations resolved in story");
    return enhancedStory;
  } catch (err) {
    console.error("❌ Failed to resolve relations:", err);
    return story; // Return original story if resolution fails
  }
}
