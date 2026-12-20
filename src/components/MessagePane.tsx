import { useEffect, useState } from 'react';
import { formatStamp, teamAddress } from '../lib/logic';
import { fromDateTimeLocal, toDateTimeLocal } from '../lib/letters';
import { useStore } from '../store';
import { Modal } from './Bits';
import { Santa } from './Santa';

export function MessagePane({ parents = false }: { parents?: boolean }) {
  const { state, markRead, addMessage, updateMessage, removeMessage } = useStore();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [from, setFrom] = useState('Santa Claus');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [signature, setSignature] = useState('Santa');
  const [when, setWhen] = useState(() => toDateTimeLocal(new Date().toISOString()));
  const [error, setError] = useState('');
  const [pendingDelete, setPendingDelete] = useState(false);
  const selected = state.messages.find((message) => message.id === selectedId) ?? state.messages[0] ?? null;

  useEffect(() => {
    if (!parents) setPendingDelete(false);
  }, [parents]);

  const choose = (id: string) => {
    setSelectedId(id);
    markRead(id);
  };

  const plant = () => {
    if (subject.trim().length < 3 || body.trim().length < 8) {
      setError('Santa needs a subject and a full letter.');
      return;
    }
    addMessage({
      from,
      subject,
      body,
      signature,
      at: fromDateTimeLocal(when) ?? new Date().toISOString(),
    });
    setSubject('');
    setBody('');
    setFrom('Santa Claus');
    setSignature('Santa');
    setWhen(toDateTimeLocal(new Date().toISOString()));
    setError('');
  };

  return (
    <div className={parents ? 'message-dock parents-dock' : 'message-dock'}>
      <div className="inbox-wrap">
        <div className="inbox">
          <div className="msg-list" role="listbox" aria-label="Messages from Santa">
            {state.messages.length === 0 ? <p className="empty">The desk is clear.</p> : null}
            {state.messages.map((message) => (
              <button
                key={message.id}
                type="button"
                role="option"
                aria-selected={selected?.id === message.id}
                className={`msg-item${selected?.id === message.id ? ' active' : ''}${message.unread ? ' unread' : ''}`}
                onClick={() => choose(message.id)}
              >
                <span className="msg-from">
                  {message.unread ? <span className="unread-dot" /> : null}
                  {message.from}
                </span>
                <span className="msg-subject">{message.subject}</span>
                <small>{formatStamp(message.at)}</small>
              </button>
            ))}
          </div>
          <div className="msg-view">
            {selected ? (
              <>
                <div className="letter-top">
                  <div className="santa-frame">
                    <Santa />
                  </div>
                  <div>
                    {parents ? (
                      <div className="letter-edit-grid">
                        <label className="field">
                          <span>Sender</span>
                          <input
                            value={selected.from}
                            maxLength={40}
                            onChange={(event) => updateMessage(selected.id, { from: event.target.value })}
                            onBlur={(event) => updateMessage(selected.id, { from: event.target.value }, true)}
                          />
                        </label>
                        <label className="field">
                          <span>Subject</span>
                          <input
                            value={selected.subject}
                            maxLength={80}
                            onChange={(event) => updateMessage(selected.id, { subject: event.target.value })}
                            onBlur={(event) => updateMessage(selected.id, { subject: event.target.value }, true)}
                          />
                        </label>
                        <label className="field">
                          <span>Date and time</span>
                          <input
                            type="datetime-local"
                            value={toDateTimeLocal(selected.at)}
                            onChange={(event) => {
                              const next = fromDateTimeLocal(event.target.value);
                              if (next) updateMessage(selected.id, { at: next }, true);
                            }}
                          />
                        </label>
                        <label className="field">
                          <span>Signature</span>
                          <input
                            value={selected.signature}
                            maxLength={40}
                            onChange={(event) => updateMessage(selected.id, { signature: event.target.value })}
                            onBlur={(event) => updateMessage(selected.id, { signature: event.target.value }, true)}
                          />
                        </label>
                      </div>
                    ) : (
                      <>
                        <p className="msg-kicker">{selected.from}</p>
                        <h3 className="letter-title">{selected.subject}</h3>
                        <p className="msg-when">{formatStamp(selected.at)}</p>
                      </>
                    )}
                  </div>
                </div>
                {parents ? (
                  <label className="field">
                    <span>Greeting and letter</span>
                    <textarea
                      rows={8}
                      value={selected.body}
                      maxLength={4000}
                      onChange={(event) => updateMessage(selected.id, { body: event.target.value })}
                      onBlur={(event) => updateMessage(selected.id, { body: event.target.value }, true)}
                    />
                  </label>
                ) : (
                  <div className="letter-sheet">
                    <p className="letter">{selected.body}</p>
                    <p className="signature">{selected.signature}</p>
                  </div>
                )}
                {parents ? (
                  <div className="row-actions">
                    <button type="button" className="btn danger" onClick={() => setPendingDelete(true)}>
                      Delete letter
                    </button>
                  </div>
                ) : null}
              </>
            ) : (
              <p className="empty">The desk is quiet.</p>
            )}
          </div>
        </div>
      </div>
      {parents ? (
        <section className="parents-letter">
          <p className="lede">File a new letter from Santa. It lands unread on the workshop desk.</p>
          <div className="letter-edit-grid">
            <label className="field">
              <span>Sender</span>
              <input value={from} onChange={(event) => setFrom(event.target.value)} maxLength={40} />
            </label>
            <label className="field">
              <span>Subject</span>
              <input value={subject} onChange={(event) => setSubject(event.target.value)} maxLength={80} placeholder="A note before breakfast" />
            </label>
            <label className="field">
              <span>Date and time</span>
              <input type="datetime-local" value={when} onChange={(event) => setWhen(event.target.value)} />
            </label>
            <label className="field">
              <span>Signature</span>
              <input value={signature} onChange={(event) => setSignature(event.target.value)} maxLength={40} />
            </label>
          </div>
          <label className="field">
            <span>Greeting and letter</span>
            <textarea
              rows={4}
              value={body}
              onChange={(event) => setBody(event.target.value)}
              maxLength={4000}
              placeholder={`${teamAddress(state.scoutElf, state.pets)} — a note for the morning`}
            />
          </label>
          {error ? <p className="form-error">{error}</p> : null}
          <button type="button" className="btn primary" onClick={plant}>
            Add Santa&apos;s letter
          </button>
        </section>
      ) : null}
      {pendingDelete && selected ? (
        <Modal
          title="Remove this letter?"
          body={`“${selected.subject}” will leave the workshop desk.`}
          confirmLabel="Delete letter"
          onClose={() => setPendingDelete(false)}
          onConfirm={() => {
            removeMessage(selected.id);
            setPendingDelete(false);
            setSelectedId(null);
          }}
        />
      ) : null}
    </div>
  );
}
