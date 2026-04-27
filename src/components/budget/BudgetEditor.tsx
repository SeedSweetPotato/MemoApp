import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { nanoid } from 'nanoid';
import { useDebouncedSave } from '@/hooks/useDebouncedSave';
import { useIsMobile } from '@/hooks/useMediaQuery';
import { saveFileContent } from '@/lib/db/files';
import { currentMonth } from '@/lib/utils/format';
import type { BudgetContent, BudgetRow, FileRecord } from '@/types/file';
import { isBudgetContent, emptyBudgetContent } from '@/types/file';
import { BudgetSummary } from './BudgetSummary';
import { BudgetFilters } from './BudgetFilters';
import { BudgetTable } from './BudgetTable';
import { BudgetCardList } from './BudgetCardList';
import { BudgetRowEditor } from './BudgetRowEditor';
import { BudgetCategoryManager } from './BudgetCategoryManager';
import { BudgetSpendingPanel } from './BudgetSpendingPanel';

type Props = {
  file: FileRecord;
};

export function BudgetEditor({ file }: Props) {
  const isMobile = useIsMobile();

  const initial = isBudgetContent(file.content) ? file.content : emptyBudgetContent();
  const [content, setContent] = useState<BudgetContent>(initial);

  const [filterMonth, setFilterMonth] = useState<string | 'all'>('all');
  const [filterCategoryIds, setFilterCategoryIds] = useState<string[]>([]);

  const [editingRowId, setEditingRowId] = useState<string | null>(null);
  const [rowEditorOpen, setRowEditorOpen] = useState(false);
  const [catManagerOpen, setCatManagerOpen] = useState(false);
  const [spendingRowId, setSpendingRowId] = useState<string | null>(null);

  const spendingRow = spendingRowId
    ? content.rows.find((r) => r.id === spendingRowId) ?? null
    : null;

  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  // 파일 단위로 컴포넌트가 key={file.id} 로 마운트되므로 useState 초깃값으로 충분.
  // 외부 변경(Realtime)으로 file.content 가 바뀌어도 편집 중 덮어쓰기 방지를 위해 자동 sync 하지 않음.

  useDebouncedSave(
    content,
    async (val) => {
      setSaving(true);
      try {
        await saveFileContent(file.id, val);
        setSavedAt(Date.now());
      } finally {
        setSaving(false);
      }
    },
    1000,
  );

  const filteredRows = useMemo(() => {
    let rows = content.rows;
    if (filterMonth !== 'all') rows = rows.filter((r) => r.month === filterMonth);
    if (filterCategoryIds.length > 0) {
      const set = new Set(filterCategoryIds);
      rows = rows.filter((r) => (r.categoryId ? set.has(r.categoryId) : false));
    }
    return rows;
  }, [content.rows, filterMonth, filterCategoryIds]);

  const filteredTotal = useMemo(
    () => filteredRows.reduce((s, r) => s + (r.amount || 0), 0),
    [filteredRows],
  );

  function upsertRow(row: BudgetRow) {
    setContent((prev) => {
      const exists = prev.rows.some((r) => r.id === row.id);
      const rows = exists ? prev.rows.map((r) => (r.id === row.id ? row : r)) : [...prev.rows, row];
      return { ...prev, rows };
    });
    setEditingRowId(null);
  }

  function updateRow(id: string, patch: Partial<BudgetRow>) {
    setContent((prev) => ({
      ...prev,
      rows: prev.rows.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
  }

  function addEmptyRow() {
    const month = filterMonth !== 'all' ? filterMonth : currentMonth();
    const categoryId =
      filterCategoryIds.length === 1 ? filterCategoryIds[0] : null;
    const newRow: BudgetRow = {
      id: nanoid(8),
      categoryId,
      month,
      item: '',
      amount: 0,
    };
    setContent((prev) => ({ ...prev, rows: [...prev.rows, newRow] }));
  }

  function deleteRow(id: string) {
    setContent((prev) => ({ ...prev, rows: prev.rows.filter((r) => r.id !== id) }));
  }

  const status = saving
    ? '저장 중…'
    : savedAt
    ? `저장됨 ${new Date(savedAt).toLocaleTimeString()}`
    : '자동 저장 대기';

  return (
    <div className="flex flex-1 min-h-0 flex-col relative">
      <BudgetSummary content={content} filterMonth={filterMonth} />
      <BudgetFilters
        categories={content.categories}
        month={filterMonth}
        onChangeMonth={setFilterMonth}
        selectedCategoryIds={filterCategoryIds}
        onChangeCategories={setFilterCategoryIds}
        onOpenCategoryManager={() => setCatManagerOpen(true)}
      />

      <div className="flex items-center justify-between px-3 sm:px-4 py-1.5 text-xs text-muted-foreground border-b border-border">
        <span className="flex items-center gap-3">
          <span>총 {filteredRows.length}건</span>
          <button
            type="button"
            onClick={addEmptyRow}
            className="inline-flex items-center gap-1 rounded border border-border px-2 py-0.5 text-xs hover:bg-muted"
            title="빈 행 추가 (행에서 직접 항목/금액 입력)"
          >
            <Plus className="h-3 w-3" /> 행 추가
          </button>
        </span>
        <span>{status}</span>
      </div>

      {isMobile ? (
        <BudgetCardList
          rows={filteredRows}
          categories={content.categories}
          onEdit={(id) => {
            setEditingRowId(id);
            setRowEditorOpen(true);
          }}
          onDelete={deleteRow}
          onUpdateField={updateRow}
          onOpenSpending={setSpendingRowId}
        />
      ) : (
        <BudgetTable
          rows={filteredRows}
          categories={content.categories}
          total={filteredTotal}
          onEdit={(id) => {
            setEditingRowId(id);
            setRowEditorOpen(true);
          }}
          onDelete={deleteRow}
          onUpdateField={updateRow}
          onOpenSpending={setSpendingRowId}
        />
      )}

      {/* FAB — 사이드 패널 열려있을 땐 숨김 */}
      {!spendingRow && (
        <button
          type="button"
          className="absolute bottom-6 right-6 h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center hover:bg-primary/90"
          onClick={() => {
            setEditingRowId(null);
            setRowEditorOpen(true);
          }}
          aria-label="새 행 추가"
        >
          <Plus className="h-6 w-6" />
        </button>
      )}

      <BudgetRowEditor
        open={rowEditorOpen}
        onClose={() => {
          setRowEditorOpen(false);
          setEditingRowId(null);
        }}
        content={content}
        editingId={editingRowId}
        onSubmit={upsertRow}
      />
      <BudgetCategoryManager
        open={catManagerOpen}
        onClose={() => setCatManagerOpen(false)}
        content={content}
        onChange={setContent}
      />

      <BudgetSpendingPanel
        row={spendingRow}
        onClose={() => setSpendingRowId(null)}
        onUpdateRow={updateRow}
      />
    </div>
  );
}
