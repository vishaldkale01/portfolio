import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../Button';
import { State } from '../ui/State';
import { useSkills } from '../../hooks/useSkills';
import { Skill } from '../../types';

export function SkillsTab() {
  const {
    skills,
    loading,
    error,
    fetchSkills,
    categories,
    submitLoading,
    createSkill,
    updateSkill,
    deleteSkill,
    addCategory
  } = useSkills();

  const formRef = useRef<HTMLDivElement>(null);

  const [newSkill, setNewSkill] = useState<Partial<Skill>>({
    name: '',
    category: '',
    proficiency: 0
  });

  const [editingSkill, setEditingSkill] = useState<Partial<Skill> | null>(null);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  const handleCreateSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await createSkill(newSkill);
    if (success) {
      setNewSkill({ name: '', category: '', proficiency: 0 });
    }
  };

  const handleEditSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSkill?._id) return;
    const success = await updateSkill(editingSkill._id, editingSkill);
    if (success) {
      setEditingSkill(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this skill?')) return;
    await deleteSkill(id);
  };

  const handleAddCategory = () => {
    addCategory(newCategoryName);
    setNewCategoryName('');
    setIsAddingCategory(false);
  };

  return (
    <div className="space-y-8">
      {error && <State kind="error" title={error} onRetry={fetchSkills} />}
      {loading && <State kind="loading" title="Loading skills" />}
      {/* Add/Edit Skill Form */}
      <motion.div
        ref={formRef}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`bg-surface p-4 sm:p-6 rounded-xl border border-line`}
      >
        <h2 className="text-lg font-semibold text-ink mb-6">
          {editingSkill ? 'Edit Skill' : 'Add New Skill'}
        </h2>
        
        <form onSubmit={editingSkill ? handleEditSkill : handleCreateSkill} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="skillstab-field-1" className={`block text-sm font-medium text-ink mb-1`}>
                Name
              </label>
              <input id="skillstab-field-1"
                type="text"
                value={editingSkill?.name ?? newSkill.name}
                onChange={e => editingSkill 
                  ? setEditingSkill({...editingSkill, name: e.target.value})
                  : setNewSkill({...newSkill, name: e.target.value})}
                className={`w-full p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action`}
                required
              />
            </div>
            
            <div>
              <label htmlFor="skill-category" className="block text-sm font-medium text-ink mb-1">
                Category
              </label>
              {isAddingCategory ? (
                <div className="flex flex-wrap gap-2">
                  <input id="skill-category"
                    type="text"
                    value={newCategoryName}
                    onChange={e => setNewCategoryName(e.target.value)}
                    className={`min-w-0 flex-1 basis-32 p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action`}
                    placeholder="Enter new category"
                    autoFocus
                  />
                  <Button type="button" onClick={handleAddCategory}>Add</Button>
                  <Button type="button" variant="secondary" onClick={() => {
                    setIsAddingCategory(false);
                    setNewCategoryName('');
                  }}>Cancel</Button>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <select id="skill-category"
                    value={editingSkill?.category ?? newSkill.category}
                    onChange={e => editingSkill
                      ? setEditingSkill({...editingSkill, category: e.target.value})
                      : setNewSkill({...newSkill, category: e.target.value})}
                    className={`min-w-0 flex-1 basis-32 p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action`}
                    required
                  >
                    <option value="">Select a category</option>
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                  <Button type="button" variant="secondary" onClick={() => setIsAddingCategory(true)}>New</Button>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="skill-proficiency" className="block text-sm font-medium text-ink">
                Proficiency
              </label>
              <span className={`text-sm font-medium text-ink`}>
                {editingSkill?.proficiency ?? newSkill.proficiency}%
              </span>
            </div>
            <input id="skill-proficiency"
              type="range"
              min="0"
              max="100"
              value={editingSkill?.proficiency ?? newSkill.proficiency}
              onChange={e => {
                const value = parseInt(e.target.value);
                editingSkill
                  ? setEditingSkill({...editingSkill, proficiency: value})
                  : setNewSkill({...newSkill, proficiency: value});
              }}
              className="w-full h-6 accent-action cursor-pointer"
            />
          </div>

          <div className="flex flex-wrap gap-4">
            <Button
              type="submit"
              isLoading={submitLoading}
              loadingText={editingSkill ? "Updating..." : "Adding..."}
            >
              {editingSkill ? 'Update Skill' : 'Add Skill'}
            </Button>
            {editingSkill && (
              <Button
                type="button" variant="secondary"
                onClick={() => setEditingSkill(null)}
              >
                Cancel
              </Button>
            )}
          </div>
        </form>
      </motion.div>

      {/* Skills Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {!loading && !error && skills.length === 0 && <State kind="empty" title="No skills yet" />}
            {skills.map((skill) => (
          <motion.div
            key={skill._id}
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
                    {skill.name}
                  </h3>
                  <p className={`text-sm text-ink-muted mt-1`}>
                    {skill.category}
                  </p>
                </div>
                <span className={`text-lg text-ink font-semibold`}>
                  {skill.proficiency}%
                </span>
              </div>

              <div className="mt-4">
                <div className="relative h-2 bg-surface-raised rounded-full overflow-hidden">
                  <div 
                    className="absolute inset-y-0 left-0 bg-action rounded-full transition-all duration-300"
                    style={{ width: `${skill.proficiency}%` }}
                  />
                </div>
              </div>

              <div className="mt-6 flex gap-3 ">
                <Button
                  type="button" variant="secondary"
                  onClick={() => {
                    setEditingSkill(skill);
                    setTimeout(() => {
                      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }, 100);
                  }}
                >
                  Edit
                </Button>
                <Button
                  variant="danger"
                  onClick={() => handleDelete(skill._id!)}
                >
                  Delete
                </Button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
