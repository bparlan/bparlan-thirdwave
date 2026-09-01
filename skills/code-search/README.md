# Code Search Skill

Local code indexing and semantic search for the bparlan-thirdwave project.

## Output Files

- `../../docs/skeletons/bparlan_thirdwave_skeleton.md` — Extracted code signatures/imports
- `../../code_index_bparlan_thirdwave.db` — Vector embeddings database

## Usage

```bash
./skills/code-search/code-search.sh --skeletons  # Regenerate skeleton
./skills/code-search/code-search.sh --search "query"  # Semantic search
./skills/code-search/code-search.sh --refresh  # Rebuild embeddings
```

## Requirements

- `tree-sitter-language-pack` (Python) - for skeleton extraction
- Optional: `ollama` + `sqlite-vec` - for semantic search

## Setup

```bash
pip install tree-sitter-language-pack ollama sqlite-vec
ollama pull nomic-embed-text
```