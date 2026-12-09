'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import {
  calculateAxleWeight,
  type LoadSpecs,
  type AxleWeightResult,
} from '@/lib/calculators/axle-weight';
import {
  loadSpecsSchema,
  type LoadSpecsFormData,
  sampleLoads,
  STATE_NAMES,
} from '@/lib/validators/load-specs';
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  FileText,
  Truck,
  Shield,
  Clock,
  DollarSign,
  Users,
  ArrowRight,
  Loader2,
  Info,
  Scale,
  Ruler,
} from 'lucide-react';
import { fileForMePrice, usd } from "@/lib/plans";

export default function LoadAxleCalculatorPage() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [result, setResult] = useState<AxleWeightResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [filingLoading, setFilingLoading] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<LoadSpecsFormData>({
    resolver: zodResolver(loadSpecsSchema),
    defaultValues: {
      width: 8.5,
      height: 13.5,
      length: 53,
      weight: 45000,
      axleCount: 5,
      axleSpacing: 51,
      states: ['TX'],
    },
  });

  const selectedStates = watch('states') || [];

  const handleStateToggle = (stateCode: string) => {
    const current = selectedStates;
    if (current.includes(stateCode)) {
      setValue('states', current.filter((s) => s !== stateCode));
    } else {
      if (current.length >= 10) {
        toast({ title: 'Maximum 10 states', variant: 'destructive' });
        return;
      }
      setValue('states', [...current, stateCode]);
    }
  };

  const loadSample = (sampleKey: keyof typeof sampleLoads) => {
    const sample = sampleLoads[sampleKey];
    Object.entries(sample.specs).forEach(([key, value]) => {
      setValue(key as keyof LoadSpecsFormData, value as any);
    });
    setResult(null);
    toast({ title: 'Sample loaded', description: sample.name });
  };

  const onSubmit = async (data: LoadSpecsFormData) => {
    setIsCalculating(true);
    await new Promise((resolve) => setTimeout(resolve, 300));
    try {
      const calculationResult = calculateAxleWeight(data as LoadSpecs);
      setResult(calculationResult);
    } catch {
      toast({
        title: 'Calculation error',
        description: 'Check your inputs and try again.',
        variant: 'destructive',
      });
    } finally {
      setIsCalculating(false);
    }
  };

  const handleReset = () => {
    reset();
    setResult(null);
  };

  // File-for-Me: triggers Stripe checkout for permit filing service
  const handleFileForMe = async (filingType: string, states: string[]) => {
    const key = `${filingType}-${states.join(',')}`;
    setFilingLoading(key);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const response = await fetch('/api/stripe/file-for-me', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${session?.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filing_type: `${filingType}_permit`,
          filing_id: null,
          expiration_date: null,
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error);
      }

      const { url } = await response.json();
      window.location.href = url;
    } catch (err: any) {
      toast({
        title: 'Failed to start checkout',
        description: err.message || 'Please try again',
        variant: 'destructive',
      });
    } finally {
      setFilingLoading(null);
    }
  };

  // File ALL permits across all states
  const handleFileAll = () => {
    if (!result) return;
    handleFileForMe('oversize_overweight', result.stateRequirements.map((s) => s.state));
  };

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Load & Axle Calculator</h1>
        <p className="text-muted-foreground mt-1">
          Calculate permit requirements, costs, and escort needs across all 48 states
        </p>
      </div>

      {/* Disclaimer */}
      <Card className="p-4 mb-6 border-amber-200 bg-amber-50">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-4 w-4 text-amber-700 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-amber-800">
            Cost estimates based on published state DOT fee schedules. Includes Federal Bridge Gross
            Weight Formula. Always verify with current state DOT regulations. See{' '}
            <a href="/terms" className="underline font-medium">
              Terms of Service
            </a>
            .
          </p>
        </div>
      </Card>

      {/* Sample Loads */}
      <Card className="p-4 mb-6 bg-gradient-to-r from-purple-50 to-pink-50">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-sm font-semibold text-slate-700">Quick Samples:</span>
          {Object.entries(sampleLoads).map(([key, sample]) => (
            <Button
              key={key}
              variant="outline"
              size="sm"
              onClick={() => loadSample(key as keyof typeof sampleLoads)}
              className="bg-white text-xs"
            >
              {sample.name}
            </Button>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* ── Input Form (2 cols) ── */}
        <div className="lg:col-span-2">
          <Card className="p-5 sticky top-20">
            <h2 className="text-lg font-bold mb-4">Load Specifications</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              {/* Dimensions */}
              <div>
                <h3 className="text-sm font-semibold mb-3 text-purple-600 flex items-center gap-1.5">
                  <Ruler className="h-3.5 w-3.5" /> Dimensions
                </h3>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <Label htmlFor="width" className="text-xs">
                      Width (ft)
                    </Label>
                    <Input
                      id="width"
                      type="number"
                      step="0.1"
                      {...register('width', { valueAsNumber: true })}
                      className={`h-9 ${errors.width ? 'border-red-500' : ''}`}
                    />
                    <p className="text-[10px] text-muted-foreground mt-0.5">Limit: 8.5&apos;</p>
                  </div>
                  <div>
                    <Label htmlFor="height" className="text-xs">
                      Height (ft)
                    </Label>
                    <Input
                      id="height"
                      type="number"
                      step="0.1"
                      {...register('height', { valueAsNumber: true })}
                      className={`h-9 ${errors.height ? 'border-red-500' : ''}`}
                    />
                    <p className="text-[10px] text-muted-foreground mt-0.5">Limit: 13.5&apos;</p>
                  </div>
                  <div>
                    <Label htmlFor="length" className="text-xs">
                      Length (ft)
                    </Label>
                    <Input
                      id="length"
                      type="number"
                      step="0.1"
                      {...register('length', { valueAsNumber: true })}
                      className={`h-9 ${errors.length ? 'border-red-500' : ''}`}
                    />
                    <p className="text-[10px] text-muted-foreground mt-0.5">Limit: 53&apos;</p>
                  </div>
                </div>
              </div>

              {/* Weight & Axles */}
              <div>
                <h3 className="text-sm font-semibold mb-3 text-purple-600 flex items-center gap-1.5">
                  <Scale className="h-3.5 w-3.5" /> Weight & Axles
                </h3>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <Label htmlFor="weight" className="text-xs">
                      Weight (lbs)
                    </Label>
                    <Input
                      id="weight"
                      type="number"
                      step="100"
                      {...register('weight', { valueAsNumber: true })}
                      className={`h-9 ${errors.weight ? 'border-red-500' : ''}`}
                    />
                    <p className="text-[10px] text-muted-foreground mt-0.5">Limit: 80,000</p>
                  </div>
                  <div>
                    <Label htmlFor="axleCount" className="text-xs">
                      Axles
                    </Label>
                    <Input
                      id="axleCount"
                      type="number"
                      step="1"
                      {...register('axleCount', { valueAsNumber: true })}
                      className={`h-9 ${errors.axleCount ? 'border-red-500' : ''}`}
                    />
                  </div>
                  <div>
                    <Label htmlFor="axleSpacing" className="text-xs">
                      Spacing (in)
                    </Label>
                    <Input
                      id="axleSpacing"
                      type="number"
                      step="1"
                      {...register('axleSpacing', { valueAsNumber: true })}
                      className={`h-9 ${errors.axleSpacing ? 'border-red-500' : ''}`}
                    />
                  </div>
                </div>
              </div>

              {/* States */}
              <div>
                <h3 className="text-sm font-semibold mb-2 text-purple-600 flex items-center gap-1.5">
                  <Truck className="h-3.5 w-3.5" /> States ({selectedStates.length}/10)
                </h3>
                <div className="grid grid-cols-4 gap-1 max-h-48 overflow-y-auto p-2 border rounded-md text-xs">
                  {Object.keys(STATE_NAMES).map((code) => (
                    <label
                      key={code}
                      className={`flex items-center gap-1.5 p-1.5 rounded cursor-pointer hover:bg-gray-100 ${
                        selectedStates.includes(code) ? 'bg-purple-50 font-semibold' : ''
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedStates.includes(code)}
                        onChange={() => handleStateToggle(code)}
                        className="rounded h-3 w-3"
                      />
                      {code}
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <Button type="submit" className="flex-1 h-10" disabled={isCalculating}>
                  {isCalculating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" /> Calculating...
                    </>
                  ) : (
                    'Calculate Requirements'
                  )}
                </Button>
                <Button type="button" variant="outline" onClick={handleReset} className="h-10">
                  Reset
                </Button>
              </div>
            </form>
          </Card>
        </div>

        {/* ── Results / Compliance Scorecard (3 cols) ── */}
        <div className="lg:col-span-3">
          {result ? (
            <div className="space-y-4">
              {/* Summary Banner */}
              <Card
                className={`p-5 border-2 ${
                  result.isCompliant
                    ? 'border-green-500 bg-gradient-to-r from-green-50 to-emerald-50'
                    : 'border-amber-500 bg-gradient-to-r from-amber-50 to-orange-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      {result.isCompliant ? (
                        <CheckCircle2 className="h-6 w-6 text-green-600" />
                      ) : (
                        <AlertTriangle className="h-6 w-6 text-amber-600" />
                      )}
                      <h2 className="text-xl font-bold">{result.permitType}</h2>
                    </div>
                    <p className="text-sm text-slate-600">
                      {result.isCompliant
                        ? 'This load meets all federal and state requirements'
                        : `${result.totalPermitCount} permit${result.totalPermitCount !== 1 ? 's' : ''} needed across ${result.stateRequirements.filter((s) => s.permits.length > 0).length} state${result.stateRequirements.filter((s) => s.permits.length > 0).length !== 1 ? 's' : ''}`}
                    </p>
                  </div>
                  {result.permitRequired && (
                    <div className="text-right">
                      <p className="text-3xl font-bold text-slate-900">
                        ${result.estimatedCost.toLocaleString()}
                      </p>
                      <p className="text-xs text-slate-500">est. permit fees</p>
                    </div>
                  )}
                </div>

                {/* File All Button */}
                {result.permitRequired && (
                  <div className="mt-4 pt-4 border-t border-amber-200">
                    <Button
                      className="w-full h-12 bg-brand hover:bg-brand-hover text-base font-semibold"
                      onClick={handleFileAll}
                      disabled={filingLoading !== null}
                    >
                      {filingLoading ? (
                        <Loader2 className="h-5 w-5 animate-spin mr-2" />
                      ) : (
                        <FileText className="h-5 w-5 mr-2" />
                      )}
                      PermitIQ Handles This ({usd(fileForMePrice)} + state fees)
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                    <p className="text-xs text-center text-slate-500 mt-2">
                      We file all required permits for you. 2-5 business day turnaround.
                    </p>
                  </div>
                )}
              </Card>

              {/* Quick Stats */}
              <div className="grid grid-cols-4 gap-3">
                <Card className="p-3 text-center">
                  <DollarSign className="h-4 w-4 mx-auto text-slate-400 mb-1" />
                  <p className="text-lg font-bold">${result.estimatedCost.toLocaleString()}</p>
                  <p className="text-[10px] text-slate-500">Permit Fees</p>
                </Card>
                <Card className="p-3 text-center">
                  <Users className="h-4 w-4 mx-auto text-slate-400 mb-1" />
                  <p className="text-lg font-bold">{result.pilotCar.count}</p>
                  <p className="text-[10px] text-slate-500">Pilot Cars</p>
                </Card>
                <Card className="p-3 text-center">
                  <Shield className="h-4 w-4 mx-auto text-slate-400 mb-1" />
                  <p className="text-lg font-bold">{result.totalPermitCount}</p>
                  <p className="text-[10px] text-slate-500">Permits</p>
                </Card>
                <Card className="p-3 text-center">
                  <Clock className="h-4 w-4 mx-auto text-slate-400 mb-1" />
                  <p className="text-lg font-bold">
                    {result.pilotCar.required
                      ? `$${result.totalPilotCarCost.toLocaleString()}`
                      : '$0'}
                  </p>
                  <p className="text-[10px] text-slate-500">Escort/Day</p>
                </Card>
              </div>

              {/* Bridge Formula Card */}
              <Card
                className={`p-4 ${
                  result.bridgeFormula.compliant
                    ? 'border-green-200 bg-green-50/50'
                    : 'border-red-200 bg-red-50/50'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Scale className="h-4 w-4 text-slate-600" />
                    <h3 className="font-semibold text-sm">Federal Bridge Formula</h3>
                  </div>
                  <Badge
                    variant={result.bridgeFormula.compliant ? 'default' : 'destructive'}
                    className={result.bridgeFormula.compliant ? 'bg-green-600' : ''}
                  >
                    {result.bridgeFormula.compliant ? 'PASS' : 'FAIL'}
                  </Badge>
                </div>
                <p className="text-xs text-slate-600 font-mono mb-2">
                  {result.bridgeFormula.formula}
                </p>
                <div className="flex items-center justify-between text-sm">
                  <span>
                    Max allowable:{' '}
                    <strong>
                      {result.bridgeFormula.maxAllowableWeight.toLocaleString()} lbs
                    </strong>
                  </span>
                  <span>
                    Actual: <strong>{result.bridgeFormula.actualWeight.toLocaleString()} lbs</strong>
                  </span>
                </div>
                {!result.bridgeFormula.compliant && (
                  <div className="mt-2 p-2 bg-red-100 rounded text-xs text-red-800 flex items-start gap-2">
                    <XCircle className="h-3.5 w-3.5 flex-shrink-0 mt-0.5" />
                    <span>{result.bridgeFormula.recommendation}</span>
                  </div>
                )}
              </Card>

              {/* Compliance Breakdown */}
              <Card className="p-4">
                <h3 className="font-semibold text-sm mb-3">Compliance Check</h3>
                <div className="grid grid-cols-3 gap-2">
                  {Object.entries(result.breakdown).map(([key, value]) => {
                    const isLegal = value === 'Legal' || value === 'Compliant';
                    const label = key
                      .replace('Status', '')
                      .replace(/([A-Z])/g, ' $1')
                      .trim();
                    return (
                      <div
                        key={key}
                        className={`p-2 rounded text-xs ${
                          isLegal ? 'bg-green-50 text-green-800' : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        <div className="flex items-center gap-1 mb-0.5">
                          {isLegal ? (
                            <CheckCircle2 className="h-3 w-3" />
                          ) : (
                            <AlertTriangle className="h-3 w-3" />
                          )}
                          <span className="font-semibold capitalize">{label}</span>
                        </div>
                        <span>{value}</span>
                      </div>
                    );
                  })}
                </div>
              </Card>

              {/* ── State-by-State Scorecard ── */}
              {result.stateRequirements.length > 0 && (
                <Card className="overflow-hidden">
                  <div className="p-4 border-b bg-slate-50">
                    <h3 className="font-semibold text-sm">State-by-State Scorecard</h3>
                  </div>
                  <div className="divide-y">
                    {result.stateRequirements.map((sr) => {
                      const hasPermits = sr.permits.length > 0;
                      return (
                        <div key={sr.state} className="p-4">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <Badge
                                variant="outline"
                                className={
                                  hasPermits
                                    ? 'border-amber-300 bg-amber-50 text-amber-800'
                                    : 'border-green-300 bg-green-50 text-green-800'
                                }
                              >
                                {sr.state}
                              </Badge>
                              <span className="text-sm font-medium">{sr.stateName}</span>
                            </div>
                            <div className="flex items-center gap-3">
                              {hasPermits && (
                                <span className="text-sm font-bold">
                                  ${sr.totalCost.toLocaleString()}
                                </span>
                              )}
                              {!hasPermits && (
                                <Badge className="bg-green-600 text-xs">No Permit Needed</Badge>
                              )}
                            </div>
                          </div>

                          {/* Permit rows */}
                          {sr.permits
                            .filter((p) => p.type !== 'bridge_formula')
                            .map((permit, idx) => (
                              <div
                                key={idx}
                                className="flex items-center justify-between py-1.5 text-xs border-t border-dashed"
                              >
                                <div className="flex items-center gap-2">
                                  <Badge
                                    variant="outline"
                                    className={`text-[10px] px-1.5 ${
                                      permit.type === 'superload'
                                        ? 'border-red-300 text-red-700'
                                        : permit.type === 'overweight'
                                          ? 'border-orange-300 text-orange-700'
                                          : 'border-amber-300 text-amber-700'
                                    }`}
                                  >
                                    {permit.type === 'superload'
                                      ? 'SUPERLOAD'
                                      : permit.type === 'overweight'
                                        ? 'OVERWEIGHT'
                                        : 'OVERSIZE'}
                                  </Badge>
                                  <span className="text-slate-600">{permit.reason}</span>
                                </div>
                                <span className="font-semibold text-slate-900 ml-2">
                                  ${permit.cost}
                                </span>
                              </div>
                            ))}

                          {/* Bridge formula warning for this state */}
                          {sr.permits.some((p) => p.type === 'bridge_formula') && (
                            <div className="flex items-center gap-2 py-1.5 text-xs border-t border-dashed text-red-700">
                              <XCircle className="h-3 w-3" />
                              <span>Bridge Formula violation — axle reconfiguration needed</span>
                            </div>
                          )}

                          {/* Pilot car & escort info */}
                          {(sr.pilotCarsRequired > 0 || sr.policeEscortRequired) && (
                            <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                              {sr.pilotCarsRequired > 0 && (
                                <span className="flex items-center gap-1">
                                  <Users className="h-3 w-3" />
                                  {sr.pilotCarsRequired} pilot car
                                  {sr.pilotCarsRequired > 1 ? 's' : ''}
                                </span>
                              )}
                              {sr.policeEscortRequired && (
                                <span className="flex items-center gap-1">
                                  <Shield className="h-3 w-3" />
                                  Police escort required
                                </span>
                              )}
                              {sr.travelRestrictions.map((r, i) => (
                                <span key={i} className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {r}
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Per-state file button for states with permits */}
                          {hasPermits && (
                            <div className="mt-2">
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-7 text-xs w-full border-blue-300 text-blue-700 hover:bg-blue-50"
                                onClick={() =>
                                  handleFileForMe(
                                    sr.permits[0].type,
                                    [sr.state]
                                  )
                                }
                                disabled={filingLoading !== null}
                              >
                                {filingLoading === `${sr.permits[0].type}-${sr.state}` ? (
                                  <Loader2 className="h-3 w-3 animate-spin mr-1" />
                                ) : (
                                  <FileText className="h-3 w-3 mr-1" />
                                )}
                                File {sr.state} Permits ({usd(fileForMePrice)} + state fees)
                              </Button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </Card>
              )}

              {/* Pilot Car Summary */}
              {result.pilotCar.required && (
                <Card className="p-4 border-blue-200 bg-blue-50/50">
                  <div className="flex items-center gap-2 mb-2">
                    <Users className="h-4 w-4 text-blue-600" />
                    <h3 className="font-semibold text-sm">Escort Vehicle Requirements</h3>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-slate-600">
                      {result.pilotCar.count} pilot car{result.pilotCar.count > 1 ? 's' : ''}{' '}
                      required
                    </span>
                    <span className="font-bold">
                      ${result.pilotCar.estimatedCostPerDay.toLocaleString()}/day
                    </span>
                  </div>
                  <ul className="space-y-1">
                    {result.pilotCar.reasons.map((reason, idx) => (
                      <li key={idx} className="text-xs text-slate-600 flex items-start gap-1.5">
                        <Info className="h-3 w-3 flex-shrink-0 mt-0.5 text-blue-500" />
                        {reason}
                      </li>
                    ))}
                  </ul>
                </Card>
              )}

              {/* Travel Restrictions */}
              {result.travelRestrictions.length > 0 && (
                <Card className="p-4 border-orange-200 bg-orange-50/50">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="h-4 w-4 text-orange-600" />
                    <h3 className="font-semibold text-sm">Travel Restrictions</h3>
                  </div>
                  <ul className="space-y-1.5">
                    {result.travelRestrictions.map((restriction, idx) => (
                      <li key={idx} className="text-xs text-slate-700 flex items-start gap-1.5">
                        <AlertTriangle className="h-3 w-3 flex-shrink-0 mt-0.5 text-orange-500" />
                        {restriction}
                      </li>
                    ))}
                  </ul>
                </Card>
              )}

              {/* Warnings */}
              {result.warnings.length > 0 && (
                <Card className="p-4 border-yellow-200 bg-yellow-50/50">
                  <h3 className="font-semibold text-sm mb-2 flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-yellow-600" />
                    Warnings
                  </h3>
                  <ul className="space-y-1">
                    {result.warnings.map((w, idx) => (
                      <li key={idx} className="text-xs text-slate-700">
                        {w}
                      </li>
                    ))}
                  </ul>
                </Card>
              )}

              {/* Recommendations */}
              {result.recommendations.length > 0 && (
                <Card className="p-4 border-blue-200 bg-blue-50/30">
                  <h3 className="font-semibold text-sm mb-2 flex items-center gap-2">
                    <Info className="h-4 w-4 text-blue-600" />
                    Recommendations
                  </h3>
                  <ul className="space-y-1">
                    {result.recommendations.map((r, idx) => (
                      <li key={idx} className="text-xs text-slate-700">
                        {r}
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </div>
          ) : (
            /* Empty State */
            <Card className="p-16 text-center">
              <Scale className="h-12 w-12 mx-auto text-slate-300 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Enter Load Details</h3>
              <p className="text-muted-foreground text-sm max-w-sm mx-auto">
                Fill in your load specs and select the states you&apos;ll travel through. The
                calculator checks federal limits, bridge formula compliance, permit requirements,
                and escort needs.
              </p>
              <div className="mt-6 flex items-center justify-center gap-6 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3 text-green-500" /> Bridge Formula
                </span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3 text-green-500" /> 48 States
                </span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3 text-green-500" /> Pilot Cars
                </span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3 text-green-500" /> File For Me
                </span>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
