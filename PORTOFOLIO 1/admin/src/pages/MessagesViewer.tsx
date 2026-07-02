import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { Trash2, Mail, CheckCircle2 } from 'lucide-react';

export default function MessagesViewer() {
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) toast.error('Failed to fetch messages');
    else setMessages(data || []);
    
    setLoading(false);
  };

  const markAsRead = async (id: string, isRead: boolean) => {
    const { error } = await supabase
      .from('contact_messages')
      .update({ is_read: isRead })
      .eq('id', id);
      
    if (error) {
      toast.error('Failed to update message status');
    } else {
      setMessages(messages.map(m => m.id === id ? { ...m, is_read: isRead } : m));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this message?')) return;
    const { error } = await supabase.from('contact_messages').delete().eq('id', id);
    if (error) toast.error('Failed to delete message');
    else {
      toast.success('Message deleted');
      fetchMessages();
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Contact Messages</h1>

      {loading ? (
        <div className="text-muted-foreground">Loading messages...</div>
      ) : messages.length === 0 ? (
        <div className="bg-card border border-border p-8 text-center rounded-lg shadow-sm">
          <p className="text-muted-foreground">No messages received yet.</p>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/50 border-b border-border">
                <tr>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium">Date</th>
                  <th className="p-4 font-medium">Sender</th>
                  <th className="p-4 font-medium">Message</th>
                  <th className="p-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {messages.map((msg) => (
                  <tr key={msg.id} className={`hover:bg-muted/30 transition-colors ${!msg.is_read ? 'bg-primary/5' : ''}`}>
                    <td className="p-4">
                      {msg.is_read ? (
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><CheckCircle2 className="w-3 h-3" /> Read</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-primary"><Mail className="w-3 h-3" /> New</span>
                      )}
                    </td>
                    <td className="p-4 text-muted-foreground whitespace-nowrap">
                      {new Date(msg.created_at).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      <div className="font-medium">{msg.name}</div>
                      <a href={`mailto:${msg.email}`} className="text-xs text-primary hover:underline">{msg.email}</a>
                    </td>
                    <td className="p-4 max-w-xs">
                      <div className="font-medium text-sm mb-1">{msg.subject || 'No Subject'}</div>
                      <p className="text-muted-foreground truncate">{msg.message}</p>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-2">
                        {!msg.is_read ? (
                          <button onClick={() => markAsRead(msg.id, true)} className="text-xs px-2 py-1 bg-secondary text-secondary-foreground rounded hover:bg-secondary/80">
                            Mark Read
                          </button>
                        ) : (
                          <button onClick={() => markAsRead(msg.id, false)} className="text-xs px-2 py-1 border border-border text-muted-foreground rounded hover:bg-muted">
                            Mark Unread
                          </button>
                        )}
                        <button onClick={() => handleDelete(msg.id)} className="p-1 text-muted-foreground hover:text-destructive">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
