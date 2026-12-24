// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { agentFilesFor } from '../content/agents';
import { pagesOf } from '../src/pages';
import { robotsFor } from '../content/seo';
import { parseContent } from '../content/schema';

const source = readFileSync('content/site.yaml', 'utf8');
const edit = (from: string, to: string) => {
  expect(source).toContain(from);
  return source.replace(from, to);
};
const lineOf = (needle: string) => source.slice(0, source.indexOf(needle)).split('\n').length;

describe('content/site.yaml', () => {
  test('is valid', () => {
    expect(() => parseContent(source)).not.toThrow();
  });

  test('reports a bad link with its line', () => {
    const link = 'url: https://github.com/bparlan\n      icon: github\n';
    expect(() => parseContent(edit(link, link.replace('https://', '')))).toThrow(
      `line ${lineOf(link)}: links.items.1.url must be a full link`,
    );
  });

  test('reports missing and misspelled fields', () => {
    expect(() => parseContent(edit('  headerName: BPARLAN.COM\n', ''))).toThrow('site.headerName is missing');
    expect(() => parseContent(edit('  headerName:', '  headrName:'))).toThrow('unknown field (headrName)');
  });

  test('a project needs only a title, a group and a description', () => {
    const added = parseContent(edit('  projects:\n', '  projects:\n    - title: New\n      group: tools\n      description: Idea\n'));
    expect(added.building.projects[0]).toEqual({ title: 'New', group: 'tools', description: 'Idea' });
  });

  test('reports a project in a group that does not exist', () => {
    expect(() => parseContent(edit('      group: communities\n      status: Seed\n', '      group: comunities\n      status: Seed\n'))).toThrow('must be one of: tools, communities, art');
  });

  test('reports a link to a page or project that does not exist', () => {
    expect(() => parseContent(edit('[VJ and DJ](/peacedrop)', '[VJ and DJ](/peacdrop)'))).toThrow('links to /peacdrop, which does not exist');
    expect(() => parseContent(edit('#metacontext)', '#metacontex)'))).toThrow('links to /building#metacontex');
  });

  test('reports an unknown icon', () => {
    expect(() => parseContent(edit('icon: github\n', 'icon: gihub\n'))).toThrow('is not an icon name');
  });

  test('reports broken YAML', () => {
    expect(() => parseContent(edit('site:\n', 'site: "\n'))).toThrow('not valid YAML');
  });

  test('accepts only a Mailchimp form link', () => {
    const withUrl = (url: string) => source.replace(/^    mailchimpUrl: .*$/m, `    mailchimpUrl: ${url}`);
    const good = 'https://x.us1.list-manage.com/subscribe/post?u=abc&amp;id=123';
    expect(parseContent(withUrl(good)).about.newsletter.mailchimpUrl).toBe(good.replace('&amp;', '&'));
    expect(() => parseContent(withUrl('https://example.com/form'))).toThrow('form action link from Mailchimp');
  });
});

describe('text files for AI agents', () => {
  const content = parseContent(source);
  const files = agentFilesFor(content);

  test('cover every page that is not a draft, and llms.txt links to each one', () => {
    const linked = [...files['/llms.txt'].matchAll(/\(https:\/\/bparlan\.com(\/[^)]*)\)/g)].map(match => match[1]);
    expect(linked.sort()).toEqual(Object.keys(files).filter(file => file !== '/llms.txt').concat('/blog.md.txt', '/rss.xml', '/blog.json').sort());
    expect(linked).toHaveLength(pagesOf(content).filter(page => !page.draft).length + 4);
  });

  test('publish an agent card only once an agent is described', () => {
    expect(files['/.well-known/agent-card.json']).toBeUndefined();
    // The commented example in the file must stay valid.
    const example = source.replace(/^# agent:\n(?:#.*\n)+/m, block => block.replace(/^# /gm, ''));
    const withAgent = agentFilesFor(parseContent(example));
    const card = JSON.parse(withAgent['/.well-known/agent-card.json']);
    for (const field of ['name', 'description', 'version', 'supportedInterfaces', 'capabilities', 'defaultInputModes', 'defaultOutputModes', 'skills']) {
      expect(card).toHaveProperty(field);
    }
    expect(card.supportedInterfaces[0]).toEqual({ url: 'https://agent.bparlan.com/a2a', protocolBinding: 'JSONRPC', protocolVersion: '1.0' });
    expect(withAgent['/llms.txt']).toContain('https://bparlan.com/.well-known/agent-card.json');
  });

  test('robots.txt blocks nobody and names the sitemap', () => {
    expect(robotsFor(content)).toBe('User-agent: *\nAllow: /\n\nSitemap: https://bparlan.com/sitemap.xml\n');
  });

  test('carry the content, with full links', () => {
    for (const project of content.building.projects) expect(files['/building.md.txt']).toContain(project.description);
    for (const wallet of content.consult.wallets) expect(files['/consult.md.txt']).toContain(wallet.address);
    expect(Object.values(files).join('')).not.toMatch(/\]\(\/|undefined/);
  });
});
