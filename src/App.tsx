import { useEffect, useRef, useState } from 'react';
import { prepareArtwork, ISAIAH_ART } from './lib/artwork';
import { SPREADS } from './prototype/creationSpreads';
import AppRail from './components/AppRail';
import CollectionView from './components/CollectionView';
import { stopSpeaking } from './lib/speak';
import Masthead from './components/Masthead';
import SceneCarousel from './components/SceneCarousel';
import EntryPanel from './components/EntryPanel';
import ExplorerSelect from './components/ExplorerSelect';
import JourneyView from './components/JourneyView';
import ChapterFlow from './components/chapter/ChapterFlow';
import Arcade from './components/arcade/Arcade';
import ParentView from './components/ParentView';
import BrandDialog, { type InfoKind } from './components/BrandDialog';
import { useStore } from './lib/store';
import { explorerById } from './content/explorers';
import { NAV_KEY, type DemoMode } from './lib/demoStorage';

type View = 'landing' | 'explorers' | 'journey' | 'chapter' | 'arcade' | 'parent' | 'books' | 'passport';

// Never automatically reveal a prior visitor's saved record on reload.
// A visitor who explicitly opens the saved demo can resume where it left off,
// but must request the grown-up view again (it may contain past writing).
function loadNav(): { view: View; explorerId: string | null } {
  try {
    const d = JSON.parse(localStorage.getItem(NAV_KEY) || '{}');
    if (d && typeof d.explorerId === 'string' && explorerById(d.explorerId)?.chapterId) {
      const view = (['journey', 'chapter', 'arcade', 'books', 'passport'].includes(d.view))
        ? d.view as View : 'journey';
      return { view, explorerId: d.explorerId };
    }
  } catch { /* no readable saved navigation */ }
  return { view: 'explorers', explorerId: null };
}

export default function App() {
  const store = useStore();
  const [view, setView] = useState<View>('landing');
  const [explorerId, setExplorerId] = useState<string | null>(null);
  const [parentOrigin, setParentOrigin] = useState<'journey' | 'chapter'>('journey');
  const [pendingParent, setPendingParent] = useState<'journey' | 'chapter' | null>(null);
  const parentDialog = useRef<HTMLDialogElement>(null);
  const [info, setInfo] = useState<InfoKind>(null);
  const [focusSignal, setFocusSignal] = useState(0);
  // R3: while an arcade round is live, intercept navigation away so it can't be
  // silently discarded. `pendingNav` holds the destination awaiting confirmation.
  const [arcadeActive, setArcadeActive] = useState(false);
  const [pendingNav, setPendingNav] = useState<View | null>(null);

  useEffect(() => {
    if (store.mode !== 'saved' || view === 'landing') return;
    try {
      localStorage.setItem(NAV_KEY, JSON.stringify({ view: view === 'parent' ? parentOrigin : view, explorerId }));
    } catch { /* resume is optional; the session still works */ }
  }, [view, explorerId, parentOrigin, store.mode]);

  const openDemo = (mode: DemoMode) => {
    const next = mode === 'saved' ? loadNav() : { view: 'explorers' as const, explorerId: null };
    // Do not load lesson media for public landing-page visitors who never enter.
    [...Object.values(ISAIAH_ART), ...SPREADS.map((spread) => spread.img)].forEach((src) => { void prepareArtwork(src).catch(() => {}); });
    store.beginDemo(mode);
    setPendingParent(null);
    setExplorerId(next.explorerId);
    setView(next.view);
  };
  const leaveDemo = () => {
    stopSpeaking();
    store.beginDemo('temporary');
    setPendingParent(null);
    setExplorerId(null);
    setView('landing');
  };

  const openParent = (from: 'journey' | 'chapter') => {
    if (view === 'parent') return;
    setPendingParent(from);
  };
  useEffect(() => {
    if (pendingParent && parentDialog.current && !parentDialog.current.open) parentDialog.current.showModal();
  }, [pendingParent]);

  // Large-text access support toggles a body class.
  const largeText = explorerId ? store.getAccess(explorerId).largeText : false;
  useEffect(() => {
    document.body.classList.toggle('pr-large', largeText);
  }, [largeText]);

  if (view === 'explorers') {
    return (
      <ExplorerSelect
        onPick={(id) => {
          setExplorerId(id);
          setView('journey');
        }}
        onLeave={leaveDemo}
        onFreshDemo={() => {
          stopSpeaking();
          store.resetChapter('ellis', 'genesis-01');
          setExplorerId('ellis');
          setView('chapter');
        }}
      />
    );
  }
  if (explorerId && ['journey', 'chapter', 'arcade', 'parent', 'books', 'passport'].includes(view)) {
    const navigate = (next: View) => {
      if (arcadeActive && next !== 'arcade') { setPendingNav(next); return; } // guard a live round
      if (next === 'landing') { leaveDemo(); return; }
      stopSpeaking();
      setView(next);
    };
    const leaveGame = () => {
      const t = pendingNav;
      setArcadeActive(false);
      setPendingNav(null);
      if (t === 'landing') leaveDemo();
      else if (t) { stopSpeaking(); setView(t); }
    };
    let page;
    if (view === 'journey') page = <JourneyView explorerId={explorerId} onBegin={() => navigate('chapter')} onLeave={() => navigate('explorers')} onParent={() => openParent('journey')} />;
    else if (view === 'arcade') page = <Arcade explorerId={explorerId} onExit={() => navigate('journey')} onActiveChange={setArcadeActive} />;
    else if (view === 'books' || view === 'passport') page = <CollectionView explorerId={explorerId} passport={view === 'passport'} onBegin={() => navigate('chapter')} />;
    else if (view === 'chapter') page = <ChapterFlow explorerId={explorerId} onLeave={() => navigate('journey')} onParent={() => openParent('chapter')} />;
    else page = <ParentView explorerId={explorerId} onLeave={() => navigate('landing')} onBack={() => navigate(parentOrigin)} />;
    return <div className={`app-frame${view === 'chapter' ? ' in-chapter' : ''}`}>
      <AppRail explorerId={explorerId} active={view === 'chapter' ? 'journey' : view === 'parent' ? null : view as 'journey' | 'arcade' | 'books' | 'passport'} onNavigate={navigate} onSwitch={() => navigate('explorers')} onLeave={() => navigate('landing')} onParent={() => openParent(view === 'chapter' ? 'chapter' : 'journey')} />
      <div className="app-content">
        <div className="demo-mode-strip" role="note">
          {store.mode === 'temporary' ? 'Temporary demo · no saved data loaded; progress clears when you leave.' : 'Local saved demo · visible to anyone using this browser.'}
        </div>
        {page}
      </div>
      {pendingParent && (
        <dialog className="brand-dialog" aria-labelledby="parent-consent-title" ref={parentDialog}
          onCancel={() => setPendingParent(null)} onClose={() => setPendingParent(null)}>
          <span className="kicker">LOCAL DEMO ONLY</span>
          <h2 id="parent-consent-title">Open the grown-up demo view?</h2>
          <p>This shows the fictional explorer’s learning activity and any writing entered during this demo.
            It is not a private or password-protected parent account. Only open it if this is progress you intend to view.</p>
          {arcadeActive && <p>This will also end the unfinished arcade round.</p>}
          <button className="primary" onClick={() => {
            setParentOrigin(pendingParent);
            setArcadeActive(false);
            setPendingParent(null);
            stopSpeaking();
            setView('parent');
          }}>Open demo records</button>
          <button className="secondary" autoFocus onClick={() => setPendingParent(null)}>Stay here</button>
        </dialog>
      )}
      {pendingNav && (
        <div className="nav-guard-scrim" role="dialog" aria-modal="true" aria-labelledby="navguard-h" onKeyDown={(e) => { if (e.key === 'Escape') setPendingNav(null); }}>
          <div className="nav-guard">
            <h2 id="navguard-h">Leave this game?</h2>
            <p>Your round isn’t finished yet. If you leave now, this round will be lost.</p>
            <div className="nav-guard-btns">
              <button className="primary" autoFocus onClick={() => setPendingNav(null)}>Stay in the game</button>
              <button className="ghost" onClick={leaveGame}>Leave game</button>
            </div>
          </div>
        </div>
      )}
    </div>;
  }

  return (
    <>
      <Masthead onInfo={(k) => setInfo(k)} onSignIn={() => setFocusSignal((n) => n + 1)} />
      <main className="shell">
        <SceneCarousel />
        <section className="entry">
          <span className="preview-label">EARLY ACCESS BUILD</span>
          <EntryPanel focusSignal={focusSignal} onGuest={openDemo} />
          <div className="entry-footer">The Promised Road · A Bible adventure for growing minds.</div>
        </section>
      </main>
      <BrandDialog
        kind={info}
        onClose={() => setInfo(null)}
        onStart={() => {
          setInfo(null);
          setFocusSignal((n) => n + 1);
        }}
      />
    </>
  );
}
