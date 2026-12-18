import { autoAssignment, countdownLabel, daysUntilChristmas, formatLongDate, statusTone } from '../lib/logic';
import { useNow } from '../lib/useNow';
import { useStore } from '../store';
import { ElvesStamp } from './Bits';
import { Icon } from './Icons';
import { Seal } from './Seal';

export function Header({ onSeal }: { onSeal: () => void }) {
  const { state } = useStore();
  const now = useNow();
  const days = daysUntilChristmas(now);
  const missionTone = statusTone(state.missionStatus);
  const assignment = state.assignmentLabel.trim() || autoAssignment(now);

  return (
    <header className="header">
      <button type="button" className="header-seal" aria-label="Santa's Workshop, North Pole" onClick={onSeal}>
        <Seal />
      </button>
      <div className="date-line">
        <Icon name="calendar" />
        <span>{formatLongDate(now)}</span>
      </div>
      <div className="header-right">
        <div className={days <= 0 ? 'countdown merry' : 'countdown'}>
          <Icon name={days <= 0 ? 'spark' : 'hourglass'} />
          {countdownLabel(days)}
        </div>
        <div className="meta">
          <div>
            <span className="label">Assignment</span>
            <strong>{assignment}</strong>
          </div>
          <div>
            <span className="label">Mission Status</span>
            <strong className={`tone-${missionTone}`}>{state.missionStatus}</strong>
          </div>
          <div>
            <span className="label">Next Report to Santa</span>
            <strong>{state.nextReport}</strong>
          </div>
        </div>
        <ElvesStamp />
      </div>
    </header>
  );
}
