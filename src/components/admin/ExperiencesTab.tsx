import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../Button';
import { State } from '../ui/State';
import { LoadingSpinner } from '../LoadingSpinner';
import { useExperiences } from '../../hooks/useExperiences';
import { Experience } from '../../types';

export function ExperiencesTab() {
  const {
    experiences,
    loading,
    error,
    submitLoading,
    fetchExperiences,
    createExperience,
    updateExperience,
    deleteExperience
  } = useExperiences();

  const formRef = useRef<HTMLDivElement>(null);

  const [newExperience, setNewExperience] = useState<Partial<Experience> & { startDateStr?: string; endDateStr?: string }>({
    company: '',
    role: '',
    description: '',
    startDate: new Date(),
    startDateStr: new Date().toISOString().split('T')[0],
    endDateStr: '',
    responsibilities: [],
    technologies: [],
    isCurrentRole: false
  });
  const [editingExperience, setEditingExperience] = useState<(Partial<Experience> & { startDateStr?: string; endDateStr?: string }) | null>(null);

  useEffect(() => {
    fetchExperiences();
  }, [fetchExperiences]);

  const handleCreateExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await createExperience(newExperience);
    if (success) {
      setNewExperience({
        company: '',
        role: '',
        description: '',
        startDate: new Date(),
        startDateStr: new Date().toISOString().split('T')[0],
        endDateStr: '',
        responsibilities: [],
        technologies: [],
        isCurrentRole: false
      });
    }
  };

  const handleEditExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExperience?._id) return;
    const success = await updateExperience(editingExperience._id, editingExperience);
    if (success) {
      setEditingExperience(null);
    }
  };

  const handleDeleteExperience = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this experience?')) return;
    await deleteExperience(id);
  };

  return (
    <div className="space-y-6">
      {error && <State kind="error" title={error} onRetry={fetchExperiences} />}
      {loading ? (
        <div role="status" className="flex items-center justify-center min-h-[160px]">
          <div className="flex flex-col items-center space-y-4">
            <LoadingSpinner size="lg" />
            <p className="text-action-text">Loading experiences...</p>
          </div>
        </div>
      ) : (
        <>
          <motion.div
            ref={formRef}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`bg-surface p-4 sm:p-6 rounded-xl border border-line`}
          >
            <h2 className="text-lg font-semibold text-ink mb-6">
              {editingExperience ? 'Edit Experience' : 'Add New Experience'}
            </h2>
            
            <form onSubmit={editingExperience ? handleEditExperience : handleCreateExperience} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="experiencestab-field-1" className={`block text-sm font-medium text-ink mb-1`}>Company</label>
                  <input id="experiencestab-field-1"
                    type="text"
                    value={editingExperience?.company || newExperience.company}
                    onChange={e => editingExperience
                      ? setEditingExperience({...editingExperience, company: e.target.value})
                      : setNewExperience({...newExperience, company: e.target.value})}
                    className={`w-full p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action`}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="experiencestab-field-2" className={`block text-sm font-medium text-ink mb-1`}>Role</label>
                  <input id="experiencestab-field-2"
                    type="text"
                    value={editingExperience?.role || newExperience.role}
                    onChange={e => editingExperience
                      ? setEditingExperience({...editingExperience, role: e.target.value})
                      : setNewExperience({...newExperience, role: e.target.value})}
                    className={`w-full p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action`}
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="experiencestab-field-3" className={`block text-sm font-medium text-ink mb-1`}>Description</label>
                <textarea id="experiencestab-field-3"
                  value={editingExperience?.description || newExperience.description}
                  onChange={e => editingExperience
                    ? setEditingExperience({...editingExperience, description: e.target.value})
                    : setNewExperience({...newExperience, description: e.target.value})}
                  className={`w-full p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action`}
                  rows={3}
                  required
                />
              </div>

              <div>
                <label htmlFor="experiencestab-field-4" className={`block text-sm font-medium text-ink mb-1`}>Technologies</label>
                <input id="experiencestab-field-4"
                  type="text"
                  value={(editingExperience?.technologies || newExperience.technologies || []).join(', ')}
                  onChange={e => {
                    const technologies = e.target.value.split(',').map(t => t.trim()).filter(Boolean);
                    editingExperience
                      ? setEditingExperience({...editingExperience, technologies})
                      : setNewExperience({...newExperience, technologies});
                  }}
                  placeholder="Enter technologies separated by commas"
                  className={`w-full p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action`}
                />
              </div>

              <div>
                <label htmlFor="experiencestab-field-5" className={`block text-sm font-medium text-ink mb-1`}>Responsibilities</label>
                <textarea id="experiencestab-field-5"
                  value={(editingExperience?.responsibilities || newExperience.responsibilities || []).join('\n')}
                  onChange={e => {
                    const responsibilities = e.target.value.split('\n').map(r => r.trim()).filter(Boolean);
                    editingExperience
                      ? setEditingExperience({...editingExperience, responsibilities})
                      : setNewExperience({...newExperience, responsibilities});
                  }}
                  placeholder="Enter responsibilities (one per line)"
                  className={`w-full p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action`}
                  rows={4}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="experiencestab-field-6" className={`block text-sm font-medium text-ink mb-1`}>Start Date</label>
                  <input id="experiencestab-field-6"
                    type="date"
                    value={editingExperience?.startDateStr || newExperience.startDateStr || ''}
                    onInput={e => {
                      const input = e.target as HTMLInputElement;
                      const value = input.value;
                      editingExperience
                        ? setEditingExperience({...editingExperience, startDateStr: value})
                        : setNewExperience({...newExperience, startDateStr: value});
                    }}
                    onChange={e => {
                      const value = e.target.value;
                      editingExperience
                        ? setEditingExperience({...editingExperience, startDate: value ? new Date(value) : undefined, startDateStr: value})
                        : setNewExperience({...newExperience, startDate: value ? new Date(value) : undefined, startDateStr: value});
                    }}
                    className={`w-full p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action`}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="experiencestab-field-7" className={`block text-sm font-medium text-ink mb-1`}>End Date</label>
                  <input id="experiencestab-field-7"
                    type="date"
                    value={editingExperience?.endDateStr || newExperience.endDateStr || ''}
                    onInput={e => {
                      const input = e.target as HTMLInputElement;
                      const value = input.value;
                      editingExperience
                        ? setEditingExperience({...editingExperience, endDateStr: value})
                        : setNewExperience({...newExperience, endDateStr: value});
                    }}
                    onChange={e => {
                      const value = e.target.value;
                      editingExperience
                        ? setEditingExperience({...editingExperience, endDate: value ? new Date(value) : undefined, endDateStr: value})
                        : setNewExperience({...newExperience, endDate: value ? new Date(value) : undefined, endDateStr: value});
                    }}
                    className={`w-full p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action`}
                    disabled={editingExperience?.isCurrentRole || newExperience.isCurrentRole}
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <input id="experiencestab-check-8"
                  type="checkbox"
                  checked={editingExperience?.isCurrentRole || newExperience.isCurrentRole}
                  onChange={e => {
                    const isCurrentRole = e.target.checked;
                    editingExperience
                      ? setEditingExperience({...editingExperience, isCurrentRole})
                      : setNewExperience({...newExperience, isCurrentRole});
                  }}
                  className="h-5 w-5 accent-action border-line rounded"
                />
                <label htmlFor="experiencestab-check-8" className={`text-sm font-medium text-ink`}>Current Role</label>
              </div>

              <div className="flex flex-wrap gap-4">
                <Button
                  type="submit"
                  isLoading={submitLoading}
                  loadingText={editingExperience ? "Updating..." : "Adding..."}
                >
                  {editingExperience ? 'Update Experience' : 'Add Experience'}
                </Button>
                {editingExperience && (
                  <Button
                    type="button" variant="secondary"
                    onClick={() => setEditingExperience(null)}
                  >
                    Cancel
                  </Button>
                )}
              </div>
            </form>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {!loading && !error && experiences.length === 0 && <State kind="empty" title="No experiences yet" />}
            {experiences.map((experience) => (
              <motion.div
                key={experience._id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className={`relative group bg-surface p-4 sm:p-6 rounded-xl border border-line motion-safe:transition-colors hover:border-line-strong`}
              >
                <div className="relative">
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
                    <div>
                      <h3 className={`font-semibold text-ink text-lg`}>
                        {experience.company}
                      </h3>
                      <p className={`text-sm text-ink-muted mt-1`}>
                        {experience.role}
                      </p>
                    </div>
                    <span className={`text-lg text-ink font-semibold`}>
                      {experience.isCurrentRole ? 'Current' : 'Past'}
                    </span>
                  </div>

                  <div className="mt-4">
                    <h4 className="text-sm font-semibold text-ink-muted mb-2">Technologies:</h4>
                    <div className="flex flex-wrap gap-2">
                      {experience.technologies.map((tech, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 text-xs rounded-full bg-surface-raised text-action-text border border-line"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4">
                    <h4 className="text-sm font-semibold text-ink-muted mb-2">Responsibilities:</h4>
                    <ul className="list-disc list-inside space-y-1">
                      {experience.responsibilities.map((responsibility, index) => (
                        <li key={index} className="text-sm text-ink">{responsibility}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4 text-sm text-ink-muted">
                    <p>Started: {experience.startDate ? new Date(experience.startDate).toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    }) : 'Date not set'}</p>
                    {experience.endDate && (
                      <p>Ended: {new Date(experience.endDate).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}</p>
                    )}
                  </div>

                  <div className="mt-4 flex space-x-4 ">
                    <Button
                      type="button" variant="secondary"
                      onClick={() => {
                        setEditingExperience(experience);
                        setTimeout(() => {
                          formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }, 100);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="danger"
                      onClick={() => handleDeleteExperience(experience._id!)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
