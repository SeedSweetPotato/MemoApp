export type FileType = 'memo' | 'budget';

export type MemoContent = {
  markdown: string;
};

export type BudgetCategory = {
  id: string;          // nanoid
  name: string;
  color?: string;      // hex
};

export type BudgetSpending = {
  id: string;          // nanoid
  date: string;        // "2026-04-27"
  amount: number;      // 원 단위 (지출)
  note?: string;
};

export type BudgetRow = {
  id: string;          // nanoid
  categoryId: string | null;
  month: string;       // "2026-01"
  item: string;
  amount: number;      // 배정 예산 (원)
  note?: string;
  spendings?: BudgetSpending[];
};

export const spendingTotal = (row: BudgetRow): number =>
  (row.spendings ?? []).reduce((s, sp) => s + (sp.amount || 0), 0);

export const remainingBudget = (row: BudgetRow): number =>
  (row.amount || 0) - spendingTotal(row);

export type BudgetContent = {
  categories: BudgetCategory[];
  rows: BudgetRow[];
};

export type FileContent = MemoContent | BudgetContent;

export type FileRecord = {
  id: string;
  user_id: string;
  folder_id: string | null;
  name: string;
  type: FileType;
  content: FileContent;
  position: number;
  created_at: string;
  updated_at: string;
  /** 로컬 dirty flag — 서버 sync 대기 중 */
  _dirty?: boolean;
};

export type FolderRecord = {
  id: string;
  user_id: string;
  parent_id: string | null;
  name: string;
  position: number;
  created_at: string;
  updated_at: string;
  _dirty?: boolean;
};

export const isMemoContent = (c: FileContent): c is MemoContent =>
  typeof (c as MemoContent).markdown === 'string';

export const isBudgetContent = (c: FileContent): c is BudgetContent =>
  Array.isArray((c as BudgetContent).rows);

export const emptyMemoContent = (): MemoContent => ({ markdown: '' });

export const emptyBudgetContent = (): BudgetContent => ({
  categories: [],
  rows: [],
});
