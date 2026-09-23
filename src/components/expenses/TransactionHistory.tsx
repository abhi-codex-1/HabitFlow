import { useState, useMemo } from 'react';
import { formatRupees, formatShortDate } from '../../lib/money';
import { formatDate } from '../../lib/time';
import type { ExpenseTransaction, SavingTransaction, ExpenseCategory } from '../../types/expense';
import { AddExpenseModal } from './AddExpenseModal';
import { AddSavingModal } from './AddSavingModal';

interface TransactionHistoryProps {
  expenses: ExpenseTransaction[];
  savings: SavingTransaction[];
  categories: ExpenseCategory[];
  selectedMonthKey: string;
  onUpdateExpense: (id: string, data: any) => Promise<void>;
  onDeleteExpense: (id: string) => Promise<void>;
  onAddExpense: (data: any) => Promise<void>;
  onUpdateSaving: (id: string, data: any) => Promise<void>;
  onDeleteSaving: (id: string) => Promise<void>;
  onAddSaving: (data: any) => Promise<void>;
  isBeforeStart: boolean;
}

type TransactionItem =
  | { type: 'expense'; data: ExpenseTransaction }
  | { type: 'saving'; data: SavingTransaction };

export function TransactionHistory({
  expenses,
  savings,
  categories,
  selectedMonthKey,
  onUpdateExpense,
  onDeleteExpense,
  onAddExpense,
  onUpdateSaving,
  onDeleteSaving,
  onAddSaving,
  isBeforeStart,
}: TransactionHistoryProps) {
  const [editingExpense, setEditingExpense] = useState<ExpenseTransaction | null>(null);
  const [editingSaving, setEditingSaving] = useState<SavingTransaction | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ type: 'expense' | 'saving'; id: string } | null>(null);
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showAddSaving, setShowAddSaving] = useState(false);

  const todayStr = formatDate(new Date());

  const categoryMap = useMemo(() => {
    const map: Record<string, ExpenseCategory> = {};
    for (const c of categories) map[c.id] = c;
    return map;
  }, [categories]);

  // Merge and group by date, sorted most recent first
  const grouped = useMemo(() => {
    const allItems: TransactionItem[] = [
      ...expenses.map((e) => ({ type: 'expense' as const, data: e })),
      ...savings.map((s) => ({ type: 'saving' as const, data: s })),
    ];
    allItems.sort((a, b) => b.data.date.localeCompare(a.data.date));

    const groups: { date: string; label: string; items: TransactionItem[] }[] = [];
    let currentDate = '';
    let currentGroup: TransactionItem[] = [];

    for (const item of allItems) {
      if (item.data.date !== currentDate) {
        if (currentGroup.length > 0) {
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayStr = formatDate(yesterday);
          let label = formatShortDate(currentDate);
          if (currentDate === todayStr) label = 'Today';
          else if (currentDate === yesterdayStr) label = 'Yesterday';
          groups.push({ date: currentDate, label, items: currentGroup });
        }
        currentDate = item.data.date;
        currentGroup = [];
      }
      currentGroup.push(item);
    }
    if (currentGroup.length > 0 && currentDate) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = formatDate(yesterday);
      let label = formatShortDate(currentDate);
      if (currentDate === todayStr) label = 'Today';
      else if (currentDate === yesterdayStr) label = 'Yesterday';
      groups.push({ date: currentDate, label, items: currentGroup });
    }

    return groups;
  }, [expenses, savings, todayStr]);

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    try {
      if (deleteConfirm.type === 'expense') {
        await onDeleteExpense(deleteConfirm.id);
      } else {
        await onDeleteSaving(deleteConfirm.id);
      }
    } catch (err) {
      console.error('Failed to delete:', err);
    }
    setDeleteConfirm(null);
  };

  return (
    <div className="space-y-4">
      {/* Action buttons */}
      <div className="flex gap-2">
        <button
          onClick={() => setShowAddExpense(true)}
          disabled={isBeforeStart}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 shadow-sm shadow-emerald-600/20 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
          </svg>
          Add Expense
        </button>
        <button
          onClick={() => setShowAddSaving(true)}
          disabled={isBeforeStart}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-950/60 border border-emerald-200/60 dark:border-emerald-800/40 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
          </svg>
          Add Saving
        </button>
      </div>

      {/* Transaction list */}
      {grouped.length === 0 ? (
        <div className="bg-white dark:bg-zinc-900 border border-dashed border-zinc-300 dark:border-zinc-800 rounded-2xl p-8 text-center">
          <span className="text-2xl mb-2 block">📝</span>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">No transactions yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {grouped.map((group) => (
            <div key={group.date}>
              <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-2 px-1">
                {group.label}
              </h4>
              <div className="space-y-1.5">
                {group.items.map((item) => {
                  if (item.type === 'expense') {
                    const cat = categoryMap[item.data.categoryId];
                    return (
                      <div
                        key={item.data.id}
                        className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-xl px-4 py-3 flex items-center justify-between group/txn transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-lg flex-shrink-0">{cat?.emoji || '💸'}</span>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">
                              {item.data.description}
                            </p>
                            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                              {cat?.name || 'Unknown'} · {formatShortDate(item.data.date)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                            −{formatRupees(item.data.amount)}
                          </span>
                          <div className="hidden group-hover/txn:flex items-center gap-0.5">
                            <button
                              onClick={() => setEditingExpense(item.data)}
                              className="p-1 rounded text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                              title="Edit"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => setDeleteConfirm({ type: 'expense', id: item.data.id })}
                              className="p-1 rounded text-zinc-400 hover:text-red-500 transition-colors cursor-pointer"
                              title="Delete"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  } else {
                    return (
                      <div
                        key={item.data.id}
                        className="bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/50 dark:border-emerald-800/30 rounded-xl px-4 py-3 flex items-center justify-between group/txn transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-lg flex-shrink-0">💰</span>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                              Saving
                            </p>
                            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                              {item.data.note || 'Savings deposit'} · {formatShortDate(item.data.date)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                            +{formatRupees(item.data.amount)}
                          </span>
                          <div className="hidden group-hover/txn:flex items-center gap-0.5">
                            <button
                              onClick={() => setEditingSaving(item.data)}
                              className="p-1 rounded text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                              title="Edit"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => setDeleteConfirm({ type: 'saving', id: item.data.id })}
                              className="p-1 rounded text-zinc-400 hover:text-red-500 transition-colors cursor-pointer"
                              title="Delete"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  }
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete confirmation */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setDeleteConfirm(null)} />
          <div className="relative bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-2xl p-6 max-w-sm w-full text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-950/50 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">Delete transaction?</h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-red-600 hover:bg-red-500 transition-colors cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Expense Modal */}
      {editingExpense && (
        <AddExpenseModal
          isOpen={true}
          onClose={() => setEditingExpense(null)}
          onSave={async (data) => {
            await onUpdateExpense(editingExpense.id, data);
          }}
          categories={categories}
          selectedMonthKey={selectedMonthKey}
          editData={{
            id: editingExpense.id,
            amount: editingExpense.amount,
            categoryId: editingExpense.categoryId,
            date: editingExpense.date,
            description: editingExpense.description,
            note: editingExpense.note,
          }}
        />
      )}

      {/* Edit Saving Modal */}
      {editingSaving && (
        <AddSavingModal
          isOpen={true}
          onClose={() => setEditingSaving(null)}
          onSave={async (data) => {
            await onUpdateSaving(editingSaving.id, data);
          }}
          editData={{
            id: editingSaving.id,
            amount: editingSaving.amount,
            date: editingSaving.date,
            note: editingSaving.note,
          }}
        />
      )}

      {/* Add Expense Modal */}
      {showAddExpense && (
        <AddExpenseModal
          isOpen={true}
          onClose={() => setShowAddExpense(false)}
          onSave={onAddExpense}
          categories={categories}
          selectedMonthKey={selectedMonthKey}
        />
      )}

      {/* Add Saving Modal */}
      {showAddSaving && (
        <AddSavingModal
          isOpen={true}
          onClose={() => setShowAddSaving(false)}
          onSave={onAddSaving}
        />
      )}
    </div>
  );
}
