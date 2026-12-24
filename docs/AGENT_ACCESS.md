# AGENT ACCESS

How bparlan.com serves AI assistants and agents, why, and what to add later. Researched December 2026.

## What is in place
All of it is generated from `content/site.yaml` by `content/agents.ts` and `content/seo.ts`. Nothing needs separate editing.

| Address | Purpose |
|---|---|
| `/llms.txt` | Short profile, contact and booking links, and a list of the text pages |
| `/llms-full.txt` | Every page in one file |
| `/building.md.txt`, `/consult.md.txt`, … | One page as plain Markdown. The home page is `/index.md.txt` |
| `<link rel="alternate" type="text/markdown">` | Points from each page to its text copy |
| Service data on `/consult`, person data on `/` | Tells machines who offers what, and where to book |

Pages with `draft: true` are left out. Files end in `.md.txt` because many servers send `.md` as a download.
The pages also use real links, buttons, labels and heading levels, which browser agents rely on.

## Why this approach
- **`llms.txt` is cheap, not magic.** Log studies found that AI crawlers rarely request it. Coding agents fetch it more. Complete HTML on every page matters more.
- **Plain Markdown is smaller to read** than a web page, so an agent spends less to get the same facts.
- **Browser agents use the accessibility tree**, so what helps screen readers helps them.

## Not added, and when to reconsider
| Technique | Status in December 2026 | Reconsider when |
|---|---|---|
| Markdown by `Accept: text/markdown` header | A Cloudflare setting; the site is already behind Cloudflare | Any time, if the plan includes it |
| WebMCP (page tools for browser agents) | Chrome origin trial, specification still changing | It ships in stable Chrome |
| A2A agent card | Ready in the content file, off until an agent runs (see below) | The agent answers real requests |
| MCP server | Needs hosting and upkeep; the text files already hold all the facts | There is live data or an action to offer |
| x402 / pay per crawl | Low real volume; charging would also block the crawlers that bring visibility | There is a paid dataset or a deep archive |

## Value for the owner
1. **Being cited:** original writing on this domain gives assistants something to quote.
2. **Being recommended:** specific services, audience, price range and results let an assistant match a person's need.
3. **Being booked:** an assistant can hand over the booking link today.
4. **Being paid by agents:** only after one of the triggers above.

## AI training
Not blocked, and not mentioned in `robots.txt`. An explicit `Content-Signal` line was removed because search audits report it as an unknown directive.
Cloudflare can still block AI crawlers: in its dashboard, keep "Block AI bots" off and the managed `robots.txt` off.

## Offering an agent service later
The parts and where each one runs:

| Part | Where | Job |
|---|---|---|
| bparlan.com | Coolify, static | Explains the services to people and machines, and publishes the agent card |
| agent.bparlan.com | Your VPS, its own Coolify app | Answers A2A requests. Kept apart so a fault or attack there cannot take the site down |
| Marketplaces | Elsewhere | Read the agent card and send traffic |

### Steps
1. **Choose one small service** with a clear input, output and price, that people already ask for. Sell it by hand first.
2. **Run it** on `agent.bparlan.com` with an official A2A SDK. Set request limits, a spending cap for the model, logging, and a login or payment check. Treat everything callers send as untrusted.
3. **Describe it** by filling in the `agent:` section of `content/site.yaml`. List only skills that work today. The build then publishes `/.well-known/agent-card.json` (A2A 1.0) and adds the service to `llms.txt`.
4. **Match the server:** the agent should serve the same card at its own `/.well-known/agent-card.json`. If it needs a login, add `securitySchemes` to `agentCard` in `content/agents.ts`; the generated card describes an open JSON-RPC endpoint with text in and out.
5. **List it** in directories.

### Where to list
Rules change quickly, so check each one before joining.

| Place | What it needs |
|---|---|
| A2A directories (for example a2a-registry.org) | A public agent card |
| x402 Bazaar | An endpoint that takes x402 payments; reportedly listed after the first settled payment |
| ERC-8004 registry | An on-chain identity that points to the agent card. Little evidence yet that it brings customers |
| Fetch.ai Agentverse | Not checked |

Before taking payments, settle tax and terms of service, and use a separate wallet that holds little.

## Sources
- https://web.dev/articles/ai-agent-site-ux
- https://aivisibilitynerd.com/guides/llms-txt-adoption-studies/
- https://www.searchenginejournal.com/cloudflares-new-markdown-for-ai-bots-what-you-need-to-know/567339/
- https://mcpplaygroundonline.com/blog/what-is-webmcp
- https://www.specification.website/spec/agent-readiness/a2a-agent-cards/
- https://kunzum.xyz/blog/should-you-charge-ai-crawlers/
- https://github.com/a2aproject/A2A/blob/main/docs/specification.md
- https://eips.ethereum.org/EIPS/eip-8004
- https://blog.cloudflare.com/content-signals-policy/
- https://developers.cloudflare.com/bots/additional-configurations/managed-robots-txt/
- https://facilitator.goplausible.xyz/guide/discovery

## Markdown at the same address
An agent that sends `Accept: text/markdown` gets the text copy of any page or post at its normal address. The rules are in `docs/coolify-nginx.conf`. Blog copies say who wrote the text, how certain the date is, the language, the section, and where the translation is.
