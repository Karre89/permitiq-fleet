'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { calculateIrp, getIrpStateNames, type IrpResult } from '@/lib/calculators/irp-calculator';
import { AlertTriangle, CheckCircle2, DollarSign, MapPin, Plus, Trash2, Loader2, FileText } from 'lucide-react';

interface StateMileEntry {
  state: string;
  miles: number;
}

const STATE_OPTIONS = getIrpStateNames();

export default function IrpCalculatorPage() {
  const { toast } = useToast();
  const [result, setResult] = useState<IrpResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [vehicleWeight, setVehicleWeight] = useState(80000);
  const [vehicleYear, setVehicleYear] = useState(2024);
  const [fleetSize, setFleetSize] = useState(1);
  const [stateMiles, setStateMiles] = useState<StateMileEntry[]>([
    { state: 'TX', miles: 25000 },
    { state: 'OK', miles: 15000 },
    { state: 'AR', miles: 10000 },
  ]);

  const addState = () => {
    const usedStates = stateMiles.map(s => s.state);
    const nextState = Object.keys(STATE_OPTIONS).find(s => !usedStates.includes(s));
    if (nextState) {
      setStateMiles([...stateMiles, { state: nextState, miles: 0 }]);
    }
  };

  const removeState = (idx: number) => {
    setStateMiles(stateMiles.filter((_, i) => i !== idx));
  };

  const updateState = (idx: number, field: 'state' | 'miles', value: string | number) => {
    const updated = [...stateMiles];
    if (field === 'state') updated[idx].state = value as string;
    else updated[idx].miles = Number(value);
    setStateMiles(updated);
  };

  const totalMiles = stateMiles.reduce((sum, s) => sum + s.miles, 0);

  const onCalculate = async () => {
    if (stateMiles.length < 2) {
      toast({ title: 'IRP requires at least 2 states', variant: 'destructive' });
      return;
    }
    setIsCalculating(true);
    await new Promise(r => setTimeout(r, 200));
    const mileMap: Record<string, number> = {};
    stateMiles.forEach(s => { mileMap[s.state] = s.miles; });
    const res = calculateIrp({
      totalMiles,
      stateMiles: mileMap,
      vehicleWeight,
      vehicleYear,
      vehicleType: 'truck',
      fleetSize,
    });
    setResult(res);
    setIsCalculating(false);
  };

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">IRP Fee Calculator</h1>
        <p className="text-muted-foreground mt-1">
          Calculate apportioned registration fees based on miles driven per state
        </p>
      </div>

      <Card className="p-4 mb-6 border-amber-200 bg-amber-50">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-4 w-4 text-amber-700 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-amber-800">
            Fee estimates based on published state IRP schedules. Actual fees may vary based on vehicle age, cab card
            fees, and state-specific surcharges. Always verify with your base state IRP office.
          </p>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Input */}
        <div className="lg:col-span-2">
          <Card className="p-5">
            <h2 className="text-lg font-bold mb-4">Vehicle & Mileage</h2>

            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <Label className="text-xs">GVW (lbs)</Label>
                  <Input type="number" value={vehicleWeight} onChange={e => setVehicleWeight(Number(e.target.value))} className="h-9" />
                </div>
                <div>
                  <Label className="text-xs">Vehicle Year</Label>
                  <Input type="number" value={vehicleYear} onChange={e => setVehicleYear(Number(e.target.value))} className="h-9" />
                </div>
                <div>
                  <Label className="text-xs">Fleet Size</Label>
                  <Input type="number" value={fleetSize} onChange={e => setFleetSize(Number(e.target.value))} className="h-9" />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label className="text-sm font-semibold">Miles by State</Label>
                  <span className="text-xs text-slate-500">{totalMiles.toLocaleString()} total</span>
                </div>
                <div className="space-y-2">
                  {stateMiles.map((entry, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <select
                        value={entry.state}
                        onChange={e => updateState(idx, 'state', e.target.value)}
                        className="h-9 w-20 rounded-md border border-input bg-background px-2 text-sm"
                      >
                        {Object.entries(STATE_OPTIONS).map(([code, name]) => (
                          <option key={code} value={code}>{code}</option>
                        ))}
                      </select>
                      <Input
                        type="number"
                        value={entry.miles}
                        onChange={e => updateState(idx, 'miles', e.target.value)}
                        className="h-9 flex-1"
                        placeholder="Miles"
                      />
                      <Button variant="ghost" size="sm" onClick={() => removeState(idx)} className="h-9 w-9 p-0 text-red-500">
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
                <Button variant="outline" size="sm" onClick={addState} className="mt-2 w-full h-8 text-xs">
                  <Plus className="h-3 w-3 mr-1" /> Add State
                </Button>
              </div>

              <Button onClick={onCalculate} className="w-full h-10" disabled={isCalculating}>
                {isCalculating ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Calculate IRP Fees
              </Button>
            </div>
          </Card>
        </div>

        {/* Results */}
        <div className="lg:col-span-3">
          {result ? (
            <div className="space-y-4">
              <Card className="p-5 border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold">IRP Registration Fee</h2>
                    <p className="text-sm text-slate-600">{result.registrationYear} · Base state: {result.baseState}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold">${result.totalFee.toLocaleString()}</p>
                    <p className="text-xs text-slate-500">per vehicle/year</p>
                  </div>
                </div>
                {fleetSize > 1 && (
                  <p className="mt-2 text-sm text-slate-600">
                    Fleet total ({fleetSize} vehicles): <strong>${(result.totalFee * fleetSize).toLocaleString()}</strong>/year
                  </p>
                )}
              </Card>

              <Card className="overflow-hidden">
                <div className="p-4 border-b bg-slate-50">
                  <h3 className="font-semibold text-sm">Apportioned Fees by State</h3>
                </div>
                <div className="divide-y">
                  {result.stateBreakdowns.map(sb => (
                    <div key={sb.state} className="p-3 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Badge variant="outline" className="font-mono">{sb.state}</Badge>
                        <div>
                          <p className="text-sm font-medium">{sb.stateName}</p>
                          <p className="text-xs text-slate-500">
                            {sb.miles.toLocaleString()} mi · {sb.percentage}% · Base: ${sb.baseRate}
                          </p>
                        </div>
                      </div>
                      <span className="font-bold">${sb.apportionedFee.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </Card>

              {result.warnings.length > 0 && (
                <Card className="p-4 border-amber-200 bg-amber-50/50">
                  <h3 className="font-semibold text-sm mb-2 flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-600" /> Notes
                  </h3>
                  {result.warnings.map((w, i) => (
                    <p key={i} className="text-xs text-slate-700">{w}</p>
                  ))}
                </Card>
              )}
            </div>
          ) : (
            <Card className="p-16 text-center">
              <MapPin className="h-12 w-12 mx-auto text-slate-300 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Enter Your Mileage</h3>
              <p className="text-muted-foreground text-sm">
                Add the states you operate in and miles driven in each. IRP fees are apportioned based on your mileage split.
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
