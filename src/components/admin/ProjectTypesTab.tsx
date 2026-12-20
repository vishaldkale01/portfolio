import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../Button';
import { useProjectTypes, ProjectType } from '../../hooks/useProjectTypes';

export function ProjectTypesTab() {
  const {
    projectTypes,
    addProjectType,
    editProjectType,
    deleteProjectType
  } = useProjectTypes();

  const editCardRef = useRef<HTMLDivElement>(null);

  const [newProjectType, setNewProjectType] = useState('');
  const [editingProjectType, setEditingProjectType] = useState<{ oldType: ProjectType; newType: string } | null>(null);

  useEffect(() => {
    if (editingProjectType && editCardRef.current) {
      setTimeout(() => {
        editCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
    }
  }, [editingProjectType]);

  const handleAddProjectType = () => {
    if (addProjectType(newProjectType)) {
      setNewProjectType('');
    }
  };

  const handleEditProjectType = () => {
    if (editingProjectType) {
      if (editProjectType(editingProjectType.oldType, editingProjectType.newType)) {
        setEditingProjectType(null);
      }
    }
  };

  const handleDeleteProjectType = (typeToDelete: ProjectType) => {
    if (window.confirm(`Are you sure you want to delete project type "${typeToDelete}"?`)) {
      deleteProjectType(typeToDelete);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-surface p-4 sm:p-6 rounded-xl border border-line`}
    >
      <h2 className="text-lg font-semibold text-ink mb-6">Manage Project Types</h2>
      <div className="flex flex-wrap gap-4 mb-6">
        <input
          type="text"
          value={newProjectType}
          onChange={(e) => setNewProjectType(e.target.value)}
          aria-label="New project type" placeholder="New project type"
          className={`min-w-0 flex-1 basis-32 p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action`}
        />
        <Button onClick={handleAddProjectType}>
          Add Type
        </Button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {projectTypes.map((type) => (
          <div
            key={type}
            ref={editingProjectType?.oldType === type ? editCardRef : null}
            className={`relative group bg-surface-raised p-4 rounded-lg border border-line motion-safe:transition-colors hover:border-line-strong`}
          >
            {editingProjectType?.oldType === type ? (
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  aria-label="Edit project type" value={editingProjectType.newType}
                  onChange={(e) => setEditingProjectType({ 
                    oldType: type, 
                    newType: e.target.value 
                  })}
                  className={`min-w-0 flex-1 basis-32 p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action`}
                />
                <Button onClick={handleEditProjectType}>Save</Button>
                <Button type="button" variant="secondary" onClick={() => setEditingProjectType(null)}>Cancel</Button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`text-sm font-medium text-ink`}>{type}</span>
                <div className="flex flex-wrap gap-2 ">
                  <Button type="button" variant="secondary" onClick={() => setEditingProjectType({ oldType: type, newType: type })}>Edit</Button>
                  <Button variant="danger" onClick={() => handleDeleteProjectType(type)}>Delete</Button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </motion.div>
  );
}
