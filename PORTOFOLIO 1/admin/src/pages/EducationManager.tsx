import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { Plus, Trash2, Edit } from 'lucide-react';

export default function EducationManager() {
  const [education, setEducation] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    school: '',
    degree: '',
    field_of_study: '',
    start_date: '',
    end_date: '',
    current: false,
    description: '',
  });

  useEffect(() => {
    fetchEducation();
  }, []);

  const fetchEducation = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('education')
      .select('*')
      .order('start_date', { ascending: false });
    
    if (error) toast.error('Failed to fetch education records');
    else setEducation(data || []);
    
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from('education').insert({
      user_id: user.id,
      ...formData,
      end_date: formData.current ? null : (formData.end_date || null),
    });

    if (error) {
      toast.error('Failed to add record: ' + error.message);
    } else {
      toast.success('Education record added');
      setIsFormOpen(false);
      setFormData({ school: '', degree: '', field_of_study: '', start_date: '', end_date: '', current: false, description: '' });
      fetchEducation();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this record?')) return;
    const { error } = await supabase.from('education').delete().eq('id', id);
    if (error) toast.error('Failed to delete record');
    else {
      toast.success('Record deleted');
      fetchEducation();
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-foreground">Education Management</h1>
        <button 
          onClick={() => setIsFormOpen(!isFormOpen)}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-md font-medium"
        >
          <Plus className="w-4 h-4" /> Add Record
        </button>
      </div>

      {isFormOpen && (
        <div className="bg-card border border-border p-6 rounded-lg shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Add Education</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">School / University *</label>
                <input required value={formData.school} onChange={e => setFormData({...formData, school: e.target.value})} className="w-full p-2 border rounded bg-background" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Degree</label>
                <input value={formData.degree} onChange={e => setFormData({...formData, degree: e.target.value})} className="w-full p-2 border rounded bg-background" placeholder="e.g. Bachelor of Science" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">Field of Study</label>
                <input value={formData.field_of_study} onChange={e => setFormData({...formData, field_of_study: e.target.value})} className="w-full p-2 border rounded bg-background" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Start Date</label>
                <input type="date" value={formData.start_date} onChange={e => setFormData({...formData, start_date: e.target.value})} className="w-full p-2 border rounded bg-background text-foreground" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">End Date</label>
                <input type="date" disabled={formData.current} value={formData.end_date} onChange={e => setFormData({...formData, end_date: e.target.value})} className="w-full p-2 border rounded bg-background text-foreground disabled:opacity-50" />
                <label className="flex items-center gap-2 mt-2 text-sm">
                  <input type="checkbox" checked={formData.current} onChange={e => setFormData({...formData, current: e.target.checked})} />
                  I currently study here
                </label>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Description / Achievements</label>
              <textarea rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full p-2 border rounded bg-background" />
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <button type="button" onClick={() => setIsFormOpen(false)} className="px-4 py-2 border rounded-md hover:bg-muted">Cancel</button>
              <button type="submit" className="px-4 py-2 bg-primary text-primary-foreground rounded-md">Save</button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="text-muted-foreground">Loading education history...</div>
      ) : (
        <div className="space-y-4 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
          {education.map((item, index) => (
            <div key={item.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
              <div className="flex items-center justify-center w-10 h-10 rounded-full border border-border bg-card shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm z-10">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
              </div>
              <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-card border border-border p-4 rounded-lg shadow-sm group-hover:border-primary/50 transition-colors">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-bold text-lg">{item.school}</h3>
                  <div className="flex gap-2">
                    <button onClick={() => handleDelete(item.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
                <div className="text-sm font-medium text-primary mb-2">
                  {item.degree} {item.field_of_study && `in ${item.field_of_study}`}
                </div>
                <time className="text-xs text-muted-foreground mb-3 inline-block">
                  {item.start_date ? new Date(item.start_date).getFullYear() : 'N/A'} - {item.current ? 'Present' : (item.end_date ? new Date(item.end_date).getFullYear() : 'N/A')}
                </time>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
