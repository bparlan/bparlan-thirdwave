# DATA.md

## Overview
The data layer is centralized in `src/data.ts`, with type definitions in `src/types.ts`. This ensures a single source of truth for all content displayed on the dashboard.

## Models
Defined in `src/types.ts`:

- **SocialLink**: Metadata for social profiles (key, label, url, category).
- **ActiveEngagement**: Current ongoing work or projects (extended with category, problem, architecture, repository).
- **Web3ResearchItem**: Content related to Web3 research.
- **WalletAddress**: Cryptocurrency wallet data (symbol, address).
- **CollaborationPartner**: Entities or partners for collaboration.

## Data Source
- `src/data.ts` exports constants containing arrays of the above types (e.g., `SOCIAL_LINKS`, `ACTIVE_ENGAGEMENTS`).
- Components import these constants directly to render content.
