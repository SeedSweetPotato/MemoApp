export type {
  BudgetCategory,
  BudgetRow,
  BudgetContent,
} from './file';

export type BudgetFilter = {
  month: string | 'all';
  categoryIds: string[]; // 빈 배열이면 모든 카테고리
};

export const ALL_MONTH = 'all' as const;
