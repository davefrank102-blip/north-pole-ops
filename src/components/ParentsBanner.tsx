import { useState } from 'react';
import { useStore } from '../store';

export function ParentsBanner({ onExit }: { onExit: () => void }) {
  const { state, updateMission, updateChild, updatePet, reset } = useStore();
  const [armed, setArmed] = useState(false);

  return (
    <div className="parents-banner" role="region" aria-label="Parents Mode">
      <div className="parents-banner-row">
        <strong>PARENTS MODE — Edits save automatically</strong>
        <button type="button" className="btn exit-kids" onClick={onExit}>
          Exit to Kids View
        </button>
      </div>
      <p className="parents-hint">Press Esc to leave.</p>
      <details className="family-drawer">
        <summary>Elf &amp; Family Details</summary>
        <div className="drawer-body">
          <div className="form-grid">
            <label className="field">
              <span>Family name</span>
              <input
                value={state.familyName}
                maxLength={60}
                onChange={(event) => updateMission({ familyName: event.target.value.slice(0, 60) })}
                onBlur={(event) => updateMission({ familyName: event.target.value.trim().slice(0, 60) || 'Frank Family' })}
              />
            </label>
            <label className="field">
              <span>Location</span>
              <input
                value={state.location}
                maxLength={80}
                onChange={(event) => updateMission({ location: event.target.value.slice(0, 80) })}
                onBlur={(event) => updateMission({ location: event.target.value.trim().slice(0, 80) || 'Manasquan, NJ' })}
              />
            </label>
            <label className="field">
              <span>Lead Scout Elf</span>
              <input
                value={state.scoutElf}
                maxLength={40}
                onChange={(event) => updateMission({ scoutElf: event.target.value.slice(0, 40) })}
                onBlur={(event) => updateMission({ scoutElf: event.target.value.trim().slice(0, 40) || 'Pennsy' })}
              />
            </label>
            <label className="field">
              <span>Assignment</span>
              <input
                value={state.assignmentLabel}
                maxLength={40}
                placeholder="Leave blank to follow today's date"
                onChange={(event) => updateMission({ assignmentLabel: event.target.value.slice(0, 40) })}
                onBlur={(event) => updateMission({ assignmentLabel: event.target.value.trim().slice(0, 40) })}
              />
            </label>
            <label className="field">
              <span>Mission status</span>
              <input
                value={state.missionStatus}
                maxLength={40}
                onChange={(event) => updateMission({ missionStatus: event.target.value.slice(0, 40) })}
                onBlur={(event) => updateMission({ missionStatus: event.target.value.trim().slice(0, 40) || 'ACTIVE' })}
              />
            </label>
            <label className="field">
              <span>Next report to Santa</span>
              <input
                value={state.nextReport}
                maxLength={60}
                onChange={(event) => updateMission({ nextReport: event.target.value.slice(0, 60) })}
                onBlur={(event) => updateMission({ nextReport: event.target.value.trim().slice(0, 60) || 'Tonight at Midnight' })}
              />
            </label>
            {state.children.map((child) => (
              <label key={child.id} className="field">
                <span>{child.name || 'Child'} &amp; age</span>
                <span className="split-field">
                  <input
                    value={child.name}
                    maxLength={40}
                    aria-label={`${child.name} name`}
                    onChange={(event) => updateChild(child.id, { name: event.target.value.slice(0, 40) })}
                    onBlur={(event) => updateChild(child.id, { name: event.target.value.trim().slice(0, 40) || child.name })}
                  />
                  <input
                    type="number"
                    min={0}
                    max={25}
                    value={child.age}
                    aria-label={`${child.name} age`}
                    onChange={(event) => updateChild(child.id, { age: Number(event.target.value) })}
                  />
                </span>
              </label>
            ))}
            {state.pets.map((pet) => (
              <label key={pet.id} className="field">
                <span>{pet.name} the {pet.species}</span>
                <input
                  value={pet.name}
                  maxLength={40}
                  aria-label={`${pet.name} name`}
                  onChange={(event) => updatePet(pet.id, { name: event.target.value.slice(0, 40) })}
                  onBlur={(event) => updatePet(pet.id, { name: event.target.value.trim().slice(0, 40) || 'Elf Pet' })}
                />
              </label>
            ))}
          </div>
          <button
            type="button"
            className="btn danger"
            onClick={() => {
              if (!armed) {
                setArmed(true);
                return;
              }
              reset();
              setArmed(false);
            }}
          >
            {armed ? 'Restore the original Frank mission' : 'Reset to the original mission'}
          </button>
        </div>
      </details>
    </div>
  );
}
