import { Settings2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { listMonthOptions, formatMonthLabel } from '@/lib/utils/format';
import type { BudgetCategory } from '@/types/file';

type Props = {
  categories: BudgetCategory[];
  month: string | 'all';
  onChangeMonth: (m: string | 'all') => void;
  selectedCategoryIds: string[];
  onChangeCategories: (ids: string[]) => void;
  onOpenCategoryManager: () => void;
};

export function BudgetFilters({
  categories,
  month,
  onChangeMonth,
  selectedCategoryIds,
  onChangeCategories,
  onOpenCategoryManager,
}: Props) {
  function toggle(id: string) {
    if (selectedCategoryIds.includes(id)) {
      onChangeCategories(selectedCategoryIds.filter((x) => x !== id));
    } else {
      onChangeCategories([...selectedCategoryIds, id]);
    }
  }

  return (
    <div className="px-3 sm:px-4 py-2 border-b border-border bg-background space-y-2">
      <div className="flex items-center gap-2 flex-wrap">
        <div className="min-w-[10rem]">
          <Select
            value={month}
            onChange={(e) => onChangeMonth(e.target.value === 'all' ? 'all' : e.target.value)}
          >
            <option value="all">전체 기간</option>
            {listMonthOptions(24).map((m) => (
              <option key={m} value={m}>
                {formatMonthLabel(m)}
              </option>
            ))}
          </Select>
        </div>
        <Button variant="outline" size="sm" onClick={onOpenCategoryManager}>
          <Settings2 className="h-4 w-4" /> 카테고리
        </Button>
      </div>

      {categories.length > 0 && (
        <div className="flex gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => onChangeCategories([])}
            className={[
              'rounded-full border px-2.5 py-1 text-xs',
              selectedCategoryIds.length === 0
                ? 'bg-primary text-primary-foreground border-primary'
                : 'border-border bg-background text-foreground hover:bg-accent',
            ].join(' ')}
          >
            전체
          </button>
          {categories.map((c) => {
            const active = selectedCategoryIds.includes(c.id);
            return (
              <button
                type="button"
                key={c.id}
                onClick={() => toggle(c.id)}
                className={[
                  'rounded-full border px-2.5 py-1 text-xs inline-flex items-center gap-1.5',
                  active
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'border-border bg-background text-foreground hover:bg-accent',
                ].join(' ')}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: c.color ?? '#9ca3af' }}
                />
                {c.name}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
