import { useState } from 'react';
import { formatRupees, validateAmount } from '../../lib/money';
import type { MonthlyBudget, ExpenseCategory } from '../../types/expense';

interface BudgetSettingsProps {
  budget: MonthlyBudget;
  onUpdateBudget: (data: { income?: number; categories?: ExpenseCategory[]; savingsTarget?: number }) => Promise<void>;
}

export function BudgetSettings({ budget, onUpdateBudget }: BudgetSettingsProps) {
  const [editingIncome, setEditingIncome] = useState(false);
  const [incomeInput, setIncomeInput] = useState(String(budget.income));
  const [incomeError, setIncomeError] = useState('');

  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [categoryInput, setCategoryInput] = useState('');
  const [categoryError, setCategoryError] = useState('');

  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatEmoji, setNewCatEmoji] = useState('📦');
  const [newCatBudget, setNewCatBudget] = useState('');
  const [newCatError, setNewCatError] = useState('');

  const handleSaveIncome = async () => {
    const res = validateAmount(incomeInput);
    if (!res.valid) {
      setIncomeError(res.error!);
      return;
    }
    await onUpdateBudget({ income: res.amount });
    setEditingIncome(false);
    setIncomeError('');
  };

  const handleSaveCategoryBudget = async (categoryId: string) => {
    const res = validateAmount(categoryInput);
    if (!res.valid) {
      setCategoryError(res.error!);
      return;
    }
    const updatedCategories = budget.categories.map((c) =>
      c.id === categoryId ? { ...c, budgetAmount: res.amount } : c
    );
    await onUpdateBudget({ categories: updatedCategories });
    setEditingCategoryId(null);
    setCategoryError('');
  };

  const handleAddCategory = async () => {
    if (!newCatName.trim()) {
      setNewCatError('Name is required.');
      return;
    }
    const res = validateAmount(newCatBudget);
    if (!res.valid) {
      setNewCatError(res.error!);
      return;
    }

    const newCategory: ExpenseCategory = {
      id: `cat-${Date.now()}`,
      name: newCatName.trim(),
      emoji: newCatEmoji || '📦',
      budgetAmount: res.amount,
      active: true,
    };

    const updatedCategories = [...budget.categories, newCategory];
    await onUpdateBudget({ categories: updatedCategories });
    
    setShowAddCategory(false);
    setNewCatName('');
    setNewCatBudget('');
    setNewCatEmoji('📦');
    setNewCatError('');
  };

  const toggleCategoryActive = async (categoryId: string, currentActive: boolean) => {
    const updatedCategories = budget.categories.map((c) =>
      c.id === categoryId ? { ...c, active: !currentActive } : c
    );
    await onUpdateBudget({ categories: updatedCategories });
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Income Setting */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 transition-colors">
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-4">
          Monthly Income
        </h3>
        {editingIncome ? (
          <div className="flex items-start gap-3">
            <div className="flex-1">
              <input
                type="number"
                value={incomeInput}
                onChange={(e) => setIncomeInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:ring-2 focus:ring-emerald-500"
                autoFocus
              />
              {incomeError && <p className="text-xs text-red-500 mt-1">{incomeError}</p>}
            </div>
            <button
              onClick={handleSaveIncome}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
            >
              Save
            </button>
            <button
              onClick={() => {
                setEditingIncome(false);
                setIncomeInput(String(budget.income));
                setIncomeError('');
              }}
              className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 text-sm font-medium rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              {formatRupees(budget.income)}
            </p>
            <button
              onClick={() => {
                setEditingIncome(true);
                setIncomeInput(String(budget.income));
              }}
              className="text-sm text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              Edit Income
            </button>
          </div>
        )}
      </div>

      {/* Category Settings */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 transition-colors">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Category Budgets
          </h3>
          <button
            onClick={() => setShowAddCategory(!showAddCategory)}
            className="text-sm text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
          >
            + Add Category
          </button>
        </div>

        {showAddCategory && (
          <div className="bg-zinc-50 dark:bg-zinc-950/50 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 mb-4 space-y-3">
            <h4 className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
              New Category
            </h4>
            <div className="grid grid-cols-[3rem_1fr] gap-3">
              <input
                type="text"
                value={newCatEmoji}
                onChange={(e) => setNewCatEmoji(e.target.value)}
                placeholder="📦"
                className="w-full text-center px-2 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm focus:ring-2 focus:ring-emerald-500"
              />
              <input
                type="text"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="Category Name"
                className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <input
                type="number"
                value={newCatBudget}
                onChange={(e) => setNewCatBudget(e.target.value)}
                placeholder="Monthly Budget (₹)"
                className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            {newCatError && <p className="text-xs text-red-500">{newCatError}</p>}
            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => setShowAddCategory(false)}
                className="px-3 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleAddCategory}
                className="px-3 py-1.5 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg cursor-pointer"
              >
                Save
              </button>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {budget.categories.map((cat) => (
            <div
              key={cat.id}
              className={`flex items-center justify-between p-3 rounded-xl border ${
                cat.active
                  ? 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900'
                  : 'border-zinc-100 dark:border-zinc-800/50 bg-zinc-50 dark:bg-zinc-900/50 opacity-60'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">{cat.emoji}</span>
                <div>
                  <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {cat.name}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {cat.id === 'saving' ? 'Savings Target' : 'Budget'}
                  </p>
                </div>
              </div>

              {editingCategoryId === cat.id ? (
                <div className="flex items-center gap-2">
                  <div className="w-24 sm:w-32">
                    <input
                      type="number"
                      value={categoryInput}
                      onChange={(e) => setCategoryInput(e.target.value)}
                      className="w-full px-2 py-1 rounded text-sm border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 focus:outline-none focus:border-emerald-500"
                      autoFocus
                    />
                  </div>
                  <button
                    onClick={() => handleSaveCategoryBudget(cat.id)}
                    className="p-1 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 rounded cursor-pointer"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </button>
                  <button
                    onClick={() => setEditingCategoryId(null)}
                    className="p-1 text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded cursor-pointer"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-4">
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">
                    {formatRupees(cat.budgetAmount)}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setEditingCategoryId(cat.id);
                        setCategoryInput(String(cat.budgetAmount));
                      }}
                      disabled={!cat.active}
                      className="p-1.5 text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400 disabled:opacity-50 cursor-pointer rounded"
                      title="Edit Budget"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                    </button>
                    {/* Don't allow toggling 'saving' category as it's special */}
                    {cat.id !== 'saving' && (
                      <button
                        onClick={() => toggleCategoryActive(cat.id, cat.active)}
                        className={`p-1.5 rounded cursor-pointer ${
                          cat.active
                            ? 'text-zinc-400 hover:text-red-500'
                            : 'text-zinc-400 hover:text-emerald-500'
                        }`}
                        title={cat.active ? 'Deactivate' : 'Reactivate'}
                      >
                        {cat.active ? (
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                          </svg>
                        ) : (
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
