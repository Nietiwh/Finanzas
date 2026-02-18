/**
 * ============================================
 * GESTOR DE DATOS CON LOCALSTORAGE
 * ============================================
 * Clase que maneja todas las operaciones
 * de lectura/escritura en localStorage.
 */

class GestorDatos {
  constructor() {
    this.usuarios = StorageUtils.obtener(STORAGE_KEYS.USUARIOS, []);
    this.movimientos = StorageUtils.obtener(STORAGE_KEYS.MOVIMIENTOS, []);
    this.categorias = StorageUtils.obtener(STORAGE_KEYS.CATEGORIAS, []);
    this.sesion = StorageUtils.obtener(STORAGE_KEYS.SESION, null);
    
    this.inicializarCategoriasPredeterminadas();
  }

    // Inicializar la aplicación
    initializeApp() {
        this.setupEventListeners();
        this.checkUserSession();
        this.setTodayDate();
    }

    // Configurar event listeners
    setupEventListeners() {
        // Autenticación
        document.getElementById('loginForm').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('registerForm').addEventListener('submit', (e) => this.handleRegister(e));
        document.getElementById('logoutBtn').addEventListener('click', () => this.logout());

        // Transacciones
        document.getElementById('transactionForm').addEventListener('submit', (e) => this.addTransaction(e));
        document.getElementById('clearAllBtn').addEventListener('click', () => this.clearAllTransactions());
        document.getElementById('searchTransaction').addEventListener('input', (e) => this.filterTransactions(e));
        document.getElementById('transType').addEventListener('change', () => this.updateCategoryOptions());

        // Presupuestos
        document.getElementById('budgetForm').addEventListener('submit', (e) => this.addBudget(e));

        // Reportes
        document.getElementById('generateMonthlyBtn').addEventListener('click', () => this.generateMonthlyReport());
        document.getElementById('exportBtn').addEventListener('click', () => this.exportData());

        // Modal de edición
        document.getElementById('saveEditBtn').addEventListener('click', () => this.saveEditTransaction());
    }

    // ==================== AUTENTICACIÓN ====================

    handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;

        const user = this.users.find(u => u.email === email && u.password === password);

        if (user) {
            this.currentUser = user;
            localStorage.setItem('currentUser', JSON.stringify(user));
            this.showMainContent();
            this.resetForms();
            this.updateDashboard();
            this.showAlert('¡Bienvenido ' + user.name + '!', 'success');
        } else {
            this.showAlert('Email o contraseña incorrectos', 'danger');
        }
    }

    handleRegister(e) {
        e.preventDefault();
        const name = document.getElementById('registerName').value;
        const email = document.getElementById('registerEmail').value;
        const password = document.getElementById('registerPassword').value;
        const confirmPassword = document.getElementById('registerConfirmPassword').value;

        if (password !== confirmPassword) {
            this.showAlert('Las contraseñas no coinciden', 'danger');
            return;
        }

        if (this.users.find(u => u.email === email)) {
            this.showAlert('El email ya está registrado', 'warning');
            return;
        }

        const newUser = {
            id: Date.now(),
            name,
            email,
            password
        };

        this.users.push(newUser);
        localStorage.setItem('users', JSON.stringify(this.users));

        this.showAlert('Registro exitoso. Inicia sesión para continuar', 'success');
        this.resetForms();
        document.getElementById('login-tab').click();
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        this.showAuthForm();
        this.showAlert('Sesión cerrada', 'info');
    }

    checkUserSession() {
        if (this.currentUser) {
            this.showMainContent();
            this.updateDashboard();
        } else {
            this.showAuthForm();
        }
    }

    // ==================== TRANSACCIONES ====================

    addTransaction(e) {
        e.preventDefault();

        if (!this.currentUser) return;

        const transaction = {
            id: Date.now(),
            userId: this.currentUser.id,
            type: document.getElementById('transType').value,
            category: document.getElementById('transCategory').value,
            amount: parseFloat(document.getElementById('transAmount').value),
            description: document.getElementById('transDescription').value,
            date: document.getElementById('transDate').value
        };

        this.transactions.push(transaction);
        localStorage.setItem('transactions', JSON.stringify(this.transactions));

        this.showAlert('Transacción agregada correctamente', 'success');
        document.getElementById('transactionForm').reset();
        this.updateDashboard();
    }

    deleteTransaction(id) {
        if (confirm('¿Estás seguro de que deseas eliminar esta transacción?')) {
            this.transactions = this.transactions.filter(t => t.id !== id);
            localStorage.setItem('transactions', JSON.stringify(this.transactions));
            this.showAlert('Transacción eliminada', 'success');
            this.updateDashboard();
        }
    }

    editTransaction(id) {
        const transaction = this.transactions.find(t => t.id === id);
        if (transaction) {
            document.getElementById('editTransId').value = id;
            document.getElementById('editTransAmount').value = transaction.amount;
            document.getElementById('editTransDescription').value = transaction.description;
            document.getElementById('editTransDate').value = transaction.date;
            new bootstrap.Modal(document.getElementById('editTransactionModal')).show();
        }
    }

    saveEditTransaction() {
        const id = parseInt(document.getElementById('editTransId').value);
        const transaction = this.transactions.find(t => t.id === id);

        if (transaction) {
            transaction.amount = parseFloat(document.getElementById('editTransAmount').value);
            transaction.description = document.getElementById('editTransDescription').value;
            transaction.date = document.getElementById('editTransDate').value;

            localStorage.setItem('transactions', JSON.stringify(this.transactions));
            bootstrap.Modal.getInstance(document.getElementById('editTransactionModal')).hide();
            this.showAlert('Transacción actualizada', 'success');
            this.updateDashboard();
        }
    }

    clearAllTransactions() {
        if (confirm('¿Eliminar TODAS las transacciones? Esta acción no se puede deshacer.')) {
            this.transactions = [];
            localStorage.setItem('transactions', JSON.stringify(this.transactions));
            this.showAlert('Todas las transacciones han sido eliminadas', 'success');
            this.updateDashboard();
        }
    }

    filterTransactions(e) {
        const searchTerm = e.target.value.toLowerCase();
        const filtered = this.getUserTransactions().filter(t =>
            t.description.toLowerCase().includes(searchTerm) ||
            t.category.toLowerCase().includes(searchTerm)
        );
        this.displayTransactions(filtered);
    }

    getUserTransactions() {
        return this.transactions.filter(t => t.userId === this.currentUser.id);
    }

    // ==================== PRESUPUESTOS ====================

    addBudget(e) {
        e.preventDefault();

        if (!this.currentUser) return;

        const budget = {
            id: Date.now(),
            userId: this.currentUser.id,
            category: document.getElementById('budgetCategory').value,
            limit: parseFloat(document.getElementById('budgetLimit').value),
            period: document.getElementById('budgetPeriod').value,
            createdDate: new Date().toISOString().split('T')[0]
        };

        this.budgets.push(budget);
        localStorage.setItem('budgets', JSON.stringify(this.budgets));

        this.showAlert('Presupuesto creado correctamente', 'success');
        document.getElementById('budgetForm').reset();
        this.displayBudgets();
    }

    deleteBudget(id) {
        if (confirm('¿Eliminar este presupuesto?')) {
            this.budgets = this.budgets.filter(b => b.id !== id);
            localStorage.setItem('budgets', JSON.stringify(this.budgets));
            this.showAlert('Presupuesto eliminado', 'success');
            this.displayBudgets();
        }
    }

    getUserBudgets() {
        return this.budgets.filter(b => b.userId === this.currentUser.id);
    }

    calculateBudgetSpent(budget) {
        return this.getUserTransactions()
            .filter(t => t.type === 'expense' && t.category === budget.category)
            .reduce((sum, t) => sum + t.amount, 0);
    }

    // ==================== REPORTES ====================

    generateMonthlyReport() {
        const month = document.getElementById('reportMonth').value;
        if (!month) {
            this.showAlert('Selecciona un mes', 'warning');
            return;
        }

        const [year, monthNum] = month.split('-');
        const filtered = this.getUserTransactions().filter(t => {
            const [y, m] = t.date.split('-');
            return y === year && m === monthNum;
        });

        const income = filtered.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
        const expense = filtered.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
        const balance = income - expense;

        const reportHTML = `
            <div class="alert alert-info">
                <h5>Reporte de ${this.getMonthName(monthNum)} ${year}</h5>
                <p><strong>Ingresos:</strong> $${income.toFixed(2)}</p>
                <p><strong>Gastos:</strong> $${expense.toFixed(2)}</p>
                <p><strong>Balance:</strong> $${balance.toFixed(2)}</p>
            </div>
        `;

        const printWindow = window.open('', '', 'height=500,width=800');
        printWindow.document.write(reportHTML);
        printWindow.print();
    }

    getMonthName(monthNum) {
        const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
                       'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
        return months[parseInt(monthNum) - 1];
    }

    exportData() {
        const data = {
            user: this.currentUser,
            transactions: this.getUserTransactions(),
            budgets: this.getUserBudgets(),
            exportDate: new Date().toISOString()
        };

        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `finanzas_${Date.now()}.json`;
        link.click();

        this.showAlert('Datos exportados correctamente', 'success');
    }

    // ==================== ACTUALIZACIONES DE UI ====================

    updateDashboard() {
        this.updateStatistics();
        this.displayRecentTransactions();
        this.displayTransactions(this.getUserTransactions());
        this.displayBudgets();
        this.displayCategoryChart();
        this.displayMonthlyReport();
        this.updateUserName();
        this.updateCategoryOptions();
    }

    updateStatistics() {
        const userTrans = this.getUserTransactions();
        const totalIncome = userTrans.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
        const totalExpense = userTrans.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
        const balance = totalIncome - totalExpense;

        document.getElementById('totalIncome').textContent = '$' + totalIncome.toFixed(2);
        document.getElementById('totalExpense').textContent = '$' + totalExpense.toFixed(2);
        document.getElementById('balance').textContent = '$' + balance.toFixed(2);
        
        const totalBudgets = this.getUserBudgets().reduce((s, b) => s + b.limit, 0);
        document.getElementById('budgetAmount').textContent = '$' + totalBudgets.toFixed(2);

        // Cambiar color del balance
        const balanceEl = document.getElementById('balance');
        if (balance >= 0) {
            balanceEl.closest('.card').classList.remove('bg-danger');
            balanceEl.closest('.card').classList.add('bg-info');
        } else {
            balanceEl.closest('.card').classList.remove('bg-info');
            balanceEl.closest('.card').classList.add('bg-danger');
        }
    }

    displayRecentTransactions() {
        const userTrans = this.getUserTransactions().sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
        const html = userTrans.map(t => `
            <tr>
                <td>${t.date}</td>
                <td>${t.description}</td>
                <td><span class="badge bg-secondary">${t.category}</span></td>
                <td><span class="badge ${t.type === 'income' ? 'bg-success' : 'bg-danger'}">${t.type === 'income' ? 'Ingreso' : 'Gasto'}</span></td>
                <td class="fw-bold ${t.type === 'income' ? 'text-success' : 'text-danger'}">$${t.amount.toFixed(2)}</td>
                <td>
                    <button class="btn btn-sm btn-warning" onclick="app.editTransaction(${t.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="app.deleteTransaction(${t.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');

        const tbody = document.getElementById('recentTransactions');
        tbody.innerHTML = html;
        document.getElementById('noTransactions').classList.toggle('d-none', html !== '');
    }

    displayTransactions(transactions) {
        const html = transactions.sort((a, b) => new Date(b.date) - new Date(a.date)).map(t => `
            <tr>
                <td>${t.date}</td>
                <td>${t.description}</td>
                <td><span class="badge bg-secondary">${t.category}</span></td>
                <td><span class="badge ${t.type === 'income' ? 'bg-success' : 'bg-danger'}">${t.type === 'income' ? 'Ingreso' : 'Gasto'}</span></td>
                <td class="fw-bold ${t.type === 'income' ? 'text-success' : 'text-danger'}">$${t.amount.toFixed(2)}</td>
                <td>
                    <button class="btn btn-sm btn-warning" onclick="app.editTransaction(${t.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="app.deleteTransaction(${t.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');

        const tbody = document.getElementById('transactionsList');
        tbody.innerHTML = html;
        document.getElementById('noTransactionsMessage').classList.toggle('d-none', html !== '');
    }

    displayBudgets() {
        const budgets = this.getUserBudgets();
        const html = budgets.map(budget => {
            const spent = this.calculateBudgetSpent(budget);
            const percentage = (spent / budget.limit) * 100;
            const status = percentage > 100 ? 'danger' : percentage > 80 ? 'warning' : 'success';

            return `
                <div class="card mb-3">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <h6 class="card-title">${budget.category}</h6>
                            <button class="btn btn-sm btn-danger" onclick="app.deleteBudget(${budget.id})">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                        <p class="text-muted small">Período: ${budget.period === 'monthly' ? 'Mensual' : budget.period === 'quarterly' ? 'Trimestral' : 'Anual'}</p>
                        <div class="mb-2">
                            <div class="d-flex justify-content-between mb-1">
                                <span>Gastado: $${spent.toFixed(2)}</span>
                                <span>Límite: $${budget.limit.toFixed(2)}</span>
                            </div>
                            <div class="progress">
                                <div class="progress-bar bg-${status}" style="width: ${Math.min(percentage, 100)}%"></div>
                            </div>
                        </div>
                        <p class="small ${status === 'danger' ? 'text-danger' : status === 'warning' ? 'text-warning' : 'text-success'}">
                            ${percentage > 100 ? `¡Has excedido tu presupuesto por $${(spent - budget.limit).toFixed(2)}!` : `Disponible: $${(budget.limit - spent).toFixed(2)}`}
                        </p>
                    </div>
                </div>
            `;
        }).join('');

        const container = document.getElementById('budgetsList');
        container.innerHTML = html;
        document.getElementById('noBudgets').classList.toggle('d-none', budgets.length > 0);
    }

    displayCategoryChart() {
        const expenses = this.getUserTransactions()
            .filter(t => t.type === 'expense')
            .reduce((acc, t) => {
                acc[t.category] = (acc[t.category] || 0) + t.amount;
                return acc;
            }, {});

        const ctx = document.getElementById('categoryChart');
        if (ctx) {
            const chartInstance = Chart.helpers.getChart(ctx);
            if (chartInstance) chartInstance.destroy();

            new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: Object.keys(expenses),
                    datasets: [{
                        data: Object.values(expenses),
                        backgroundColor: [
                            '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0',
                            '#9966FF', '#FF9F40', '#FF6384', '#C9CBCF'
                        ]
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: { position: 'bottom' }
                    }
                }
            });
        }
    }

    displayMonthlyReport() {
        const transactions = this.getUserTransactions();
        const monthData = {};

        transactions.forEach(t => {
            const monthKey = t.date.substring(0, 7);
            if (!monthData[monthKey]) {
                monthData[monthKey] = { income: 0, expense: 0 };
            }
            if (t.type === 'income') {
                monthData[monthKey].income += t.amount;
            } else {
                monthData[monthKey].expense += t.amount;
            }
        });

        const html = Object.entries(monthData)
            .sort((a, b) => b[0].localeCompare(a[0]))
            .slice(0, 12)
            .map(([month, data]) => {
                const [year, monthNum] = month.split('-');
                return `
                    <tr>
                        <td>${this.getMonthName(monthNum)} ${year}</td>
                        <td class="text-success fw-bold">$${data.income.toFixed(2)}</td>
                        <td class="text-danger fw-bold">$${data.expense.toFixed(2)}</td>
                        <td class="fw-bold">${data.income - data.expense >= 0 ? '+' : ''}$${(data.income - data.expense).toFixed(2)}</td>
                    </tr>
                `;
            }).join('');

        document.getElementById('reportTable').innerHTML = html || '<tr><td colspan="4" class="text-center text-muted">No hay datos</td></tr>';
    }

    updateCategoryOptions() {
        const type = document.getElementById('transType').value;
        const select = document.getElementById('transCategory');
        const categories = this.categories[type] || [];

        select.innerHTML = '<option value="">Seleccionar</option>' + categories.map(c => `<option value="${c}">${c}</option>`).join('');
    }

    updateUserName() {
        if (this.currentUser) {
            document.getElementById('userName').textContent = `👤 ${this.currentUser.name}`;
        }
    }

    // ==================== UTILIDADES ====================

    showAuthForm() {
        document.getElementById('authContainer').classList.remove('d-none');
        document.getElementById('mainContent').classList.add('d-none');
    }

    showMainContent() {
        document.getElementById('authContainer').classList.add('d-none');
        document.getElementById('mainContent').classList.remove('d-none');
    }

    showAlert(message, type = 'info') {
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type} alert-dismissible fade show position-fixed top-0 start-50 translate-middle-x`;
        alertDiv.style.zIndex = '9999';
        alertDiv.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        document.body.appendChild(alertDiv);

        setTimeout(() => alertDiv.remove(), 4000);
    }

    resetForms() {
        document.getElementById('loginForm').reset();
        document.getElementById('registerForm').reset();
        document.getElementById('transactionForm').reset();
        document.getElementById('budgetForm').reset();
    }

    setTodayDate() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('transDate').value = today;
        document.getElementById('reportMonth').value = today.substring(0, 7);
    }
}

// ==================== INICIALIZAR APP ====================
const app = new FinancialApp();
