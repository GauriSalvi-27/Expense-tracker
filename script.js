// Expense Tracker JavaScript

class ExpenseTracker {
    constructor() {
        this.expenses = this.loadExpenses();
        this.initializeEventListeners();
        this.renderExpenses();
        this.updateSummary();
        this.setDefaultDate();
    }

    // Initialize event listeners
    initializeEventListeners() {
        // Form submission
        document.getElementById('expenseForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addExpense();
        });

        // Filter and search
        document.getElementById('categoryFilter').addEventListener('change', () => {
            this.filterExpenses();
        });

        document.getElementById('searchExpense').addEventListener('input', () => {
            this.filterExpenses();
        });
    }

    // Set default date to today
    setDefaultDate() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('date').value = today;
    }

    // Add new expense
    addExpense() {
        const form = document.getElementById('expenseForm');
        const formData = new FormData(form);
        
        const expense = {
            id: Date.now(),
            description: formData.get('description').trim(),
            amount: parseFloat(formData.get('amount')),
            category: formData.get('category'),
            date: formData.get('date')
        };

        // Validate form
        if (!expense.description || !expense.amount || !expense.category || !expense.date) {
            this.showMessage('Please fill in all fields', 'error');
            return;
        }

        if (expense.amount <= 0) {
            this.showMessage('Amount must be greater than 0', 'error');
            return;
        }

        // Add expense
        this.expenses.unshift(expense);
        this.saveExpenses();
        this.renderExpenses();
        this.updateSummary();
        
        // Clear form
        form.reset();
        this.setDefaultDate();
        
        this.showMessage('Expense added successfully!', 'success');
    }

    // Remove expense
    removeExpense(id) {
        if (confirm('Are you sure you want to delete this expense?')) {
            this.expenses = this.expenses.filter(expense => expense.id !== id);
            this.saveExpenses();
            this.renderExpenses();
            this.updateSummary();
            this.showMessage('Expense deleted successfully!', 'success');
        }
    }

    // Render expenses list
    renderExpenses() {
        const expensesList = document.getElementById('expensesList');
        const filteredExpenses = this.getFilteredExpenses();

        if (filteredExpenses.length === 0) {
            expensesList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-receipt"></i>
                    <h3>No expenses found</h3>
                    <p>Try adjusting your filters or add a new expense!</p>
                </div>
            `;
            return;
        }

        expensesList.innerHTML = filteredExpenses.map(expense => `
            <div class="expense-item" data-id="${expense.id}">
                <div class="expense-info">
                    <div class="expense-description">${this.escapeHtml(expense.description)}</div>
                    <div class="expense-details">
                        <span class="expense-category category-${expense.category}">${this.getCategoryName(expense.category)}</span>
                        <span><i class="fas fa-calendar"></i> ${this.formatDate(expense.date)}</span>
                    </div>
                </div>
                <div class="expense-amount">$${expense.amount.toFixed(2)}</div>
                <div class="expense-actions">
                    <button class="btn btn-danger btn-small" onclick="expenseTracker.removeExpense(${expense.id})">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Get filtered expenses
    getFilteredExpenses() {
        let filtered = [...this.expenses];
        
        const categoryFilter = document.getElementById('categoryFilter').value;
        const searchTerm = document.getElementById('searchExpense').value.toLowerCase();

        // Filter by category
        if (categoryFilter) {
            filtered = filtered.filter(expense => expense.category === categoryFilter);
        }

        // Filter by search term
        if (searchTerm) {
            filtered = filtered.filter(expense => 
                expense.description.toLowerCase().includes(searchTerm) ||
                this.getCategoryName(expense.category).toLowerCase().includes(searchTerm)
            );
        }

        return filtered;
    }

    // Filter expenses (called by event listeners)
    filterExpenses() {
        this.renderExpenses();
    }

    // Update summary cards
    updateSummary() {
        const totalExpenses = this.expenses.reduce((sum, expense) => sum + expense.amount, 0);
        const totalItems = this.expenses.length;

        document.getElementById('totalExpenses').textContent = `$${totalExpenses.toFixed(2)}`;
        document.getElementById('totalItems').textContent = totalItems;
    }

    // Get category display name
    getCategoryName(category) {
        const categories = {
            'food': 'Food & Dining',
            'transportation': 'Transportation',
            'shopping': 'Shopping',
            'entertainment': 'Entertainment',
            'utilities': 'Utilities',
            'healthcare': 'Healthcare',
            'education': 'Education',
            'other': 'Other'
        };
        return categories[category] || category;
    }

    // Format date for display
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    // Show message to user
    showMessage(message, type = 'success') {
        // Remove existing messages
        const existingMessage = document.querySelector('.message');
        if (existingMessage) {
            existingMessage.remove();
        }

        // Create new message
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type === 'success' ? 'success-message' : 'error-message'}`;
        messageDiv.textContent = message;
        messageDiv.style.display = 'block';
        messageDiv.style.animation = 'slideIn 0.5s ease';

        // Add error message styles if needed
        if (type === 'error') {
            messageDiv.style.background = '#f8d7da';
            messageDiv.style.color = '#721c24';
            messageDiv.style.border = '1px solid #f5c6cb';
        }

        // Insert message at the top of the container
        const container = document.querySelector('.container');
        container.insertBefore(messageDiv, container.firstChild);

        // Auto-remove after 3 seconds
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.style.animation = 'slideIn 0.5s ease reverse';
                setTimeout(() => {
                    if (messageDiv.parentNode) {
                        messageDiv.remove();
                    }
                }, 500);
            }
        }, 3000);
    }

    // Escape HTML to prevent XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Save expenses to localStorage
    saveExpenses() {
        localStorage.setItem('expenses', JSON.stringify(this.expenses));
    }

    // Load expenses from localStorage
    loadExpenses() {
        const saved = localStorage.getItem('expenses');
        return saved ? JSON.parse(saved) : [];
    }

    // Export expenses to CSV
    exportToCSV() {
        if (this.expenses.length === 0) {
            this.showMessage('No expenses to export', 'error');
            return;
        }

        const headers = ['Date', 'Description', 'Category', 'Amount'];
        const csvContent = [
            headers.join(','),
            ...this.expenses.map(expense => [
                expense.date,
                `"${expense.description}"`,
                this.getCategoryName(expense.category),
                expense.amount.toFixed(2)
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `expenses_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);

        this.showMessage('Expenses exported successfully!', 'success');
    }

    // Clear all expenses
    clearAllExpenses() {
        if (this.expenses.length === 0) {
            this.showMessage('No expenses to clear', 'error');
            return;
        }

        if (confirm('Are you sure you want to delete ALL expenses? This action cannot be undone.')) {
            this.expenses = [];
            this.saveExpenses();
            this.renderExpenses();
            this.updateSummary();
            this.showMessage('All expenses cleared!', 'success');
        }
    }

    // Get expenses by category (for potential future use)
    getExpensesByCategory() {
        const categories = {};
        this.expenses.forEach(expense => {
            if (!categories[expense.category]) {
                categories[expense.category] = {
                    name: this.getCategoryName(expense.category),
                    total: 0,
                    count: 0
                };
            }
            categories[expense.category].total += expense.amount;
            categories[expense.category].count += 1;
        });
        return categories;
    }

    // Get monthly summary
    getMonthlySummary() {
        const monthlyData = {};
        this.expenses.forEach(expense => {
            const month = expense.date.substring(0, 7); // YYYY-MM
            if (!monthlyData[month]) {
                monthlyData[month] = {
                    total: 0,
                    count: 0
                };
            }
            monthlyData[month].total += expense.amount;
            monthlyData[month].count += 1;
        });
        return monthlyData;
    }
}

// Initialize the expense tracker when the page loads
let expenseTracker;

document.addEventListener('DOMContentLoaded', () => {
    expenseTracker = new ExpenseTracker();
    
    // Add some helpful console messages
    console.log('💰 Expense Tracker loaded successfully!');
    console.log('💡 Tips:');
    console.log('   - Use the search bar to find specific expenses');
    console.log('   - Filter by category to see spending patterns');
    console.log('   - All data is automatically saved to your browser');
    console.log('   - Try adding some expenses to get started!');
});

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Enter to submit form
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        const form = document.getElementById('expenseForm');
        if (form) {
            form.dispatchEvent(new Event('submit'));
        }
    }
    
    // Escape to clear search
    if (e.key === 'Escape') {
        const searchInput = document.getElementById('searchExpense');
        if (searchInput && document.activeElement === searchInput) {
            searchInput.value = '';
            expenseTracker.filterExpenses();
        }
    }
});

// Add window beforeunload event to ensure data is saved
window.addEventListener('beforeunload', () => {
    if (expenseTracker) {
        expenseTracker.saveExpenses();
    }
});

// Export functions to global scope for HTML onclick handlers
window.expenseTracker = expenseTracker;
