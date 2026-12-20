import { useState, type FormEvent } from 'react';
import { Ornament, PetIcon, ScorePill } from '../components/Bits';
import { ColorPicker } from '../components/ColorPicker';
import { Icon } from '../components/Icons';
import { MessagePane } from '../components/MessagePane';
import { contrastInk, readableInk } from '../lib/colors';
import { displayScore, formatNum, nameList, paySummary, recentObservations, standingLooksListed, statusTone } from '../lib/logic';
import { clearObservationLine, observationColor, selectObservationLine } from '../lib/observations';
import { useStore } from '../store';

export function Dashboard({ parents }: { parents: boolean }) {
  const { state, setStatus, setGift, addObservation, updateObservation, removeObservation, setObservationColor, setChildReport, updateChild } =
    useStore();
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [selectedLines, setSelectedLines] = useState<Record<string, string>>({});
  const names = nameList(state.children.map((child) => child.name));
  const unread = state.messages.filter((message) => message.unread).length;
  const payroll = paySummary(state.shifts, state.caneRate);

  const selectLine = (childId: string, observationId: string) => {
    setSelectedLines((current) => selectObservationLine(current, childId, observationId));
  };

  const addNote = (childId: string, event: FormEvent) => {
    event.preventDefault();
    const text = (drafts[childId] ?? '').trim();
    if (!text) return;
    const observationId = addObservation(childId, text, 'positive', false);
    setDrafts((current) => ({ ...current, [childId]: '' }));
    if (observationId) selectLine(childId, observationId);
  };

  return (
    <div className={parents ? 'dash parents' : 'dash'} id="dashboard">
      <section className="card assign">
        <header className="card-h green">
          <Icon name="home" /> Household Assignment
        </header>
        <div className="card-b assign-body">
          <h2 className="family-name">{state.familyName}</h2>
          <p className="monitor">
            Monitoring:{' '}
            {state.children.length === 0
              ? 'the quiet house'
              : state.children.map((child, index) => (
                  <span key={child.id}>
                    {index > 0 ? (index === state.children.length - 1 ? ' & ' : ', ') : null}
                    <Ornament color={child.color} /> {child.name}
                  </span>
                ))}
          </p>
          <div className="assign-meta">
            <span className="meta-chip">
              <Icon name="spark" size={14} /> Lead Scout Elf · {state.scoutElf}
            </span>
            <span className="meta-chip">
              <Icon name="pin" size={14} /> {state.location}
            </span>
          </div>
          <div className="squad">
            <span className="squad-label">Elf Pets Squad</span>
            <div className="pet-row">
              {state.pets.map((pet) => (
                <span key={pet.id} className="pet-badge">
                  <PetIcon kind={pet.kind} />
                  <span>
                    <strong>{pet.name}</strong>
                    <small>{pet.detail ? `${pet.species} · ${pet.detail}` : pet.species}</small>
                  </span>
                </span>
              ))}
            </div>
          </div>
          <p className="quiet-line">Listening post for {names}.</p>
        </div>
      </section>

      <section className="card status">
        <header className="card-h red">
          <Icon name="equalizer" /> Household Status
        </header>
        <ul className="status-list">
          {state.statuses.map((row) => {
            const tone = statusTone(row.value);
            if (parents) {
              return (
                <li key={row.id} className="status-item">
                  <label className="status-edit">
                    <span className="status-label">{row.label}</span>
                    <input
                      value={row.value}
                      maxLength={60}
                      onChange={(event) => setStatus(row.id, event.target.value)}
                      onBlur={(event) => setStatus(row.id, event.target.value, true)}
                      list={`status-${row.id}`}
                    />
                    <datalist id={`status-${row.id}`}>
                      {row.options.map((option) => (
                        <option key={option} value={option} />
                      ))}
                    </datalist>
                  </label>
                </li>
              );
            }
            return (
              <li key={row.id} className="status-item">
                <div className="status-row">
                  <span className="status-label">{row.label}</span>
                  <span className={`status-value tone-${tone}`}>
                    {tone === 'warn' ? <Icon name="warn" size={15} /> : <span className="led" />}
                    {row.value}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="card nice">
        <header className="card-h green">
          <Icon name="eye" /> Nice List Monitoring
        </header>
        <div className="card-b">
          <div className="nice-head">
            <span>Name</span>
            <span>Nice List Status</span>
            <span>Recent Observations</span>
            <span>Overall</span>
          </div>
          {state.children.length === 0 ? <p className="empty">The Nice List is waiting for names.</p> : null}
          {state.children.map((child) => {
            const score = displayScore(child);
            const listed = standingLooksListed(child.standing);
            const recent = parents ? child.observations : recentObservations(child, 3);
            const statusInk = readableInk(child.statusColor);
            const selectedId = selectedLines[child.id];
            const selectedObservation = child.observations.find((item) => item.id === selectedId) ?? null;
            return (
              <div key={child.id} className="kid-block">
                <div className="nice-row">
                  <div className="who">
                    <Ornament color={child.color} />
                    <span>
                      <strong>{child.name}</strong>
                      <small> · {child.age}</small>
                    </span>
                  </div>
                  {parents ? (
                    <label className="standing-edit">
                      <span className="sr">Nice List status for {child.name}</span>
                      <input
                        value={child.standing}
                        maxLength={48}
                        style={{ color: statusInk, borderColor: child.statusColor }}
                        onChange={(event) => setChildReport(child.id, { standing: event.target.value })}
                        onBlur={(event) => setChildReport(child.id, { standing: event.target.value.trim() || 'ON THE NICE LIST' })}
                      />
                    </label>
                  ) : (
                    <div className={listed ? 'standing' : 'standing watch'} style={{ color: statusInk }}>
                      {listed ? (
                        <span className="check-bubble" style={{ background: child.statusColor, color: contrastInk(child.statusColor) }}>
                          <Icon name="check" size={12} />
                        </span>
                      ) : (
                        <Icon name="warn" size={15} />
                      )}
                      {child.standing}
                    </div>
                  )}
                  {parents ? (
                    <div className="obs-editor">
                      {recent.map((item) => {
                        const lineColor = observationColor(item, child.detailsColor);
                        const lineInk = readableInk(lineColor);
                        const selected = selectedId === item.id;
                        return (
                          <div
                            key={item.id}
                            className={selected ? 'obs-line selected' : 'obs-line'}
                            aria-current={selected ? 'true' : undefined}
                            onClick={() => selectLine(child.id, item.id)}
                          >
                            <input
                              value={item.text}
                              maxLength={280}
                              aria-label={`Observation for ${child.name}`}
                              style={{ color: lineInk, borderColor: lineColor }}
                              onFocus={() => selectLine(child.id, item.id)}
                              onChange={(event) => updateObservation(child.id, item.id, event.target.value)}
                            />
                            <button
                              type="button"
                              className="btn tiny danger"
                              onClick={(event) => {
                                event.stopPropagation();
                                removeObservation(child.id, item.id);
                                setSelectedLines((current) => clearObservationLine(current, child.id, item.id));
                              }}
                            >
                              Delete
                            </button>
                          </div>
                        );
                      })}
                      <form className="obs-line" onSubmit={(event) => addNote(child.id, event)}>
                        <input
                          value={drafts[child.id] ?? ''}
                          maxLength={280}
                          placeholder="Add an observation"
                          aria-label={`New observation for ${child.name}`}
                          onChange={(event) => setDrafts((current) => ({ ...current, [child.id]: event.target.value }))}
                        />
                        <button type="submit" className="btn tiny">
                          Add
                        </button>
                      </form>
                      {selectedObservation ? (
                        <ColorPicker
                          label={`${child.name} selected detail color`}
                          value={observationColor(selectedObservation, child.detailsColor)}
                          onChange={(nextColor) => setObservationColor(child.id, selectedObservation.id, nextColor)}
                        />
                      ) : (
                        <p className="obs-color-hint">Select a detail line, then pick its color.</p>
                      )}
                    </div>
                  ) : (
                    <ul className="obs-list">
                      {recent.length === 0 ? <li>The elves are still watching.</li> : null}
                      {recent.map((item) => {
                        const lineColor = observationColor(item, child.detailsColor);
                        return (
                          <li
                            key={item.id}
                            className={item.tone === 'review' ? 'review' : ''}
                            style={{ color: readableInk(lineColor), ['--obs-accent' as string]: lineColor }}
                          >
                            {item.text}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  {parents ? (
                    <div className="score-edit">
                      <label>
                        <span className="sr">Overall percent for {child.name}</span>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={score}
                          onChange={(event) => setChildReport(child.id, { score: Number(event.target.value) })}
                        />
                      </label>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={score}
                        aria-label={`${child.name} overall percent`}
                        onChange={(event) => setChildReport(child.id, { score: Number(event.target.value) })}
                      />
                    </div>
                  ) : (
                    <ScorePill score={score} />
                  )}
                </div>
                {parents ? (
                  <div className="kid-colors">
                    <ColorPicker
                      label={`${child.name} status color`}
                      value={child.statusColor}
                      onChange={(statusColor) => updateChild(child.id, { statusColor })}
                    />
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>

      <section className="card messages">
        <header className="card-h red">
          <Icon name="mail" /> Messages from Santa
          {unread > 0 ? <span className="badge">{unread}</span> : null}
        </header>
        <div className="card-b flush">
          <MessagePane parents={parents} />
        </div>
      </section>

      <section className="card gifts">
        <header className="card-h green">
          <Icon name="gift" /> Gift Preparation
        </header>
        <div className="card-b gift-list">
          {state.children.map((child) => (
            <div key={child.id} className="gift-row">
              <div className="gift-top">
                <span>
                  <Ornament color={child.color} /> {child.name}&apos;s Gifts
                </span>
                {parents ? (
                  <span className="gift-edit">
                    <input
                      value={child.gift.label}
                      maxLength={40}
                      aria-label={`${child.name} gift label`}
                      onChange={(event) => setGift(child.id, { label: event.target.value })}
                    />
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={child.gift.progress}
                      aria-label={`${child.name} gift percent`}
                      onChange={(event) => setGift(child.id, { progress: Number(event.target.value) })}
                    />
                  </span>
                ) : (
                  <strong>
                    {child.gift.label} — {child.gift.progress}%
                  </strong>
                )}
              </div>
              {parents ? (
                <input
                  className="codename-edit"
                  value={child.gift.codename}
                  maxLength={48}
                  aria-label={`${child.name} gift codename`}
                  onChange={(event) => setGift(child.id, { codename: event.target.value })}
                />
              ) : (
                <div className="codename">{child.gift.codename}</div>
              )}
              <div className="bar" aria-hidden="true">
                <span style={{ width: `${child.gift.progress}%` }} />
              </div>
              {parents ? (
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={child.gift.progress}
                  aria-label={`${child.name} gift progress`}
                  onChange={(event) => setGift(child.id, { progress: Number(event.target.value) })}
                />
              ) : null}
            </div>
          ))}
        </div>
      </section>

      <section className="card elf">
        <header className="card-h red">
          <Icon name="coffee" /> Elf Work Station
        </header>
        <div className="card-b elf-list">
          <div className="elf-row">
            <span>{state.scoutElf ? `${state.scoutElf}'s hours` : 'Hours worked'}</span>
            <strong>{formatNum(payroll.hours)}</strong>
          </div>
          <div className="elf-row">
            <span>{state.scoutElf ? `${state.scoutElf}'s coffee` : 'Coffee'}</span>
            <strong>{state.coffeeCups} cups</strong>
          </div>
          <div className="elf-row">
            <span>Elf Pet Treats Dispensed</span>
            <strong>{state.treatsDispensed}</strong>
          </div>
          {state.pets.map((pet) => (
            <div key={pet.id} className="pet-meter">
              <PetIcon kind={pet.kind} />
              <div>
                <div className="pet-meter-label">
                  {pet.role} — {pet.name}
                </div>
                <div className="bar slim" aria-hidden="true">
                  <span style={{ width: `${pet.meter}%` }} />
                </div>
              </div>
              <strong>{pet.meter}</strong>
            </div>
          ))}
          <div className="elf-row">
            <span>Candy canes</span>
            <strong>{state.caneRate} per hour</strong>
          </div>
          <div className="elf-row">
            <span>Unread letters from Santa</span>
            <span className={unread > 0 ? 'badge' : 'badge quiet'}>{unread}</span>
          </div>
          <div className="elf-row">
            <span>Vacation Requests</span>
            <strong className="denied-text">{state.vacation}</strong>
          </div>
          <div className="elf-row">
            <span>North Pole Connection</span>
            <span className="secure">
              <span className="pulse" /> Secure
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
