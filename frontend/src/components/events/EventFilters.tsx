import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  EVENT_CATEGORIES,
  type EventCategory,
  type EventFilterState,
} from '@/features/events/types';

export interface EventFiltersProps {
  filters: EventFilterState;
  hasActiveFilters: boolean;
  onChange: (next: Partial<EventFilterState>) => void;
  onReset: () => void;
}

export function EventFilters({
  filters,
  hasActiveFilters,
  onChange,
  onReset,
}: EventFiltersProps) {
  return (
    <div className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-card/70 p-4 sm:grid-cols-2 lg:grid-cols-6">
      <div className="space-y-1.5">
        <Label htmlFor="filter-venue" className="text-xs text-muted-foreground">
          Venue
        </Label>
        <Input
          id="filter-venue"
          placeholder="City or arena"
          value={filters.venue}
          onChange={(e) => onChange({ venue: e.target.value })}
        />
      </div>

      <div className="space-y-1.5">
        <Label
          htmlFor="filter-category"
          className="text-xs text-muted-foreground"
        >
          Category
        </Label>
        <select
          id="filter-category"
          value={filters.category}
          onChange={(e) =>
            onChange({ category: e.target.value as EventCategory | '' })
          }
          className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]"
        >
          <option value="">All Categories</option>
          {EVENT_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <Label
          htmlFor="filter-start-from"
          className="text-xs text-muted-foreground"
        >
          From Date
        </Label>
        <Input
          id="filter-start-from"
          type="date"
          value={filters.startFrom}
          onChange={(e) => onChange({ startFrom: e.target.value })}
        />
      </div>

      <div className="space-y-1.5">
        <Label
          htmlFor="filter-start-to"
          className="text-xs text-muted-foreground"
        >
          To Date
        </Label>
        <Input
          id="filter-start-to"
          type="date"
          value={filters.startTo}
          onChange={(e) => onChange({ startTo: e.target.value })}
        />
      </div>

      <div className="space-y-1.5">
        <Label
          htmlFor="filter-min-price"
          className="text-xs text-muted-foreground"
        >
          Min Price ($)
        </Label>
        <Input
          id="filter-min-price"
          type="number"
          min={0}
          step="0.01"
          placeholder="0"
          value={filters.minPrice}
          onChange={(e) => onChange({ minPrice: e.target.value })}
        />
      </div>

      <div className="flex items-end gap-2">
        <div className="flex-1 space-y-1.5">
          <Label
            htmlFor="filter-max-price"
            className="text-xs text-muted-foreground"
          >
            Max Price ($)
          </Label>
          <Input
            id="filter-max-price"
            type="number"
            min={0}
            step="0.01"
            placeholder="500"
            value={filters.maxPrice}
            onChange={(e) => onChange({ maxPrice: e.target.value })}
          />
        </div>
        {hasActiveFilters && (
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Reset filters"
            title="Reset filters"
            onClick={onReset}
          >
            <RotateCcw className="size-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
