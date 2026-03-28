'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import type { User } from '@supabase/supabase-js';

export default function SettingsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [units, setUnits] = useState<'metric' | 'imperial'>('metric');

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then((result: { data: { user: User | null } }) => {
      setUser(result.data.user);
      setIsLoading(false);
    });

    try {
      const saved = localStorage.getItem('nc_units');
      if (saved === 'imperial') setUnits('imperial');
    } catch {
      // ignore
    }
  }, []);

  const handleUnitsChange = (newUnits: 'metric' | 'imperial') => {
    setUnits(newUnits);
    try {
      localStorage.setItem('nc_units', newUnits);
    } catch {
      // ignore
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 flex justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 animate-fade-in">
      <h1 className="font-heading text-[28px] font-bold text-foreground mb-8 tracking-tight">Settings</h1>

      <div className="space-y-4">
        {/* Account Info */}
        <Card>
          <h2 className="font-heading font-semibold text-foreground mb-4 text-[18px]">Account</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center py-1">
              <span className="text-muted">Email</span>
              <span className="text-foreground font-medium">{user?.email ?? '—'}</span>
            </div>
            <div className="border-t border-border/50" />
            <div className="flex justify-between items-center py-1">
              <span className="text-muted">Plan</span>
              <span className="text-foreground font-medium">Free</span>
            </div>
          </div>
        </Card>

        {/* Units */}
        <Card>
          <h2 className="font-heading font-semibold text-foreground mb-4 text-[18px]">Units</h2>
          <div className="flex gap-2">
            <Button
              variant={units === 'metric' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => handleUnitsChange('metric')}
            >
              Metric (km/h, °C)
            </Button>
            <Button
              variant={units === 'imperial' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => handleUnitsChange('imperial')}
            >
              Imperial (mph, °F)
            </Button>
          </div>
        </Card>

        {/* Saved Locations */}
        <Card>
          <h2 className="font-heading font-semibold text-foreground mb-3 text-[18px]">Saved Locations</h2>
          <p className="text-sm text-muted leading-relaxed">
            Your last searched location is saved automatically. Upgrade to Pro for unlimited saved locations.
          </p>
        </Card>

        {/* Upgrade CTA */}
        <Card className="text-center border-accent/20 py-8">
          <h2 className="font-heading font-semibold text-foreground mb-2 text-[18px]">Upgrade to Pro</h2>
          <p className="text-sm text-muted mb-5 max-w-sm mx-auto">
            Get 7-day forecasts, unlimited saved locations, and more.
          </p>
          <Button>Upgrade — $5/month</Button>
        </Card>
      </div>
    </div>
  );
}
