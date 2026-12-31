import { sitePath } from '../utils/sitePath';
import { ReadingControl } from './ReadingControl';
import { useEffect, useRef, useState } from 'react';
import { Moon, Sun, Menu, X, MessageCircle } from 'lucide-react';
import type { ThemeMode } from '../utils/storage';

const links = [
  ['atas', 'Program'],
  ['pakej-topik', 'Pakej'],
  ['yuran-daftar', 'Yuran'],
  ['tenaga-pengajar', 'Pensyarah'],
  ['konvokesyen', 'Konvokesyen'],
  ['soalan-lazim', 'Soalan Lazim'],
];

export function Brand({ href = '#atas' }: { href?: string }) {
  return (
    <a className="brand" href={href}>
      <span className="brand-crest">
        <img
          src={sitePath('images/logo-usim.png')}
          width="42"
          height="44"
          alt=""
          aria-hidden="true"
        />
      </span>
      <span>
        SPeQS <small>FPQS USIM</small>
      </span>
    </a>
  );
}

export function Navbar({
  selectedCount,
  theme,
  onToggleTheme,
}: {
  selectedCount: number;
  theme: ThemeMode;
  onToggleTheme: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('atas');
  const trigger = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    const update = () => {
      setActive(
        links
          .filter(
            ([id]) =>
              (document.getElementById(id)?.getBoundingClientRect().top ??
                Infinity) <= 125,
          )
          .at(-1)?.[0] ?? 'atas',
      );
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  useEffect(() => {
    if (!open) return;
    header.current
      ?.querySelector<HTMLAnchorElement>('nav a')
      ?.focus({ preventScroll: true });
    const desktop = matchMedia('(min-width:1081px)');
    function resize() {
      if (desktop.matches) setOpen(false);
    }
    desktop.addEventListener('change', resize);
    function dismiss(e: Event) {
      if (!header.current?.contains(e.target as Node)) setOpen(false);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener('keydown', escape);
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => {
      desktop.removeEventListener('change', resize);
      document.removeEventListener('keydown', escape);
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, [open]);
  const navigation = (
    <nav aria-label="Utama" id="nav" className={open ? 'open' : ''}>
      {links.map(([id, label]) => (
        <a
          href={'#' + id}
          key={id}
          aria-current={active === id ? 'location' : undefined}
        >
          {label}
        </a>
      ))}
      <div className="shortcuts">
        <strong>Pintasan</strong>
        <a href="#bantuan">Bantuan kelas</a>
        <a href="#testimoni">Suara peserta</a>
        <a href="#banding">Bandingkan pakej</a>
        <a href="#jadual">Jadual kelas</a>
        <a href="#perjalanan">Perjalanan peserta</a>
        <a href={selectedCount ? '#pilihan' : '#yuran-daftar'}>
          {selectedCount
            ? 'Pilihan saya (' + selectedCount + ')'
            : 'Hubungi urus setia'}
        </a>
      </div>
    </nav>
  );
  return (
    <>
      <a className="skip" href="#kandungan-utama">
        Langkau ke kandungan
      </a>
      <header
        ref={header}
        onClick={(e) => {
          if ((e.target as Element).closest('a')) setOpen(false);
        }}
      >
        <div className="wrap mast">
          <Brand />
          {!open && navigation}
          <div className="tools">
            <button
              className="icon-btn"
              onClick={onToggleTheme}
              aria-label={
                theme === 'dark' ? 'Tukar ke mod cerah' : 'Tukar ke mod gelap'
              }
            >
              {theme === 'dark' ? <Sun /> : <Moon />}
            </button>
            <ReadingControl />
            <a
              aria-label={
                selectedCount
                  ? 'Pilihan (' + selectedCount + ')'
                  : 'Hubungi Admin'
              }
              className="btn contact"
              href={selectedCount ? '#pilihan' : '#yuran-daftar'}
            >
              <MessageCircle size={18} />{' '}
              {selectedCount ? (
                <span className="contact-name">Pilihan ({selectedCount})</span>
              ) : (
                <>
                  <span className="contact-name">
                    Hubungi<span> Admin</span>
                  </span>
                </>
              )}
            </a>
            <button
              className="icon-btn toggle"
              ref={trigger}
              aria-expanded={open}
              aria-controls="nav"
              aria-label={open ? 'Tutup menu' : 'Buka menu'}
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
          {open && navigation}
        </div>
      </header>
    </>
  );
}
