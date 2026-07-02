import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { Plus, Trash2, GripVertical } from 'lucide-react';

export default function SkillsManager() {
  const [skills, setSkills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newSkill, setNewSkill] = useState({ skill_name: '', category: 'Technical', proficiency_level: 'Intermediate' });

  useEffect(() => {
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('skills')
      .select('*')
      .order('category')
      .order('order_index');
    
    if (error) {
      toast.error('Failed to fetch skills');
    } else {
      setSkills(data || []);
    }
    setLoading(false);
  };

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from('skills').insert({
      user_id: user.id,
      ...newSkill,
    });

    if (error) {
      toast.error('Failed to add skill: ' + error.message);
    } else {
      toast.success('Skill added');
      setNewSkill({ skill_name: '', category: 'Technical', proficiency_level: 'Intermediate' });
      fetchSkills();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this skill?')) return;
    const { error } = await supabase.from('skills').delete().eq('id', id);
    if (error) toast.error('Failed to delete skill');
    else {
      toast.success('Skill deleted');
      fetchSkills();
    }
  };

  const categories = Array.from(new Set(skills.map(s => s.category)));

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-foreground">Skills Management</h1>

      <div className="bg-card border border-border p-6 rounded-lg shadow-sm">
        <h2 className="text-lg font-semibold mb-4">Add New Skill</h2>
        <form onSubmit={handleAddSkill} className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1">Skill Name</label>
            <input 
              required
              value={newSkill.skill_name}
              onChange={e => setNewSkill({...newSkill, skill_name: e.target.value})}
              className="w-full p-2 border rounded bg-background" 
              placeholder="e.g. React.js"
            />
          </div>
          <div className="w-1/4">
            <label className="block text-sm font-medium mb-1">Category</label>
            <select 
              value={newSkill.category}
              onChange={e => setNewSkill({...newSkill, category: e.target.value})}
              className="w-full p-2 border rounded bg-background"
            >
              <option>Technical</option>
              <option>Soft Skills</option>
              <option>Languages</option>
              <option>Tools</option>
            </select>
          </div>
          <div className="w-1/4">
            <label className="block text-sm font-medium mb-1">Proficiency</label>
            <select 
              value={newSkill.proficiency_level}
              onChange={e => setNewSkill({...newSkill, proficiency_level: e.target.value})}
              className="w-full p-2 border rounded bg-background"
            >
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
              <option>Expert</option>
            </select>
          </div>
          <button type="submit" className="bg-primary text-primary-foreground p-2 rounded-md font-medium h-[42px] px-4 flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add
          </button>
        </form>
      </div>

      {loading ? (
        <div className="text-muted-foreground">Loading skills...</div>
      ) : (
        <div className="space-y-6">
          {categories.map(category => (
            <div key={category} className="bg-card border border-border rounded-lg shadow-sm overflow-hidden">
              <div className="bg-muted px-4 py-3 font-semibold border-b border-border">
                {category}
              </div>
              <ul className="divide-y divide-border">
                {skills.filter(s => s.category === category).map(skill => (
                  <li key={skill.id} className="p-4 flex items-center justify-between group hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <GripVertical className="w-4 h-4 text-muted-foreground cursor-move opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div>
                        <p className="font-medium">{skill.skill_name}</p>
                        <p className="text-xs text-muted-foreground">{skill.proficiency_level}</p>
                      </div>
                    </div>
                    <button onClick={() => handleDelete(skill.id)} className="text-muted-foreground hover:text-destructive transition-colors opacity-0 group-hover:opacity-100">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
