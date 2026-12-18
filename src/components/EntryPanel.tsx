import BrandMark from './BrandMark';
import { useEffect, useRef, useState } from 'react';
import { clearSavedDemo, downloadSavedDemoCopy, savedDemoDate, type DemoMode } from '../lib/demoStorage';

// Never present credential inputs until a real account system exists.
export default function EntryPanel({ focusSignal, onGuest }: {
  focusSignal: number;
  onGuest: (mode: DemoMode) => void;
}) {
  const [showPreview, setShowPreview] = useState(false);
  const [savedConsent, setSavedConsent] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmCopy, setConfirmCopy] = useState(false);
  const [notice, setNotice] = useState('');
  const panelRef = useRef<HTMLDivElement>(null);
  const previewToggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (focusSignal === 0) return;
    setShowPreview(true);
    previewToggleRef.current?.focus();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    panelRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
  }, [focusSignal]);

  return (
    <div className="panel" id="panel" ref={panelRef}>
      <BrandMark tone="onLight" size={44} className="smallmark" title="" />
      <span className="kicker">START HERE · EARLY ACCESS</span>
      <h2>Jump in and look around.</h2>
      <p>The demo is open — no account, no sign-in needed.</p>
      <div className="guest-entry primary-cta">
        <p className="guest-note local-demo-notice">
          Choose a fictional explorer. This is a local demo, not a private account.
          Please don’t enter real names, contact details, passwords, or private information.
        </p>
        <button className="primary" type="button" onClick={() => onGuest('temporary')}>
          Try the demo →
        </button>
        <p className="guest-note">
          Temporary visit: your progress stays in this tab while you explore.
          Refreshing, leaving the demo, or closing the tab clears it.
        </p>

        <button className="secondary" type="button" aria-expanded={savedConsent}
          onClick={() => { setSavedConsent((v) => !v); setConfirmClear(false); setConfirmCopy(false); }}>
          Continue or save a demo on this browser
        </button>
        {savedConsent && (
          <div className="local-demo-notice" role="group" aria-label="Saved demo privacy notice">
            <p>Use this only on a browser you trust. Anyone using the same browser can open its
              saved demo progress, writing and scores. There is no password protection or cloud sync.
              Saved progress stays here until you clear it. We recommend clearing it when you finish or before lending this device. {savedDemoDate() ? "Last updated: " + savedDemoDate() + "." : ""}</p>
            <button className="primary" type="button" onClick={() => onGuest('saved')}>
              I understand — open saved demo
            </button>
            <button className="secondary" type="button" onClick={() => setSavedConsent(false)}>Cancel</button>
          </div>
        )}
      </div>

      <div className="accounts-preview">
        <p className="fine">Parent and family accounts aren’t available yet.</p>
        <button ref={previewToggleRef} type="button" className="preview-toggle" aria-expanded={showPreview}
          onClick={() => setShowPreview((v) => !v)}>
          {showPreview ? 'Hide account information' : 'About future family accounts'}
        </button>
        {showPreview && <div className="accounts-preview-body">
          <p className="preview-tag" role="note">Coming later — no signup or sign-in in the demo.</p>
          <p>Family accounts and private parent access will come in a future release.
            No credentials are requested or collected here.</p>
        </div>}

        <button className="preview-toggle" type="button" aria-expanded={confirmCopy}
          onClick={() => { setConfirmCopy((v) => !v); setConfirmClear(false); setNotice(''); }}>
          Download a copy of saved demo data
        </button>
        {confirmCopy && <div className="local-demo-notice" role="group" aria-label="Download saved demo confirmation">
          <p>For a grown-up on a trusted device: the downloaded JSON copy may contain writing, local scores and activity. It is not encrypted or password-protected. It is a readable record, not an importable session. Do not share it or leave it on a public computer.</p>
          <button className="primary" type="button" onClick={() => {
            setNotice(downloadSavedDemoCopy() ? 'Download requested. Keep the file private, or delete it when no longer needed.' : 'No saved demo data could be read from this browser.');
            setConfirmCopy(false);
          }}>Download unencrypted copy</button>
          <button className="secondary" type="button" onClick={() => setConfirmCopy(false)}>Cancel</button>
        </div>}
        <button className="preview-toggle" type="button" aria-expanded={confirmClear}
          onClick={() => { setConfirmClear((v) => !v); setConfirmCopy(false); setSavedConsent(false); setNotice(''); }}>
          Clear saved demo data on this browser
        </button>
        {confirmClear && <div className="local-demo-notice" role="group" aria-label="Clear saved demo confirmation">
          <p>This permanently removes all saved Promised Road demo progress, writing, settings,
            bookmarks and arcade scores from this browser. It does not remove data from any other website.</p>
          <button className="primary" type="button" onClick={() => {
            const ok = clearSavedDemo();
            setNotice(ok ? 'Saved demo data cleared from this browser.' :
              'The browser blocked some cleanup. Close other demo tabs and clear this site’s stored data in browser settings.');
            setConfirmClear(false);
          }}>Clear saved demo data</button>
          <button className="secondary" type="button" onClick={() => setConfirmClear(false)}>Keep saved data</button>
        </div>}
        {notice && <p className="message" role="status">{notice}</p>}
      </div>
    </div>
  );
}
