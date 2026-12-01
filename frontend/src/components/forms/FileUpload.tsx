import { useRef, useState, useEffect } from 'react';
import { Upload, X, FileWarning, ImageIcon } from 'lucide-react';
import type { IncidentImage } from '@/types';
import { cn, formatNumber } from '@/utils';

interface Props {
  images: IncidentImage[];
  onChange: (images: IncidentImage[]) => void;
  max?: number;
  maxSizeMB?: number;
}

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];

export function FileUpload({ images, onChange, max = 5, maxSizeMB = 5 }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      images.forEach((img) => {
        if (img.url.startsWith('blob:')) URL.revokeObjectURL(img.url);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFiles = (files: FileList) => {
    setError(null);
    const remaining = max - images.length;
    if (remaining <= 0) {
      setError(`Maximum ${max} files allowed.`);
      return;
    }
    const toAdd: IncidentImage[] = [];
    for (const file of Array.from(files).slice(0, remaining)) {
      if (!ACCEPTED.includes(file.type)) {
        setError(`${file.name}: only JPG, PNG, or WebP allowed.`);
        continue;
      }
      if (file.size > maxSizeMB * 1024 * 1024) {
        setError(`${file.name}: exceeds ${maxSizeMB}MB limit.`);
        continue;
      }
      toAdd.push({
        id: `img_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: file.name,
        url: URL.createObjectURL(file),
        size: file.size,
        type: file.type,
      });
    }
    if (toAdd.length) onChange([...images, ...toAdd]);
  };

  const removeImage = (id: string) => {
    const img = images.find((i) => i.id === id);
    if (img?.url.startsWith('blob:')) URL.revokeObjectURL(img.url);
    onChange(images.filter((i) => i.id !== id));
  };

  return (
    <div className="space-y-3">
      <div
        className={cn(
          'flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-700 bg-slate-900/40 px-4 py-6 text-center transition-colors',
          'hover:border-accent-500/50 hover:bg-slate-800/30'
        )}
        onDragOver={(e) => {
          e.preventDefault();
          e.currentTarget.classList.add('border-accent-500');
        }}
        onDragLeave={(e) => e.currentTarget.classList.remove('border-accent-500')}
        onDrop={(e) => {
          e.preventDefault();
          e.currentTarget.classList.remove('border-accent-500');
          if (e.dataTransfer.files.length) handleFiles(e.dataTransfer.files);
        }}
      >
        <Upload className="h-6 w-6 text-slate-500" />
        <p className="text-sm text-slate-400">
          Drag & drop images here, or{' '}
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="font-medium text-accent-400 hover:underline"
          >
            browse
          </button>
        </p>
        <p className="text-xs text-slate-500">
          JPG, PNG, WebP — max {maxSizeMB}MB each — up to {max} files
        </p>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED.join(',')}
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) handleFiles(e.target.files);
            e.target.value = '';
          }}
        />
      </div>

      {error && (
        <p className="flex items-center gap-1.5 text-xs text-critical" role="alert">
          <FileWarning className="h-3.5 w-3.5" /> {error}
        </p>
      )}

      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
          {images.map((img) => (
            <div
              key={img.id}
              className="group relative overflow-hidden rounded-lg border border-slate-700"
            >
              <img src={img.url} alt={img.name} className="h-20 w-full object-cover" />
              <button
                type="button"
                onClick={() => removeImage(img.id)}
                className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900/80 text-slate-300 opacity-0 transition-opacity hover:bg-critical hover:text-white group-hover:opacity-100"
                aria-label={`Remove ${img.name}`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
              <p className="truncate px-1.5 py-1 text-[10px] text-slate-500">
                {img.name} ({formatNumber(Math.round(img.size / 1024))}KB)
              </p>
            </div>
          ))}
        </div>
      )}

      {images.length === 0 && (
        <p className="flex items-center gap-1.5 text-xs text-slate-500">
          <ImageIcon className="h-3.5 w-3.5" /> No images attached (optional)
        </p>
      )}
    </div>
  );
}
