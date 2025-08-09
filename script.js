// Personal Finance Tracker JavaScript

// Category configurations
const CATEGORIES = {
    income: [
        'Salary',
        'Freelance',
        'Business',
        'Investment',
        'Other Income'
    ],
    expense: [
        'Food & Dining',
        'Transportation',
        'Entertainment',
        'Shopping',
        'Bills & Utilities',
        'Healthcare',
        'Education',
        'Other Expenses'
    ]
};

// Category color mapping
const CATEGORY_COLORS = {
    'Food & Dining': '#f59e0b',
    'Transportation': '#3b82f6',
    'Entertainment': '#8b5cf6',
    'Shopping': '#ec4899',
    'Bills & Utilities': '#ef4444',
    'Healthcare': '#10b981',
    'Education': '#06b6d4',
    'Salary': '#10b981',
    'Freelance': '#059669',
    'Business': '#0d9488',
    'Investment': '#7c3aed',
    'Other Income': '#6b7280',
    'Other Expenses': '#6b7280'
};

// Global variables
let transactions = [];
let editingTransactionId = null;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    loadTransactions();
    setupEventListeners();
    setupTheme();
    populateCategories();
    setDefaultDate();
    
    // Check if we're on the main page and display transactions
    if (document.getElementById('transactionsList')) {
        displayTransactions();
        setupFilters();
    }
}

// Theme Management
function setupTheme() {
    const themeToggle = document.getElementById('themeToggle');
    const savedTheme = localStorage.getItem('theme') || 'light';
    
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
    
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
}

function updateThemeIcon(theme) {
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        const icon = themeToggle.querySelector('i');
        icon.className = theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
    }
}

// Data Management
function loadTransactions() {
    const stored = localStorage.getItem('financeTransactions');
    transactions = stored ? JSON.parse(stored) : [];
}

function saveTransactions() {
    localStorage.setItem('financeTransactions', JSON.stringify(transactions));
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Form Setup
function populateCategories() {
    const typeSelect = document.getElementById('type');
    const categorySelect = document.getElementById('category');
    const editTypeSelect = document.getElementById('editType');
    const editCategorySelect = document.getElementById('editCategory');
    const filterCategorySelect = document.getElementById('filterCategory');
    
    if (typeSelect && categorySelect) {
        typeSelect.addEventListener('change', function() {
            updateCategoryOptions(this.value, categorySelect);
        });
        
        // Initialize with empty categories
        updateCategoryOptions('', categorySelect);
    }
    
    if (editTypeSelect && editCategorySelect) {
        editTypeSelect.addEventListener('change', function() {
            updateCategoryOptions(this.value, editCategorySelect);
        });
    }
    
    // Populate filter categories with all categories
    if (filterCategorySelect) {
        populateFilterCategories();
    }
}

function updateCategoryOptions(type, selectElement) {
    selectElement.innerHTML = '<option value="">Select Category</option>';
    
    if (type && CATEGORIES[type]) {
        CATEGORIES[type].forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            selectElement.appendChild(option);
        });
    }
}

function populateFilterCategories() {
    const filterCategorySelect = document.getElementById('filterCategory');
    if (!filterCategorySelect) return;
    
    filterCategorySelect.innerHTML = '<option value="">All Categories</option>';
    
    // Add all categories from both income and expense
    const allCategories = [...CATEGORIES.income, ...CATEGORIES.expense];
    allCategories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        filterCategorySelect.appendChild(option);
    });
}

function setDefaultDate() {
    const dateInputs = document.querySelectorAll('input[type="date"]');
    const today = new Date().toISOString().split('T')[0];
    
    dateInputs.forEach(input => {
        if (input.id === 'date') {
            input.value = today;
        }
    });
}

// Event Listeners Setup
function setupEventListeners() {
    // Transaction form
    const transactionForm = document.getElementById('transactionForm');
    if (transactionForm) {
        transactionForm.addEventListener('submit', handleAddTransaction);
    }
    
    // Edit form
    const editForm = document.getElementById('editTransactionForm');
    if (editForm) {
        editForm.addEventListener('submit', handleEditTransaction);
    }
    
    // Clear all button
    const clearAllBtn = document.getElementById('clearAllBtn');
    if (clearAllBtn) {
        clearAllBtn.addEventListener('click', handleClearAll);
    }
    
    // Modal controls
    setupModalControls();
}

function setupModalControls() {
    // Edit modal
    const editModal = document.getElementById('editModal');
    const cancelEdit = document.getElementById('cancelEdit');
    const closeEdit = editModal?.querySelector('.close');
    
    if (cancelEdit) cancelEdit.addEventListener('click', () => closeModal('editModal'));
    if (closeEdit) closeEdit.addEventListener('click', () => closeModal('editModal'));
    
    // Confirm modal
    const confirmModal = document.getElementById('confirmModal');
    const cancelConfirm = document.getElementById('cancelConfirm');
    const closeConfirm = confirmModal?.querySelector('.close');
    
    if (cancelConfirm) cancelConfirm.addEventListener('click', () => closeModal('confirmModal'));
    if (closeConfirm) closeConfirm.addEventListener('click', () => closeModal('confirmModal'));
    
    // Close modals when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            closeModal(event.target.id);
        }
    });
}

// Transaction Management
function handleAddTransaction(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const transaction = {
        id: generateId(),
        amount: parseFloat(document.getElementById('amount').value),
        type: document.getElementById('type').value,
        category: document.getElementById('category').value,
        date: document.getElementById('date').value,
        note: document.getElementById('note').value || '',
        timestamp: new Date().toISOString()
    };
    
    if (validateTransaction(transaction)) {
        transactions.unshift(transaction); // Add to beginning for recent first
        saveTransactions();
        displayTransactions();
        e.target.reset();
        setDefaultDate();
        showNotification('Transaction added successfully!', 'success');
    }
}

function validateTransaction(transaction) {
    if (!transaction.amount || transaction.amount <= 0) {
        showNotification('Please enter a valid amount', 'error');
        return false;
    }
    if (!transaction.type) {
        showNotification('Please select a transaction type', 'error');
        return false;
    }
    if (!transaction.category) {
        showNotification('Please select a category', 'error');
        return false;
    }
    if (!transaction.date) {
        showNotification('Please select a date', 'error');
        return false;
    }
    return true;
}

function handleEditTransaction(e) {
    e.preventDefault();
    
    const transaction = {
        id: editingTransactionId,
        amount: parseFloat(document.getElementById('editAmount').value),
        type: document.getElementById('editType').value,
        category: document.getElementById('editCategory').value,
        date: document.getElementById('editDate').value,
        note: document.getElementById('editNote').value || '',
        timestamp: transactions.find(t => t.id === editingTransactionId)?.timestamp || new Date().toISOString()
    };
    
    if (validateTransaction(transaction)) {
        const index = transactions.findIndex(t => t.id === editingTransactionId);
        if (index !== -1) {
            transactions[index] = transaction;
            saveTransactions();
            displayTransactions();
            closeModal('editModal');
            showNotification('Transaction updated successfully!', 'success');
        }
    }
}

function editTransaction(id) {
    const transaction = transactions.find(t => t.id === id);
    if (!transaction) return;
    
    editingTransactionId = id;
    
    // Populate edit form
    document.getElementById('editAmount').value = transaction.amount;
    document.getElementById('editType').value = transaction.type;
    updateCategoryOptions(transaction.type, document.getElementById('editCategory'));
    setTimeout(() => {
        document.getElementById('editCategory').value = transaction.category;
    }, 100);
    document.getElementById('editDate').value = transaction.date;
    document.getElementById('editNote').value = transaction.note;
    
    openModal('editModal');
}

function deleteTransaction(id) {
    const transaction = transactions.find(t => t.id === id);
    if (!transaction) return;
    
    showConfirmModal(
        `Are you sure you want to delete this ${transaction.type} of $${transaction.amount.toFixed(2)}?`,
        () => {
            transactions = transactions.filter(t => t.id !== id);
            saveTransactions();
            displayTransactions();
            showNotification('Transaction deleted successfully!', 'success');
        }
    );
}

function handleClearAll() {
    if (transactions.length === 0) {
        showNotification('No transactions to clear', 'warning');
        return;
    }
    
    showConfirmModal(
        'Are you sure you want to delete all transactions? This action cannot be undone.',
        () => {
            transactions = [];
            saveTransactions();
            displayTransactions();
            showNotification('All transactions cleared!', 'success');
        }
    );
}

// Display Functions
function displayTransactions(transactionsToShow = null) {
    const container = document.getElementById('transactionsList');
    if (!container) return;
    
    const displayTransactions = transactionsToShow || transactions;
    
    if (displayTransactions.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-receipt"></i>
                <h3>No transactions found</h3>
                <p>Start by adding your first transaction above</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = displayTransactions.map(transaction => `
        <div class="transaction-item">
            <div class="transaction-info">
                <div class="transaction-icon ${transaction.type}">
                    <i class="fas fa-${transaction.type === 'income' ? 'arrow-up' : 'arrow-down'}"></i>
                </div>
                <div class="transaction-details">
                    <h4>${transaction.category}</h4>
                    <p>${formatDate(transaction.date)}</p>
                    ${transaction.note ? `<p><i class="fas fa-sticky-note"></i> ${transaction.note}</p>` : ''}
                </div>
            </div>
            <div class="transaction-amount ${transaction.type}">
                ${transaction.type === 'income' ? '+' : '-'}$${transaction.amount.toFixed(2)}
            </div>
            <div class="transaction-actions">
                <button class="action-btn edit-btn" onclick="editTransaction('${transaction.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn delete-btn" onclick="deleteTransaction('${transaction.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
}

// Filter Functions
function setupFilters() {
    const filterType = document.getElementById('filterType');
    const filterCategory = document.getElementById('filterCategory');
    const filterDate = document.getElementById('filterDate');
    
    if (filterType) filterType.addEventListener('change', applyFilters);
    if (filterCategory) filterCategory.addEventListener('change', applyFilters);
    if (filterDate) filterDate.addEventListener('change', applyFilters);
}

function applyFilters() {
    const typeFilter = document.getElementById('filterType')?.value || '';
    const categoryFilter = document.getElementById('filterCategory')?.value || '';
    const dateFilter = document.getElementById('filterDate')?.value || '';
    
    let filtered = transactions.filter(transaction => {
        const matchesType = !typeFilter || transaction.type === typeFilter;
        const matchesCategory = !categoryFilter || transaction.category === categoryFilter;
        const matchesDate = !dateFilter || transaction.date === dateFilter;
        
        return matchesType && matchesCategory && matchesDate;
    });
    
    displayTransactions(filtered);
}

// Summary Page Functions
function initializeSummaryPage() {
    if (!document.getElementById('totalIncome')) return; // Not on summary page
    
    loadTransactions();
    setupTheme();
    updateSummaryCards();
    createCharts();
    displayBreakdowns();
    displayRecentTransactions();
    setupSummaryFilters();
}

function updateSummaryCards() {
    const totalIncome = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const totalExpenses = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const netBalance = totalIncome - totalExpenses;
    
    document.getElementById('totalIncome').textContent = `$${totalIncome.toFixed(2)}`;
    document.getElementById('totalExpenses').textContent = `$${totalExpenses.toFixed(2)}`;
    document.getElementById('netBalance').textContent = `$${netBalance.toFixed(2)}`;
    
    // Update balance card color based on positive/negative
    const balanceCard = document.querySelector('.summary-card.balance');
    if (balanceCard) {
        balanceCard.classList.remove('positive', 'negative');
        balanceCard.classList.add(netBalance >= 0 ? 'positive' : 'negative');
    }
}

function createCharts() {
    createExpensePieChart();
    createMonthlyTrendChart();
}

function createExpensePieChart() {
    const ctx = document.getElementById('expensePieChart');
    if (!ctx) return;
    
    const expenses = transactions.filter(t => t.type === 'expense');
    const categoryTotals = {};
    
    expenses.forEach(expense => {
        categoryTotals[expense.category] = (categoryTotals[expense.category] || 0) + expense.amount;
    });
    
    const labels = Object.keys(categoryTotals);
    const data = Object.values(categoryTotals);
    const colors = labels.map(label => CATEGORY_COLORS[label] || '#6b7280');
    
    if (labels.length === 0) {
        ctx.parentElement.innerHTML = '<p style="text-align: center; color: #64748b; padding: 40px;">No expense data available</p>';
        return;
    }
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors,
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        usePointStyle: true,
                        color: getComputedStyle(document.documentElement).getPropertyValue('--text-color')
                    }
                }
            }
        }
    });
}

function createMonthlyTrendChart() {
    const ctx = document.getElementById('monthlyTrendChart');
    if (!ctx) return;
    
    // Group transactions by month
    const monthlyData = {};
    
    transactions.forEach(transaction => {
        const monthKey = transaction.date.substring(0, 7); // YYYY-MM
        if (!monthlyData[monthKey]) {
            monthlyData[monthKey] = { income: 0, expense: 0 };
        }
        monthlyData[monthKey][transaction.type] += transaction.amount;
    });
    
    const sortedMonths = Object.keys(monthlyData).sort();
    const incomeData = sortedMonths.map(month => monthlyData[month].income);
    const expenseData = sortedMonths.map(month => monthlyData[month].expense);
    
    if (sortedMonths.length === 0) {
        ctx.parentElement.innerHTML = '<p style="text-align: center; color: #64748b; padding: 40px;">No data available for trend analysis</p>';
        return;
    }
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: sortedMonths.map(month => formatMonthYear(month)),
            datasets: [{
                label: 'Income',
                data: incomeData,
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                tension: 0.4,
                fill: false
            }, {
                label: 'Expenses',
                data: expenseData,
                borderColor: '#ef4444',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                tension: 0.4,
                fill: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: getComputedStyle(document.documentElement).getPropertyValue('--text-color')
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: getComputedStyle(document.documentElement).getPropertyValue('--border-color')
                    },
                    ticks: {
                        color: getComputedStyle(document.documentElement).getPropertyValue('--text-color'),
                        callback: function(value) {
                            return '$' + value.toFixed(0);
                        }
                    }
                },
                x: {
                    grid: {
                        color: getComputedStyle(document.documentElement).getPropertyValue('--border-color')
                    },
                    ticks: {
                        color: getComputedStyle(document.documentElement).getPropertyValue('--text-color')
                    }
                }
            }
        }
    });
}

function displayBreakdowns() {
    displayIncomeBreakdown();
    displayExpenseBreakdown();
}

function displayIncomeBreakdown() {
    const container = document.getElementById('incomeBreakdown');
    if (!container) return;
    
    const incomes = transactions.filter(t => t.type === 'income');
    const categoryTotals = {};
    
    incomes.forEach(income => {
        categoryTotals[income.category] = (categoryTotals[income.category] || 0) + income.amount;
    });
    
    const sortedCategories = Object.entries(categoryTotals)
        .sort(([,a], [,b]) => b - a);
    
    if (sortedCategories.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #64748b; padding: 20px;">No income data available</p>';
        return;
    }
    
    container.innerHTML = sortedCategories.map(([category, amount]) => `
        <div class="breakdown-item">
            <span class="breakdown-category">${category}</span>
            <span class="breakdown-amount income">$${amount.toFixed(2)}</span>
        </div>
    `).join('');
}

function displayExpenseBreakdown() {
    const container = document.getElementById('expenseBreakdown');
    if (!container) return;
    
    const expenses = transactions.filter(t => t.type === 'expense');
    const categoryTotals = {};
    
    expenses.forEach(expense => {
        categoryTotals[expense.category] = (categoryTotals[expense.category] || 0) + expense.amount;
    });
    
    const sortedCategories = Object.entries(categoryTotals)
        .sort(([,a], [,b]) => b - a);
    
    if (sortedCategories.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #64748b; padding: 20px;">No expense data available</p>';
        return;
    }
    
    container.innerHTML = sortedCategories.map(([category, amount]) => `
        <div class="breakdown-item">
            <span class="breakdown-category">${category}</span>
            <span class="breakdown-amount expense">$${amount.toFixed(2)}</span>
        </div>
    `).join('');
}

function displayRecentTransactions() {
    const container = document.getElementById('recentTransactionsList');
    if (!container) return;
    
    const recentTransactions = transactions.slice(0, 10); // Show last 10 transactions
    
    if (recentTransactions.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-receipt"></i>
                <h3>No transactions found</h3>
                <p>Start by adding your first transaction</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = recentTransactions.map(transaction => `
        <div class="transaction-item">
            <div class="transaction-info">
                <div class="transaction-icon ${transaction.type}">
                    <i class="fas fa-${transaction.type === 'income' ? 'arrow-up' : 'arrow-down'}"></i>
                </div>
                <div class="transaction-details">
                    <h4>${transaction.category}</h4>
                    <p>${formatDate(transaction.date)}</p>
                    ${transaction.note ? `<p><i class="fas fa-sticky-note"></i> ${transaction.note}</p>` : ''}
                </div>
            </div>
            <div class="transaction-amount ${transaction.type}">
                ${transaction.type === 'income' ? '+' : '-'}$${transaction.amount.toFixed(2)}
            </div>
        </div>
    `).join('');
}

function setupSummaryFilters() {
    const dateFilter = document.getElementById('summaryDateFilter');
    if (dateFilter) {
        dateFilter.addEventListener('change', filterSummaryByMonth);
    }
}

function filterSummaryByMonth() {
    const selectedMonth = document.getElementById('summaryDateFilter').value;
    if (!selectedMonth) {
        // Show all data
        initializeSummaryPage();
        return;
    }
    
    // Filter transactions by selected month
    const filteredTransactions = transactions.filter(transaction => 
        transaction.date.startsWith(selectedMonth)
    );
    
    // Temporarily replace transactions for calculations
    const originalTransactions = transactions;
    transactions = filteredTransactions;
    
    // Update displays with filtered data
    updateSummaryCards();
    displayBreakdowns();
    displayRecentTransactions();
    
    // Restore original transactions
    transactions = originalTransactions;
}

// Utility Functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function formatMonthYear(monthString) {
    const [year, month] = monthString.split('-');
    const date = new Date(year, month - 1);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short'
    });
}

// Modal Functions
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

function showConfirmModal(message, onConfirm) {
    const modal = document.getElementById('confirmModal');
    const messageElement = document.getElementById('confirmMessage');
    const confirmButton = document.getElementById('confirmAction');
    
    if (modal && messageElement && confirmButton) {
        messageElement.textContent = message;
        
        // Remove existing event listeners and add new one
        const newConfirmButton = confirmButton.cloneNode(true);
        confirmButton.parentNode.replaceChild(newConfirmButton, confirmButton);
        
        newConfirmButton.addEventListener('click', () => {
            onConfirm();
            closeModal('confirmModal');
        });
        
        openModal('confirmModal');
    }
}

// Notification System
function showNotification(message, type = 'success') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    // Create new notification
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'exclamation-triangle'}"></i>
        ${message}
    `;
    
    document.body.appendChild(notification);
    
    // Show notification
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    // Hide notification after 3 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// Export functions for global access
window.editTransaction = editTransaction;
window.deleteTransaction = deleteTransaction;