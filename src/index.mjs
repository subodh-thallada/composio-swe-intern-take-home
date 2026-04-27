import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { Composio } from "@composio/core";

const TOOLKITS = ["github", "googlesuper"];
const OUTPUT_DIR = path.join(process.cwd(), "output");
const PRODUCER_VERBS = [
  "list",
  "get",
  "find",
  "search",
  "lookup",
  "retrieve",
  "read",
  "fetch",
  "view",
  "show",
  "query",
  "create",
  "insert",
  "open",
  "load",
];
const DESTRUCTIVE_VERBS = [
  "delete",
  "remove",
  "revoke",
  "clear",
  "trash",
  "destroy",
  "purge",
  "erase",
  "cancel",
  "dismiss",
  "archive",
];
const MUTATION_VERBS = [
  "create",
  "update",
  "edit",
  "modify",
  "patch",
  "replace",
  "set",
  "send",
  "reply",
  "move",
  "batch",
  "insert",
  "add",
];
const USER_INPUT_HINTS = [
  "body",
  "subject",
  "title",
  "text",
  "content",
  "description",
  "prompt",
  "summary",
  "color",
  "location",
  "timezone",
  "start",
  "end",
  "html",
  "markdown",
];
const STRUCTURED_RESOURCE_KEYS = new Set([
  "thread_id",
  "message_id",
  "email",
  "contact_id",
  "file_id",
  "folder_id",
  "document_id",
  "spreadsheet_id",
  "sheet_id",
  "presentation_id",
  "calendar_id",
  "event_id",
  "draft_id",
  "label_id",
  "comment_id",
  "issue_number",
  "issue_id",
  "pull_number",
  "pull_request_id",
  "repo",
  "owner",
  "branch",
  "commit_sha",
  "run_id",
  "job_id",
  "workflow_id",
  "gist_id",
  "release_id",
  "tag_name",
  "team_id",
  "organization",
  "username",
  "path",
  "url",
  "migration_id",
  "invitation_id",
  "page_token",
  "resource_name",
]);

const RESOURCE_PATTERNS = [
  { key: "thread_id", pattern: /\bthread(?:\s+|_)?id\b|\bthreadid\b/ },
  { key: "message_id", pattern: /\bmessage(?:\s+|_)?id\b|\bmessageid\b/ },
  { key: "email", pattern: /\bemail(?:\s+address(?:es)?)?\b/ },
  { key: "contact_id", pattern: /\bcontact(?:\s+|_)?id\b/ },
  { key: "file_id", pattern: /\bfile(?:\s+|_)?id\b/ },
  { key: "folder_id", pattern: /\bfolder(?:\s+|_)?id\b/ },
  { key: "document_id", pattern: /\bdocument(?:\s+|_)?id\b/ },
  { key: "spreadsheet_id", pattern: /\bspreadsheet(?:\s+|_)?id\b/ },
  { key: "sheet_id", pattern: /\bsheet(?:\s+|_)?id\b/ },
  { key: "presentation_id", pattern: /\bpresentation(?:\s+|_)?id\b/ },
  { key: "calendar_id", pattern: /\bcalendar(?:\s+|_)?id\b/ },
  { key: "event_id", pattern: /\bevent(?:\s+|_)?id\b/ },
  { key: "draft_id", pattern: /\bdraft(?:\s+|_)?id\b/ },
  { key: "label_id", pattern: /\blabel(?:\s+|_)?id\b/ },
  { key: "comment_id", pattern: /\bcomment(?:\s+|_)?id\b/ },
  { key: "issue_number", pattern: /\bissue(?:\s+|_)?number\b/ },
  { key: "issue_id", pattern: /\bissue(?:\s+|_)?id\b/ },
  { key: "pull_number", pattern: /\bpull(?:\s+request)?(?:\s+|_)?number\b|\bpr(?:\s+|_)?number\b/ },
  { key: "pull_request_id", pattern: /\bpull(?:\s+request)?(?:\s+|_)?id\b|\bpr(?:\s+|_)?id\b/ },
  { key: "repo", pattern: /\brepo(?:sitory)?\b/ },
  { key: "owner", pattern: /\bowner\b/ },
  { key: "branch", pattern: /\bbranch\b/ },
  { key: "commit_sha", pattern: /\bcommit(?:\s+|_)?sha\b|\bsha\b/ },
  { key: "run_id", pattern: /\brun(?:\s+|_)?id\b/ },
  { key: "job_id", pattern: /\bjob(?:\s+|_)?id\b/ },
  { key: "workflow_id", pattern: /\bworkflow(?:\s+|_)?id\b/ },
  { key: "gist_id", pattern: /\bgist(?:\s+|_)?id\b/ },
  { key: "release_id", pattern: /\brelease(?:\s+|_)?id\b/ },
  { key: "tag_name", pattern: /\btag(?:\s+|_)?name\b/ },
  { key: "team_id", pattern: /\bteam(?:\s+|_)?id\b/ },
  { key: "organization", pattern: /\borganization\b|\borg\b/ },
  { key: "username", pattern: /\busername\b|\blogin\b/ },
  { key: "path", pattern: /\bpath\b/ },
  { key: "url", pattern: /\burl\b|\blink\b/ },
  { key: "migration_id", pattern: /\bmigration(?:\s+|_)?id\b/ },
  { key: "invitation_id", pattern: /\binvitation(?:\s+|_)?id\b/ },
  { key: "page_token", pattern: /\bpage(?:\s+|_)?token\b|\bnextpagetoken\b/ },
  { key: "resource_name", pattern: /\bresource(?:\s+|_)?name\b/ },
];

const RESOURCE_ALIASES = {
  branch: ["branch"],
  calendar_id: ["calendar", "calendar id"],
  comment_id: ["comment", "comment id"],
  commit_sha: ["commit", "sha", "commit sha"],
  contact_id: ["contact", "contact id"],
  document_id: ["document", "doc", "document id"],
  draft_id: ["draft", "draft id"],
  email: ["email", "email address", "email addresses", "recipient email", "contact email"],
  event_id: ["event", "event id"],
  file_id: ["file", "file id", "drive file"],
  folder_id: ["folder", "folder id", "drive folder"],
  gist_id: ["gist", "gist id"],
  invitation_id: ["invitation", "repository invitation"],
  issue_id: ["issue", "issue id"],
  issue_number: ["issue", "issue number"],
  job_id: ["job", "job id"],
  label_id: ["label", "label id"],
  message_id: ["message", "message id", "gmail message"],
  migration_id: ["migration", "migration id"],
  organization: ["organization", "org"],
  owner: ["owner", "organization", "org", "username", "login"],
  page_token: ["page token", "next page token", "nextpagetoken"],
  path: ["path", "file path"],
  presentation_id: ["presentation", "slides", "presentation id"],
  pull_number: ["pull request", "pull", "pr", "pull number"],
  pull_request_id: ["pull request", "pull", "pr", "pull id"],
  release_id: ["release", "release id"],
  repo: ["repo", "repository"],
  resource_name: ["resource name", "person resource", "resourceName"],
  run_id: ["run", "workflow run", "run id"],
  sheet_id: ["sheet", "sheet id", "tab"],
  spreadsheet_id: ["spreadsheet", "sheet file", "spreadsheet id"],
  tag_name: ["tag", "tag name"],
  team_id: ["team", "team id"],
  thread_id: ["thread", "thread id", "gmail thread", "threadid"],
  url: ["url", "link", "web address"],
  username: ["username", "login", "user"],
  workflow_id: ["workflow", "workflow id"],
};

const ENTITY_TO_RESOURCES = [
  { pattern: /\bthreads?\b/, resources: ["thread_id"] },
  { pattern: /\bmessages?\b/, resources: ["message_id", "thread_id"] },
  { pattern: /\bcontacts?\b|\bpeople api\b/, resources: ["contact_id", "email", "resource_name"] },
  { pattern: /\bfiles?\b/, resources: ["file_id", "path", "url"] },
  { pattern: /\bfolders?\b/, resources: ["folder_id"] },
  { pattern: /\bdocuments?\b|\bdocs?\b/, resources: ["document_id", "url"] },
  { pattern: /\bspreadsheets?\b/, resources: ["spreadsheet_id", "url"] },
  { pattern: /\bsheets?\b/, resources: ["sheet_id"] },
  { pattern: /\bpresentations?\b|\bslides?\b/, resources: ["presentation_id", "url"] },
  { pattern: /\bcalendars?\b/, resources: ["calendar_id"] },
  { pattern: /\bevents?\b/, resources: ["event_id"] },
  { pattern: /\bdrafts?\b/, resources: ["draft_id"] },
  { pattern: /\blabels?\b/, resources: ["label_id"] },
  { pattern: /\bcomments?\b/, resources: ["comment_id"] },
  { pattern: /\bissues?\b/, resources: ["issue_number", "issue_id"] },
  { pattern: /\bpull requests?\b|\bpulls?\b|\bprs?\b/, resources: ["pull_number", "pull_request_id"] },
  { pattern: /\brepositories?\b|\brepos?\b/, resources: ["repo", "owner"] },
  { pattern: /\bbranches?\b|\brefs?\b/, resources: ["branch"] },
  { pattern: /\bcommits?\b/, resources: ["commit_sha"] },
  { pattern: /\bworkflow runs?\b|\bruns?\b/, resources: ["run_id"] },
  { pattern: /\bjobs?\b/, resources: ["job_id"] },
  { pattern: /\bworkflows?\b/, resources: ["workflow_id"] },
  { pattern: /\bgists?\b/, resources: ["gist_id"] },
  { pattern: /\breleases?\b/, resources: ["release_id", "tag_name"] },
  { pattern: /\btags?\b/, resources: ["tag_name"] },
  { pattern: /\bteams?\b/, resources: ["team_id"] },
  { pattern: /\borganizations?\b|\borgs?\b/, resources: ["organization"] },
  { pattern: /\busers?\b/, resources: ["username"] },
  { pattern: /\bpage token\b|\bnextpagetoken\b/, resources: ["page_token"] },
];

function parseEnvFile(text) {
  return Object.fromEntries(
    text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#"))
      .map((line) => {
        const separator = line.indexOf("=");
        if (separator === -1) {
          return [line, ""];
        }

        return [line.slice(0, separator), line.slice(separator + 1)];
      }),
  );
}

async function loadEnv() {
  try {
    const envText = await readFile(path.join(process.cwd(), ".env"), "utf8");
    const parsed = parseEnvFile(envText);
    for (const [key, value] of Object.entries(parsed)) {
      if (!(key in process.env)) {
        process.env[key] = value;
      }
    }
  } catch {
    // .env is optional if the shell already provided the variables.
  }
}

function normalizeText(value) {
  return String(value ?? "")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .toLowerCase()
    .trim();
}

function tokenize(value) {
  return normalizeText(value).split(/\s+/).filter(Boolean);
}

function titleFromKey(key) {
  return key
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function unique(values) {
  return [...new Set(values)];
}

function resourceKeyFromName(name) {
  return normalizeText(name).replace(/\s+/g, "_");
}

function bareToolSlug(slug) {
  const parts = String(slug ?? "").split("_");
  return parts.length > 1 ? parts.slice(1).join("_") : parts[0] ?? "";
}

function hasProducerVerb(text) {
  return PRODUCER_VERBS.some(
    (verb) => text.startsWith(`${verb} `) || text.includes(` ${verb} `),
  );
}

function inferToolActionProfile(tool) {
  const headlineText = normalizeText(
    [tool.slug, bareToolSlug(tool.slug), tool.name].join(" "),
  );
  const words = new Set(tokenize(headlineText));

  return {
    headlineText,
    isDestructive: DESTRUCTIVE_VERBS.some((verb) => words.has(verb)),
    isMutation: MUTATION_VERBS.some((verb) => words.has(verb)),
    isProducerLike:
      hasProducerVerb(headlineText) ||
      /\breturns?\b|\blists?\b|\bfetch(?:es)?\b|\bretriev(?:e|es)\b/.test(
        normalizeText(tool.description ?? ""),
      ),
  };
}

function canonicalizeResource(fieldName, fieldSchema = {}) {
  const primary = normalizeText(`${fieldName} ${fieldSchema.title ?? ""}`);
  const secondary = normalizeText(fieldSchema.description ?? "");

  if (
    ["recipient_email", "from_email", "cc", "bcc", "extra_recipients", "to"].includes(
      fieldName,
    )
  ) {
    return "email";
  }

  for (const { key, pattern } of RESOURCE_PATTERNS) {
    if (pattern.test(primary)) {
      return key;
    }
  }

  if (/(\bid\b|\bnumber\b)/.test(primary)) {
    return resourceKeyFromName(fieldName);
  }

  if (/^(id|identifier|number|resource|entity|item|target)$/.test(primary)) {
    for (const { key, pattern } of RESOURCE_PATTERNS) {
      if (pattern.test(`${primary} ${secondary}`)) {
        return key;
      }
    }
  }

  return resourceKeyFromName(fieldName);
}

function classifyDependency(resourceKey, fieldName, fieldSchema = {}) {
  const combined = normalizeText(
    `${resourceKey} ${fieldName} ${fieldSchema.title ?? ""} ${fieldSchema.description ?? ""}`,
  );
  const combinedTokens = new Set(tokenize(combined));

  if (STRUCTURED_RESOURCE_KEYS.has(resourceKey)) {
    return "tool_resolvable";
  }

  if (fieldSchema.enum?.length) {
    return "user_required";
  }

  if (fieldSchema.type === "boolean" && !combined.includes("id")) {
    return "user_required";
  }

  if (USER_INPUT_HINTS.some((hint) => combinedTokens.has(hint))) {
    return "user_required";
  }

  return "ambiguous";
}

function getResourceTerms(resourceKey, fieldName, fieldSchema = {}) {
  const aliases = RESOURCE_ALIASES[resourceKey] ?? [];
  return unique([
    ...aliases,
    ...tokenize(fieldName),
    ...tokenize(fieldSchema.title),
    ...tokenize(fieldSchema.description),
  ]).filter((term) => term.length > 1);
}

function extractQuotedPhrases(text) {
  return unique(
    [...String(text ?? "").matchAll(/['"`]([^'"`]{3,})['"`]/g)].map((match) =>
      normalizeText(match[1]),
    ),
  );
}

function extractConditionalGroups(tool) {
  const properties = tool.inputParameters?.properties ?? {};
  const propertyNames = Object.keys(properties);
  const explicitAliases = new Map([["to", "recipient_email"]]);
  const texts = [
    tool.description ?? "",
    ...propertyNames.map((name) => properties[name]?.description ?? ""),
  ];
  const groups = [];
  const seen = new Set();

  for (const text of texts) {
    const matches = [
      ...String(text).matchAll(/(?:requires?|need(?:s)?|practical validation requires)\s+at least one of\s+(.+?)\s+(?:must be provided|to be provided|before sending|before calling)?/gi),
      ...String(text).matchAll(/at least one of\s+(.+?)\s+must be provided/gi),
      ...String(text).matchAll(/at least one of\s+(.+?)(?=\s+and\s+at\s+least\s+one\s+of|[.;])/gi),
      ...String(text).matchAll(/either\s+(.+?)\s+must be provided/gi),
    ];

    for (const match of matches) {
      const clause = match[1];
      const fields = [];

      for (const fieldName of propertyNames) {
        const escaped = fieldName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const tokenPattern = new RegExp(`(^|[^a-z0-9_])${escaped}([^a-z0-9_]|$)`, "i");
        if (tokenPattern.test(clause)) {
          fields.push(fieldName);
        }
      }

      for (const [alias, target] of explicitAliases.entries()) {
        if (
          properties[target] &&
          new RegExp(`(^|[^a-z0-9_])${alias}([^a-z0-9_]|$)`, "i").test(clause)
        ) {
          fields.push(target);
        }
      }

      const uniqueFields = unique(fields).sort();
      if (uniqueFields.length < 2) {
        continue;
      }

      const signature = uniqueFields.join("|");
      if (seen.has(signature)) {
        continue;
      }

      seen.add(signature);
      groups.push({
        fields: uniqueFields,
        clause: clause.trim(),
      });
    }
  }

  return groups;
}

function flattenDependencyFields(tool) {
  const properties = tool.inputParameters?.properties ?? {};
  const required = new Set(tool.inputParameters?.required ?? []);
  const dependencies = new Map();

  for (const fieldName of required) {
    dependencies.set(fieldName, {
      fieldName,
      fieldSchema: properties[fieldName] ?? {},
      requiredMode: "required",
      evidence: ["schema.required"],
      groupFields: [],
    });
  }

  for (const group of extractConditionalGroups(tool)) {
    for (const fieldName of group.fields) {
      const existing = dependencies.get(fieldName);
      const payload = existing ?? {
        fieldName,
        fieldSchema: properties[fieldName] ?? {},
        requiredMode: "conditional_one_of",
        evidence: [],
        groupFields: group.fields,
      };

      payload.requiredMode = existing?.requiredMode === "required" ? "required" : "conditional_one_of";
      payload.groupFields = group.fields;
      payload.evidence = unique([
        ...payload.evidence,
        `description:${group.clause}`,
      ]);
      dependencies.set(fieldName, payload);
    }
  }

  for (const [fieldName, fieldSchema] of Object.entries(properties)) {
    const resourceKey = canonicalizeResource(fieldName, fieldSchema);
    const description = String(fieldSchema.description ?? "");
    const defaultValue = fieldSchema.default;
    const hasToolResolutionHint =
      /use\s+[A-Z][A-Z0-9_]+\s+to\s+(?:retrieve|get|find|list)/.test(description) ||
      /obtain(?:ed)?\s+from/i.test(description);
    const isStructuredDefault =
      STRUCTURED_RESOURCE_KEYS.has(resourceKey) &&
      defaultValue != null &&
      String(defaultValue).length > 0;
    const isMeaningfulContextualField =
      STRUCTURED_RESOURCE_KEYS.has(resourceKey) &&
      (hasToolResolutionHint || isStructuredDefault);

    if (!dependencies.has(fieldName) && isMeaningfulContextualField) {
      dependencies.set(fieldName, {
        fieldName,
        fieldSchema,
        requiredMode: isStructuredDefault ? "defaulted_optional" : "contextual_optional",
        evidence: [
          hasToolResolutionHint ? "description.tool_resolution_hint" : "schema.default_context",
        ],
        groupFields: [],
      });
    }
  }

  return [...dependencies.values()];
}

function extractToolMentions(text) {
  const mentions = new Set();
  const source = String(text ?? "");

  for (const match of source.matchAll(/\b[A-Z][A-Z0-9]+(?:_[A-Z0-9]+)+\b/g)) {
    mentions.add(normalizeText(match[0]));
    mentions.add(normalizeText(bareToolSlug(match[0])));
  }

  for (const match of source.matchAll(/[`'"]([A-Z][A-Z0-9]+(?:_[A-Z0-9]+)+)[`'"]/g)) {
    mentions.add(normalizeText(match[1]));
    mentions.add(normalizeText(bareToolSlug(match[1])));
  }

  return mentions;
}

function inferProducedResources(tool) {
  const actionProfile = inferToolActionProfile(tool);
  const { headlineText } = actionProfile;
  const fullText = normalizeText(
    [
      tool.slug,
      bareToolSlug(tool.slug),
      tool.name,
      tool.description,
      JSON.stringify(tool.outputParameters ?? {}),
    ].join(" "),
  );
  const resources = new Set();
  const producerLike = actionProfile.isProducerLike;

  for (const { key, pattern } of RESOURCE_PATTERNS) {
    if (
      new RegExp(`(?:returns?|produces?|retriev(?:e|es)|fetch(?:es)?|lists?|finds?)\\s+[^.]{0,80}${pattern.source}`, "i").test(
        `${tool.name}. ${tool.description ?? ""}`,
      ) ||
      new RegExp(`obtain(?:ed)? from[^.]{0,120}${pattern.source}`, "i").test(
        tool.description ?? "",
      )
    ) {
      resources.add(key);
    }
  }

  if (producerLike && !actionProfile.isDestructive) {
    for (const entity of ENTITY_TO_RESOURCES) {
      if (entity.pattern.test(headlineText)) {
        for (const resource of entity.resources) {
          resources.add(resource);
        }
      }
    }
  }

  if (/\bcontacts?\b/.test(headlineText)) {
    resources.add("email");
  }

  if (/\bnextpagetoken\b/.test(fullText)) {
    resources.add("page_token");
  }

  if (/\bresource name\b|\bresource_name\b/.test(fullText)) {
    resources.add("resource_name");
  }

  return resources;
}

function scoreProducerCandidate(tool, dependency, producerResources, actionProfile) {
  const text = normalizeText(
    `${tool.slug} ${bareToolSlug(tool.slug)} ${tool.name} ${tool.description ?? ""}`,
  );
  const resourceTerms = getResourceTerms(
    dependency.resourceKey,
    dependency.fieldName,
    dependency.fieldSchema,
  );
  const explicitPhrases = extractQuotedPhrases(
    `${dependency.fieldSchema.description ?? ""} ${dependency.descriptionEvidence ?? ""}`,
  );
  const mentionedTools = extractToolMentions(
    `${dependency.fieldSchema.description ?? ""} ${dependency.descriptionEvidence ?? ""}`,
  );
  let score = 0;
  const explicitlyMentioned =
    mentionedTools.has(normalizeText(tool.slug)) ||
    mentionedTools.has(normalizeText(bareToolSlug(tool.slug)));

  if (producerResources.has(dependency.resourceKey)) {
    score += 28;
  }

  if (explicitlyMentioned) {
    score += 30;
  }

  for (const term of resourceTerms) {
    if (term.length > 2 && text.includes(normalizeText(term))) {
      score += 3;
    }
  }

  for (const phrase of explicitPhrases) {
    if (phrase && text.includes(phrase)) {
      score += 8;
    }
  }

  if (actionProfile.isProducerLike) {
    score += 4;
  }

  if (actionProfile.isDestructive) {
    score -= 30;
  } else if (actionProfile.isMutation && !producerResources.has(dependency.resourceKey)) {
    score -= 8;
  }

  if (tool.isDeprecated) {
    score -= 4;
  }

  return {
    score,
    explicitlyMentioned,
  };
}

function topProducerCandidates(currentTool, allTools, dependency, producerIndex) {
  const sameToolkit = allTools.filter(
    (tool) =>
      tool.toolkit?.slug === currentTool.toolkit?.slug && tool.slug !== currentTool.slug,
  );

  return sameToolkit
    .map((tool) => {
      const producerResources = producerIndex.get(tool.slug) ?? new Set();
      const actionProfile = inferToolActionProfile(tool);
      const { score, explicitlyMentioned } = scoreProducerCandidate(
        tool,
        dependency,
        producerResources,
        actionProfile,
      );
      return {
        tool,
        score,
        explicitlyMentioned,
        actionProfile,
        producerResources,
      };
    })
    .filter(({ score, producerResources, explicitlyMentioned, actionProfile }) =>
      !actionProfile.isDestructive &&
      (
        producerResources.has(dependency.resourceKey) ||
        (explicitlyMentioned && actionProfile.isProducerLike)
      ) &&
      score >= 22,
    )
    .sort((a, b) => b.score - a.score || a.tool.slug.localeCompare(b.tool.slug))
    .slice(0, 5)
    .map(({ tool, score }) => ({
      slug: tool.slug,
      name: tool.name,
      score,
    }));
}

function summarizeTool(tool, allTools, producerIndex) {
  const rawDependencies = flattenDependencyFields(tool);
  const dependencies = rawDependencies.map((dependency) => {
    const resourceKey = canonicalizeResource(
      dependency.fieldName,
      dependency.fieldSchema,
    );
    const initialType = classifyDependency(
      resourceKey,
      dependency.fieldName,
      dependency.fieldSchema,
    );
    const normalizedDependency = {
      ...dependency,
      resourceKey,
      resourceLabel: titleFromKey(resourceKey),
      title: dependency.fieldSchema.title ?? titleFromKey(dependency.fieldName),
      description: dependency.fieldSchema.description ?? "",
      descriptionEvidence: dependency.evidence.join(" "),
    };
    const producers =
      initialType === "user_required"
        ? []
        : topProducerCandidates(tool, allTools, normalizedDependency, producerIndex);

    return {
      fieldName: dependency.fieldName,
      title: normalizedDependency.title,
      resourceKey,
      resourceLabel: normalizedDependency.resourceLabel,
      dependencyType:
        producers.length > 0 && initialType === "ambiguous"
          ? "tool_resolvable"
          : initialType,
      description: normalizedDependency.description,
      requiredMode: dependency.requiredMode,
      groupFields: dependency.groupFields,
      evidence: dependency.evidence,
      producers,
    };
  });

  return {
    slug: tool.slug,
    name: tool.name,
    description: tool.description ?? "",
    toolkit: tool.toolkit?.slug ?? "unknown",
    version: tool.version ?? null,
    scopes: tool.scopes ?? [],
    requiredInputCount: rawDependencies.length,
    producedResources: [...(producerIndex.get(tool.slug) ?? new Set())].sort(),
    dependencies,
  };
}

function dedupeEdges(edges) {
  const uniqueEdges = new Map();

  for (const edge of edges) {
    const signature = JSON.stringify([
      edge.from,
      edge.to,
      edge.kind,
      edge.fieldName ?? "",
      edge.dependencyType ?? "",
      edge.score ?? "",
    ]);
    if (!uniqueEdges.has(signature)) {
      uniqueEdges.set(signature, edge);
    }
  }

  return [...uniqueEdges.values()];
}

function buildGraph(toolSummaries, toolkitMeta) {
  const nodes = [];
  const requireEdgeMap = new Map();
  const producerEdgeMap = new Map();
  const resourceStats = new Map();

  for (const tool of toolSummaries) {
    nodes.push({
      id: `tool:${tool.slug}`,
      label: tool.name,
      kind: "tool",
      toolkit: tool.toolkit,
      slug: tool.slug,
    });

    for (const dependency of tool.dependencies) {
      const resourceId = `resource:${tool.toolkit}:${dependency.resourceKey}`;
      if (!resourceStats.has(resourceId)) {
        resourceStats.set(resourceId, {
          id: resourceId,
          label: dependency.resourceLabel,
          kind: "resource",
          toolkit: tool.toolkit,
          resourceKey: dependency.resourceKey,
          dependentTools: 0,
          producerCount: 0,
        });
      }

      const resourceNode = resourceStats.get(resourceId);
      resourceNode.dependentTools += 1;
      resourceNode.producerCount += dependency.producers.length;

      const requireEdgeKey = `${resourceId}|tool:${tool.slug}`;
      const existingRequireEdge = requireEdgeMap.get(requireEdgeKey);
      if (!existingRequireEdge) {
        requireEdgeMap.set(requireEdgeKey, {
          from: resourceId,
          to: `tool:${tool.slug}`,
          kind: "requires",
          dependencyType: dependency.dependencyType,
          fieldNames: [dependency.fieldName],
          requiredModes: [dependency.requiredMode],
        });
      } else {
        existingRequireEdge.fieldNames = unique([
          ...existingRequireEdge.fieldNames,
          dependency.fieldName,
        ]);
        existingRequireEdge.requiredModes = unique([
          ...existingRequireEdge.requiredModes,
          dependency.requiredMode,
        ]);
        if (
          existingRequireEdge.dependencyType !== "tool_resolvable" &&
          dependency.dependencyType === "tool_resolvable"
        ) {
          existingRequireEdge.dependencyType = dependency.dependencyType;
        }
      }

      for (const producer of dependency.producers) {
        const producerEdgeKey = `tool:${producer.slug}|${resourceId}`;
        const existingProducerEdge = producerEdgeMap.get(producerEdgeKey);
        if (!existingProducerEdge) {
          producerEdgeMap.set(producerEdgeKey, {
            from: `tool:${producer.slug}`,
            to: resourceId,
            kind: "produces_candidate",
            score: producer.score,
          });
        } else if (producer.score > existingProducerEdge.score) {
          existingProducerEdge.score = producer.score;
        }
      }
    }
  }

  const resources = [...resourceStats.values()].sort((a, b) =>
    a.id.localeCompare(b.id),
  );
  nodes.push(...resources);

  const edges = [
    ...requireEdgeMap.values(),
    ...producerEdgeMap.values(),
  ];
  const dedupedEdges = dedupeEdges(edges);
  const summary = Object.fromEntries(
    TOOLKITS.map((toolkit) => {
      const toolkitTools = toolSummaries.filter((tool) => tool.toolkit === toolkit);
      const toolkitToolIds = new Set(toolkitTools.map((tool) => `tool:${tool.slug}`));
      const toolkitEdges = dedupedEdges.filter(
        (edge) =>
          edge.from.startsWith(`resource:${toolkit}:`) ||
          edge.to.startsWith(`resource:${toolkit}:`) ||
          toolkitToolIds.has(edge.from) ||
          toolkitToolIds.has(edge.to),
      );

      const dependencyCounts = {
        user_required: 0,
        tool_resolvable: 0,
        ambiguous: 0,
      };

      for (const tool of toolkitTools) {
        for (const dependency of tool.dependencies) {
          dependencyCounts[dependency.dependencyType] += 1;
        }
      }

      return [
        toolkit,
        {
          version: toolkitMeta[toolkit]?.version ?? null,
          toolCount: toolkitTools.length,
          resourceCount: resources.filter((resource) => resource.toolkit === toolkit).length,
          dependencyCounts,
          graphEdgeCount: toolkitEdges.length,
          catalogToolCount: toolkitMeta[toolkit]?.catalogToolCount ?? null,
          toolCountDelta:
            toolkitMeta[toolkit]?.catalogToolCount == null
              ? null
              : toolkitTools.length - toolkitMeta[toolkit].catalogToolCount,
        },
      ];
    }),
  );

  return {
    generatedAt: new Date().toISOString(),
    toolkitMeta,
    summary,
    tools: toolSummaries,
    nodes,
    edges: dedupedEdges,
  };
}

function buildMarkdownSummary(graph) {
  const totalUniqueEdges = graph.edges.length;
  const totalNodes = graph.nodes.length;
  const lines = [
    "# Dependency Graph Summary",
    "",
    `Generated at: ${graph.generatedAt}`,
    `Nodes: ${totalNodes}`,
    `Unique edges: ${totalUniqueEdges}`,
    "",
  ];

  for (const toolkit of TOOLKITS) {
    const data = graph.summary[toolkit];
    lines.push(`## ${toolkit}`);
    lines.push(`- Version: ${data.version ?? "unknown"}`);
    lines.push(`- Loaded tools: ${data.toolCount}`);
    if (data.catalogToolCount != null) {
      lines.push(`- Catalog tool count reported by toolkit metadata: ${data.catalogToolCount}`);
      lines.push(
        `- Delta between fetched raw tools and catalog metadata: ${data.toolCountDelta}`,
      );
    }
    lines.push(`- Resource nodes: ${data.resourceCount}`);
    lines.push(`- Unique graph edges: ${data.graphEdgeCount}`);
    lines.push(`- User-required dependencies: ${data.dependencyCounts.user_required}`);
    lines.push(`- Tool-resolvable dependencies: ${data.dependencyCounts.tool_resolvable}`);
    lines.push(`- Ambiguous dependencies: ${data.dependencyCounts.ambiguous}`);
    lines.push("");
  }

  lines.push("## Notes");
  lines.push(
    "- Dependencies include both schema-required inputs and conditional one-of requirements stated in descriptions.",
  );
  lines.push(
    "- Producer inference uses schema text plus semantic tool/entity heuristics, then deduplicates graph edges before reporting counts.",
  );
  lines.push(
    "- Catalog counts and fetched raw-tool counts are shown separately because the Composio metadata count does not match the raw tool dump size for these toolkits.",
  );
  lines.push(
    "- The HTML report now includes a full-toolkit deterministic graph layout that avoids browser-side force-simulation freezes.",
  );

  return `${lines.join("\n")}\n`;
}

function buildHtmlReport(graph) {
  const embedded = JSON.stringify(graph);
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Composio Dependency Graph</title>
  <style>
    :root {
      --bg: #f5f1ea;
      --panel: #fffdf9;
      --ink: #181513;
      --muted: #6b625b;
      --line: #181513;
      --soft-line: #d8d0c7;
      --tool-fill: #181513;
      --tool-text: #fff9f0;
      --resource-fill: #f2c14e;
      --resource-text: #181513;
      --link: #5d544c;
      --user-fill: #ffffff;
      --shadow: 8px 8px 0 #181513;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "IBM Plex Sans", "Segoe UI", system-ui, sans-serif;
      color: var(--ink);
      background:
        radial-gradient(circle at top left, rgba(242,193,78,0.25), transparent 30%),
        linear-gradient(180deg, rgba(24,21,19,0.05), transparent 220px),
        var(--bg);
    }
    header {
      padding: 28px 28px 18px;
    }
    h1 {
      margin: 0 0 8px;
      font-size: clamp(34px, 5vw, 64px);
      line-height: 0.95;
      letter-spacing: -0.04em;
      max-width: 820px;
    }
    p {
      margin: 0;
      color: var(--muted);
      max-width: 860px;
      font-size: 18px;
      line-height: 1.45;
    }
    main {
      padding: 0 20px 20px;
      display: grid;
      grid-template-columns: 320px minmax(0, 1fr);
      gap: 18px;
      align-items: start;
    }
    .panel {
      background: var(--panel);
      border: 2px solid var(--line);
      box-shadow: var(--shadow);
    }
    .sidebar {
      padding: 18px;
      position: sticky;
      top: 16px;
      height: calc(100vh - 32px);
      overflow: auto;
    }
    .content {
      padding: 18px;
    }
    .stats {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      margin: 0 0 18px;
    }
    .stat {
      padding: 16px;
      background: white;
      border: 2px solid var(--line);
    }
    .stat strong {
      display: block;
      font-size: 28px;
      margin-bottom: 2px;
    }
    label, select, input {
      display: block;
      width: 100%;
    }
    label {
      font-size: 13px;
      font-weight: 700;
      margin-bottom: 6px;
      color: var(--muted);
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }
    select, input {
      border: 2px solid var(--line);
      background: white;
      padding: 10px 12px;
      margin-bottom: 14px;
      font: inherit;
      color: var(--ink);
    }
    .tool-list {
      display: grid;
      gap: 8px;
      max-height: calc(100vh - 280px);
      overflow: auto;
      padding-right: 4px;
    }
    .tool-button {
      width: 100%;
      text-align: left;
      border: 2px solid var(--line);
      padding: 12px;
      background: #fff;
      cursor: pointer;
      transition: transform 120ms ease, background 120ms ease;
    }
    .tool-button:hover {
      transform: translate(-2px, -2px);
    }
    .tool-button.active {
      background: var(--tool-fill);
      color: var(--tool-text);
      box-shadow: 4px 4px 0 #181513;
    }
    .tool-button small {
      display: block;
      color: var(--muted);
      margin-top: 4px;
    }
    .tool-button.active small {
      color: rgba(255,249,240,0.75);
    }
    .badge {
      display: inline-flex;
      align-items: center;
      padding: 6px 10px;
      font-size: 12px;
      font-weight: 700;
      margin-right: 8px;
      border: 2px solid var(--line);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      background: white;
    }
    .badge.tool_resolvable { background: var(--tool-fill); color: var(--tool-text); }
    .badge.ambiguous { background: #d9d2ca; }
    .section {
      margin-top: 18px;
      border: 2px solid var(--line);
      background: white;
      padding: 16px;
    }
    .section h2, .section h3 {
      margin: 0 0 10px;
    }
    .section p {
      font-size: 15px;
      max-width: none;
    }
    .network-shell {
      border: 2px solid var(--line);
      background: #fbf8f2;
      overflow: auto;
      max-height: 760px;
    }
    .network-toolbar {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
      padding: 12px;
      border-bottom: 2px solid var(--line);
      background: #fff7de;
      align-items: center;
    }
    .network-toolbar label {
      margin: 0;
    }
    .network-toolbar input[type="range"] {
      margin: 0;
      width: 180px;
    }
    .legend {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
      color: var(--muted);
      font-size: 13px;
    }
    .legend span::before {
      content: "";
      display: inline-block;
      width: 12px;
      height: 12px;
      margin-right: 6px;
      vertical-align: -1px;
      border: 2px solid var(--line);
      background: white;
    }
    .legend .tool::before { background: var(--tool-fill); }
    .legend .resource::before { background: var(--resource-fill); }
    .legend .selected::before { background: #d44d36; }
    #networkMeta {
      padding: 10px 12px 0;
      color: var(--muted);
      font-size: 14px;
    }
    #graphCanvas {
      min-width: 100%;
      height: auto;
      display: block;
    }
    .dependency-grid {
      display: grid;
      gap: 16px;
      margin-top: 18px;
    }
    .dependency-card {
      border: 2px solid var(--line);
      padding: 16px;
      background: white;
    }
    .dependency-card h3 {
      margin: 0 0 8px;
      font-size: 18px;
    }
    .producer-list {
      display: grid;
      gap: 8px;
      margin-top: 10px;
    }
    .producer {
      padding: 12px;
      background: #f6f1ea;
      border: 2px solid var(--line);
    }
    .muted {
      color: var(--muted);
    }
    .tool-meta {
      margin-top: 10px;
      font-size: 14px;
      color: var(--muted);
      word-break: break-word;
    }
    .resource-chip {
      display: inline-block;
      padding: 6px 9px;
      margin: 6px 6px 0 0;
      border: 2px solid var(--line);
      background: #fff7de;
      font-size: 12px;
      font-weight: 700;
    }
    @media (max-width: 1100px) {
      main {
        grid-template-columns: 1fr;
      }
      .sidebar {
        position: static;
        height: auto;
      }
      .tool-list {
        max-height: 340px;
      }
      .stats {
        grid-template-columns: repeat(2, 1fr);
      }
    }
    @media (max-width: 780px) {
      header {
        padding: 22px 18px 14px;
      }
      main {
        padding: 0 12px 16px;
      }
      p {
        font-size: 16px;
      }
      .content {
        padding: 14px;
      }
      .stats {
        grid-template-columns: 1fr;
      }
      #graphCanvas {
        min-width: 920px;
      }
    }
  </style>
</head>
<body>
  <header>
    <h1>Composio Tool Dependency Graph</h1>
    <p>Explore the toolkit as a network first, then drill into each tool. The graph below is a real nodes-and-edges view of inferred producer resources feeding tool inputs, with duplicates removed from the underlying data.</p>
  </header>
  <main>
    <aside class="panel sidebar">
      <label for="toolkit">Toolkit</label>
      <select id="toolkit"></select>
      <label for="search">Search tools</label>
      <input id="search" type="search" placeholder="Start typing a tool name or slug" />
      <div id="toolList" class="tool-list"></div>
    </aside>
    <section class="panel content">
      <div class="stats" id="stats"></div>
      <section class="section">
        <h2>Toolkit Network</h2>
        <p>The full toolkit graph is rendered in one deterministic pass so large toolkits stay usable. Selecting a tool highlights its neighborhood without rerunning an expensive force simulation.</p>
        <div class="network-shell">
          <div class="network-toolbar">
            <div>
              <label for="density">Vertical spacing</label>
              <input id="density" type="range" min="14" max="30" value="20" />
            </div>
            <div class="legend">
              <span class="tool">tool node</span>
              <span class="resource">resource node</span>
              <span class="selected">selected tool</span>
            </div>
          </div>
          <div id="networkMeta"></div>
          <svg id="graphCanvas" preserveAspectRatio="xMinYMin meet"></svg>
        </div>
      </section>
      <div id="toolDetail"></div>
    </section>
  </main>
  <script>
    const graph = ${embedded};
    const toolkitSelect = document.getElementById("toolkit");
    const searchInput = document.getElementById("search");
    const densityInput = document.getElementById("density");
    const toolList = document.getElementById("toolList");
    const toolDetail = document.getElementById("toolDetail");
    const stats = document.getElementById("stats");
    const graphCanvas = document.getElementById("graphCanvas");
    const networkMeta = document.getElementById("networkMeta");

    const toolkits = Object.keys(graph.summary);
    let activeToolkit = toolkits[0];
    let activeToolSlug = null;

    function escapeHtml(value) {
      return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
    }

    function matchingTools() {
      const search = searchInput.value.trim().toLowerCase();
      return graph.tools
        .filter((tool) => tool.toolkit === activeToolkit)
        .filter((tool) => {
          if (!search) return true;
          return [tool.slug, tool.name, tool.description].join(" ").toLowerCase().includes(search);
        })
        .sort((a, b) => a.name.localeCompare(b.name));
    }

    function renderStats() {
      const summary = graph.summary[activeToolkit];
      stats.innerHTML = [
        ["Tools", summary.toolCount],
        ["Resources", summary.resourceCount],
        ["Unique edges", summary.graphEdgeCount],
        ["Tool-resolvable", summary.dependencyCounts.tool_resolvable],
      ].map(([label, value]) => \`<div class="stat"><strong>\${value}</strong><span>\${label}</span></div>\`).join("");
    }

    function renderToolList() {
      const tools = matchingTools();
      if (!activeToolSlug || !tools.some((tool) => tool.slug === activeToolSlug)) {
        activeToolSlug = tools[0]?.slug ?? null;
      }

      toolList.innerHTML = tools.map((tool) => \`
        <button class="tool-button \${tool.slug === activeToolSlug ? "active" : ""}" data-slug="\${tool.slug}">
          <strong>\${escapeHtml(tool.name)}</strong>
          <small>\${escapeHtml(tool.slug)}</small>
        </button>
      \`).join("");

      toolList.querySelectorAll("button").forEach((button) => {
        button.addEventListener("click", () => {
          activeToolSlug = button.dataset.slug;
          renderToolList();
          renderToolDetail();
          renderNetwork();
        });
      });
    }

    function buildToolkitGraph() {
      const toolkitTools = graph.tools.filter((tool) => tool.toolkit === activeToolkit);
      const toolkitNodeIds = new Set(toolkitTools.map((tool) => \`tool:\${tool.slug}\`));
      const toolkitEdges = graph.edges.filter((edge) => {
        const fromToolkit = edge.from.startsWith(\`resource:\${activeToolkit}:\`) || toolkitNodeIds.has(edge.from);
        const toToolkit = edge.to.startsWith(\`resource:\${activeToolkit}:\`) || toolkitNodeIds.has(edge.to);
        return fromToolkit && toToolkit;
      });
      const nodeIds = new Set();
      toolkitEdges.forEach((edge) => {
        nodeIds.add(edge.from);
        nodeIds.add(edge.to);
      });
      const nodes = graph.nodes.filter((node) => nodeIds.has(node.id));
      return { nodes, edges: toolkitEdges };
    }

    function computeLayout(nodes, edges) {
      const spacing = Number(densityInput.value);
      const leftX = 260;
      const rightX = 1120;
      const degree = new Map();
      const neighborMap = new Map();

      const register = (id, neighbor) => {
        degree.set(id, (degree.get(id) ?? 0) + 1);
        if (!neighborMap.has(id)) neighborMap.set(id, new Set());
        neighborMap.get(id).add(neighbor);
      };

      for (const edge of edges) {
        register(edge.from, edge.to);
        register(edge.to, edge.from);
      }

      const resources = nodes
        .filter((node) => node.kind === "resource")
        .sort((a, b) => (degree.get(b.id) ?? 0) - (degree.get(a.id) ?? 0) || a.label.localeCompare(b.label));

      const resourceOrder = new Map(resources.map((node, index) => [node.id, index]));
      const tools = nodes
        .filter((node) => node.kind === "tool")
        .sort((a, b) => {
          const aNeighbors = [...(neighborMap.get(a.id) ?? [])].map((id) => resourceOrder.get(id)).filter(Number.isFinite);
          const bNeighbors = [...(neighborMap.get(b.id) ?? [])].map((id) => resourceOrder.get(id)).filter(Number.isFinite);
          const aAvg = aNeighbors.length ? aNeighbors.reduce((sum, value) => sum + value, 0) / aNeighbors.length : Number.MAX_SAFE_INTEGER;
          const bAvg = bNeighbors.length ? bNeighbors.reduce((sum, value) => sum + value, 0) / bNeighbors.length : Number.MAX_SAFE_INTEGER;
          return aAvg - bAvg || (degree.get(b.id) ?? 0) - (degree.get(a.id) ?? 0) || a.label.localeCompare(b.label);
        });

      const width = 1480;
      const rowCount = Math.max(resources.length, tools.length);
      const height = Math.max(760, rowCount * spacing + 140);
      const points = new Map();

      resources.forEach((node, index) => {
        points.set(node.id, {
          ...node,
          x: leftX,
          y: 80 + index * spacing,
        });
      });

      tools.forEach((node, index) => {
        points.set(node.id, {
          ...node,
          x: rightX,
          y: 80 + index * spacing,
        });
      });

      return { points, width, height };
    }

    function renderNetwork() {
      const { nodes, edges } = buildToolkitGraph();
      const { points: layout, width, height } = computeLayout(nodes, edges);
      graphCanvas.setAttribute("viewBox", \`0 0 \${width} \${height}\`);
      graphCanvas.setAttribute("width", String(width));
      graphCanvas.setAttribute("height", String(height));
      networkMeta.textContent = \`\${nodes.length} nodes · \${edges.length} edges shown for \${activeToolkit} · full toolkit view\`;
      const focusIds = new Set();
      if (activeToolSlug) {
        const activeToolId = \`tool:\${activeToolSlug}\`;
        focusIds.add(activeToolId);
        edges.forEach((edge) => {
          if (edge.from === activeToolId || edge.to === activeToolId) {
            focusIds.add(edge.from);
            focusIds.add(edge.to);
          }
        });
      }
      const search = searchInput.value.trim().toLowerCase();
      if (search) {
        nodes.forEach((node) => {
          if (node.label.toLowerCase().includes(search) || String(node.slug ?? "").toLowerCase().includes(search)) {
            focusIds.add(node.id);
          }
        });
      }

      const edgeMarkup = edges.map((edge) => {
        const from = layout.get(edge.from);
        const to = layout.get(edge.to);
        if (!from || !to) return "";
        const focused = focusIds.size === 0 || focusIds.has(edge.from) || focusIds.has(edge.to);
        const stroke = edge.kind === "requires" ? "#8b8178" : "#c69214";
        return \`<line x1="\${from.x}" y1="\${from.y}" x2="\${to.x}" y2="\${to.y}" stroke="\${stroke}" stroke-width="\${focused ? 1.8 : 1.1}" opacity="\${focused ? 0.9 : 0.24}" />\`;
      }).join("");

      const nodeMarkup = nodes.map((node) => {
        const point = layout.get(node.id);
        const selected = node.id === \`tool:\${activeToolSlug}\`;
        const focused = focusIds.size === 0 || focusIds.has(node.id);
        const fill = selected ? "#d44d36" : node.kind === "tool" ? "#181513" : "#f2c14e";
        const textFill = node.kind === "tool" || selected ? "#fff9f0" : "#181513";
        const radius = selected ? 10 : node.kind === "tool" ? 7 : 5;
        const label = escapeHtml(node.label);
        const anchor = point.x < width / 2 ? "end" : "start";
        const textX = anchor === "start" ? point.x + radius + 8 : point.x - radius - 8;
        return \`
          <g opacity="\${focused ? 1 : 0.28}">
            <title>\${label}</title>
            <circle cx="\${point.x}" cy="\${point.y}" r="\${radius}" fill="\${fill}" stroke="#181513" stroke-width="2"></circle>
            <text x="\${textX}" y="\${point.y + 4}" text-anchor="\${anchor}" font-size="11" font-family="IBM Plex Sans, Segoe UI, sans-serif" fill="\${textFill}">\${label}</text>
          </g>
        \`;
      }).join("");

      graphCanvas.innerHTML = \`<rect x="0" y="0" width="\${width}" height="\${height}" fill="#fbf8f2"></rect>\${edgeMarkup}\${nodeMarkup}\`;
    }

    function renderToolDetail() {
      const tool = graph.tools.find((entry) => entry.slug === activeToolSlug);
      if (!tool) {
        toolDetail.innerHTML = "<p class=\\"muted\\">No tool selected.</p>";
        return;
      }

      const dependencies = tool.dependencies.map((dependency) => \`
        <article class="dependency-card">
          <h3>\${escapeHtml(dependency.resourceLabel)}</h3>
          <span class="badge \${dependency.dependencyType}">\${escapeHtml(dependency.dependencyType.replaceAll("_", " "))}</span>
          <span class="muted">Field: \${escapeHtml(dependency.fieldName)} · \${escapeHtml(dependency.requiredMode.replaceAll("_", " "))}</span>
          <p>\${escapeHtml(dependency.description || "No field description provided by the toolkit schema.")}</p>
          \${dependency.groupFields?.length ? \`<p class="muted">Conditional group: \${escapeHtml(dependency.groupFields.join(", "))}</p>\` : ""}
          <div class="producer-list">
            \${dependency.producers.length
              ? dependency.producers.map((producer) => \`<div class="producer"><strong>\${escapeHtml(producer.name)}</strong><br /><span class="muted">\${escapeHtml(producer.slug)} · score \${producer.score}</span></div>\`).join("")
              : '<div class="producer"><span class="muted">No strong in-toolkit producer was inferred for this input.</span></div>'}
          </div>
        </article>
      \`).join("");

      const producedResources = tool.producedResources.length
        ? tool.producedResources.map((resource) => \`<span class="resource-chip">\${escapeHtml(resource)}</span>\`).join("")
        : '<span class="muted">No strong produced resources inferred.</span>';

      toolDetail.innerHTML = \`
        <section class="section">
          <h2>\${escapeHtml(tool.name)}</h2>
          <p>\${escapeHtml(tool.description)}</p>
          <div class="tool-meta">\${escapeHtml(tool.slug)} · version \${escapeHtml(tool.version || "unknown")} · dependencies \${tool.requiredInputCount}</div>
          <div class="tool-meta">Produced resources: \${producedResources}</div>
          <div class="dependency-grid">\${dependencies || '<p class="muted">This tool has no inferred dependencies.</p>'}</div>
        </section>
      \`;
    }

    toolkitSelect.innerHTML = toolkits
      .map((toolkit) => \`<option value="\${toolkit}">\${toolkit}</option>\`)
      .join("");
    toolkitSelect.value = activeToolkit;
    toolkitSelect.addEventListener("change", () => {
      activeToolkit = toolkitSelect.value;
      renderStats();
      renderToolList();
      renderToolDetail();
      renderNetwork();
    });
    searchInput.addEventListener("input", () => {
      renderToolList();
      renderToolDetail();
      renderNetwork();
    });
    densityInput.addEventListener("input", renderNetwork);

    renderStats();
    renderToolList();
    renderToolDetail();
    renderNetwork();
  </script>
</body>
</html>`;
}

async function fileExists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function readJson(filePath) {
  return JSON.parse(await readFile(filePath, "utf8"));
}

async function fetchToolkitMeta(apiKey) {
  const composio = new Composio({
    apiKey,
    toolkitVersions: "latest",
    allowTracking: false,
  });

  const toolkitMeta = {};
  for (const toolkitSlug of TOOLKITS) {
    const toolkit = await composio.toolkits.get(toolkitSlug);
    toolkitMeta[toolkitSlug] = {
      name: toolkit.name,
      version: toolkit.meta?.availableVersions?.[0] ?? "latest",
      availableVersions: toolkit.meta?.availableVersions ?? [],
      catalogToolCount: toolkit.meta?.toolsCount ?? null,
      description: toolkit.meta?.description ?? "",
      source: "api",
    };
  }

  return toolkitMeta;
}

async function fetchAllTools(apiKey, toolkitMeta) {
  const composio = new Composio({
    apiKey,
    toolkitVersions: Object.fromEntries(
      Object.entries(toolkitMeta).map(([slug, meta]) => [slug, meta.version]),
    ),
    allowTracking: false,
  });

  const toolGroups = {};
  for (const toolkitSlug of TOOLKITS) {
    const tools = await composio.tools.getRawComposioTools({
      toolkits: [toolkitSlug],
      limit: 1000,
    });

    toolGroups[toolkitSlug] = tools;
  }

  return toolGroups;
}

async function loadExistingToolkitMeta() {
  const graphPath = path.join(OUTPUT_DIR, "graph.json");
  if (!(await fileExists(graphPath))) {
    return {};
  }

  try {
    const graph = await readJson(graphPath);
    return graph.toolkitMeta ?? {};
  } catch {
    return {};
  }
}

async function loadOrFetchSourceData() {
  const localToolGroups = {};
  let localComplete = true;
  for (const toolkitSlug of TOOLKITS) {
    const filePath = path.join(OUTPUT_DIR, `${toolkitSlug}_tools.json`);
    if (await fileExists(filePath)) {
      localToolGroups[toolkitSlug] = await readJson(filePath);
    } else {
      localComplete = false;
    }
  }

  if (localComplete) {
    const existingMeta = await loadExistingToolkitMeta();
    const toolkitMeta = Object.fromEntries(
      TOOLKITS.map((toolkitSlug) => {
        const tools = localToolGroups[toolkitSlug] ?? [];
        const version =
          tools.find((tool) => tool.version)?.version ??
          existingMeta[toolkitSlug]?.version ??
          null;
        return [
          toolkitSlug,
          {
            name: existingMeta[toolkitSlug]?.name ?? toolkitSlug,
            version,
            availableVersions: existingMeta[toolkitSlug]?.availableVersions ?? (version ? [version] : []),
            catalogToolCount: existingMeta[toolkitSlug]?.catalogToolCount ?? existingMeta[toolkitSlug]?.toolsCount ?? null,
            description: existingMeta[toolkitSlug]?.description ?? "",
            source: "local_output",
          },
        ];
      }),
    );

    return {
      toolkitMeta,
      toolGroups: localToolGroups,
    };
  }

  const apiKey = process.env.COMPOSIO_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Missing local tool dumps and COMPOSIO_API_KEY is unavailable for refetching.",
    );
  }

  const toolkitMeta = await fetchToolkitMeta(apiKey);
  const toolGroups = await fetchAllTools(apiKey, toolkitMeta);
  return { toolkitMeta, toolGroups };
}

async function main() {
  await loadEnv();
  await mkdir(OUTPUT_DIR, { recursive: true });

  const { toolkitMeta, toolGroups } = await loadOrFetchSourceData();

  for (const [toolkitSlug, tools] of Object.entries(toolGroups)) {
    await writeFile(
      path.join(OUTPUT_DIR, `${toolkitSlug}_tools.json`),
      `${JSON.stringify(tools, null, 2)}\n`,
      "utf8",
    );
  }

  const allTools = Object.values(toolGroups).flat();
  const producerIndex = new Map(
    allTools.map((tool) => [tool.slug, inferProducedResources(tool)]),
  );
  const toolSummaries = allTools
    .map((tool) => summarizeTool(tool, allTools, producerIndex))
    .sort((a, b) => a.slug.localeCompare(b.slug));

  const graph = buildGraph(toolSummaries, toolkitMeta);

  await writeFile(
    path.join(OUTPUT_DIR, "graph.json"),
    `${JSON.stringify(graph, null, 2)}\n`,
    "utf8",
  );
  await writeFile(
    path.join(OUTPUT_DIR, "summary.md"),
    buildMarkdownSummary(graph),
    "utf8",
  );
  await writeFile(
    path.join(OUTPUT_DIR, "dependency-report.html"),
    buildHtmlReport(graph),
    "utf8",
  );

  console.log(
    JSON.stringify(
      {
        outputDir: OUTPUT_DIR,
        toolkitVersions: Object.fromEntries(
          Object.entries(graph.summary).map(([slug, meta]) => [slug, meta.version]),
        ),
        toolkitToolCounts: Object.fromEntries(
          Object.entries(graph.summary).map(([slug, meta]) => [slug, meta.toolCount]),
        ),
        uniqueEdgeCount: graph.edges.length,
      },
      null,
      2,
    ),
  );
}

await main();
