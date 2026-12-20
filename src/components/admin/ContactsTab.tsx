import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../Button';
import { State } from '../ui/State';
import { LoadingSpinner } from '../LoadingSpinner';
import { useContacts } from '../../hooks/useContacts';

export function ContactsTab() {
  const {
    contacts,
    loading,
    error,
    submitLoading,
    fetchContacts,
    replyToContact,
    deleteContact
  } = useContacts();

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  const handleReplyToContact = async (id: string, reply: string) => {
    await replyToContact(id, reply);
  };

  const handleDeleteContact = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this contact message?')) return;
    await deleteContact(id);
  };

  return (
    <div className="space-y-6">
      {error && <State kind="error" title={error} onRetry={fetchContacts} />}
      {loading ? (
        <div role="status" className="flex items-center justify-center min-h-[160px]">
          <div className="flex flex-col items-center space-y-4">
            <LoadingSpinner size="lg" />
            <p className="text-action-text">Loading contacts...</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {!loading && !error && contacts.length === 0 && <State kind="empty" title="No contacts yet" />}
            {contacts.map((contact) => (
            <motion.div
              key={contact.email}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`relative group bg-surface p-4 sm:p-6 rounded-xl border border-line motion-safe:transition-colors hover:border-line-strong`}
            >
              <div className="relative">
                <div className="flex flex-wrap justify-between items-start gap-2 mb-4">
                  <div>
                    <h3 className={`font-semibold text-ink text-lg`}>
                      {contact.name}
                    </h3>
                    <a 
                      href={`mailto:${contact.email}`} 
                      className="break-all text-ink-muted hover:text-action-text transition-colors"
                    >
                      {contact.email}
                    </a>
                    <div className="mt-2">
                      <span className={`inline-block px-2 py-1 text-xs rounded-full ${
                        contact.hasUnreplied
                          ? 'bg-surface text-status-warning border-status-warning'
                          : 'bg-surface text-status-success border-status-success'
                      } border`}>
                        {contact.totalMessages} message{contact.totalMessages !== 1 ? 's' : ''} • {contact.hasUnreplied ? 'Has unreplied' : 'All replied'}
                      </span>
                    </div>
                  </div>
                </div>

                {contact.messages.map((msg) => (
                  <div key={msg._id} className="mt-4 p-4 rounded-lg border border-line bg-surface-raised">
                    <div className="flex flex-wrap justify-between items-start gap-2 mb-2">
                      <p className="text-sm text-ink-muted">
                        {new Date(msg.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        msg.status === 'pending'
                          ? 'bg-surface text-status-warning border-status-warning'
                          : 'bg-surface text-status-success border-status-success'
                      } border`}>
                        {msg.status.charAt(0).toUpperCase() + msg.status.slice(1)}
                      </span>
                    </div>
                    <p className={`text-ink whitespace-pre-wrap break-words`}>
                      {msg.message}
                    </p>

                    {msg.reply && msg.replyDate && (
                      <div className="mt-4 p-4 rounded-lg border border-line bg-surface-raised">
                        <h4 className={`text-sm font-medium text-ink mb-2`}>
                          Your Reply:
                        </h4>
                        <p className={`text-ink whitespace-pre-wrap break-words`}>
                          {msg.reply}
                        </p>
                        <p className="text-sm text-ink-muted mt-2">
                          Replied on: {new Date(msg.replyDate).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    )}

                    <div className="mt-4 flex gap-3">
                      {msg.status === 'pending' && (
                        <Button
                          type="button" variant="secondary"
                          onClick={() => {
                            const el = document.getElementById(`reply-${msg._id}`) as HTMLTextAreaElement;
                            if (el) el.focus();
                          }}
                        >
                          Reply
                        </Button>
                      )}
                      <Button
                        variant="danger"
                        onClick={() => handleDeleteContact(msg._id)}
                        isLoading={submitLoading}
                        loadingText="Deleting..."
                      >
                        Delete
                      </Button>
                    </div>

                    {msg.status === 'pending' && (
                      <form 
                        onSubmit={(e) => {
                          e.preventDefault();
                          const form = e.target as HTMLFormElement;
                          const replyText = (form.elements.namedItem('reply') as HTMLTextAreaElement).value;
                          if (replyText.trim()) {
                            handleReplyToContact(msg._id, replyText.trim());
                            form.reset();
                          }
                        }} 
                        className="mt-4 space-y-4"
                      >
                        <div>
                          <label 
                            htmlFor={`reply-${msg._id}`} 
                            className={`block text-sm font-medium text-ink mb-1`}
                          >
                            Write a Reply
                          </label>
                          <textarea
                            id={`reply-${msg._id}`}
                            name="reply"
                            className={`w-full p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action`}
                            rows={4}
                            required
                            placeholder="Type your reply here..."
                          />
                        </div>
                        <Button 
                          type="submit" 
                          isLoading={submitLoading} 
                          loadingText="Sending..."
                        >
                          Send Reply
                        </Button>
                      </form>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
