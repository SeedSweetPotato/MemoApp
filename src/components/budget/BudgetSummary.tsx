import { useMemo } from 'react';
import type { BudgetContent } from '@/types/file';
import { spendingTotal } from '@/types/file';
import { formatKRW, formatMonthLabel } from '@/lib/utils/format';

type Props = {
  content: BudgetContent;
  filterMonth: string | 'all';
};

export function BudgetSummary({ content, filterMonth }: Props) {
  const stats = useMemo(() => {
    const byCategory = new Map<string | null, number>();
    const byMonth = new Map<string, number>();
    let total = 0;
    let spent = 0;
    for (const r of content.rows) {
      total += r.amount;
      spent += spendingTotal(r);
      byCategory.set(r.categoryId, (byCategory.get(r.categoryId) ?? 0) + r.amount);
      byMonth.set(r.month, (byMonth.get(r.month) ?? 0) + r.amount);
    }
    const monthTotal =
      filterMonth === 'all' ? total : byMonth.get(filterMonth) ?? 0;
    const remaining = total - spent;
    return { total, spent, remaining, byCategory, byMonth, monthTotal };
  }, [content, filterMonth]);

  const catName = (id: string | null) => {
    if (!id) return '미분류';
    return content.categories.find((c) => c.id === id)?.name ?? '미분류';
  };
  const catColor = (id: string | null) => {
    if (!id) return '#9ca3af';
    return content.categories.find((c) => c.id === id)?.color ?? '#9ca3af';
  };

  return (
    <div className="px-3 sm:px-4 py-3 border-b border-border space-y-3 bg-muted/30">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-wrap">
        <div className="rounded-lg border border-border bg-background px-4 py-2 min-w-[140px]">
          <div className="text-xs text-muted-foreground">배정 합계</div>
          <div className="text-lg font-semibold tabular-nums">{formatKRW(stats.total)}</div>
        </div>
        <div className="rounded-lg border border-border bg-background px-4 py-2 min-w-[140px]">
          <div className="text-xs text-muted-foreground">전체 지출</div>
          <div className="text-lg font-semibold tabular-nums">{formatKRW(stats.spent)}</div>
        </div>
        <div className="rounded-lg border border-border bg-background px-4 py-2 min-w-[140px]">
          <div className="text-xs text-muted-foreground">남은 예산</div>
          <div
            className={[
              'text-lg font-semibold tabular-nums',
              stats.remaining < 0 ? 'text-destructive' : '',
            ].join(' ')}
          >
            {formatKRW(stats.remaining)}
          </div>
        </div>
        <div className="rounded-lg border border-border bg-background px-4 py-2 min-w-[140px]">
          <div className="text-xs text-muted-foreground">
            {filterMonth === 'all' ? '월별 (전체)' : `${formatMonthLabel(filterMonth)} 배정`}
          </div>
          <div className="text-lg font-semibold tabular-nums">
            {formatKRW(stats.monthTotal)}
          </div>
        </div>
      </div>

      {stats.byCategory.size > 0 && (
        <div className="flex gap-2 overflow-x-auto scrollbar-thin pb-1">
          {Array.from(stats.byCategory.entries()).map(([id, amount]) => (
            <div
              key={id ?? 'none'}
              className="shrink-0 inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-sm"
            >
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: catColor(id) }} />
              <span>{catName(id)}</span>
              <span className="tabular-nums text-muted-foreground">{formatKRW(amount)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
