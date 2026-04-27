import { Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import type { BudgetCategory, BudgetRow } from '@/types/file';
import { spendingTotal, remainingBudget } from '@/types/file';
import { formatKRW, formatMonthLabel } from '@/lib/utils/format';

type Props = {
  rows: BudgetRow[];
  categories: BudgetCategory[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdateField: (id: string, patch: Partial<BudgetRow>) => void;
  onOpenSpending: (id: string) => void;
};

export function BudgetCardList({
  rows,
  categories,
  onEdit,
  onDelete,
  onUpdateField,
  onOpenSpending,
}: Props) {
  if (rows.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground">
        행이 없습니다. 위쪽 "행 추가" 버튼으로 추가하세요.
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0 overflow-y-auto scrollbar-thin px-3 py-3 space-y-2">
      {rows.map((r) => {
        const cat = r.categoryId ? categories.find((c) => c.id === r.categoryId) : undefined;
        const spent = spendingTotal(r);
        const remaining = remainingBudget(r);
        return (
          <div
            key={r.id}
            className="rounded-lg border border-border bg-card p-3 flex items-start gap-3 cursor-pointer"
            onClick={() => onOpenSpending(r.id)}
          >
            <span
              className="mt-1 h-3 w-3 rounded-full shrink-0"
              style={{ backgroundColor: cat?.color ?? '#9ca3af' }}
            />
            <div className="flex-1 min-w-0 space-y-1">
              <div
                className="flex items-center gap-2"
                onClick={(e) => e.stopPropagation()}
              >
                <input
                  type="text"
                  value={r.item}
                  onChange={(e) => onUpdateField(r.id, { item: e.target.value })}
                  placeholder="항목 이름"
                  className="flex-1 min-w-0 bg-transparent border-0 font-medium focus:outline-none focus:ring-1 focus:ring-ring rounded px-1 py-0.5"
                />
                <input
                  type="number"
                  inputMode="numeric"
                  value={r.amount}
                  onChange={(e) =>
                    onUpdateField(r.id, { amount: Number(e.target.value) || 0 })
                  }
                  className="w-28 text-right bg-transparent border-0 font-semibold tabular-nums focus:outline-none focus:ring-1 focus:ring-ring rounded px-1 py-0.5"
                />
              </div>
              <div className="text-xs text-muted-foreground flex items-center gap-2">
                <span>{cat?.name ?? '미분류'}</span>
                <span>·</span>
                <span>{formatMonthLabel(r.month)}</span>
              </div>
              <div className="text-xs flex items-center gap-3">
                <span className="text-muted-foreground tabular-nums">
                  지출 {formatKRW(spent)}
                </span>
                <span
                  className={[
                    'tabular-nums font-medium',
                    remaining < 0 ? 'text-destructive' : 'text-foreground',
                  ].join(' ')}
                >
                  잔액 {formatKRW(remaining)}
                </span>
              </div>
              {r.note && (
                <div className="text-xs text-muted-foreground line-clamp-2">{r.note}</div>
              )}
            </div>
            <div
              className="flex flex-col gap-1"
              onClick={(e) => e.stopPropagation()}
            >
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => onEdit(r.id)}
                title="카테고리/월/메모 편집"
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-destructive"
                onClick={() => onDelete(r.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
