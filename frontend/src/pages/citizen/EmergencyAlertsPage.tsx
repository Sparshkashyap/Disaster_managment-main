import { Shield, Phone, AlertTriangle, Clock, MapPin } from 'lucide-react';
import { Card } from '@/components/common/Card';
import { mockHazardWarnings } from '@/data/weather';
import { formatDateTime } from '@/utils';

const levelStyles = {
  watch: { border: 'border-medium/40', bg: 'bg-medium/10', text: 'text-medium', icon: AlertTriangle },
  alert: { border: 'border-high/40', bg: 'bg-high/10', text: 'text-high', icon: AlertTriangle },
  warning: { border: 'border-critical/40', bg: 'bg-critical/10', text: 'text-critical', icon: AlertTriangle },
};

export default function EmergencyAlertsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Emergency Alerts</h1>
        <p className="mt-1 text-sm text-slate-400">
          Active hazard warnings and advisories for your region (demo data).
        </p>
      </div>

      <div className="flex items-start gap-2.5 rounded-lg border border-critical/30 bg-critical/10 p-4">
        <Phone className="mt-0.5 h-5 w-5 flex-shrink-0 text-critical" />
        <p className="text-sm text-slate-300">
          For life-threatening emergencies, call{' '}
          <a href="tel:112" className="font-bold text-critical hover:underline">112</a> (national
          emergency), <strong>108</strong> (ambulance) or <strong>101</strong> (fire) immediately.
        </p>
      </div>

      <div className="space-y-4">
        {mockHazardWarnings.map((h) => {
          const style = levelStyles[h.level];
          const Icon = style.icon;
          return (
            <Card key={h.id} className={`border ${style.border} ${style.bg}`}>
              <div className="flex items-start gap-4">
                <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg ${style.text}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-slate-100">{h.title}</h3>
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium uppercase ${style.border} ${style.text}`}
                    >
                      {h.level}
                    </span>
                  </div>
                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                    <MapPin className="h-3.5 w-3.5" /> {h.area}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{h.description}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> Issued: {formatDateTime(h.issuedAt)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> Expires: {formatDateTime(h.expiresAt)}
                    </span>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Card>
        <div className="flex items-start gap-3">
          <Shield className="mt-0.5 h-5 w-5 flex-shrink-0 text-accent-400" />
          <div>
            <h3 className="text-sm font-semibold text-slate-200">Safety tips during disasters</h3>
            <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-slate-400">
              <li>Move to higher ground during floods; never walk or drive through floodwater.</li>
              <li>During an earthquake: Drop, Cover, and Hold On until shaking stops.</li>
              <li>Keep an emergency kit ready — water, medicines, torch, documents.</li>
              <li>Follow official advisories from NDMA, IMD and your district administration.</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}
