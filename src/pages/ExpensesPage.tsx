import { useState } from 'react';
import { useExpenses } from '../hooks/useExpenses';
import { FullPageSpinner } from '../components/common/LoadingSpinner';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { MonthSelector } from '../components/expenses/MonthSelector';
import { PreStartMessage } from '../components/expenses/PreStartMessage';
import { ExpenseDashboard } from '../components/expenses/ExpenseDashboard';
import { TransactionHistory } from '../components/expenses/TransactionHistory';
import { BudgetSettings } from '../components/expenses/BudgetSettings';

type Tab = 'overview' | 'transactions' | 'settings';

export function ExpensesPage() {
  const {
    selectedMonthKey,
    budget,
    expenses,
    savings,
    loading,
    error,
    isBeforeStart,
    totalSpent,
    totalSaved,
    remaining,
    todaySpending,
    categorySpent,
    canGoPrev,
    goToPrevMonth,
    goToNextMonth,
    addExpense,
    updateExpense,
    deleteExpense,
    addSaving,
    updateSaving,
    deleteSaving,
    updateBudget,
  } = useExpenses();

  const [activeTab, setActiveTab] = useState<Tab>('overview');

  if (loading && !budget) {
    return <FullPageSpinner />;
  }

  return (
    <div className="space-y-6">
      {/* Header & Month Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
            Personal Expenses
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Track your spending and savings goals.
          </p>
        </div>
        <MonthSelector
          monthKey={selectedMonthKey}
          canGoPrev={canGoPrev}
          onPrev={goToPrevMonth}
          onNext={goToNextMonth}
        />
      </div>

      {error && <ErrorMessage message={error} />}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-zinc-200 dark:border-zinc-800">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'transactions', label: 'Transactions' },
          { id: 'settings', label: 'Settings' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as Tab)}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div className="pt-2">
        {isBeforeStart ? (
          <PreStartMessage />
        ) : !budget ? (
          <div className="text-center py-12">
            <p className="text-zinc-500">Initializing budget...</p>
          </div>
        ) : (
          <>
            {activeTab === 'overview' && (
              <ExpenseDashboard
                budget={budget}
                expenses={expenses}
                savings={savings}
                totalSpent={totalSpent}
                totalSaved={totalSaved}
                remaining={remaining}
                todaySpending={todaySpending}
                categorySpent={categorySpent}
              />
            )}
            
            {activeTab === 'transactions' && (
              <TransactionHistory
                expenses={expenses}
                savings={savings}
                categories={budget.categories}
                selectedMonthKey={selectedMonthKey}
                onAddExpense={addExpense}
                onUpdateExpense={updateExpense}
                onDeleteExpense={deleteExpense}
                onAddSaving={addSaving}
                onUpdateSaving={updateSaving}
                onDeleteSaving={deleteSaving}
                isBeforeStart={isBeforeStart}
              />
            )}

            {activeTab === 'settings' && (
              <BudgetSettings
                budget={budget}
                onUpdateBudget={updateBudget}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
