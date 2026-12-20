import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../Button';
import { State } from '../ui/State';
import { LoadingSpinner } from '../LoadingSpinner';
import { useProjects } from '../../hooks/useProjects';
import { useProjectTypes } from '../../hooks/useProjectTypes';
import { Project } from '../../types';

export function ProjectsTab() {
  const {
    projects,
    loading,
    error,
    submitLoading,
    fetchProjects,
    createProject,
    updateProject,
    deleteProject
  } = useProjects();
  const { projectTypes } = useProjectTypes();

  const formRef = useRef<HTMLDivElement>(null);

  const [newProject, setNewProject] = useState<Partial<Project> & { startDateStr?: string; endDateStr?: string }>({
    title: '',
    description: '',
    techStack: [],
    projectTypes: [],
    isCurrentProject: false,
    startDate: new Date(),
    startDateStr: new Date().toISOString().split('T')[0],
    endDateStr: ''
  });
  const [editingProject, setEditingProject] = useState<(Partial<Project> & { startDateStr?: string; endDateStr?: string }) | null>(null);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await createProject(newProject);
    if (success) {
      setNewProject({
        title: '',
        description: '',
        techStack: [],
        projectTypes: [],
        isCurrentProject: false,
        startDate: new Date(),
        startDateStr: new Date().toISOString().split('T')[0],
        endDateStr: ''
      });
    }
  };

  const handleEditProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject?._id) return;
    const success = await updateProject(editingProject._id, editingProject);
    if (success) {
      setEditingProject(null);
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    await deleteProject(id);
  };

  return (
    <div className="space-y-6">
      {error && <State kind="error" title={error} onRetry={fetchProjects} />}
      {loading ? (
        <div role="status" className="flex items-center justify-center min-h-[160px]">
          <div className="flex flex-col items-center space-y-4">
            <LoadingSpinner size="lg" />
            <p className="text-action-text">Loading projects...</p>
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
              {editingProject ? 'Edit Project' : 'Add New Project'}
            </h2>
            
            <form onSubmit={editingProject ? handleEditProject : handleCreateProject} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="projectstab-field-1" className={`block text-sm font-medium text-ink mb-1`}>
                    Title
                  </label>
                  <input id="projectstab-field-1"
                    type="text"
                    value={editingProject?.title || newProject.title}
                    onChange={e => editingProject
                      ? setEditingProject({...editingProject, title: e.target.value})
                      : setNewProject({...newProject, title: e.target.value})}
                    className={`w-full p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action`}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="projectstab-field-2" className={`block text-sm font-medium text-ink mb-1`}>
                    Description
                  </label>
                  <textarea id="projectstab-field-2"
                    value={editingProject?.description || newProject.description}
                    onChange={e => editingProject
                      ? setEditingProject({...editingProject, description: e.target.value})
                      : setNewProject({...newProject, description: e.target.value})}
                    className={`w-full p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action`}
                    rows={3}
                    required
                  />
                </div>
              </div>

              <div>
                <label className={`block text-sm font-medium text-ink mb-1`}>
                  Project Types
                </label>
                <div className="flex flex-wrap gap-3">
                  {projectTypes.map(type => (
                    <button
                      key={type}
                      type="button" aria-pressed={(editingProject?.projectTypes || newProject.projectTypes || []).includes(type)}
                      onClick={() => {
                        const currentTypes = editingProject?.projectTypes || newProject.projectTypes || [];
                        const updatedTypes = currentTypes.includes(type)
                          ? currentTypes.filter(t => t !== type)
                          : [...currentTypes, type];
                        
                        editingProject
                          ? setEditingProject({...editingProject, projectTypes: updatedTypes})
                          : setNewProject({...newProject, projectTypes: updatedTypes});
                      }}
                      className={`min-h-[44px] px-4 py-2 rounded-lg border border-line text-sm font-medium motion-safe:transition-colors ${
                        (editingProject?.projectTypes || newProject.projectTypes || []).includes(type)
                          ? 'bg-action text-action-on '
                          : `text-ink`
                      }`}
                    >
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="projectstab-field-3" className={`block text-sm font-medium text-ink mb-1`}>
                  Tech Stack
                </label>
                <input id="projectstab-field-3"
                  type="text"
                  value={(editingProject?.techStack || newProject.techStack || []).join(', ')}
                  onChange={e => {
                    const techStack = e.target.value.split(',').map(t => t.trim()).filter(Boolean);
                    editingProject
                      ? setEditingProject({...editingProject, techStack})
                      : setNewProject({...newProject, techStack});
                  }}
                  placeholder="Enter technologies separated by commas"
                  className={`w-full p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action`}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="projectstab-field-4" className={`block text-sm font-medium text-ink mb-1`}>
                    Start Date
                  </label>
                  <input id="projectstab-field-4"
                    type="date"
                    value={editingProject?.startDateStr || newProject.startDateStr || ''}
                    onInput={e => {
                      const input = e.target as HTMLInputElement;
                      const value = input.value;
                      editingProject
                        ? setEditingProject({...editingProject, startDateStr: value})
                        : setNewProject({...newProject, startDateStr: value});
                    }}
                    onChange={e => {
                      const value = e.target.value;
                      editingProject
                        ? setEditingProject({...editingProject, startDate: value ? new Date(value) : undefined, startDateStr: value})
                        : setNewProject({...newProject, startDate: value ? new Date(value) : undefined, startDateStr: value});
                    }}
                    className={`w-full p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action`}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="projectstab-field-5" className={`block text-sm font-medium text-ink mb-1`}>
                    End Date
                  </label>
                  <input id="projectstab-field-5"
                    type="date"
                    value={editingProject?.endDateStr || newProject.endDateStr || ''}
                    onInput={e => {
                      const input = e.target as HTMLInputElement;
                      const value = input.value;
                      editingProject
                        ? setEditingProject({...editingProject, endDateStr: value})
                        : setNewProject({...newProject, endDateStr: value});
                    }}
                    onChange={e => {
                      const value = e.target.value;
                      editingProject
                        ? setEditingProject({...editingProject, endDate: value ? new Date(value) : undefined, endDateStr: value})
                        : setNewProject({...newProject, endDate: value ? new Date(value) : undefined, endDateStr: value});
                    }}
                    className={`w-full p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action`}
                    disabled={editingProject?.isCurrentProject || newProject.isCurrentProject}
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <input id="projectstab-check-6"
                  type="checkbox"
                  checked={editingProject?.isCurrentProject || newProject.isCurrentProject}
                  onChange={e => {
                    const isCurrentProject = e.target.checked;
                    editingProject
                      ? setEditingProject({...editingProject, isCurrentProject})
                      : setNewProject({...newProject, isCurrentProject});
                  }}
                  className="h-5 w-5 accent-action border-line rounded"
                />
                <label htmlFor="projectstab-check-6" className={`text-sm font-medium text-ink`}>
                  Current Project
                </label>
              </div>

              <div className="flex flex-wrap gap-4">
                <Button
                  type="submit"
                  isLoading={submitLoading}
                  loadingText={editingProject ? "Updating..." : "Adding..."}
                >
                  {editingProject ? 'Update Project' : 'Add Project'}
                </Button>
                {editingProject && (
                  <Button
                    type="button" variant="secondary"
                    onClick={() => setEditingProject(null)}
                  >
                    Cancel
                  </Button>
                )}
              </div>
            </form>
          </motion.div>

          {/* Projects Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {!loading && !error && projects.length === 0 && <State kind="empty" title="No projects yet" />}
            {projects.map((project) => (
              <motion.div
                key={project._id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className={`relative group bg-surface p-4 sm:p-6 rounded-xl border border-line motion-safe:transition-colors hover:border-line-strong`}
              >
                <div className="relative">
                  <div className="flex flex-wrap justify-between items-start gap-2">
                    <div>
                      <h3 className={`font-semibold text-ink text-lg`}>
                        {project.title}
                      </h3>
                      <p className={`text-sm text-ink-muted mt-1`}>
                        {project.description}
                      </p>
                    </div>
                    {project.isCurrentProject && (
                      <span className="px-2 py-1 text-xs rounded-full bg-surface-raised text-action-text border border-line">
                        Current Project
                      </span>
                    )}
                  </div>

                  <div className="mt-4">
                    <h4 className="text-sm font-semibold text-ink-muted mb-2">Technologies:</h4>
                    <div className="flex flex-wrap gap-2">
                      {project.techStack.map((tech, index) => (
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
                    <h4 className="text-sm font-semibold text-ink-muted mb-2">Project Types:</h4>
                    <div className="flex flex-wrap gap-2">
                      {project.projectTypes.map((type, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 text-xs rounded-full bg-surface-raised text-action-text border border-line"
                        >
                          {type.charAt(0).toUpperCase() + type.slice(1)}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 text-sm text-ink-muted">
                    <p>Started: {project.startDate ? new Date(project.startDate).toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    }) : 'Date not set'}</p>
                    {project.endDate && (
                      <p>Completed: {new Date(project.endDate).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}</p>
                    )}
                  </div>

                  <div className="mt-6 flex gap-3 ">
                    <Button
                      type="button" variant="secondary"
                      onClick={() => {
                        setEditingProject(project);
                        setTimeout(() => {
                          formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }, 100);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="danger"
                      onClick={() => handleDeleteProject(project._id!)}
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
