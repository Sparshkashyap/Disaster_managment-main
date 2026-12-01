import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  Map as MapIcon,
  Brain,
  Bell,
  CloudRain,
  Truck,
  ArrowRight,
  Phone,
  Users,
  AlertTriangle,
  FileCheck,
  Siren,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { roleHome } from '@/routes/navConfig';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';

const features = [
  {
    icon: MapIcon,
    title: 'Live Incident Map',
    description: 'Real-time, severity-coded map of incidents across cities — spot hotspots at a glance.',
  },
  {
    icon: Brain,
    title: 'AI Impact Assessment',
    description: 'Simulated impact analysis estimating population at risk, affected area and evacuation zones.',
  },
  {
    icon: Truck,
    title: 'Resource Management',
    description: 'Track ambulances, fire engines, rescue teams, shelters and equipment in one place.',
  },
  {
    icon: Bell,
    title: 'Emergency Alerts',
    description: 'Hazard warnings and incident notifications routed to the right people instantly.',
  },
  {
    icon: CloudRain,
    title: 'Weather Monitoring',
    description: 'Rainfall, wind, flood risk and hazard watches from a unified monitoring view.',
  },
  {
    icon: Users,
    title: 'Role-Based Portals',
    description: 'Dedicated experiences for citizens, responders and administrators — everyone sees what they need.',
  },
];

const steps = [
  { icon: AlertTriangle, title: 'Report', description: 'Citizens report incidents with photos, severity and exact map location.' },
  { icon: FileCheck, title: 'Verify & Dispatch', description: 'Admins verify reports, assign responders and allocate resources.' },
  { icon: Siren, title: 'Respond', description: 'Responders get dispatch instructions and update status from the field.' },
  { icon: CheckCircle2, title: 'Resolve', description: 'Incidents are tracked to resolution with a full audit timeline.' },
];

const stats = [
  { value: '28+', label: 'Districts covered (demo)' },
  { value: '1,200+', label: 'Incidents managed (illustrative)' },
  { value: '350+', label: 'Responders onboarded (illustrative)' },
  { value: '24/7', label: 'Monitoring' },
];

export default function LandingPage() {
  const { user } = useAuth();
  const dashboardLink = user ? roleHome[user.role] : null;

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-600 text-white">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold text-slate-100">DisasterCloud</span>
          </Link>
          <nav className="flex items-center gap-2 sm:gap-3" aria-label="Main">
            {dashboardLink ? (
              <Link to={dashboardLink}>
                <Button size="sm">Go to dashboard</Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button size="sm" variant="ghost">Sign in</Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">Register</Button>
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            background:
              'radial-gradient(ellipse 60% 50% at 50% 0%, rgba(8,145,178,0.25), transparent)',
          }}
          aria-hidden="true"
        />
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-accent-500/30 bg-accent-500/10 px-3 py-1 text-xs font-medium text-accent-300">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent-400" />
              </span>
              Cloud-Based Disaster Management Platform
            </span>
            <h1 className="mt-6 text-4xl font-bold tracking-tight text-slate-100 sm:text-5xl lg:text-6xl">
              Coordinated emergency response,{' '}
              <span className="text-accent-400">when every second counts</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-400">
              DisasterCloud connects citizens, responders and administrators on a single platform
              for reporting, verifying and resolving disasters — with live maps, resource tracking
              and impact assessment.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link to="/register" className="w-full sm:w-auto">
                <Button size="lg" fullWidth rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Report an incident
                </Button>
              </Link>
              <Link to="/login" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" fullWidth>
                  Sign in
                </Button>
              </Link>
            </div>
            <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-slate-500">
              In a real emergency call{' '}
              <a href="tel:112" className="inline-flex items-center gap-1 font-semibold text-critical hover:underline">
                <Phone className="h-3 w-3" /> 112
              </a>
            </p>
          </div>
        </div>
      </section>

      {/* Stats (illustrative) */}
      <section className="border-y border-slate-800 bg-slate-900/50">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <p className="text-center text-xs font-medium uppercase tracking-wider text-slate-500">
            Illustrative statistics — demo data, not real-world claims
          </p>
          <dl className="mt-8 grid grid-cols-2 gap-8 text-center lg:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="order-2 mt-1 text-sm text-slate-400">{s.label}</dt>
                <dd className="text-3xl font-bold text-accent-400">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-100 sm:text-4xl">
            Everything an emergency operations centre needs
          </h2>
          <p className="mt-4 text-slate-400">
            From the first report to final resolution, DisasterCloud keeps the whole response
            chain connected.
          </p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <Card key={f.title} className="transition-colors hover:border-accent-500/40">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-accent-500/10 text-accent-400">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-semibold text-slate-100">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{f.description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-slate-800 bg-slate-900/50">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-100 sm:text-4xl">
              How it works
            </h2>
            <p className="mt-4 text-slate-400">Four steps from incident to resolution.</p>
          </div>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <div key={step.title} className="relative text-center">
                {i < steps.length - 1 && (
                  <div
                    className="absolute left-[calc(50%+40px)] top-7 hidden h-px w-[calc(100%-80px)] bg-slate-700 lg:block"
                    aria-hidden="true"
                  />
                )}
                <div className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-accent-500/30 bg-slate-850 text-accent-400">
                  <step.icon className="h-6 w-6" />
                  <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-accent-600 text-[11px] font-bold text-white">
                    {i + 1}
                  </span>
                </div>
                <h3 className="mt-4 font-semibold text-slate-100">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-accent-500/30 bg-accent-500/5 px-6 py-14 text-center">
          <h2 className="text-2xl font-bold text-slate-100 sm:text-3xl">
            See something? Say something.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-400">
            Create a free citizen account to report incidents with photos and location, and track
            their resolution in real time.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/register" className="w-full sm:w-auto">
              <Button size="lg" fullWidth>Get started</Button>
            </Link>
            <Link to="/login" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" fullWidth>
                View live map
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-3">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-600 text-white">
                  <ShieldAlert className="h-4 w-4" />
                </div>
                <span className="font-bold text-slate-100">DisasterCloud</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-500">
                Cloud-based disaster management and emergency response platform. B.Tech CSE major
                project.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-300">Platform</h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-500">
                <li><Link to="/login" className="hover:text-accent-400">Sign in</Link></li>
                <li><Link to="/register" className="hover:text-accent-400">Register</Link></li>
                <li><Link to="/map" className="hover:text-accent-400">Live map (demo)</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-300">Emergency contacts (India)</h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-500">
                <li>National emergency: <a href="tel:112" className="font-medium text-critical hover:underline">112</a></li>
                <li>Ambulance: 108 / 102</li>
                <li>NDRF helpline: 011-23438132</li>
              </ul>
            </div>
          </div>
          <div className="mt-10 border-t border-slate-800 pt-6 text-center text-xs text-slate-600">
            <p>DisasterCloud is an academic demonstration. In a real emergency call 112.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
