import InnerBar from './InnerBar';
import { EXPLORERS } from '../content/explorers';
import { useStore } from '../lib/store';
import { useState } from 'react';

export default function ExplorerSelect({
  onPick,
  onLeave,
  onFreshDemo,
}: {
  onPick: (explorerId: string) => void;
  onLeave: () => void;
  onFreshDemo: () => void;
}) {
  const { mode } = useStore();
  const [confirmFresh, setConfirmFresh] = useState(false);
  return (
    <div className="app-journey">
      <InnerBar explorerId={null} onLeave={onLeave} leaveLabel="← Back to start" showParent={false} />
      <div className="inner-wrap">
        <div className="chap-head">
          <span className="chap-kicker">WHO'S READING TODAY?</span>
          <h2 className="chap-title">Choose your explorer</h2>
          <p className="chap-passage">{mode === 'temporary' ? 'Temporary visit with fictional explorers; no earlier records are loaded.' : 'Fictional explorers saved locally; these are not private accounts.'}</p>
        </div>
        <div className="explorer-grid">
          {EXPLORERS.map((e) => {
            const ready = e.chapterId != null;
            return (
              <button
                key={e.id}
                className="explorer-card"
                disabled={!ready}
                onClick={() => ready && onPick(e.id)}
              >
                <div className="avatar" style={{ background: e.tint }}>
                  {e.name.charAt(0)}
                </div>
                <h3>{e.name}</h3>
                <div className="grade">{e.gradeLabel}</div>
                {!ready && <div className="soon">Chapter coming soon</div>}
              </button>
            );
          })}
        </div>
        <section className="demo-reset" aria-label="Try the first-time experience">
          <h3>See Ellis’s first day</h3>
          <p>Restart Ellis’s demo lesson, including his saved writing, and see Isaiah’s welcome again. Arcade scores stay saved.</p>
          <button className="pr-primary" onClick={() => setConfirmFresh(true)}>Start fresh demo as Ellis</button>
          {confirmFresh && <div className="local-demo-notice" role="group" aria-label="Restart lesson confirmation">
            <p>This removes Ellis’s current lesson progress and any writing in this demo. Arcade scores are not affected.</p>
            <button className="pr-primary" onClick={onFreshDemo}>Restart Ellis’s lesson</button>
            <button className="pr-secondary" onClick={() => setConfirmFresh(false)}>Cancel</button>
          </div>}
        </section>
      </div>
    </div>
  );
}
