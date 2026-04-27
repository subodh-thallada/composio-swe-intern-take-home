# Dependency Graph Summary

Generated at: 2026-04-27T09:50:19.872Z
Nodes: 1670
Unique edges: 3103

## github
- Version: 20260424_00
- Loaded tools: 867
- Catalog tool count reported by toolkit metadata: 846
- Delta between fetched raw tools and catalog metadata: 21
- Resource nodes: 171
- Unique graph edges: 2315
- User-required dependencies: 112
- Tool-resolvable dependencies: 1366
- Ambiguous dependencies: 514

## googlesuper
- Version: 20260424_00
- Loaded tools: 437
- Catalog tool count reported by toolkit metadata: 400
- Delta between fetched raw tools and catalog metadata: 37
- Resource nodes: 195
- Unique graph edges: 788
- User-required dependencies: 121
- Tool-resolvable dependencies: 254
- Ambiguous dependencies: 280

## Notes
- Dependencies include both schema-required inputs and conditional one-of requirements stated in descriptions.
- Producer inference uses schema text plus semantic tool/entity heuristics, then deduplicates graph edges before reporting counts.
- Catalog counts and fetched raw-tool counts are shown separately because the Composio metadata count does not match the raw tool dump size for these toolkits.
- The HTML report now includes a full-toolkit deterministic graph layout that avoids browser-side force-simulation freezes.
