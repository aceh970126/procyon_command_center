import { useState, useEffect, useCallback, useRef } from 'react';
import { api, type Warrior } from '@/api/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, type SelectOption } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Dialog } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

export default function App() {
  const [clanNames, setClanNames] = useState<string[]>([]);
  const [warriors, setWarriors] = useState<Warrior[]>([]);
  const [hoardEnergy, setHoardEnergy] = useState<number | null>(null);
  const [clanFilter, setClanFilter] = useState<string>('');
  const [sortBy, setSortBy] = useState<'name' | 'rank' | 'morale'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [recruitOpen, setRecruitOpen] = useState(false);
  const [recruitClan, setRecruitClan] = useState('');
  const [recruitName, setRecruitName] = useState('');
  const [clanDropdownOpen, setClanDropdownOpen] = useState(false);
  const clanInputRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [clansRes, warriorsRes, hoardRes] = await Promise.all([
        api.getClanNames(),
        api.getWarriors({
          clan: clanFilter || undefined,
          sortBy,
          sortOrder,
        }),
        api.getHoard(),
      ]);
      setClanNames(clansRes);
      setWarriors(warriorsRes);
      setHoardEnergy(hoardRes.energy);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, [clanFilter, sortBy, sortOrder]);

  useEffect(() => {
    load();
  }, [load]);

  const runAction = useCallback(
    async (label: string, fn: () => Promise<unknown>) => {
      setActionLoading(label);
      setError(null);
      try {
        await fn();
        await load();
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Action failed');
      } finally {
        setActionLoading(null);
      }
    },
    [load]
  );

  const handleRecruit = useCallback(async () => {
    if (!recruitClan.trim() || !recruitName.trim()) return;
    await runAction('recruit', () => api.recruit(recruitClan.trim(), recruitName.trim()));
    setRecruitOpen(false);
    setRecruitName('');
    setRecruitClan('');
  }, [recruitClan, recruitName, runAction]);

  const clanOptions: SelectOption[] = [
    { value: '', label: 'All Clans' },
    ...clanNames.map((c) => ({ value: c, label: c })),
  ];

  const filteredClanNames = recruitClan.trim()
    ? clanNames.filter((c) => c.toLowerCase().includes(recruitClan.toLowerCase().trim()))
    : clanNames;

  const canPromote = (w: Warrior) => w.rank !== 'COMMANDER' && w.state === 'IDLE';
  const canCombatTrain = (w: Warrior) => w.state === 'IDLE' && (hoardEnergy ?? 0) >= 10;

  return (
    <div className="min-h-screen">
      <header className="border-b border-stone-800 bg-stone-900/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div className="flex items-center gap-3">
            <img src="/raccoon.svg" alt="" className="h-8 w-8 text-amber-500" />
            <h1 className="text-xl font-bold text-stone-100">Procyon Command Center</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="sm" onClick={() => setRecruitOpen(true)}>
              Recruit
            </Button>
            <span className="text-sm text-stone-400">Clan Hoard</span>
            <span
              className={cn(
                'rounded-full px-3 py-1 text-sm font-medium',
                (hoardEnergy ?? 0) < 10
                  ? 'bg-red-500/20 text-red-400'
                  : 'bg-amber-500/20 text-amber-400'
              )}
            >
              {hoardEnergy !== null ? `${hoardEnergy} Energy` : '—'}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {error && (
          <div className="mb-4 rounded-lg border border-red-800/50 bg-red-950/30 px-4 py-3 text-red-300">
            {error}
          </div>
        )}

        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4">
            <CardTitle>Roster</CardTitle>
            <div className="flex flex-wrap items-center gap-3">
              <Select
                options={clanOptions}
                value={clanFilter}
                onValueChange={setClanFilter}
                placeholder="Filter by clan"
                className="w-[180px]"
              />
              <Select
                options={[
                  { value: 'name', label: 'Sort by Name' },
                  { value: 'rank', label: 'Sort by Rank' },
                  { value: 'morale', label: 'Sort by Morale' },
                ]}
                value={sortBy}
                onValueChange={(v) => setSortBy(v as 'name' | 'rank' | 'morale')}
                className="w-[160px]"
              />
              <Select
                options={[
                  { value: 'asc', label: 'Ascending' },
                  { value: 'desc', label: 'Descending' },
                ]}
                value={sortOrder}
                onValueChange={(v) => setSortOrder(v as 'asc' | 'desc')}
                className="w-[140px]"
              />
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="py-8 text-center text-stone-500">Loading roster…</p>
            ) : warriors.length === 0 ? (
              <p className="py-8 text-center text-stone-500">No warriors yet. Recruit one!</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Clan</TableHead>
                    <TableHead>Rank</TableHead>
                    <TableHead>State</TableHead>
                    <TableHead>Strength</TableHead>
                    <TableHead>Agility</TableHead>
                    <TableHead>Morale</TableHead>
                    <TableHead>Perks</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {warriors.map((w) => (
                    <TableRow key={w.id}>
                      <TableCell className="font-medium">{w.name}</TableCell>
                      <TableCell>{w.clan || '—'}</TableCell>
                      <TableCell>{w.rank}</TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            'rounded px-2 py-0.5 text-xs font-medium',
                            w.state === 'IDLE' && 'bg-emerald-500/20 text-emerald-400',
                            w.state === 'TRAINING' && 'bg-amber-500/20 text-amber-400',
                            w.state === 'RESTING' && 'bg-sky-500/20 text-sky-400'
                          )}
                        >
                          {w.state}
                        </span>
                      </TableCell>
                      <TableCell>{w.strength}</TableCell>
                      <TableCell>{w.agility}</TableCell>
                      <TableCell>{w.morale}</TableCell>
                      <TableCell className="max-w-[160px] truncate text-stone-400">
                        {(w.perks || []).join(', ') || '—'}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="secondary"
                            disabled={!canPromote(w) || actionLoading !== null}
                            onClick={() => runAction('promote', () => api.promote(w.id))}
                          >
                            {actionLoading === 'promote' ? '…' : 'Promote'}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={actionLoading !== null}
                            onClick={() => runAction('encourage', () => api.encourage(w.id))}
                          >
                            {actionLoading === 'encourage' ? '…' : 'Encourage'}
                          </Button>
                          <Button
                            size="sm"
                            variant="default"
                            disabled={!canCombatTrain(w) || actionLoading !== null}
                            onClick={() =>
                              runAction('combat-training', () => api.combatTraining(w.id))
                            }
                          >
                            {actionLoading === 'combat-training' ? '…' : 'Combat Training'}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>

      <Dialog open={recruitOpen} onOpenChange={setRecruitOpen} title="Recruit a Warrior">
        <div className="space-y-4">
          <div ref={clanInputRef} className="relative">
            <Label htmlFor="recruit-clan">Clan</Label>
            <Input
              id="recruit-clan"
              value={recruitClan}
              onChange={(e) => {
                setRecruitClan(e.target.value);
                setClanDropdownOpen(true);
              }}
              onFocus={() => setClanDropdownOpen(true)}
              onBlur={() => setTimeout(() => setClanDropdownOpen(false), 150)}
              placeholder="Type to search or enter new clan"
              className="mt-2"
              autoComplete="off"
            />
            {clanDropdownOpen && filteredClanNames.length > 0 && (
              <ul
                className="absolute z-10 mt-1 max-h-48 w-full overflow-auto rounded-md border border-stone-600 bg-stone-900 py-1 shadow-lg"
                role="listbox"
              >
                {filteredClanNames.map((c) => (
                  <li
                    key={c}
                    role="option"
                    className="cursor-pointer px-3 py-2 text-sm text-stone-100 hover:bg-stone-700"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setRecruitClan(c);
                      setClanDropdownOpen(false);
                    }}
                  >
                    {c}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <Label htmlFor="recruit-name">Name</Label>
            <Input
              id="recruit-name"
              value={recruitName}
              onChange={(e) => setRecruitName(e.target.value)}
              placeholder="Warrior name"
              className="mt-2"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setRecruitOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleRecruit}
              disabled={!recruitClan.trim() || !recruitName.trim() || actionLoading !== null}
            >
              {actionLoading === 'recruit' ? 'Recruiting…' : 'Recruit'}
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
