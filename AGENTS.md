# Architecture rules
- Fetch public Marcusdrew projects through the fixed-account server function and shared TanStack Query options for all portfolio views; this keeps lists, details and counts consistent without exposing connector credentials.
- Merge live GitHub metadata with curated project identities, and keep a minimal public repository snapshot as an outage fallback; existing detail URLs survive website updates.
- Keep repository-to-project mapping and count rules in a pure module with tests; provider changes must not bypass exclusions or retain obsolete demo URLs.
- Resolve managed media pointers against their public Lovable host for external hosting; Vercel does not serve Lovable's relative asset paths.