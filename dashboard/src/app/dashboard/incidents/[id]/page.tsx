'use client';
import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { format } from 'date-fns';
import { ArrowLeft, MapPin, User, MessageSquare, CheckCircle2 } from 'lucide-react';
import { incidentApi } from '../../../../lib/api';
import { Incident } from '../../../../types';
import { IncidentTimeline } from '../../../../components/incidents/IncidentTimeline';
import { StatusBadge, SeverityBadge, TypeBadge } from '../../../../components/ui/Badge';
import { Card } from '../../../../components/ui/Card';
import { Button } from '../../../../components/ui/Button';
import { PageLoader } from '../../../../components/ui/Spinner';
import toast from 'react-hot-toast';

const LiveMap = dynamic(() => import('../../../../components/map/LiveMap'), { ssr: false });

export default function IncidentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [incident, setIncident] = useState<Incident | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    incidentApi.get(id).then(setIncident).catch(console.error).finally(() => setLoading(false));
  }, [id]);

  const updateStatus = async (status: string) => {
    if (!incident) return;
    setUpdating(true);
    try {
      const updated = await incidentApi.update(incident.id, status);
      setIncident(updated);
      toast.success(`Incident marked as ${status}`);
    } catch {
      toast.error('Failed to update incident');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <PageLoader />;
  if (!incident) return <div className="text-slate-400">Incident not found</div>;

  const hasLocation = incident.latitude && incident.longitude;

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Back + Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/incidents" className="p-2 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-slate-100 transition-colors">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <TypeBadge type={incident.type} />
              <SeverityBadge severity={incident.severity} />
              <StatusBadge status={incident.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5">ID: {incident.id}</p>
          </div>
        </div>

        {incident.status === 'OPEN' && (
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" loading={updating} onClick={() => updateStatus('ACKNOWLEDGED')}>
              Acknowledge
            </Button>
            <Button variant="primary" size="sm" loading={updating} icon={<CheckCircle2 size={14} />} onClick={() => updateStatus('RESOLVED')}>
              Resolve
            </Button>
            <Button variant="danger" size="sm" loading={updating} onClick={() => updateStatus('CANCELLED')}>
              Cancel
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main */}
        <div className="lg:col-span-2 space-y-5">
          {/* Incident Info */}
          <Card>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: <MessageSquare size={14} />, label: 'Type', value: incident.type },
                { icon: null, label: 'Severity', value: incident.severity },
                { icon: null, label: 'Status', value: incident.status },
                { icon: null, label: 'Created', value: format(new Date(incident.createdAt), 'dd MMM yyyy, HH:mm') },
              ].map((item) => (
                <div key={item.label}>
                  <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">{item.label}</p>
                  <p className="text-sm font-semibold text-slate-100">{item.value}</p>
                </div>
              ))}
              {incident.message && (
                <div className="col-span-2">
                  <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Message</p>
                  <p className="text-sm text-slate-300 bg-slate-800 rounded-xl p-3">{incident.message}</p>
                </div>
              )}
            </div>
          </Card>

          {/* User */}
          {incident.user && (
            <Card>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 bg-rose-500/10 rounded-full flex items-center justify-center">
                  <User size={16} className="text-rose-400" />
                </div>
                <h3 className="font-bold text-slate-100">User Details</h3>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: 'Name', value: incident.user.fullName },
                  { label: 'Email', value: incident.user.email },
                  { label: 'Phone', value: incident.user.phone ?? '—' },
                ].map((item) => (
                  <div key={item.label}>
                    <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">{item.label}</p>
                    <p className="text-sm font-semibold text-slate-100">{item.value}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Map */}
          {hasLocation && (
            <Card noPad className="overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-800 flex items-center gap-2">
                <MapPin size={16} className="text-rose-400" />
                <h3 className="font-bold text-slate-100">Location</h3>
                <span className="text-xs text-slate-400 font-mono ml-auto">{incident.latitude?.toFixed(5)}, {incident.longitude?.toFixed(5)}</span>
              </div>
              <LiveMap incidents={[incident]} center={[incident.latitude!, incident.longitude!]} zoom={15} height="260px" />
            </Card>
          )}
        </div>

        {/* Timeline */}
        <div>
          <Card>
            <h3 className="font-bold text-slate-100 mb-5">Timeline</h3>
            <IncidentTimeline incident={incident} />
          </Card>
        </div>
      </div>
    </div>
  );
}
