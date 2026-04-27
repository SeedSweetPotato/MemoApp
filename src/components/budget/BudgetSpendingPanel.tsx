import { useEffect, useMemo, useState } from 'react';
import { X, Trash2 } from 'lucide-react';
import { nanoid } from 'nanoid';
import type { BudgetRow, BudgetSpending } from '@/types/file';
import { spendingTotal, remainingBudget } from '@/types/file';
import { Button } from '@/components/ui/Button';
import { Input, Label, Textarea } from '@/components/ui/Input';
import { formatKRW } from '@/lib/utils/format';

type Props = {
  row: BudgetRow | null;
  onClose: () => void;
  onUpdateRow: (id: string, patch: Partial<BudgetRow>) => void;
};

function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function BudgetSpendingPanel({ row, onClose, onUpdateRow }: Props) {
  const [date, setDate] = useState(todayIso);
  const [amountStr, setAmountStr] = useState<string>('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!row) return;
    setDate(todayIso());
    setAmountStr('');
    setNote('');
  }, [row?.id]);

  useEffect(() => {
    if (!row) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [row, onClose]);

  // 잔액 히스토리: 시간순 (date asc, id asc) 으로 누적해서 각 entry 의 그 시점 잔액 계산
  const balanceById = useMemo(() => {
    const m = new Map<string, number>();
    if (!row) return m;
    const chronological = [...(row.spendings ?? [])].sort((a, b) => {
      if (a.date !== b.date) return a.date < b.date ? -1 : 1;
      return a.id < b.id ? -1 : 1;
    });
    let running = row.amount || 0;
    for (const sp of chronological) {
      running -= sp.amount || 0;
      m.set(sp.id, running);
    }
    return m;
  }, [row]);

  // 표시는 최신순 (date desc, id desc)
  const sortedDesc = useMemo(() => {
    if (!row) return [];
    return [...(row.spendings ?? [])].sort((a, b) => {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return a.id < b.id ? 1 : -1;
    });
  }, [row]);

  if (!row) return null;

  const total = spendingTotal(row);
  const remaining = remainingBudget(row);

  function addSpending() {
    if (!row) return;
    const amt = Number(amountStr);
    if (!Number.isFinite(amt) || amt <= 0) return;
    if (!date) return;
    const newSp: BudgetSpending = {
      id: nanoid(8),
      date,
      amount: amt,
      note: note.trim() || undefined,
    };
    onUpdateRow(row.id, {
      spendings: [...(row.spendings ?? []), newSp],
    });
    setAmountStr('');
    setNote('');
  }

  function deleteSpending(id: string) {
    if (!row) return;
    onUpdateRow(row.id, {
      spendings: (row.spendings ?? []).filter((s) => s.id !== id),
    });
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    addSpending();
  }

  const isOver = remaining < 0;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/40"
        onClick={onClose}
        aria-hidden
      />
      {/* Panel: mobile = bottom sheet, desktop = right side panel */}
      <aside
        className={[
          'fixed z-50 bg-background border-border shadow-2xl flex flex-col',
          'inset-x-0 bottom-0 max-h-[85dvh] rounded-t-2xl border-t',
          'sm:inset-y-0 sm:right-0 sm:left-auto sm:max-h-none sm:w-[420px] sm:rounded-none sm:border-l sm:border-t-0',
        ].join(' ')}
        role="dialog"
        aria-label="지출 내역"
      >
        <header className="flex items-start justify-between gap-2 px-4 py-3 border-b border-border">
          <div className="min-w-0">
            <div className="text-xs text-muted-foreground">예산 항목</div>
            <div className="text-base font-semibold truncate">
              {row.item || '(이름 없음)'}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="tap -mr-2 text-muted-foreground hover:text-foreground"
            aria-label="닫기"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <section className="grid grid-cols-3 gap-2 px-4 py-3 border-b border-border bg-muted/30">
          <div>
            <div className="text-[11px] text-muted-foreground">배정</div>
            <div className="text-sm font-semibold tabular-nums">
              {formatKRW(row.amount || 0)}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-muted-foreground">사용</div>
            <div className="text-sm font-semibold tabular-nums">
              {formatKRW(total)}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-muted-foreground">잔액</div>
            <div
              className={[
                'text-sm font-bold tabular-nums',
                isOver ? 'text-destructive' : 'text-foreground',
              ].join(' ')}
            >
              {formatKRW(remaining)}
            </div>
          </div>
        </section>

        <form onSubmit={onSubmit} className="px-4 py-3 border-b border-border space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label htmlFor="sp-date">날짜</Label>
              <Input
                id="sp-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="sp-amount">금액 (원)</Label>
              <Input
                id="sp-amount"
                type="number"
                inputMode="numeric"
                placeholder="0"
                value={amountStr}
                onChange={(e) => setAmountStr(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label htmlFor="sp-note">메모 (선택)</Label>
            <Textarea
              id="sp-note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="점심 (회사 근처)"
            />
          </div>
          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={!amountStr || Number(amountStr) <= 0 || !date}
            >
              지출 추가
            </Button>
          </div>
        </form>

        <div className="flex-1 min-h-0 overflow-y-auto scrollbar-thin">
          {sortedDesc.length === 0 ? (
            <div className="p-6 text-center text-sm text-muted-foreground">
              아직 지출 내역이 없습니다.
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {sortedDesc.map((sp) => {
                const balanceAfter = balanceById.get(sp.id) ?? 0;
                const negative = balanceAfter < 0;
                return (
                  <li key={sp.id} className="px-4 py-2.5 flex items-start gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-sm font-medium tabular-nums">
                          {sp.date}
                        </span>
                        <span className="text-sm font-semibold tabular-nums">
                          -{formatKRW(sp.amount)}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between gap-2 mt-0.5">
                        <span className="text-xs text-muted-foreground line-clamp-2">
                          {sp.note ?? ''}
                        </span>
                        <span
                          className={[
                            'text-xs tabular-nums',
                            negative ? 'text-destructive' : 'text-muted-foreground',
                          ].join(' ')}
                        >
                          잔액 {formatKRW(balanceAfter)}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteSpending(sp.id)}
                      className="tap text-muted-foreground hover:text-destructive shrink-0"
                      aria-label="삭제"
                      title="삭제"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </aside>
    </>
  );
}
