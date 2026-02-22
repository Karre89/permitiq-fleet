'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';
import {
  calculateAxleWeight,
  type LoadSpecs,
  type AxleWeightResult
} from '@/lib/calculators/axle-weight';
import {
  loadSpecsSchema,
  type LoadSpecsFormData,
  sampleLoads,
  STATE_NAMES
} from '@/lib/validators/load-specs';

export default function LoadAxleCalculatorPage() {
  const { toast } = useToast();
  const [result, setResult] = useState<AxleWeightResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset
  } = useForm<LoadSpecsFormData>({
    resolver: zodResolver(loadSpecsSchema),
    defaultValues: {
      width: 8.5,
      height: 13.5,
      length: 53,
      weight: 45000,
      axleCount: 5,
      axleSpacing: 51,
      states: ['TX']
    }
  });

  const selectedStates = watch('states') || [];

  // Handle state checkbox change
  const handleStateToggle = (stateCode: string) => {
    const currentStates = selectedStates;
    if (currentStates.includes(stateCode)) {
      setValue('states', currentStates.filter(s => s !== stateCode));
    } else {
      if (currentStates.length >= 10) {
        toast({
          title: 'Maximum states reached',
          description: 'You can select up to 10 states maximum',
          variant: 'destructive'
        });
        return;
      }
      setValue('states', [...currentStates, stateCode]);
    }
  };

  // Load sample data
  const loadSample = (sampleKey: keyof typeof sampleLoads) => {
    const sample = sampleLoads[sampleKey];
    Object.entries(sample.specs).forEach(([key, value]) => {
      setValue(key as keyof LoadSpecsFormData, value as any);
    });
    setResult(null);
    toast({
      title: 'Sample loaded',
      description: `Loaded: ${sample.name}`
    });
  };

  // Calculate permit requirements
  const onSubmit = async (data: LoadSpecsFormData) => {
    setIsCalculating(true);

    // Simulate slight delay for better UX
    await new Promise(resolve => setTimeout(resolve, 300));

    try {
      const calculationResult = calculateAxleWeight(data as LoadSpecs);
      setResult(calculationResult);

      toast({
        title: 'Calculation complete',
        description: calculationResult.permitRequired
          ? `Permit required: ${calculationResult.permitType}`
          : 'No permit required - load is compliant!'
      });
    } catch (error) {
      toast({
        title: 'Calculation error',
        description: 'An error occurred while calculating. Please check your inputs.',
        variant: 'destructive'
      });
    } finally {
      setIsCalculating(false);
    }
  };

  // Reset form
  const handleReset = () => {
    reset();
    setResult(null);
    toast({
      title: 'Form reset',
      description: 'All fields have been reset to default values'
    });
  };

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Load & Axle Configuration Calculator</h1>
        <p className="text-muted-foreground text-lg">
          Calculate permit requirements based on load dimensions and weight
        </p>
      </div>

      {/* Sample Load Buttons */}
      <Card className="p-6 mb-6 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950">
        <h3 className="text-lg font-semibold mb-3">Quick Samples</h3>
        <div className="flex flex-wrap gap-2">
          {Object.entries(sampleLoads).map(([key, sample]) => (
            <Button
              key={key}
              variant="outline"
              size="sm"
              onClick={() => loadSample(key as keyof typeof sampleLoads)}
              className="bg-white dark:bg-gray-900"
            >
              {sample.name}
            </Button>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Form */}
        <div>
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-6">Load Specifications</h2>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Dimensions Section */}
              <div>
                <h3 className="text-lg font-semibold mb-4 text-purple-600 dark:text-purple-400">
                  Dimensions
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Width */}
                  <div>
                    <Label htmlFor="width">Width (feet)</Label>
                    <Input
                      id="width"
                      type="number"
                      step="0.1"
                      placeholder="8.5"
                      {...register('width', { valueAsNumber: true })}
                      className={errors.width ? 'border-red-500' : ''}
                    />
                    {errors.width && (
                      <p className="text-sm text-red-500 mt-1">{errors.width.message}</p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">Legal limit: 8.5&apos;</p>
                  </div>

                  {/* Height */}
                  <div>
                    <Label htmlFor="height">Height (feet)</Label>
                    <Input
                      id="height"
                      type="number"
                      step="0.1"
                      placeholder="13.5"
                      {...register('height', { valueAsNumber: true })}
                      className={errors.height ? 'border-red-500' : ''}
                    />
                    {errors.height && (
                      <p className="text-sm text-red-500 mt-1">{errors.height.message}</p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">Legal limit: 13.5&apos;</p>
                  </div>

                  {/* Length */}
                  <div>
                    <Label htmlFor="length">Length (feet)</Label>
                    <Input
                      id="length"
                      type="number"
                      step="0.1"
                      placeholder="53"
                      {...register('length', { valueAsNumber: true })}
                      className={errors.length ? 'border-red-500' : ''}
                    />
                    {errors.length && (
                      <p className="text-sm text-red-500 mt-1">{errors.length.message}</p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">Legal limit: 53&apos;</p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Weight & Axles Section */}
              <div>
                <h3 className="text-lg font-semibold mb-4 text-purple-600 dark:text-purple-400">
                  Weight & Axles
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Weight */}
                  <div>
                    <Label htmlFor="weight">Weight (lbs)</Label>
                    <Input
                      id="weight"
                      type="number"
                      step="100"
                      placeholder="45000"
                      {...register('weight', { valueAsNumber: true })}
                      className={errors.weight ? 'border-red-500' : ''}
                    />
                    {errors.weight && (
                      <p className="text-sm text-red-500 mt-1">{errors.weight.message}</p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">Legal limit: 80,000 lbs</p>
                  </div>

                  {/* Axle Count */}
                  <div>
                    <Label htmlFor="axleCount">Axle Count</Label>
                    <Input
                      id="axleCount"
                      type="number"
                      step="1"
                      placeholder="5"
                      {...register('axleCount', { valueAsNumber: true })}
                      className={errors.axleCount ? 'border-red-500' : ''}
                    />
                    {errors.axleCount && (
                      <p className="text-sm text-red-500 mt-1">{errors.axleCount.message}</p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">Number of axles</p>
                  </div>

                  {/* Axle Spacing */}
                  <div>
                    <Label htmlFor="axleSpacing">Axle Spacing (in)</Label>
                    <Input
                      id="axleSpacing"
                      type="number"
                      step="1"
                      placeholder="51"
                      {...register('axleSpacing', { valueAsNumber: true })}
                      className={errors.axleSpacing ? 'border-red-500' : ''}
                    />
                    {errors.axleSpacing && (
                      <p className="text-sm text-red-500 mt-1">{errors.axleSpacing.message}</p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">Optional</p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* States Section */}
              <div>
                <h3 className="text-lg font-semibold mb-4 text-purple-600 dark:text-purple-400">
                  States Traveling Through
                </h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Select up to 10 states (selected: {selectedStates.length}/10)
                </p>

                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2 max-h-60 overflow-y-auto p-2 border rounded-md">
                  {Object.entries(STATE_NAMES).map(([code, name]) => (
                    <label
                      key={code}
                      className="flex items-center space-x-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 p-2 rounded"
                    >
                      <input
                        type="checkbox"
                        checked={selectedStates.includes(code)}
                        onChange={() => handleStateToggle(code)}
                        className="rounded"
                      />
                      <span className="text-sm font-medium">{code}</span>
                    </label>
                  ))}
                </div>
                {errors.states && (
                  <p className="text-sm text-red-500 mt-2">{errors.states.message}</p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <Button
                  type="submit"
                  className="flex-1"
                  disabled={isCalculating}
                >
                  {isCalculating ? 'Calculating...' : 'Calculate Requirements'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleReset}
                >
                  Reset
                </Button>
              </div>
            </form>
          </Card>
        </div>

        {/* Results */}
        <div>
          {result ? (
            <div className="space-y-4">
              {/* Overall Status */}
              <Card className={`p-6 ${result.isCompliant ? 'bg-green-50 dark:bg-green-950 border-green-500' : 'bg-yellow-50 dark:bg-yellow-950 border-yellow-500'}`}>
                <h2 className="text-2xl font-bold mb-2">{result.permitType}</h2>
                <p className="text-3xl font-bold mb-4">
                  {result.isCompliant ? '✅ Compliant' : `⚠️ $${result.estimatedCost.toLocaleString()}`}
                </p>
                {!result.isCompliant && (
                  <p className="text-sm text-muted-foreground">
                    Estimated total permit cost across {selectedStates.length} state(s)
                  </p>
                )}
              </Card>

              {/* Breakdown */}
              <Card className="p-6">
                <h3 className="text-xl font-semibold mb-4">Compliance Breakdown</h3>
                <div className="space-y-2">
                  {Object.entries(result.breakdown).map(([key, value]) => (
                    <div key={key} className="flex justify-between items-center py-2 border-b last:border-0">
                      <span className="font-medium capitalize">{key.replace('Status', '')}</span>
                      <span className="text-sm">{value}</span>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Requirements */}
              {result.requirements.length > 0 && (
                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-4">Permit Requirements</h3>
                  <div className="space-y-3">
                    {result.requirements.map((req, idx) => (
                      <div key={idx} className="p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                        <div className="flex justify-between items-start mb-1">
                          <span className="font-semibold text-sm uppercase">{req.type}</span>
                          <span className="font-bold text-purple-600 dark:text-purple-400">
                            ${req.cost}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">{req.reason}</p>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {/* Warnings */}
              {result.warnings.length > 0 && (
                <Card className="p-6 border-yellow-500 bg-yellow-50 dark:bg-yellow-950">
                  <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    ⚠️ Warnings
                  </h3>
                  <ul className="space-y-2">
                    {result.warnings.map((warning, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <span className="mt-1">•</span>
                        <span>{warning}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}

              {/* Recommendations */}
              {result.recommendations.length > 0 && (
                <Card className="p-6 border-blue-500 bg-blue-50 dark:bg-blue-950">
                  <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    💡 Recommendations
                  </h3>
                  <ul className="space-y-2">
                    {result.recommendations.map((rec, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <span className="mt-1">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </div>
          ) : (
            <Card className="p-12 text-center">
              <div className="text-6xl mb-4">📋</div>
              <h3 className="text-xl font-semibold mb-2">No Results Yet</h3>
              <p className="text-muted-foreground">
                Enter your load specifications and click &quot;Calculate Requirements&quot; to see permit requirements
              </p>
            </Card>
          )}
        </div>
      </div>

      {/* Help Section */}
      <Card className="mt-6 p-6 bg-gray-50 dark:bg-gray-900">
        <h3 className="text-lg font-semibold mb-3">How It Works</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <h4 className="font-semibold mb-2">1. Enter Load Details</h4>
            <p className="text-muted-foreground">
              Input your load dimensions, weight, axle configuration, and states you&apos;ll travel through
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-2">2. Calculate Requirements</h4>
            <p className="text-muted-foreground">
              Our calculator determines which permits are needed based on federal and state regulations
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-2">3. Get Cost Estimate</h4>
            <p className="text-muted-foreground">
              See total estimated permit costs and recommendations for compliance
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
