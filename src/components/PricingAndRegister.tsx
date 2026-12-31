import { RegistrationChecklist } from './RegistrationChecklist';
import { useState, useRef, useEffect } from 'react';
import {
  Undo2,
  Copy,
  MessageCircle,
  TriangleAlert,
  Check,
  WifiOff,
} from 'lucide-react';
import { useOffline } from './OfflineBanner';
import {
  PACKAGES,
  ADMIN_CONTACTS,
  PROGRAM_INFO as info,
  type PaymentMode,
  type PackageId,
} from '../data/speqsData';
import {
  calculateFeeSummary,
  overlapAdvice,
  buildRegistrationMessage,
  buildWhatsAppUrl,
} from '../utils/enrollment';
import { Intake } from './Intake';
import { PlanExport } from './PlanExport';
interface Props {
  remember: boolean;
  onRemember: (remember: boolean) => void;
  storageError: boolean;
  recordedIds: PackageId[];
  selectedPackageIds: PackageId[];
  onTogglePackage: (id: PackageId) => void;
  onClearSelection: () => void;
  onUndo?: () => void;
  paymentMode: PaymentMode;
  onPaymentModeChange: (mode: PaymentMode) => void;
}
export function PricingAndRegister({
  selectedPackageIds: ids,
  remember,
  onRemember,
  storageError,
  recordedIds,
  onTogglePackage,
  onClearSelection,
  onUndo,
  paymentMode,
  onPaymentModeChange,
}: Props) {
  const summary = calculateFeeSummary(ids);
  const pricing = info.pricing;
  const message = buildRegistrationMessage(ids, paymentMode, recordedIds);
  const draft = useRef<HTMLTextAreaElement>(null);
  const [preview, setPreview] = useState(false);
  const offline = useOffline();
  const [copyState, setCopyState] = useState<
    'idle' | 'busy' | 'done' | 'manual'
  >('idle');
  const request = useRef(0);
  useEffect(() => {
    setCopyState('idle');
    return () => {
      request.current++;
    };
  }, [message]);
  useEffect(() => {
    if (copyState !== 'done') return;
    const timer = window.setTimeout(() => setCopyState('idle'), 2500);
    return () => window.clearTimeout(timer);
  }, [copyState]);
  async function copy() {
    const id = ++request.current;
    setCopyState('busy');
    try {
      await navigator.clipboard.writeText(message);
      if (id === request.current) setCopyState('done');
    } catch {
      if (id !== request.current) return;
      setCopyState('manual');
      setPreview(true);
      requestAnimationFrame(() => {
        draft.current?.focus();
        draft.current?.select();
      });
    }
  }
  return (
    <section className="block-section tint" id="yuran-daftar">
      <div className="wrap split">
        <div>
          <h2>Yuran dan pendaftaran</h2>
          <p className="fee-intake">
            <Intake />
          </p>
          <p className="fee-unit">
            RM{pricing.normalSingle} setiap pakej, termasuk pendaftaran.
          </p>
        </div>
        <div className="panel" id="pilihan">
          <div className="row plan-heading">
            <h3 id="plan-heading" tabIndex={-1}>
              Pilihan anda
            </h3>
            {onUndo && (
              <button
                className="doc"
                onClick={() => {
                  onUndo();
                  document
                    .getElementById('plan-heading')
                    ?.focus({ preventScroll: true });
                }}
              >
                <Undo2 size={16} /> Undur
              </button>
            )}
            {(ids.length > 0 || paymentMode !== 'penuh') && (
              <button className="link" onClick={onClearSelection}>
                Kosongkan
              </button>
            )}
          </div>
          <div className="options" role="group" aria-label="Pilihan pakej">
            {PACKAGES.map((p) => (
              <button
                key={p.id}
                aria-pressed={ids.includes(p.id)}
                onClick={() => onTogglePackage(p.id)}
              >
                {p.label} {ids.includes(p.id) && <Check size={16} />}
                <small>{p.day}</small>
              </button>
            ))}
          </div>
          <div className="fee-summary" aria-live="polite">
            {summary.hasSameDayOverlap && (
              <p className="warning">
                <TriangleAlert size={19} />
                {overlapAdvice(summary, recordedIds)} Sahkan waktu dengan urus
                setia.
              </p>
            )}
            {ids.length > 0 && (
              <div className="plan-recap">
                {summary.selectedPackages.map((p) => (
                  <small key={p.id}>
                    {p.label} · {p.day} ·{' '}
                    {recordedIds.includes(p.id) ? 'Rakaman' : 'Langsung'}
                  </small>
                ))}
                <a className="doc" href="#jadual">
                  Ubah jadual pilihan
                </a>
              </div>
            )}
            {summary.estimatedTotal !== null && (
              <p className="reference">
                <span className="row">
                  <strong>Jumlah yuran</strong>
                  <strong className="fee-value" key={summary.estimatedTotal}>
                    RM{summary.estimatedTotal.toLocaleString('en-MY')}
                  </strong>
                </span>
                <small>
                  {summary.count} pakej × RM{pricing.normalSingle} · Termasuk
                  pendaftaran
                </small>
              </p>
            )}
          </div>
          <fieldset>
            <legend>Kaedah bayaran</legend>
            {(['penuh', 'ansuran'] as const).map((mode) => (
              <label key={mode}>
                <input
                  type="radio"
                  name="kaedah"
                  checked={paymentMode === mode}
                  onChange={() => onPaymentModeChange(mode)}
                />
                {mode === 'penuh'
                  ? 'Penuh'
                  : 'Ansuran (' + info.installmentCount + ' kali)'}
              </label>
            ))}
          </fieldset>
          <h4 id="hubungi" tabIndex={-1}>
            Pertanyaan WhatsApp
          </h4>
          <div className="row message-actions">
            <button
              className="link"
              aria-expanded={preview}
              onClick={() => {
                setPreview(!preview);
                if (copyState === 'manual') setCopyState('idle');
              }}
            >
              {preview ? 'Tutup mesej' : 'Semak mesej'}
            </button>
            <button
              className="doc"
              onClick={copy}
              data-copy={copyState}
              disabled={copyState === 'busy'}
            >
              {copyState === 'done' ? <Check size={18} /> : <Copy size={16} />}
              {copyState === 'done' ? 'Disalin' : 'Salin mesej'}
            </button>
          </div>
          <div
            role="status"
            className={copyState === 'manual' ? 'copy-notice' : 'sr-only'}
          >
            {copyState === 'manual' &&
              'Sila salin teks yang dipilih secara manual.'}
            {copyState === 'done' && 'Mesej disalin.'}
          </div>
          {preview && (
            <textarea
              aria-label="Mesej WhatsApp"
              readOnly
              value={message}
              ref={draft}
              rows={7}
            />
          )}
          <small className="draft-notice">
            WhatsApp akan menerima draf pilihan pakej dan kaedah bayaran. Anda
            boleh menyuntingnya sebelum menghantar.
          </small>
          {offline && (
            <p className="warning offline-help" role="status">
              <WifiOff size={18} />
              Tiada sambungan internet. Salin mesej di atas dan hantar melalui
              WhatsApp apabila sambungan kembali.
            </p>
          )}
          <div className="admins">
            {ADMIN_CONTACTS.map((a) => (
              <a
                className="btn admin-btn"
                aria-label={'Buka WhatsApp ' + a.name + ' ' + a.phoneDisplay}
                key={a.id}
                href={buildWhatsAppUrl(
                  a.phoneRaw,
                  ids,
                  paymentMode,
                  recordedIds,
                )}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={18} />
                <span>
                  Buka WhatsApp · {a.name}
                  <small className="admin-phone">{a.phoneDisplay}</small>
                </span>
              </a>
            ))}
          </div>
          <small>
            {info.intakeStatus === 'closed'
              ? 'Tanya urus setia tentang ambilan seterusnya.'
              : info.intakeStatus === 'enquiries'
                ? 'Tarikh kelas dan tarikh tutup pendaftaran belum disahkan. Hubungi urus setia untuk maklumat terkini.'
                : 'Minta pengesahan jadual, yuran dan pautan pendaftaran rasmi.'}
          </small>
          {(ids.length > 0 || paymentMode !== 'penuh') && (
            <div className="plan-tools">
              <h4>Simpan pelan</h4>
              <label className="remember-plan">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(event) => onRemember(event.target.checked)}
                />
                Ingat pilihan saya pada peranti ini untuk lawatan seterusnya
              </label>
              {ids.length > 0 && (
                <PlanExport
                  packageIds={ids}
                  recordedIds={recordedIds}
                  paymentMode={paymentMode}
                />
              )}
            </div>
          )}
          {ids.length > 0 && (
            <RegistrationChecklist
              key={JSON.stringify([ids, recordedIds, paymentMode])}
              packageIds={ids}
              recordedIds={recordedIds}
              paymentMode={paymentMode}
            />
          )}
          {storageError && (
            <small role="status">
              Storan pelayar tidak tersedia. Semak tetapan pelayar untuk
              mengurus data yang disimpan.
            </small>
          )}
        </div>
        <div className="fee-details">
          <div className="normal-price-box">
            <span className="normal-price-label">{pricing.label}</span>
            <p className="normal-price-amount">
              RM{pricing.normalSingle}
              <small>1 pakej (termasuk yuran pendaftaran)</small>
            </p>
            <p className="normal-price-note">
              Merangkumi pengajian 16 minggu, nota PDF percuma, rakaman kuliah
              dan majlis konvokesyen khas. Bayaran secara ansuran (
              {info.installmentCount} kali) juga tersedia. Sahkan tarikh bayaran
              dengan urus setia.
            </p>
          </div>
          <details className="certificate-info">
            <summary>
              Apakah kegunaan sijil penyertaan?<span aria-hidden="true">+</span>
            </summary>
            <p>
              FPQS USIM mengeluarkan sijil penyertaan untuk program pembelajaran
              sepanjang hayat ini. Sijil ini boleh digunakan sebagai dokumen
              sokongan permohonan. Ia tidak memberikan kelayakan kemasukan ke
              program diploma atau ijazah.
            </p>
          </details>
          <h3>Selepas mendaftar</h3>
          <p>
            Semak e-mel pengesahan, termasuk folder spam. Sertai kumpulan
            WhatsApp bagi setiap pakej yang anda ambil.
          </p>
          <p>
            Jika memilih ansuran, bayaran pertama dikira sebagai salah satu
            daripada tiga kali bayaran. Urus setia akan berkongsi pautan bayaran
            seterusnya dalam kumpulan WhatsApp selepas minggu pertama kuliah.
          </p>
          <a className="doc" href="#perjalanan">
            Lihat perjalanan peserta
          </a>
        </div>
      </div>
    </section>
  );
}
