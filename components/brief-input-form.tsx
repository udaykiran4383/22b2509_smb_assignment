'use client';

import { useState } from 'react';
import type { BriefInput } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface BriefInputFormProps {
  onSubmit: (data: BriefInput) => void;
  isLoading?: boolean;
}

export function BriefInputForm({ onSubmit, isLoading = false }: BriefInputFormProps) {
  const [description, setDescription] = useState('');
  const [plotWidth, setPlotWidth] = useState('20');
  const [plotHeight, setPlotHeight] = useState('25');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      alert('Please enter a brief description');
      return;
    }
    onSubmit({
      description,
      plotWidth: parseFloat(plotWidth),
      plotHeight: parseFloat(plotHeight),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Architectural Brief
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="E.g., 3 BHK apartment with kitchen, living room, 2 bedrooms, 1 bathroom, parking..."
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows={6}
          disabled={isLoading}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Plot Width (m)
          </label>
          <Input
            type="number"
            value={plotWidth}
            onChange={(e) => setPlotWidth(e.target.value)}
            min="5"
            max="100"
            step="0.5"
            disabled={isLoading}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Plot Height (m)
          </label>
          <Input
            type="number"
            value={plotHeight}
            onChange={(e) => setPlotHeight(e.target.value)}
            min="5"
            max="100"
            step="0.5"
            disabled={isLoading}
          />
        </div>
      </div>

      <Button 
        type="submit" 
        disabled={isLoading}
        className="w-full"
      >
        {isLoading ? 'Processing...' : 'Generate Floor Plan'}
      </Button>
    </form>
  );
}
