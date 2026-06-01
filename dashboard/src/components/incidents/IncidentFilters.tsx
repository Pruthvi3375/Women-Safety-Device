'use client';
import { Search, SlidersHorizontal } from 'lucide-react';
import { Input, Select } from '../ui/Input';
import { Button } from '../ui/Button';
import { IncidentStatus, IncidentType } from '../../types';

interface IncidentFiltersProps {
  search: string;
  onSearch: (v: string) => void;
  status: string;
  onStatus: (v: string) => void;
  type: string;
  onType: (v: string) => void;
  onReset: () => void;
}

export function IncidentFilters({ search, onSearch, status, onStatus, type, onType, onReset }: IncidentFiltersProps) {
  const hasFilters = search || status || type;
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="flex-1 min-w-[220px]">
        <Input
          placeholder="Search by user, message…"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          icon={<Search size={16} />}
        />
      </div>
      <div className="w-40">
        <Select value={type} onChange={(e) => onType(e.target.value)}>
          <option value="">All Types</option>
          <option value="SOS">SOS</option>
          <option value="TAMPER">Tamper</option>
          <option value="ROUTE_DEVIATION">Route Deviation</option>
          <option value="NEARBY_BROADCAST">Nearby Broadcast</option>
        </Select>
      </div>
      <div className="w-44">
        <Select value={status} onChange={(e) => onStatus(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="OPEN">Open</option>
          <option value="ACKNOWLEDGED">Acknowledged</option>
          <option value="RESOLVED">Resolved</option>
          <option value="CANCELLED">Cancelled</option>
        </Select>
      </div>
      {hasFilters && (
        <Button variant="ghost" size="sm" onClick={onReset}>Reset</Button>
      )}
    </div>
  );
}
