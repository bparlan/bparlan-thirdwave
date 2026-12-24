import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import TerminalDashboard from '../src/components/TerminalDashboard';
import { NewsletterForm } from '../src/components/terminal/NewsletterForm';
import { drawScene, SCENE_NAMES } from '../src/components/terminal/AsciiArt';
import { CONTENT } from '../src/data';
import { pagesOf } from '../src/pages';

// jsdom has no layout or canvas, so it does not implement scrolling or drawing.
Element.prototype.scrollIntoView = vi.fn();
HTMLCanvasElement.prototype.getContext = vi.fn();

afterEach(() => {
  cleanup();
  window.history.replaceState(null, '', '/');
  localStorage.clear();
  document.documentElement.style.fontSize = '';
  delete document.documentElement.dataset.theme;
});

const openTab = async (tab: string) => {
  // Privacy is in the footer, not in the menu.
  const label = tab === 'privacy' ? '^PRIVACY$' : CONTENT.menu.find(item => item.tab === tab)!.label;
  fireEvent.click(screen.getByRole('link', { name: new RegExp(label) }));
  await vi.waitFor(() => expect(document.getElementById(`viewport_${tab}`)).toBeInTheDocument());
};

describe('TerminalDashboard', () => {
  test('every menu item opens its page', async () => {
    render(<TerminalDashboard initialPath={window.location.pathname} />);
    for (const { tab } of CONTENT.menu) await openTab(tab);
  });

  test('the menu keeps nine items and links to the blog', () => {
    render(<TerminalDashboard initialPath="/" />);
    const items = [...screen.getByRole('navigation').querySelectorAll('a')].map(link => link.getAttribute('href'));
    expect(items).toHaveLength(9);
    expect(items).toContain(CONTENT.blog.address);
  });

  test('a link to the blog is left to the browser', () => {
    render(<TerminalDashboard initialPath="/" />);
    const link = screen.getByRole('link', { name: new RegExp(CONTENT.blog.label) });
    link.addEventListener('click', event => {
      setTimeout(() => event.preventDefault());
    });
    fireEvent.click(link);
    expect(document.getElementById('viewport_bio')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/');
  });

  test('copying a wallet copies the address from the content file', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
    render(<TerminalDashboard initialPath={window.location.pathname} />);
    await openTab('consult');
    screen.getAllByRole('button', { name: CONTENT.consult.copyButton }).forEach(button => fireEvent.click(button));
    expect(writeText.mock.calls.map(([address]) => address)).toEqual(CONTENT.consult.wallets.map(w => w.address));
    vi.unstubAllGlobals();
  });

  test('copying falls back to the older way when the browser refuses the newer one', async () => {
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText: vi.fn().mockRejectedValue(new Error('denied')) } });
    let selected = '';
    document.execCommand = vi.fn(() => {
      selected = (document.querySelector('textarea') as HTMLTextAreaElement).value;
      return true;
    });
    render(<TerminalDashboard initialPath={window.location.pathname} />);
    await openTab('consult');
    fireEvent.click(screen.getAllByRole('button', { name: CONTENT.consult.copyButton })[0]);
    await vi.waitFor(() => expect(screen.getByText(CONTENT.consult.copiedMessage)).toBeInTheDocument());
    expect(selected).toBe(CONTENT.consult.wallets[0].address);
    expect(document.querySelector('textarea')).not.toBeInTheDocument();
    vi.unstubAllGlobals();
  });

  test('a page opens directly from its address', () => {
    window.history.replaceState(null, '', '/links');
    render(<TerminalDashboard initialPath={window.location.pathname} />);
    expect(document.querySelectorAll('#viewport_links a')).toHaveLength(CONTENT.links.items.length);
  });

  test('tracking loads only after the visitor accepts', () => {
    const { accept, decline } = CONTENT.tracking.consent;
    const trackers = () => document.head.querySelectorAll('script[src*="chimpstatic"], script[src*="googletagmanager"]');

    const first = render(<TerminalDashboard initialPath={window.location.pathname} />);
    fireEvent.click(screen.getByRole('button', { name: decline }));
    expect(screen.queryByRole('button', { name: accept })).not.toBeInTheDocument();
    first.unmount();
    render(<TerminalDashboard initialPath={window.location.pathname} />);
    expect(screen.queryByRole('button', { name: accept })).not.toBeInTheDocument();
    expect(trackers()).toHaveLength(0);
    cleanup();

    localStorage.clear();
    render(<TerminalDashboard initialPath={window.location.pathname} />);
    expect(trackers()).toHaveLength(0);
    fireEvent.click(screen.getByRole('button', { name: accept }));
    expect(trackers().length).toBeGreaterThan(0);
  });

  test('the bio links open their page and project', async () => {
    render(<TerminalDashboard initialPath="/" />);
    fireEvent.click(screen.getByRole('link', { name: 'AI' }));
    await vi.waitFor(() => expect(document.getElementById('metacontext')).toBeInTheDocument());
    expect(window.location.pathname + window.location.hash).toBe('/building#metacontext');
  });

  test('an article opens from its project and leads back', async () => {
    window.history.replaceState(null, '', '/building');
    render(<TerminalDashboard initialPath="/building" />);
    fireEvent.click(screen.getByRole('link', { name: 'HOW IT WORKS: metacontext' }));
    await vi.waitFor(() => expect(screen.getByRole('heading', { level: 1, name: 'metacontext' })).toBeInTheDocument());
    expect(window.location.pathname).toBe('/metacontext');
    fireEvent.click(document.querySelector('article a[href="/building"]')!);
    await vi.waitFor(() => expect(document.getElementById('viewport_active')).toBeInTheDocument());
  });

  test('no page shows raw link or bold markup', () => {
    for (const { address } of pagesOf(CONTENT)) {
      window.history.replaceState(null, '', address);
      const { container, unmount } = render(<TerminalDashboard initialPath={address} />);
      // The drawings are full of asterisks.
      container.querySelectorAll('[aria-hidden] > pre').forEach(drawing => (drawing.textContent = ''));
      expect(container.querySelector('main')!.textContent, address).not.toMatch(/\]\(|\*\*/);
      unmount();
    }
  });

  test('the comfort switches work and are remembered', () => {
    const { comfort } = CONTENT.site;
    const first = render(<TerminalDashboard initialPath="/" />);
    const press = (name: string) => fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${name}:`) }));
    expect(document.querySelector('canvas')).toBeInTheDocument();
    press(comfort.textSize);
    press(comfort.motion);
    press(comfort.colors);
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(document.documentElement.style.fontSize).toBe('112.5%');
    expect(document.querySelector('[data-still]')).toBeInTheDocument();

    first.unmount();
    render(<TerminalDashboard initialPath="/" />);
    expect(screen.getByRole('button', { name: `${comfort.textSize}: ${comfort.textSizes[1]}` })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: `${comfort.motion}: ${comfort.motionOff}` })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: `${comfort.colors}: ${comfort.colorsLight}` })).toBeInTheDocument();
  });

  test('search filters the links', async () => {
    render(<TerminalDashboard initialPath={window.location.pathname} />);
    await openTab('links');
    const search = screen.getByLabelText(CONTENT.links.searchPlaceholder);
    fireEvent.change(search, { target: { value: 'mastodon' } });
    expect(document.querySelectorAll('#viewport_links a')).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'Mastodon' })).toBeInTheDocument();
    fireEvent.change(search, { target: { value: 'zzzz' } });
    expect(screen.getByText(CONTENT.links.noResults)).toBeInTheDocument();
  });
});

test.each(SCENE_NAMES)('the %s animation draws a picture at every moment', scene => {
  for (let time = 0; time < 100; time += 0.7) {
    const [picture, marks] = drawScene(scene, time);
    expect(picture.replace(/\s/g, '').length).toBeGreaterThan(40);
    expect(picture.split('\n').map(line => line.length)).toEqual(marks.split('\n').map(line => line.length));
    expect(picture + marks).not.toMatch(/undefined|NaN/);
  }
});

test('the newsletter form submits an email to Mailchimp', () => {
  const action = 'https://example.us1.list-manage.com/subscribe/post?u=abc&id=123';
  const { container } = render(
    <NewsletterForm action={action} placeholder="Email" button="Subscribe" />,
  );
  expect(container.querySelector('form')).toHaveAttribute('action', action);
  expect(screen.getByLabelText('Email')).toHaveAttribute('name', 'EMAIL');
  expect(container.querySelector('input[name="b_abc_123"]')).toBeInTheDocument();
});
