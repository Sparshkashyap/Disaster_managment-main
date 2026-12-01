import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, MapPin } from 'lucide-react';
import type { GeoPoint, IncidentImage, IncidentSeverity, IncidentCategory } from '@/types';
import { FormInput, FormSelect, FormTextarea } from '@/components/forms/FormFields';
import { FileUpload } from '@/components/forms/FileUpload';
import { LocationPicker } from '@/components/maps/LocationPicker';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { useAuth } from '@/context/AuthContext';
import { useUI } from '@/context/UIContext';
import { incidentService } from '@/services';
import { incidentCategories, severityConfig } from '@/utils/constants';
import { cn } from '@/utils';

const reportSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(100, 'Title too long'),
  description: z
    .string()
    .min(20, 'Please describe the incident in at least 20 characters')
    .max(1000, 'Description too long'),
  category: z.enum(['flood', 'fire', 'earthquake', 'cyclone', 'landslide', 'other'] as const, {
    message: 'Select a category',
  }),
  severity: z.enum(['critical', 'high', 'medium', 'low'] as const, {
    message: 'Select a severity level',
  }),
});

type ReportForm = z.infer<typeof reportSchema>;

export default function ReportIncidentPage() {
  const { user } = useAuth();
  const { toast } = useUI();
  const navigate = useNavigate();
  const [location, setLocation] = useState<GeoPoint | null>(null);
  const [images, setImages] = useState<IncidentImage[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<ReportForm>({ resolver: zodResolver(reportSchema) });

  const onSubmit = async (data: ReportForm) => {
    if (!location) {
      setLocationError('Please pick the incident location on the map.');
      return;
    }
    setLocationError(null);
    setSubmitting(true);
    try {
      await incidentService.create({
        title: data.title,
        description: data.description,
        category: data.category,
        severity: data.severity,
        location,
        reportedBy: user?.id ?? '',
        images,
      });
      toast({
        title: 'Incident reported',
        message: 'Your report has been submitted and is awaiting verification.',
        type: 'success',
      });
      navigate('/citizen/incidents');
    } catch (err) {
      toast({
        title: 'Failed to submit',
        message: err instanceof Error ? err.message : 'Unknown error',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Report an Incident</h1>
        <p className="mt-1 text-sm text-slate-400">
          Fill in the details below. Your report will be verified by an administrator before
          response is dispatched.
        </p>
      </div>

      <div className="flex items-start gap-2.5 rounded-lg border border-critical/30 bg-critical/10 p-4">
        <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-critical" />
        <p className="text-sm text-slate-300">
          This is an academic demo. For real emergencies, always call{' '}
          <a href="tel:112" className="font-bold text-critical hover:underline">112</a>. Do not
          rely on this form for urgent help.
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <FormInput
            label="What's happening?"
            required
            placeholder="e.g. Severe waterlogging on main road"
            error={errors.title?.message}
            {...register('title')}
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <Controller
              control={control}
              name="category"
              render={({ field }) => (
                <FormSelect
                  label="Category"
                  required
                  placeholder="Select category"
                  options={incidentCategories.map((c) => ({
                    value: c,
                    label: c.charAt(0).toUpperCase() + c.slice(1),
                  }))}
                  error={errors.category?.message}
                  {...field}
                />
              )}
            />
            <Controller
              control={control}
              name="severity"
              render={({ field }) => (
                <FormSelect
                  label="Severity"
                  required
                  placeholder="Select severity"
                  options={(Object.keys(severityConfig) as IncidentSeverity[]).map((s) => ({
                    value: s,
                    label: severityConfig[s].label,
                  }))}
                  error={errors.severity?.message}
                  {...field}
                />
              )}
            />
          </div>

          <FormTextarea
            label="Description"
            required
            placeholder="Describe what you see — how many people affected, what help is needed, any immediate dangers…"
            error={errors.description?.message}
            {...register('description')}
          />

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-300">
              Location <span className="ml-0.5 text-critical">*</span>
            </label>
            <LocationPicker value={location} onChange={setLocation} />
            {locationError && (
              <p className="flex items-center gap-1 text-xs text-critical" role="alert">
                <MapPin className="h-3 w-3" /> {locationError}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-300">
              Photos (optional)
            </label>
            <FileUpload images={images} onChange={setImages} />
            <p className="text-xs text-slate-500">
              Images are attached locally in this demo — nothing is uploaded to a server.
            </p>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-800 pt-5">
            <Button type="button" variant="outline" onClick={() => navigate('/citizen')}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Submit report
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
