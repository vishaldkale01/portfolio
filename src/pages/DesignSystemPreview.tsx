import { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { Button } from '../components/Button';
import { Card } from '../components/ui/Card';
import { Tag } from '../components/ui/Tag';
import { Field } from '../components/ui/Field';
import { Modal } from '../components/ui/Modal';
import { Tabs } from '../components/ui/Tabs';
import { Toast } from '../components/ui/Toast';
import { Progress } from '../components/ui/Progress';
import { State } from '../components/ui/State';

export default function DesignSystemPreview() {
  const { theme, toggleTheme } = useTheme();
  const [tab, setTab] = useState('overview');
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="font-mono text-sm text-action-text">DESIGN SYSTEM / PHASE 1</p>
          <h1 className="text-4xl font-bold tracking-tight text-ink">Engineering Console</h1>
          <p className="text-ink-muted">Component preview · no data is written.</p>
        </div>
        <Button type="button" variant="secondary" onClick={toggleTheme}>Theme: {theme}</Button>
      </header>
      <Card className="space-y-4">
        <h2 className="text-xl font-semibold text-ink">Typography & color</h2>
        <p className="text-3xl font-semibold tracking-tight text-ink">Reliable systems. Clear decisions.</p>
        <p className="text-ink-muted">Editorial case studies meet a practical engineering workspace.</p>
        <p className="font-mono text-sm text-action-text">Kafka → Redis → PostgreSQL</p>
        <div className="flex flex-wrap gap-2"><Tag>Backend</Tag><Tag tone="info">Infrastructure</Tag><Tag tone="success">Published</Tag><Tag tone="warning">Pending</Tag><Tag tone="danger">Failed</Tag></div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ['bg-canvas', 'Canvas'], ['bg-surface', 'Surface'], ['bg-surface-raised', 'Raised'], ['bg-action', 'Action'],
          ].map(([color, name]) => <div key={name} className="space-y-1"><div className={`h-14 rounded-lg border border-line-strong ${color}`} /><p className="text-xs text-ink-muted">{name}</p></div>)}
        </div>
      </Card>
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="space-y-4">
          <h2 className="text-xl font-semibold">Actions & feedback</h2>
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={() => setMessage('Preview saved. No data was written.')}>Save preview</Button>
            <Button type="button" variant="secondary" onClick={() => setOpen(true)}>Open dialog</Button>
            <Button type="button" variant="danger" disabled>Delete</Button>
            <Button type="button" isLoading loadingText="Saving">Save</Button>
          </div>
          <Toast tone="success" message={message} onDismiss={() => setMessage('')} />
          <Progress label="Learning progress" value={68} />
        </Card>
        <Card className="space-y-4">
          <h2 className="text-xl font-semibold">Form controls</h2>
          <form noValidate className="space-y-4" onSubmit={event => {
            event.preventDefault();
            setError(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? '' : 'Enter a valid email address.');
          }}>
            <Field label="Email address" hint="Used for the simulated validation only." required error={error}>
              {attributes => <input {...attributes} value={email} onChange={event => setEmail(event.target.value)} type="email" required />}
            </Field>
            <Button type="submit">Validate</Button>
          </form>
        </Card>
      </div>
      <Card>
        <h2 className="mb-3 text-xl font-semibold">Tabs</h2>
        <Tabs label="Example engineering topics" value={tab} onChange={setTab} items={[
          { id: 'overview', label: 'Overview', content: <p>System architecture and responsibilities.</p> },
          { id: 'decisions', label: 'Decisions', content: <p>Trade-offs, failure modes and implementation details.</p> },
          { id: 'results', label: 'Results', content: <p>Validated outcomes and next steps.</p> },
        ]}/>
      </Card>
      <div className="grid gap-4 md:grid-cols-3">
        <State kind="loading" title="Loading projects" />
        <State kind="empty" title="No topics yet" description="Add a concept to get started." />
        <State kind="error" title="Could not load" description="Check your connection." onRetry={() => setMessage('Retry preview only.')} />
      </div>
      <Modal open={open} title="Confirm action" onClose={() => setOpen(false)}>
        <p className="text-ink-muted">This dialog demonstrates keyboard focus and Escape dismissal.</p>
        <Button type="button" className="mt-4" onClick={() => { setOpen(false); setMessage('Dialog confirmed.'); }}>Confirm</Button>
      </Modal>
    </div>
  );
}
