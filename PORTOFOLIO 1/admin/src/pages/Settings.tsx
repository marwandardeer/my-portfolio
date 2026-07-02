import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

export default function Settings() {
  const [loading, setLoading] = useState(false);

  const handleChangePassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    
    const formData = new FormData(e.currentTarget);
    const newPassword = formData.get('new_password') as string;
    const confirmPassword = formData.get('confirm_password') as string;

    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.updateUser({
      password: newPassword
    });

    if (error) {
      toast.error('Error updating password: ' + error.message);
    } else {
      toast.success('Password updated successfully');
      (e.target as HTMLFormElement).reset();
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-foreground">Settings</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-card border border-border p-6 rounded-lg shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Security</h2>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">New Password</label>
              <input type="password" name="new_password" required minLength={6} className="w-full p-2 border rounded bg-background" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Confirm New Password</label>
              <input type="password" name="confirm_password" required minLength={6} className="w-full p-2 border rounded bg-background" />
            </div>
            <button type="submit" disabled={loading} className="bg-primary text-primary-foreground px-4 py-2 rounded-md font-medium disabled:opacity-50">
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </section>

        <section className="bg-card border border-border p-6 rounded-lg shadow-sm space-y-4">
          <h2 className="text-lg font-semibold mb-4">Site Preferences</h2>
          <div className="text-sm text-muted-foreground mb-4">
            Appearance (Dark/Light mode) is controlled via the top navigation bar.
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Theme Color</label>
            <div className="flex gap-2">
              <div className="w-8 h-8 rounded-full bg-blue-500 cursor-pointer ring-2 ring-offset-2 ring-border"></div>
              <div className="w-8 h-8 rounded-full bg-green-500 cursor-pointer"></div>
              <div className="w-8 h-8 rounded-full bg-purple-500 cursor-pointer"></div>
              <div className="w-8 h-8 rounded-full bg-orange-500 cursor-pointer"></div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Note: Theme color customization logic would be implemented here.</p>
          </div>
        </section>
      </div>
    </div>
  );
}
