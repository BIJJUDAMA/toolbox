# Retrieval, search, and document data

Design ingestion and serving as separate paths.

1. **Ingest.** Store source version, tenant, ACL or policy reference, provenance, and deletion state. Extract and normalize text, layout, image, or table data as appropriate. Chunk by document structure and query intent. Keep chunk-to-source references stable for citations. Persist processing checkpoints and make reprocessing idempotent.
2. **Index.** Choose lexical retrieval for exact terms, vector retrieval for semantic matching, and hybrid retrieval when both matter. Add filters for tenancy, permissions, version, and freshness. Rebuild into a versioned index, check recall and access parity, then switch traffic. Delete or tombstone content across indexes, documents, and caches when source permissions change.
3. **Serve.** Authenticate before searching. Enforce document permissions through the retrieval and rendering path. Retrieve a bounded candidate set. Rerank if it improves held-out queries within the latency budget. Deduplicate and trim assembled context, retain evidence references, and allow a no-evidence outcome.
4. **Measure.** Separate retrieval recall or ranking from answer grounding and citation correctness. Slice by recency, permissions, tenant, document type, ambiguous queries, and queries with no answer. Measure ingestion freshness and age of the oldest failed item alongside online latency. Reconcile source and derived indexes.

For higher scale, choose partitioning and query routing from tenant size and skew. Cache only within proven equivalent security and freshness boundaries with version-aware invalidation. When adding query rewriting, iterative retrieval, graph relations, or multimodal indexes, compare gain with the extra compute, uncertainty, and failure paths. For scanned records with tables, preserve page and cell anchors and route unresolved extraction to human review.
