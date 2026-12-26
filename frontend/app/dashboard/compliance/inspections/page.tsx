'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { ClipboardCheck, Plus, Loader2, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';

const INSPECTION_TYPES = [
  { value: 'annual_dot', label: 'Annual DOT Inspection' },
  { value: 'pre_trip', label: 'Pre-Trip' },
  { value: 'post_trip', label: 'Post-Trip' },
  { value: 'roadside', label: 'Roadside Inspection' },
  { value: 'other', label: 'Other' },
];

const RESULTS = [
  { value: 'pass', label: 'Pass' },
  { value: 'fail', label: 'Fail' },
  { value: 'conditional', label: 'Conditional' },
];

interface Inspection {
  id: string;
  truck_id: string;
  inspection_type: string;
  inspection_date: string;
  next_due_date: string | null;
  result: string;
  inspector_name: string | null;
  inspector_number: string | null;
  location: string | null;
  defects_found: string | null;
  defects_corrected: boolean;
  notes: string | null;
  trucks?: TruckLabelFields;
}

type TruckLabelFields = {
  license_plate: string | null;
  year: number | null;
  make: string | null;
  model: string | null;
};

/** "2020 Freightliner Cascadia · ABC1234"; trucks have no unit number column. */
function truckLabel(t: TruckLabelFields): string {
  const name = [t.year, t.make, t.model].filter(Boolean).join(" ");
  const parts = [name, t.license_plate].filter(Boolean);
  return parts.length ? parts.join(" · ") : "Unnamed truck";
}

export default function InspectionsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [trucks, setTrucks] = useState<({ id: string } & TruckLabelFields)[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    truck_id: '',
    inspection_type: 'annual_dot',
    inspection_date: '',
    next_due_date: '',
    result: 'pass',
    inspector_name: '',
    inspector_number: '',
    location: '',
    defects_found: '',
    defects_corrected: false,
    notes: '',
  });

  useEffect(() => {
    if (!user?.company_id) return;
    const load = async () => {
      const [inspRes, truckRes] = await Promise.all([
        supabase.from('vehicle_inspections').select('*, trucks(license_plate, year, make, model)').eq('company_id', user.company_id).order('inspection_date', { ascending: false }),
        supabase.from('trucks').select('id, license_plate, year, make, model').eq('company_id', user.company_id).eq('status', 'active'),
      ]);
      setInspections(inspRes.data || []);
      setTrucks(truckRes.data || []);
      setLoading(false);
    };
    load();
  }, [user?.company_id]);

  const handleAdd = async () => {
    if (!form.truck_id || !form.inspection_date) {
      toast({ title: 'Truck and inspection date are required', variant: 'destructive' });
      return;
    }
    const { error } = await supabase.from('vehicle_inspections').insert({
      company_id: user!.company_id,
      truck_id: form.truck_id,
      inspection_type: form.inspection_type,
      inspection_date: form.inspection_date,
      next_due_date: form.next_due_date || null,
      result: form.result,
      inspector_name: form.inspector_name || null,
      inspector_number: form.inspector_number || null,
      location: form.location || null,
      defects_found: form.defects_found || null,
      defects_corrected: form.defects_corrected,
      notes: form.notes || null,
    });
    if (error) {
      toast({ title: 'Failed to add inspection', description: error.message, variant: 'destructive' });
      return;
    }
    toast({ title: 'Inspection record added' });
    setShowForm(false);
    setForm({ truck_id: '', inspection_type: 'annual_dot', inspection_date: '', next_due_date: '', result: 'pass', inspector_name: '', inspector_number: '', location: '', defects_found: '', defects_corrected: false, notes: '' });
    const { data } = await supabase.from('vehicle_inspections').select('*, trucks(license_plate, year, make, model)').eq('company_id', user!.company_id).order('inspection_date', { ascending: false });
    setInspections(data || []);
  };

  const getResultBadge = (result: string) => {
    if (result === 'pass') return <Badge className="bg-green-600">Pass</Badge>;
    if (result === 'fail') return <Badge variant="destructive">Fail</Badge>;
    return <Badge className="bg-amber-500">Conditional</Badge>;
  };

  const getDueBadge = (nextDue: string | null) => {
    if (!nextDue) return null;
    const days = Math.ceil((new Date(nextDue).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    if (days < 0) return <Badge variant="destructive">Overdue</Badge>;
    if (days <= 30) return <Badge className="bg-amber-500">Due in {days}d</Badge>;
    if (days <= 90) return <Badge className="bg-yellow-500">Due in {days}d</Badge>;
    return null;
  };

  const passCount = inspections.filter(i => i.result === 'pass').length;
  const failCount = inspections.filter(i => i.result === 'fail').length;
  const overdueCount = inspections.filter(i => i.next_due_date && new Date(i.next_due_date) < new Date()).length;

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-blue-600" /></div>;

  return (
    <div className="container mx-auto p-6 max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Vehicle Inspections</h1>
          <p className="text-muted-foreground mt-1">Track DOT inspections, results, and upcoming due dates</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4 mr-2" /> Add Inspection
        </Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        <Card className="p-3 text-center">
          <p className="text-2xl font-bold">{inspections.length}</p>
          <p className="text-xs text-slate-500">Total Inspections</p>
        </Card>
        <Card className="p-3 text-center border-green-200">
          <p className="text-2xl font-bold text-green-600">{passCount}</p>
          <p className="text-xs text-slate-500">Passed</p>
        </Card>
        <Card className="p-3 text-center border-red-200">
          <p className="text-2xl font-bold text-red-600">{failCount}</p>
          <p className="text-xs text-slate-500">Failed</p>
        </Card>
        <Card className="p-3 text-center border-amber-200">
          <p className="text-2xl font-bold text-amber-600">{overdueCount}</p>
          <p className="text-xs text-slate-500">Overdue</p>
        </Card>
      </div>

      {/* Add Form */}
      {showForm && (
        <Card className="p-5 mb-6 border-orange-200">
          <h3 className="font-semibold mb-3">New Inspection Record</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <div>
              <Label className="text-xs">Vehicle</Label>
              <select value={form.truck_id} onChange={e => setForm({ ...form, truck_id: e.target.value })} className="w-full h-9 rounded-md border border-input bg-background px-2 text-sm">
                <option value="">Select vehicle...</option>
                {trucks.map(t => <option key={t.id} value={t.id}>{truckLabel(t)}</option>)}
              </select>
            </div>
            <div>
              <Label className="text-xs">Inspection Type</Label>
              <select value={form.inspection_type} onChange={e => setForm({ ...form, inspection_type: e.target.value })} className="w-full h-9 rounded-md border border-input bg-background px-2 text-sm">
                {INSPECTION_TYPES.map(it => <option key={it.value} value={it.value}>{it.label}</option>)}
              </select>
            </div>
            <div>
              <Label className="text-xs">Result</Label>
              <select value={form.result} onChange={e => setForm({ ...form, result: e.target.value })} className="w-full h-9 rounded-md border border-input bg-background px-2 text-sm">
                {RESULTS.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </div>
            <div>
              <Label className="text-xs">Inspection Date</Label>
              <Input type="date" value={form.inspection_date} onChange={e => setForm({ ...form, inspection_date: e.target.value })} className="h-9" />
            </div>
            <div>
              <Label className="text-xs">Next Due Date</Label>
              <Input type="date" value={form.next_due_date} onChange={e => setForm({ ...form, next_due_date: e.target.value })} className="h-9" />
            </div>
            <div>
              <Label className="text-xs">Location</Label>
              <Input value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} className="h-9" placeholder="City, State" />
            </div>
            <div>
              <Label className="text-xs">Inspector Name</Label>
              <Input value={form.inspector_name} onChange={e => setForm({ ...form, inspector_name: e.target.value })} className="h-9" placeholder="Optional" />
            </div>
            <div>
              <Label className="text-xs">Inspector Number</Label>
              <Input value={form.inspector_number} onChange={e => setForm({ ...form, inspector_number: e.target.value })} className="h-9" placeholder="Optional" />
            </div>
            <div>
              <Label className="text-xs">Defects Found</Label>
              <Input value={form.defects_found} onChange={e => setForm({ ...form, defects_found: e.target.value })} className="h-9" placeholder="Describe any defects" />
            </div>
            <div className="col-span-2">
              <Label className="text-xs">Notes</Label>
              <Input value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} className="h-9" placeholder="Optional" />
            </div>
            <div className="flex items-end">
              <label className="flex items-center gap-2 cursor-pointer h-9">
                <input type="checkbox" checked={form.defects_corrected} onChange={e => setForm({ ...form, defects_corrected: e.target.checked })} className="rounded h-4 w-4" />
                <span className="text-xs text-slate-600">Defects corrected</span>
              </label>
            </div>
          </div>
          <Button onClick={handleAdd} className="mt-3">Save Inspection</Button>
        </Card>
      )}

      {/* Inspections List */}
      <Card className="overflow-hidden">
        <div className="divide-y">
          {inspections.length === 0 ? (
            <div className="p-12 text-center">
              <ClipboardCheck className="h-12 w-12 mx-auto text-slate-300 mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Inspection Records</h3>
              <p className="text-sm text-muted-foreground">Add vehicle inspection records to track DOT compliance.</p>
            </div>
          ) : (
            inspections.map(i => (
              <div key={i.id} className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div>
                    <p className="text-sm font-medium">
                      {i.trucks ? truckLabel(i.trucks) : 'Unknown vehicle'}
                      <span className="text-slate-400 font-normal"> · {INSPECTION_TYPES.find(it => it.value === i.inspection_type)?.label}</span>
                    </p>
                    <p className="text-xs text-slate-500">
                      {new Date(i.inspection_date).toLocaleDateString()}
                      {i.location && ` · ${i.location}`}
                      {i.inspector_name && ` · Inspector: ${i.inspector_name}`}
                    </p>
                    {i.defects_found && (
                      <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                        <AlertTriangle className="h-2.5 w-2.5" />
                        {i.defects_found}
                        {i.defects_corrected && <CheckCircle2 className="h-2.5 w-2.5 text-green-500 ml-1" />}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {getDueBadge(i.next_due_date)}
                  {getResultBadge(i.result)}
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
