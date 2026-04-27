import { useMemo } from 'react';
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  ColumnDef,
  SortingState,
} from '@tanstack/react-table';
import { Pencil, Trash2 } from 'lucide-react';
import type { BudgetCategory, BudgetRow } from '@/types/file';
import { spendingTotal, remainingBudget } from '@/types/file';
import { formatKRW } from '@/lib/utils/format';
import { Button } from '@/components/ui/Button';
import { useState } from 'react';

type Props = {
  rows: BudgetRow[];
  categories: BudgetCategory[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  /** 인라인 편집 — 항목/금액 입력칸에서 호출 */
  onUpdateField: (id: string, patch: Partial<BudgetRow>) => void;
  /** 행 클릭 시 사이드 패널 열기 (지출 입력) */
  onOpenSpending: (id: string) => void;
  /** 합계 행에 사용 (배정 합계) */
  total: number;
};

const INTERACTIVE_COL_IDS = new Set(['item', 'amount', 'actions']);

export function BudgetTable({
  rows,
  categories,
  onEdit,
  onDelete,
  onUpdateField,
  onOpenSpending,
  total,
}: Props) {
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'month', desc: true },
  ]);

  const catMap = useMemo(() => {
    const m = new Map<string, BudgetCategory>();
    for (const c of categories) m.set(c.id, c);
    return m;
  }, [categories]);

  const totalSpent = useMemo(
    () => rows.reduce((s, r) => s + spendingTotal(r), 0),
    [rows],
  );
  const totalRemaining = total - totalSpent;

  const columns = useMemo<ColumnDef<BudgetRow>[]>(
    () => [
      {
        id: 'category',
        accessorFn: (r) => (r.categoryId ? catMap.get(r.categoryId)?.name ?? '미분류' : '미분류'),
        header: '카테고리',
        cell: ({ row }) => {
          const cat = row.original.categoryId ? catMap.get(row.original.categoryId) : undefined;
          return (
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: cat?.color ?? '#9ca3af' }}
              />
              {cat?.name ?? '미분류'}
            </span>
          );
        },
      },
      {
        accessorKey: 'month',
        header: '월',
        cell: ({ getValue }) => <span className="tabular-nums">{getValue<string>()}</span>,
      },
      {
        accessorKey: 'item',
        header: '항목',
        cell: ({ row }) => (
          <input
            type="text"
            value={row.original.item}
            onChange={(e) =>
              onUpdateField(row.original.id, { item: e.target.value })
            }
            placeholder="항목 이름"
            className="w-full bg-transparent border-0 focus:outline-none focus:ring-1 focus:ring-ring rounded px-1 py-0.5"
          />
        ),
      },
      {
        accessorKey: 'amount',
        header: () => <span className="block text-right">배정</span>,
        cell: ({ row }) => (
          <input
            type="number"
            inputMode="numeric"
            value={row.original.amount}
            onChange={(e) =>
              onUpdateField(row.original.id, {
                amount: Number(e.target.value) || 0,
              })
            }
            className="w-full text-right bg-transparent border-0 focus:outline-none focus:ring-1 focus:ring-ring rounded px-1 py-0.5 tabular-nums"
          />
        ),
        sortingFn: 'basic',
      },
      {
        id: 'spent',
        accessorFn: (r) => spendingTotal(r),
        header: () => <span className="block text-right">지출</span>,
        cell: ({ getValue }) => (
          <span className="block text-right tabular-nums text-muted-foreground">
            {formatKRW(getValue<number>())}
          </span>
        ),
        sortingFn: 'basic',
      },
      {
        id: 'remaining',
        accessorFn: (r) => remainingBudget(r),
        header: () => <span className="block text-right">잔액</span>,
        cell: ({ getValue }) => {
          const v = getValue<number>();
          return (
            <span
              className={[
                'block text-right tabular-nums font-medium',
                v < 0 ? 'text-destructive' : '',
              ].join(' ')}
            >
              {formatKRW(v)}
            </span>
          );
        },
        sortingFn: 'basic',
      },
      {
        accessorKey: 'note',
        header: '메모',
        cell: ({ getValue }) => (
          <span className="text-muted-foreground text-sm">{getValue<string>() ?? ''}</span>
        ),
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => (
          <div className="flex justify-end gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => onEdit(row.original.id)}
              title="카테고리/월/메모 편집"
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive"
              onClick={() => onDelete(row.original.id)}
              title="삭제"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ),
      },
    ],
    [catMap, onEdit, onDelete, onUpdateField],
  );

  const table = useReactTable({
    data: rows,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <div className="flex-1 min-h-0 overflow-auto scrollbar-thin">
      <table className="w-full text-sm">
        <thead className="sticky top-0 z-10 bg-muted/80 backdrop-blur">
          {table.getHeaderGroups().map((hg) => (
            <tr key={hg.id} className="border-b border-border">
              {hg.headers.map((h) => (
                <th
                  key={h.id}
                  className="text-left px-3 py-2 font-medium text-muted-foreground select-none cursor-pointer"
                  onClick={h.column.getToggleSortingHandler()}
                >
                  {flexRender(h.column.columnDef.header, h.getContext())}
                  {h.column.getIsSorted() === 'asc' ? ' ▲' : h.column.getIsSorted() === 'desc' ? ' ▼' : ''}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="px-3 py-6 text-center text-muted-foreground">
                해당하는 행이 없습니다.
              </td>
            </tr>
          )}
          {table.getRowModel().rows.map((r) => (
            <tr
              key={r.id}
              className="border-b border-border hover:bg-muted/40 cursor-pointer"
              onClick={() => onOpenSpending(r.original.id)}
              title="클릭해서 지출 내역 입력/조회"
            >
              {r.getVisibleCells().map((cell) => {
                const interactive = INTERACTIVE_COL_IDS.has(cell.column.id);
                return (
                  <td
                    key={cell.id}
                    className="px-3 py-2 align-middle"
                    onClick={interactive ? (e) => e.stopPropagation() : undefined}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="bg-muted/50 font-medium">
            <td colSpan={3} className="px-3 py-2 text-right">합계</td>
            <td className="px-3 py-2 text-right tabular-nums">{formatKRW(total)}</td>
            <td className="px-3 py-2 text-right tabular-nums text-muted-foreground">
              {formatKRW(totalSpent)}
            </td>
            <td
              className={[
                'px-3 py-2 text-right tabular-nums',
                totalRemaining < 0 ? 'text-destructive' : '',
              ].join(' ')}
            >
              {formatKRW(totalRemaining)}
            </td>
            <td colSpan={2} />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
