import { present } from './utils/motion';
import { useEffect, useRef, useState } from 'react';

import { AboutAndBenefits } from './components/AboutAndBenefits';
import { CurriculumSection } from './components/CurriculumSection';
import { FaqSection } from './components/FaqSection';
import { FloatingSelectionBar } from './components/FloatingSelectionBar';
import { Footer } from './components/Footer';
import { OnlineHelp } from './components/OnlineHelp';
import { HeroSection } from './components/HeroSection';
import { LecturersSection } from './components/LecturersSection';
import { Navbar } from './components/Navbar';
import { useMobile } from './components/MobileSheet';
import { OfflineBanner } from './components/OfflineBanner';
import { PricingAndRegister } from './components/PricingAndRegister';
import { Testimonials } from './components/Testimonials';
import { Convocation } from './components/Convocation';
import { type PackageId, type PaymentMode } from './data/speqsData';
import { calculateFeeSummary } from './utils/enrollment';
import { normalizePlan, toggleCourse, toggleMode } from './utils/planner';
import { StudentJourney } from './components/StudentJourney';
import {
  SELECTION_STORAGE_KEY,
  THEME_STORAGE_KEY,
  forgetSelection,
  loadSelection,
  loadTheme,
  parseStoredSelection,
  parseStoredTheme,
  saveSelection,
  saveTheme,
  type ThemeMode,
} from './utils/storage';

export default function App() {
  const finder = useRef<HTMLDialogElement>(null);
  const [initial] = useState(loadSelection);
  const [remember, setRemember] = useState(initial.remember);
  const [storageError, setStorageError] = useState(false);
  const [plan, setPlan] = useState(() =>
    normalizePlan(initial.packageIds, initial.recordedIds),
  );
  const [previous, setPrevious] = useState<{
    plan: typeof plan;
    paymentMode: PaymentMode;
  } | null>(null);
  const { packageIds: selectedPackageIds, recordedIds } = plan;
  const [paymentMode, setPaymentMode] = useState<PaymentMode>(
    initial.paymentMode,
  );
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [isPricingInView, setIsPricingInView] = useState(false);
  const mobile = useMobile();

  // The first fragment navigation can run before React mounts the target.
  useEffect(() => {
    // Keep previously shared certificate links pointed at the participant's post.
    if (location.hash === '#sijil')
      history.replaceState(history.state, '', '#testimoni');
    const hash = location.hash;
    if (
      !hash ||
      /^#(subjek-|sinopsis-|pakej-[A-F]$)/.test(hash) ||
      window.scrollY > 0
    )
      return;
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (!cancelled && location.hash === hash && !window.scrollY) {
        document
          .getElementById(hash.slice(1))
          ?.scrollIntoView({ behavior: 'instant' });
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);
  useEffect(() => {
    const saved = saveSelection({ ...plan, paymentMode }, remember);
    if (!saved) setStorageError(true);
    if (
      remember &&
      (!saved || (!selectedPackageIds.length && paymentMode === 'penuh'))
    ) {
      setRemember(false);
    }
  }, [plan, paymentMode, remember, selectedPackageIds]);

  useEffect(() => {
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (
        (event.key === SELECTION_STORAGE_KEY || event.key === null) &&
        remember
      ) {
        // A newer change or deletion may have happened before this event arrived.
        if (
          event.storageArea?.getItem(SELECTION_STORAGE_KEY) !== event.newValue
        )
          return;
        if (!event.newValue) setRemember(false);
        const next = parseStoredSelection(event.newValue);
        setPrevious(null);
        setPlan(normalizePlan(next.packageIds, next.recordedIds));
        setPaymentMode(next.paymentMode);
      } else if (event.key === THEME_STORAGE_KEY) {
        const nextTheme = parseStoredTheme(event.newValue);
        if (nextTheme) {
          setTheme(nextTheme);
        }
      }
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [remember]);

  useEffect(() => {
    // Keep the phone review available while the last package is still visible.
    const pricingEl = document.getElementById(
      mobile ? 'pilihan' : 'yuran-daftar',
    );
    if (!pricingEl || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        setIsPricingInView(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0 },
    );

    observer.observe(pricingEl);
    return () => observer.disconnect();
  }, [mobile]);

  function handleTogglePackage(id: PackageId) {
    updatePlan(toggleCourse(plan, id));
  }

  function updatePlan(next: typeof plan, mode = paymentMode) {
    setPrevious({ plan, paymentMode });
    setPlan(next);
    setPaymentMode(mode);
  }

  function undo() {
    if (!previous) return;
    setPlan(previous.plan);
    setPaymentMode(previous.paymentMode);
    setPrevious(null);
  }

  function handleRemember(next: boolean) {
    if (!next && !forgetSelection()) {
      setStorageError(true);
      return;
    }
    setStorageError(false);
    setRemember(next);
  }

  function handleClearSelection() {
    updatePlan(normalizePlan([]), 'penuh');
  }

  function handleToggleTheme() {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }

  return (
    <div className={selectedPackageIds.length ? 'has-picks' : undefined}>
      <Navbar
        selectedCount={selectedPackageIds.length}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />
      <OfflineBanner />
      <div className="sr-only" role="status">
        {selectedPackageIds.length
          ? 'Pilihan pakej ' +
            selectedPackageIds.join(', ') +
            ', jumlah RM' +
            calculateFeeSummary(selectedPackageIds).estimatedTotal
          : 'Tiada pakej dipilih'}
      </div>

      <main id="kandungan-utama" tabIndex={-1}>
        <HeroSection
          onFind={() => present(finder.current)}
          savedPlan={
            initial.remember &&
            remember &&
            !storageError &&
            selectedPackageIds.length > 0
              ? plan
              : undefined
          }
        />

        <CurriculumSection
          finder={finder}
          plan={plan}
          onApply={updatePlan}
          onToggleMode={(id) => updatePlan(toggleMode(plan, id))}
          onTogglePackage={handleTogglePackage}
        />
        <PricingAndRegister
          recordedIds={recordedIds}
          selectedPackageIds={selectedPackageIds}
          onTogglePackage={handleTogglePackage}
          onClearSelection={handleClearSelection}
          remember={remember}
          onRemember={handleRemember}
          storageError={storageError}
          paymentMode={paymentMode}
          onPaymentModeChange={(mode) => updatePlan(plan, mode)}
          onUndo={previous ? undo : undefined}
        />

        <StudentJourney />
        <AboutAndBenefits />
        <LecturersSection />
        <Convocation />
        <Testimonials />
        <OnlineHelp />
        <FaqSection />
      </main>

      <Footer />

      <FloatingSelectionBar
        recordedIds={recordedIds}
        selectedPackageIds={selectedPackageIds}
        isVisible={!isPricingInView}
      />
    </div>
  );
}
