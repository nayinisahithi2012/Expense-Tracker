import { AnimatePresence, motion } from 'framer-motion';
import { AmbientCanvas } from './components/AmbientCanvas';
import { CategoriesBudgetManager } from './components/CategoriesBudgetManager';
import { Header } from './components/Header';
import { KpiCards } from './components/KpiCards';
import { Sidebar } from './components/Sidebar';
import { SpendAnalytics } from './components/SpendAnalytics';
import { TransactionForm } from './components/TransactionForm';
import { TransactionLedger } from './components/TransactionLedger';
import { useExpenseTracker } from './hooks/useExpenseTracker';

export function App() {
  const {
    transactions,
    filteredSortedTransactions,
    activeView,
    searchQuery,
    typeFilter,
    categoryFilter,
    sortMode,
    categories,
    presets,
    editingTransaction,
    isHydrating,
    isSidebarCollapsed,
    isMobileSidebarOpen,
    totals,
    categoryBreakdown,
    expenseCategoryTotalsMap,
    dailySpendingTrends,
    categoryColorMap,
    descriptionInputRef,
    transactionFormRef,
    setSearchQuery,
    setTypeFilter,
    setCategoryFilter,
    setSortMode,
    setIsSidebarCollapsed,
    setIsMobileSidebarOpen,
    handleSelectView,
    handleAddOrUpdateTransaction,
    handleEditTransaction,
    handleCancelEdit,
    handleDuplicateTransaction,
    handleDeleteTransaction,
    handleQuickPreset,
    handleInlineKpiSave,
    handleAddCategory,
    handleRemoveCategory,
    handleAddPreset,
    handleRemovePreset,
    handleResetAllToZero,
    handleExportCSV,
    handleCategoryQuickFilter,
    focusTransactionEntry,
  } = useExpenseTracker();

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#060913] text-zinc-100">
      {/* Ambient Mesh Aura + Three.js WebGL Particle Backdrop */}
      <div className="pointer-events-none fixed inset-0 z-0 mesh-aura" aria-hidden="true" />
      <AmbientCanvas />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-[1600px] gap-4 p-3 sm:p-4 lg:p-5">
        <Sidebar
          activeView={activeView}
          onSelectView={handleSelectView}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
          isMobileOpen={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
          categories={categories}
          expenseCategoryTotalsMap={expenseCategoryTotalsMap}
          activeCategoryFilter={categoryFilter}
          onCategoryQuickFilter={handleCategoryQuickFilter}
          onResetAll={handleResetAllToZero}
          transactionCount={transactions.length}
        />

        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <Header
            activeView={activeView}
            onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
            onFocusAdd={focusTransactionEntry}
            onExportCSV={handleExportCSV}
            onResetAll={handleResetAllToZero}
            hasTransactions={filteredSortedTransactions.length > 0}
          />

          {isHydrating ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-32 rounded-2xl glass-panel" />
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
                {[0, 1, 2, 3].map((idx) => (
                  <div key={idx} className="h-28 rounded-2xl glass-panel" />
                ))}
              </div>
              <div className="h-64 rounded-2xl glass-panel" />
            </div>
          ) : (
            <main className="flex-1 space-y-4 pb-6">
              <KpiCards
                openingBalance={totals.openingBalance}
                totalIncome={totals.totalIncome}
                totalExpenses={totals.totalExpenses}
                netAvailableBalance={totals.netAvailableBalance}
                monthlyBudgetLimit={totals.monthlyBudgetLimit}
                budgetUtilization={totals.budgetUtilization}
                onSaveInlineMetric={handleInlineKpiSave}
              />

              <AnimatePresence mode="wait">
                {activeView === 'overview' && (
                  <motion.div
                    key="view-overview"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-1 gap-4 2xl:grid-cols-12">
                      <div className="2xl:col-span-5">
                        <TransactionForm
                          categories={categories}
                          presets={presets}
                          editingTransaction={editingTransaction}
                          descriptionInputRef={descriptionInputRef}
                          formContainerRef={transactionFormRef}
                          onSubmit={handleAddOrUpdateTransaction}
                          onCancelEdit={handleCancelEdit}
                          onQuickPreset={handleQuickPreset}
                        />
                      </div>
                      <div className="2xl:col-span-7">
                        <SpendAnalytics
                          categoryBreakdown={categoryBreakdown}
                          dailySpendingTrends={dailySpendingTrends}
                          totalExpenses={totals.totalExpenses}
                          onSelectCategory={handleCategoryQuickFilter}
                        />
                      </div>
                    </div>

                    <TransactionLedger
                      transactions={filteredSortedTransactions}
                      searchQuery={searchQuery}
                      typeFilter={typeFilter}
                      categoryFilter={categoryFilter}
                      sortMode={sortMode}
                      categories={categories}
                      categoryColorMap={categoryColorMap}
                      onSearchChange={setSearchQuery}
                      onTypeFilterChange={setTypeFilter}
                      onCategoryFilterChange={setCategoryFilter}
                      onSortModeChange={setSortMode}
                      onEdit={handleEditTransaction}
                      onDuplicate={handleDuplicateTransaction}
                      onDelete={handleDeleteTransaction}
                      onExportCSV={handleExportCSV}
                      onFocusAdd={focusTransactionEntry}
                    />
                  </motion.div>
                )}

                {activeView === 'add' && (
                  <motion.div
                    key="view-add"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-4"
                  >
                    <TransactionForm
                      categories={categories}
                      presets={presets}
                      editingTransaction={editingTransaction}
                      descriptionInputRef={descriptionInputRef}
                      formContainerRef={transactionFormRef}
                      onSubmit={handleAddOrUpdateTransaction}
                      onCancelEdit={handleCancelEdit}
                      onQuickPreset={handleQuickPreset}
                    />
                    <TransactionLedger
                      transactions={filteredSortedTransactions}
                      searchQuery={searchQuery}
                      typeFilter={typeFilter}
                      categoryFilter={categoryFilter}
                      sortMode={sortMode}
                      categories={categories}
                      categoryColorMap={categoryColorMap}
                      onSearchChange={setSearchQuery}
                      onTypeFilterChange={setTypeFilter}
                      onCategoryFilterChange={setCategoryFilter}
                      onSortModeChange={setSortMode}
                      onEdit={handleEditTransaction}
                      onDuplicate={handleDuplicateTransaction}
                      onDelete={handleDeleteTransaction}
                      onExportCSV={handleExportCSV}
                      onFocusAdd={focusTransactionEntry}
                    />
                  </motion.div>
                )}

                {activeView === 'ledger' && (
                  <motion.div
                    key="view-ledger"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                  >
                    <TransactionLedger
                      transactions={filteredSortedTransactions}
                      searchQuery={searchQuery}
                      typeFilter={typeFilter}
                      categoryFilter={categoryFilter}
                      sortMode={sortMode}
                      categories={categories}
                      categoryColorMap={categoryColorMap}
                      onSearchChange={setSearchQuery}
                      onTypeFilterChange={setTypeFilter}
                      onCategoryFilterChange={setCategoryFilter}
                      onSortModeChange={setSortMode}
                      onEdit={handleEditTransaction}
                      onDuplicate={handleDuplicateTransaction}
                      onDelete={handleDeleteTransaction}
                      onExportCSV={handleExportCSV}
                      onFocusAdd={focusTransactionEntry}
                    />
                  </motion.div>
                )}

                {activeView === 'analytics' && (
                  <motion.div
                    key="view-analytics"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                  >
                    <SpendAnalytics
                      categoryBreakdown={categoryBreakdown}
                      dailySpendingTrends={dailySpendingTrends}
                      totalExpenses={totals.totalExpenses}
                      onSelectCategory={handleCategoryQuickFilter}
                    />
                  </motion.div>
                )}

                {activeView === 'categories' && (
                  <motion.div
                    key="view-categories"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                  >
                    <CategoriesBudgetManager
                      categories={categories}
                      presets={presets}
                      monthlyBudgetLimit={totals.monthlyBudgetLimit}
                      totalExpenses={totals.totalExpenses}
                      onUpdateMonthlyBudget={(limit) =>
                        handleInlineKpiSave('monthlyBudgetLimit', limit)
                      }
                      onAddCategory={handleAddCategory}
                      onRemoveCategory={handleRemoveCategory}
                      onAddPreset={handleAddPreset}
                      onRemovePreset={handleRemovePreset}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </main>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
