import { useEffect, useState } from 'react';
import { formatStamp, teamAddress } from '../lib/logic';
import { useStore } from '../store';
import { AudioPlayer } from './AudioPlayer';
import { Modal } from './Bits';
import { Santa } from './Santa';

export function MessagePane({ parents = false }: { parents?: boolean }) {
  const { state, markRead, addMessage, updateMessage, removeMessage, setPrefs, toast } = useStore();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [draftSubject, setDraftSubject] = useState('');
  const [draftBody, setDraftBody] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const [pendingDelete, setPendingDelete] = useState(false);
  const selected = state.messages.find((message) => message.id === selectedId) ?? state.messages[0] ?? null;
  useEffect(() => {
    setEditing(false);
    setError('');
  }, [selected?.id]);

  useEffect(() => {
    if (!parents) {
      setEditing(false);
      setPendingDelete(false);
    }
  }, [parents]);

  const choose = (id: string) => {
    setSelectedId(id);
    markRead(id);
  };

  const saveEdit = () => {
    if (!selected) return;
    if (draftSubject.trim().length < 3 || draftBody.trim().length < 8) {
      setError('Santa needs a subject and a real letter.');
      return;
    }
    updateMessage(selected.id, { subject: draftSubject, body: draftBody });
    setEditing(false);
    toast('Letter updated.');
  };

  const plant = () => {
    if (subject.trim().length < 3 || body.trim().length < 8) {
      setError('Write a subject and a letter long enough to read aloud.');
      return;
    }
    addMessage(subject, body);
    setSubject('');
    setBody('');
    setError('');
  };

  return (
    <div className="message-dock">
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
                    {editing ? (
                      <label className="field">
                        <span>Subject</span>
                        <input value={draftSubject} onChange={(event) => setDraftSubject(event.target.value)} maxLength={80} />
                      </label>
                    ) : (
                      <>
                        <p className="msg-kicker">{selected.from}</p>
                        <h3 className="letter-title">{selected.subject}</h3>
                        <p className="msg-when">{formatStamp(selected.at)}</p>
                      </>
                    )}
                  </div>
                </div>
                {editing ? (
                  <textarea rows={8} value={draftBody} onChange={(event) => setDraftBody(event.target.value)} maxLength={4000} />
                ) : (
                  <div className="letter-sheet">
                    <p className="letter">{selected.body}</p>
                    <p className="signature">Santa</p>
                  </div>
                )}
                <AudioPlayer
                  key={selected.id}
                  text={`${selected.body.trim()}\n\nSanta Claus`}
                  sound={state.prefs.sound}
                  volume={state.prefs.volume}
                  onVolume={(value) => setPrefs({ volume: value })}
                />
                {parents ? (
                  <div className="row-actions">
                    {editing ? (
                      <>
                        <button type="button" className="btn primary" onClick={saveEdit}>
                          Save letter
                        </button>
                        <button type="button" className="btn" onClick={() => setEditing(false)}>
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="btn"
                        onClick={() => {
                          setDraftSubject(selected.subject);
                          setDraftBody(selected.body);
                          setEditing(true);
                        }}
                      >
                        Edit letter
                      </button>
                    )}
                    <button type="button" className="btn danger" onClick={() => setPendingDelete(true)}>
                      Delete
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
          <p className="lede">Leave a new letter from Santa. It appears unread, and the play button reads it aloud.</p>
          <label className="field">
            <span>Subject</span>
            <input value={subject} onChange={(event) => setSubject(event.target.value)} maxLength={80} placeholder="A note before breakfast" />
          </label>
          <label className="field">
            <span>Letter</span>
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
          body={`“${selected.subject}” will leave the desk on this device.`}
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
