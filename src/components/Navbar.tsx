import { ReadingControl } from './ReadingControl';
import { useEffect, useRef, useState } from 'react';
import { Moon, Sun, Menu, X, MessageCircle } from 'lucide-react';
import type { ThemeMode } from '../utils/storage';

const links = [
  ['atas', 'Program'],
  ['tenaga-pengajar', 'Pensyarah'],
  ['pakej-topik', 'Pakej'],
  ['konvokesyen', 'Konvokesyen'],
  ['yuran-daftar', 'Yuran'],
  ['soalan-lazim', 'Soalan Lazim'],
];

export function Brand({ href = '#atas' }: { href?: string }) {
  return (
    <a className="brand" href={href}>
      <svg
        width="47"
        height="47"
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      >
        <path
          d="M24 2 30.5 8.5H39.5V17.5L46 24 39.5 30.5V39.5H30.5L24 46 17.5 39.5H8.5V30.5L2 24 8.5 17.5V8.5H17.5Z"
          stroke="var(--gold)"
        />
        <path
          d="M13 17Q19 16 24 20Q29 16 35 17V30Q29 29 24 33Q19 29 13 30Z M24 20V33 M16 21L21 22.5M16 25L21 26.5M32 21L27 22.5M32 25L27 26.5"
          strokeLinecap="round"
        />
      </svg>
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
        <a href="#banding">Bandingkan pakej</a>
        <a href="#jadual">Jadual kelas</a>
        <a href="#perjalanan">Perjalanan peserta</a>
        <a href="#pilihan">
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
