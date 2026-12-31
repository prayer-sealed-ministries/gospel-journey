/** Browser behaviour only. The page content is rendered at build time by render.ts. */
import { CONTACT_EMAIL } from './data/contact';
import { SHARE_TEXT, SITE_NAME, SITE_URL } from './site';

const STORAGE_KEYS = {
  progress: 'gospel-journey-progress-step',
  reflection: 'gospel-journey-reflection',
  saveEnabled: 'gospel-journey-save-enabled',
  johnDays: 'gospel-journey-john-days',
};

/** localStorage throws when the browser blocks it; the site must still work. */
const store = {
  get(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Nothing to do: progress simply is not remembered.
    }
  },
};

function setupMenu(): void {
  const menuButton = document.querySelector<HTMLButtonElement>('#menu-button');
  const nav = document.querySelector<HTMLElement>('#main-nav');
  if (!menuButton || !nav) {
    return;
  }

  const setOpen = (open: boolean) => {
    menuButton.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  };

  menuButton.addEventListener('click', () => setOpen(menuButton.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (event) => {
    if ((event.target as HTMLElement).closest('a')) {
      setOpen(false);
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setOpen(false);
      menuButton.focus();
    }
  });
}

function setupJourney(): void {
  const cards = [...document.querySelectorAll<HTMLElement>('.journey-step-card')];
  const stepLinks = [...document.querySelectorAll<HTMLAnchorElement>('[data-step-link]')];
  const progress = document.querySelector<HTMLElement>('#journey-progress');
  if (cards.length === 0 || !progress) {
    return;
  }

  const saveEnabled = () => store.get(STORAGE_KEYS.saveEnabled) === 'true';
  const parseStep = (value: string | null): number | null => {
    const step = Number.parseInt(value ?? '', 10);
    return step >= 0 && step < cards.length ? step : null;
  };
  /** ?step=N (used on the home page) or #step-N in the address. */
  const stepFromUrl = (): number | null => {
    const hash = window.location.hash.match(/^#step-(\d+)$/);
    return hash ? parseStep(String(Number(hash[1]) - 1)) : parseStep(new URLSearchParams(window.location.search).get('step'));
  };

  let current = 0;

  const show = (step: number) => {
    current = step;
    cards.forEach((card, index) => card.classList.toggle('is-current', index === step));
    stepLinks.forEach((link, index) => {
      link.classList.toggle('is-done', index < step);
      if (index === step) {
        link.setAttribute('aria-current', 'step');
      } else {
        link.removeAttribute('aria-current');
      }
    });
    progress.textContent = `Step ${step + 1} of ${cards.length} - ${cards[step].querySelector('h2')?.textContent ?? ''}`;
  };

  const goTo = (step: number) => {
    show(step);
    if (saveEnabled()) {
      store.set(STORAGE_KEYS.progress, String(step));
    }
    window.history.pushState(null, '', `?step=${step}`);
    progress.scrollIntoView({ block: 'start' });
    cards[step].querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
  };

  document.addEventListener('click', (event) => {
    const target = event.target as HTMLElement;
    const link = target.closest<HTMLElement>('[data-step-link]');
    const step = parseStep(link?.dataset.stepLink ?? target.closest<HTMLElement>('[data-go]')?.dataset.go ?? null);
    if (step !== null) {
      event.preventDefault();
      goTo(step);
    }
  });
  window.addEventListener('popstate', () => show(stepFromUrl() ?? 0));

  show(stepFromUrl() ?? parseStep(store.get(STORAGE_KEYS.progress)) ?? 0);

  const reflection = document.querySelector<HTMLTextAreaElement>('#reflection-input');
  const saveToggle = document.querySelector<HTMLInputElement>('#save-toggle');
  if (!reflection || !saveToggle) {
    return;
  }

  saveToggle.checked = saveEnabled();
  if (saveEnabled()) {
    reflection.value = store.get(STORAGE_KEYS.reflection) ?? '';
  }
  reflection.addEventListener('input', () => {
    if (saveEnabled()) {
      store.set(STORAGE_KEYS.reflection, reflection.value);
    }
  });
  saveToggle.addEventListener('change', () => {
    store.set(STORAGE_KEYS.saveEnabled, String(saveToggle.checked));
    if (saveToggle.checked) {
      store.set(STORAGE_KEYS.progress, String(current));
      store.set(STORAGE_KEYS.reflection, reflection.value);
    }
  });
}

function setupReadingPlan(): void {
  const days = [...document.querySelectorAll<HTMLDetailsElement>('.day-card')];
  const panel = document.querySelector<HTMLElement>('#plan-progress');
  const status = document.querySelector<HTMLElement>('#plan-status');
  const next = document.querySelector<HTMLAnchorElement>('#plan-continue');
  if (days.length === 0 || !panel || !status || !next) {
    return;
  }

  const done = new Set(
    (store.get(STORAGE_KEYS.johnDays) ?? '')
      .split(',')
      .map(Number)
      .filter((day) => day >= 1 && day <= days.length),
  );

  const update = () => {
    days.forEach((day, index) => {
      const isDone = done.has(index + 1);
      day.classList.toggle('is-done', isDone);
      const button = day.querySelector<HTMLButtonElement>('.day-done');
      if (button) {
        button.setAttribute('aria-pressed', String(isDone));
        button.textContent = isDone ? `Day ${index + 1} Is Read` : `Mark Day ${index + 1} as Read`;
      }
    });
    const upcoming = days.findIndex((_, index) => !done.has(index + 1)) + 1;
    status.textContent =
      done.size === 0
        ? 'Start today with chapter 1.'
        : upcoming === 0
          ? 'You have read the whole Gospel of John.'
          : `You have read ${done.size} of ${days.length} days.`;
    next.hidden = upcoming === 0;
    next.href = `#day-${upcoming}`;
    next.textContent = done.size === 0 ? 'Start Day 1' : `Continue with Day ${upcoming}`;
  };

  const openFromHash = () => {
    const day = days.find((candidate) => `#${candidate.id}` === window.location.hash);
    if (day) {
      day.open = true;
      day.scrollIntoView({ block: 'start' });
    }
  };

  days.forEach((day, index) => {
    const button = day.querySelector<HTMLButtonElement>('.day-done');
    if (!button) {
      return;
    }
    button.hidden = false;
    button.addEventListener('click', () => {
      if (!done.delete(index + 1)) {
        done.add(index + 1);
      }
      store.set(STORAGE_KEYS.johnDays, [...done].sort((a, b) => a - b).join(','));
      update();
    });
  });

  panel.hidden = false;
  update();
  // A click on the link for the day already in the address fires no hashchange.
  next.addEventListener('click', () => window.setTimeout(openFromHash));
  window.addEventListener('hashchange', openFromHash);
  openFromHash();
}

function setupCopyButton(buttonSelector: string, statusSelector: string, text: string, done: string): void {
  const button = document.querySelector<HTMLButtonElement>(buttonSelector);
  const status = document.querySelector<HTMLElement>(statusSelector);
  if (!button || !status || !navigator.clipboard) {
    return;
  }
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = done;
    } catch {
      status.textContent = 'Copying did not work. You can select the text above instead.';
    }
  });
}

/** The phone's own share sheet where there is one, otherwise copy the link. */
function setupShareButtons(): void {
  const canShare = typeof navigator.share === 'function';
  if (!canShare && !navigator.clipboard) {
    return;
  }
  document.querySelectorAll<HTMLButtonElement>('[data-share]').forEach((button) => {
    const label = button.textContent ?? '';
    button.hidden = false;
    button.setAttribute('aria-live', 'polite');
    button.addEventListener('click', async () => {
      const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href ?? window.location.href;
      const title = document.querySelector('h1')?.textContent ?? SITE_NAME;
      try {
        if (canShare) {
          await navigator.share({ title, url: canonical });
          return;
        }
        await navigator.clipboard.writeText(`${title}\n${canonical}`);
        button.textContent = 'Link Copied';
        window.setTimeout(() => (button.textContent = label), 2500);
      } catch {
        // The visitor closed the share sheet.
      }
    });
  });
}

/** Saves the pages on the visitor's own device for offline reading. See service-worker.js. */
function setupOfflineReading(): void {
  // Some browsers show their own install banner. We only offer the Add to Your Phone page.
  window.addEventListener('beforeinstallprompt', (event) => event.preventDefault());

  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) {
    return;
  }
  const register = () => {
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {
      // Private windows and some settings do not allow it; the site works the same online.
    });
  };
  if (document.readyState === 'complete') {
    register();
  } else {
    window.addEventListener('load', register);
  }

  const status = document.querySelector<HTMLElement>('#offline-status');
  if (status) {
    status.textContent = 'Saving the pages on this device...';
    void navigator.serviceWorker.ready.then(() => {
      status.textContent = 'Every page is now saved on this device. You can read without the internet.';
    });
  }
}

setupOfflineReading();
setupMenu();
setupJourney();
setupReadingPlan();
setupShareButtons();
setupCopyButton('#copy-share', '#copy-status', `${SHARE_TEXT}\n${SITE_URL}`, 'Share text copied.');
setupCopyButton('#copy-email', '#copy-email-status', CONTACT_EMAIL, 'Email address copied.');
