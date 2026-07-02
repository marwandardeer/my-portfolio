import { useEffect, useState } from 'react';
import { useForm } from 'react-form-hook'; // Or standard react-hook-form
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

export default function ProfileManager() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileId, setProfileId] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    full_name: '',
    headline: '',
    bio: '',
    email: '',
    phone: '',
    location: '',
    linkedin_url: '',
    github_url: '',
  });

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setProfileId(user.id);
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        
        if (data && !error) {
          setFormData({
            full_name: data.full_name || '',
            headline: data.headline || '',
            bio: data.bio || '',
            email: data.email || user.email || '',
            phone: data.phone || '',
            location: data.location || '',
            linkedin_url: data.linkedin_url || '',
            github_url: data.github_url || '',
          });
        } else if (error && error.code !== 'PGRST116') {
          toast.error("Failed to fetch profile");
        }
      }
      setLoading(false);
    };

    fetchProfile();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileId) return;

    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .upsert({
        id: profileId,
        ...formData,
        updated_at: new Date().toISOString(),
      });

    if (error) {
      toast.error("Error saving profile: " + error.message);
    } else {
      toast.success("Profile saved successfully!");
    }
    setSaving(false);
  };

  if (loading) return <div>Loading profile...</div>;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-foreground">Profile Management</h1>
        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-primary text-primary-foreground px-4 py-2 rounded-md font-medium disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        {/* General Info */}
        <section className="bg-card border border-border p-6 rounded-lg shadow-sm space-y-4">
          <h2 className="text-xl font-semibold mb-4">General Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Full Name</label>
              <input name="full_name" value={formData.full_name} onChange={handleChange} className="w-full p-2 border rounded bg-background" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Email (Read Only)</label>
              <input name="email" value={formData.email} disabled className="w-full p-2 border rounded bg-muted text-muted-foreground" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Headline</label>
              <input name="headline" value={formData.headline} onChange={handleChange} className="w-full p-2 border rounded bg-background" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Location</label>
              <input name="location" value={formData.location} onChange={handleChange} className="w-full p-2 border rounded bg-background" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Phone Number</label>
              <input name="phone" value={formData.phone} onChange={handleChange} className="w-full p-2 border rounded bg-background" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Bio / About</label>
            <textarea name="bio" value={formData.bio} onChange={handleChange} rows={5} className="w-full p-2 border rounded bg-background resize-y" />
          </div>
        </section>

        {/* Social Links */}
        <section className="bg-card border border-border p-6 rounded-lg shadow-sm space-y-4">
          <h2 className="text-xl font-semibold mb-4">Social Links</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">LinkedIn URL</label>
              <input type="url" name="linkedin_url" value={formData.linkedin_url} onChange={handleChange} className="w-full p-2 border rounded bg-background" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">GitHub URL</label>
              <input type="url" name="github_url" value={formData.github_url} onChange={handleChange} className="w-full p-2 border rounded bg-background" />
            </div>
          </div>
        </section>
      </form>
    </div>
  );
}
