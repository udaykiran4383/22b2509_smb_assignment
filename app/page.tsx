'use client';

import { useState } from 'react';
import type { BriefInput, ParsedBrief, FloorPlan } from '@/lib/types';
import { BriefInputForm } from '@/components/brief-input-form';
import { FloorPlanPreview } from '@/components/floor-plan-preview';
import { FloorPlanDetails } from '@/components/floor-plan-details';
import { ParsedBriefDisplay } from '@/components/parsed-brief-display';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Loader2, Download, RotateCcw, ArrowLeft } from 'lucide-react';

type Step = 'input' | 'parsing' | 'generating' | 'preview' | 'exporting';

export default function Home() {
  const [currentStep, setCurrentStep] = useState<Step>('input');
  const [briefInput, setBriefInput] = useState<BriefInput | null>(null);
  const [parsedBrief, setParsedBrief] = useState<ParsedBrief | null>(null);
  const [floorPlan, setFloorPlan] = useState<FloorPlan | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmitBrief = async (data: BriefInput) => {
    try {
      setError(null);
      setIsLoading(true);
      setBriefInput(data);
      setCurrentStep('parsing');

      // Step 1: Parse brief
      const parseResponse = await fetch('/api/parse-brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!parseResponse.ok) {
        throw new Error('Failed to parse brief');
      }

      const parsed: ParsedBrief = await parseResponse.json();
      setParsedBrief(parsed);

      // Step 2: Generate floor plan
      setCurrentStep('generating');
      const planResponse = await fetch('/api/generate-floorplan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed),
      });

      if (!planResponse.ok) {
        throw new Error('Failed to generate floor plan');
      }

      const plan: FloorPlan = await planResponse.json();
      setFloorPlan(plan);
      setCurrentStep('preview');
      setIsLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setCurrentStep('input');
      setIsLoading(false);
    }
  };

  const handleRegeneratePlan = async () => {
    if (!parsedBrief) return;
    try {
      setError(null);
      setIsLoading(true);
      setCurrentStep('generating');

      const planResponse = await fetch('/api/generate-floorplan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsedBrief),
      });

      if (!planResponse.ok) {
        throw new Error('Failed to generate floor plan');
      }

      const plan: FloorPlan = await planResponse.json();
      setFloorPlan(plan);
      setCurrentStep('preview');
      setIsLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setIsLoading(false);
    }
  };

  const handleNewBrief = () => {
    setCurrentStep('input');
    setParsedBrief(null);
    setFloorPlan(null);
    setError(null);
  };

  const handleExportDXF = async () => {
    if (!floorPlan) return;
    try {
      setError(null);
      setIsLoading(true);
      setCurrentStep('exporting');

      const response = await fetch('/api/export-dxf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(floorPlan),
      });

      if (!response.ok) {
        throw new Error('Failed to export DXF');
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `floorplan-${Date.now()}.dxf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setCurrentStep('preview');
      setIsLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export DXF');
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">
            Automated Layout & Drafting System
          </h1>
          <p className="text-lg text-slate-600">
            Generate professional floor plans from architectural briefs using AI
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <Card className="mb-6 p-4 bg-red-50 border-red-200">
            <p className="text-red-700 font-medium">{error}</p>
            <button
              onClick={() => setError(null)}
              className="text-sm text-red-600 hover:text-red-700 mt-2 underline"
            >
              Dismiss
            </button>
          </Card>
        )}

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Input & Details */}
          <div className="lg:col-span-1 space-y-6">
            {currentStep === 'input' && (
              <Card className="p-6">
                <h2 className="text-xl font-semibold text-slate-900 mb-4">
                  Input Your Brief
                </h2>
                <BriefInputForm 
                  onSubmit={handleSubmitBrief}
                  isLoading={isLoading}
                />
              </Card>
            )}

            {parsedBrief && currentStep !== 'input' && (
              <div className="space-y-4">
                <Card className="p-6">
                  <h2 className="text-xl font-semibold text-slate-900 mb-4">
                    Parsed Brief
                  </h2>
                  <ParsedBriefDisplay brief={parsedBrief} />
                </Card>

                {floorPlan && (
                  <Card className="p-6">
                    <h2 className="text-xl font-semibold text-slate-900 mb-4">
                      Floor Plan Details
                    </h2>
                    <FloorPlanDetails plan={floorPlan} />
                  </Card>
                )}
              </div>
            )}
          </div>

          {/* Right Column - Visualization */}
          <div className="lg:col-span-2">
            {currentStep === 'input' && (
              <Card className="p-6 bg-white">
                <div className="text-center py-12">
                  <p className="text-slate-600 text-lg mb-4">
                    Enter your architectural brief to get started
                  </p>
                  <p className="text-slate-500 text-sm">
                    Describe the plot dimensions, number of rooms, and any specific requirements
                  </p>
                </div>
              </Card>
            )}

            {(currentStep === 'parsing' || currentStep === 'generating') && (
              <Card className="p-6 bg-white">
                <div className="flex flex-col items-center justify-center py-12">
                  <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
                  <p className="text-slate-600 text-lg">
                    {currentStep === 'parsing' ? 'Parsing your brief...' : 'Generating floor plan...'}
                  </p>
                  <p className="text-slate-500 text-sm mt-2">
                    This may take a moment
                  </p>
                </div>
              </Card>
            )}

            {floorPlan && (currentStep === 'preview' || currentStep === 'exporting') && (
              <div className="space-y-4">
                <Card className="p-6 bg-white">
                  <h2 className="text-xl font-semibold text-slate-900 mb-4">
                    Floor Plan Preview
                  </h2>
                  <FloorPlanPreview plan={floorPlan} />
                </Card>

                  <div className="flex gap-3">
                  <Button
                    onClick={handleNewBrief}
                    variant="outline"
                    className="flex items-center gap-2"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    New Brief
                  </Button>
                  <Button
                    onClick={handleRegeneratePlan}
                    disabled={isLoading}
                    variant="outline"
                    className="flex-1 flex items-center justify-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4" />
                    {isLoading ? 'Processing...' : 'Regenerate'}
                  </Button>
                  <Button
                    onClick={handleExportDXF}
                    disabled={isLoading}
                    variant="default"
                    className="flex-1 flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    {isLoading && currentStep === 'exporting' ? 'Exporting...' : 'Export DXF'}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center text-slate-600 text-sm">
          <p>
            Built with Next.js, TypeScript, and AI.
          </p>
        </div>
      </div>
    </main>
  );
}
