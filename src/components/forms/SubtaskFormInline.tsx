import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2, Plus, X } from 'lucide-react';
import { useCreateSubtask } from '@/integrations/supabase/mutations/subtasks';

interface SubtaskFormInlineProps {
  taskId: string;
  onCancel: () => void;
}

export function SubtaskFormInline({ taskId, onCancel }: SubtaskFormInlineProps) {
  const [title, setTitle] = useState('');
  const createSubtaskMutation = useCreateSubtask();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim() === '') return;

    await createSubtaskMutation.mutateAsync({
      taskId,
      title: title.trim(),
    });

    if (!createSubtaskMutation.isError) {
      setTitle('');
      onCancel(); // Close the form after successful creation
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2 p-2 rounded-md bg-card-elevated border border-border">
      <Input
        placeholder="Nova subtarefa..."
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="flex-1 bg-transparent border-none focus-visible:ring-0"
        disabled={createSubtaskMutation.isPending}
      />
      <Button 
        type="submit" 
        size="sm" 
        className="h-8 w-8 p-0"
        disabled={createSubtaskMutation.isPending || title.trim() === ''}
      >
        {createSubtaskMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
      </Button>
      <Button 
        type="button" 
        variant="ghost" 
        size="sm" 
        className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
        onClick={onCancel}
      >
        <X size={16} />
      </Button>
    </form>
  );
}