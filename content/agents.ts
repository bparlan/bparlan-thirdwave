import { type Article, pagesOf, type SitePage } from '../src/pages';
import { doiLink, type SiteContent } from './schema';

// Plain-text copies of the pages for AI assistants and agents, made from the same content as the site.
// They end in .md.txt so that any web server sends them as readable text instead of a download.

type Story = SiteContent['journey'];
type Event = SiteContent['research']['talks'][number];

export const textAddress = (page: SitePage) => `${page.address === '/' ? '/index' : page.address}.md.txt`;

const list = (items: string[]) => items.map(item => `- ${item}`).join('\n');
const link = ({ label, url }: { label: string; url?: string }) => (url ? `[${label}](${url})` : `${label} (not available yet)`);
const join = (parts: (string | false | undefined)[]) => parts.filter(Boolean).join('\n\n');

const eventList = (events: Event[]) =>
  list(events.map(({ date, title, place, text, url }) => [`${date}: ${url ? `[${title}](${url})` : title}, ${place}.`, text].filter(Boolean).join(' ')));

const story = ({ intro, sections, linksTitle, links }: Story) =>
  join([
    intro,
    ...sections
      .filter(section => section.text || section.events || section.videos)
      .map(section =>
        join([
          `## ${section.title}`,
          section.text,
          section.events &&
            eventList(section.events),
          section.videos &&
            list(
              section.videos.map(video =>
                [`[${video.title}](https://www.youtube.com/watch?v=${video.youtube}) (${video.date}, ${video.length}): ${video.text}`, ...(video.credits ?? [])].join(' | '),
              ),
            ),
          section.links && list(section.links.map(link)),
        ]),
      ),
    `## ${linksTitle}\n\n${list(links.map(link))}`,
  ]);

const articleText = ({ summary, updated, sections, links }: Article) =>
  join([
    summary,
    `Updated: ${updated}`,
    ...sections.map(section =>
      join([`## ${section.title}`, section.text, section.list && list(section.list), section.code && `\`\`\`\n${section.code}\n\`\`\``]),
    ),
    links && list(links.map(link)),
  ]);

/** The A2A 1.0 agent card, which tells other agents what this one does and where to reach it. */
const agentCard = (agent: NonNullable<SiteContent['agent']>, { site, about }: SiteContent) => ({
  name: agent.name,
  description: agent.description,
  version: agent.version,
  supportedInterfaces: [{ url: agent.endpoint, protocolBinding: 'JSONRPC', protocolVersion: '1.0' }],
  provider: { organization: about.name, url: site.url },
  documentationUrl: `${site.url}/llms.txt`,
  iconUrl: `${site.url}/android-chrome-512x512.png`,
  capabilities: {},
  defaultInputModes: ['text/plain'],
  defaultOutputModes: ['text/plain'],
  skills: agent.skills,
});

const bodies: Record<SitePage['tab'], (content: SiteContent) => string> = {
  bio: ({ about }) =>
    join([
      about.headline,
      about.highlight,
      about.bio,
      `## ${about.rolesTitle}\n\n${list(about.roles)}`,
      `## ${about.locationsTitle}\n\n${list(about.locations)}`,
      `## Newsletter\n\n${about.newsletter.text} [Subscribe](${about.newsletter.signupUrl})`,
    ]),
  active: ({ building }) =>
    join([
      building.intro,
      ...building.projects.map(project =>
        join([
          `## ${project.title}`,
          `Group: ${building.groups.find(group => group.id === project.group)!.title}`,
          project.status && `Status: ${project.status}`,
          project.openSource && 'Open source: yes, AGPLv3',
          project.description,
          project.stats && list(project.stats.map(stat => `${stat.value} ${stat.label}`)),
          project.problem && `${building.problemLabel} ${project.problem}`,
          project.architecture && `${building.architectureLabel} ${project.architecture}`,
          project.notes && list(project.notes.map(note => `${note.date}: ${note.text}`)),
          project.links && list(project.links.map(link)),
        ]),
      ),
    ]),
  journey: ({ journey }) => story(journey),
  peacedrop: ({ peacedrop }) => story(peacedrop),
  consult: ({ consult }) =>
    join([
      consult.intro,
      `Booking: ${consult.bookingUrl}`,
      ...consult.services.map(service => `## ${service.title}\n\n${service.duration}\n\n${service.description}\n\nAccess: ${service.button}`),
      `## ${consult.walletsTitle}\n\n${list(consult.wallets.map(wallet => `${wallet.name} (${wallet.note}): ${wallet.address}`))}`,
    ]),
  partners: ({ partners }) =>
    join([partners.intro, ...partners.items.map(item => join([`## ${item.name}`, `${item.role}. ${item.description}`, item.url]))]),
  research: ({ research }) =>
    join([research.intro, ...research.items.map(item => join([`## ${item.title}`, item.date, item.summary, item.doi && `DOI: ${doiLink(item.doi)}`, item.url])), `## ${research.talksTitle}`, eventList(research.talks)]),
  links: ({ links }) =>
    join([links.intro, list(links.items.map(item => `[${item.name}](${item.url})${item.description ? `: ${item.description}` : ''}`))]),
  privacy: ({ privacy }) =>
    join([
      `${privacy.updatedLabel}: ${privacy.updated}`,
      ...privacy.sections.map(section => join([`## ${section.title}`, section.text, section.list && list(section.list)])),
    ]),
};

/** Every text file for agents, by its address. Draft pages are left out, as in the sitemap. */
export const agentFilesFor = (content: SiteContent): Record<string, string> => {
  const { site, about, agent, consult, privacy, menu } = content;
  const pages = pagesOf(content).filter(page => !page.draft);
  const absolute = (value: string) => value.replace(/\]\(\//g, `](${site.url}/`);
  const email = privacy.contact.find(entry => entry.url?.startsWith('mailto:'))?.value;

  const texts = pages.map(page => {
    const text = `# ${page.searchTitle}\n\nSource: ${site.url}${page.address}\n\n${absolute(page.article ? articleText(page.article) : bodies[page.tab](content))}\n`;
    return [textAddress(page), text] as const;
  });

  const index = join([
    `# ${about.name}`,
    `> ${menu.find(page => page.address === '/')!.searchDescription}`,
    list([
      `Also written as: ${about.otherNames.join(', ')}`,
      `Locations: ${about.locations.join(', ')}`,
      `Book a consultation: ${consult.bookingUrl}`,
      ...(email ? [`Email: ${email}`] : []),
      `Newsletter: ${about.newsletter.signupUrl}`,
    ]),
    `## Pages\n\n${list(pages.map(page => `[${page.searchTitle}](${site.url}${textAddress(page)}): ${page.searchDescription}`))}`,
    `## Blog\n\n- [${content.blog.searchTitle}](${site.url}${content.blog.address}.md.txt): ${content.blog.searchDescription}\n- [RSS feed](${site.url}/rss.xml)\n- [Every post as data](${site.url}/blog.json)`,
    agent &&
      `## Agent service (A2A)\n\n${agent.name}: ${agent.description}\n\n${list([
        `[Agent card](${site.url}/.well-known/agent-card.json)`,
        ...agent.skills.map(skill => `${skill.name}: ${skill.description}`),
      ])}`,
    `## Optional\n\n- [Everything in one file](${site.url}/llms-full.txt)`,
  ]);

  return {
    '/llms.txt': `${index}\n`,
    ...(agent && { '/.well-known/agent-card.json': `${JSON.stringify(agentCard(agent, content), null, 2)}\n` }),
    '/llms-full.txt': texts.map(([, text]) => text).join('\n---\n\n'),
    ...Object.fromEntries(texts),
  };
};
