// Modern Todo App JavaScript
class TodoApp {
    constructor() {
                // Array untuk menyimpan daftar tugas
        this.tasks = [];
                // ID tugas yang sedang diedit
        this.currentEditId = null;
                // Counter ID unik setiap tugas
        this.taskIdCounter = 1;
                // Inisialisasi elemen, event, data awal
        this.initElements();
        this.bindEvents();
        this.loadTasks();
        this.updateStats();
        this.renderTasks();
    }

    initElements() {
        // Ambil referensi elemen input & tombol
        this.inputField = document.querySelector('.input-field');
        this.addBtn = document.querySelector('.add-btn');
        this.fab = document.querySelector('.fab');
        
        // Elemen untuk menampilkan daftar tugas
        this.tasksSection = document.querySelector('.tasks-section');
        this.emptyState = document.querySelector('.empty-state');
        
        // Elemen statistik tugas
        this.totalTasks = document.querySelector('.stats-grid .stat-card:nth-child(1) .number');
        this.completedTasks = document.querySelector('.stats-grid .stat-card:nth-child(2) .number');
        this.pendingTasks = document.querySelector('.stats-grid .stat-card:nth-child(3) .number');
    }

    bindEvents() {
        // Event klik tombol tambah
        this.addBtn.addEventListener('click', () => this.handleAddTask());
                // FAB = floating action button (ikon bulat)

        this.fab.addEventListener('click', () => this.focusInput());
        
        // Tambah tugas dengan Enter
        this.inputField.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleAddTask();
            }
        });

        // Input focus/blur animations
        this.inputField.addEventListener('focus', () => {
            this.inputField.parentElement.style.transform = 'scale(1.02)';
        });
        
        this.inputField.addEventListener('blur', () => {
            this.inputField.parentElement.style.transform = 'scale(1)';
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                this.focusInput(); // Fokus ke input

            }
            if (e.key === 'Escape') {
                this.cancelEdit();// Batalkan mode edit
            }
        });
    }

    // Menyimpan daftar tugas ke localStorage
    saveTasks() {
        try {
            // Di lingkungan demo tidak pakai localStorage
            console.log('Tasks would be saved to localStorage:', this.tasks);
            // Normalnya: localStorage.setItem('todoTasks', JSON.stringify(this.tasks));
        } catch (error) {
            console.log('Storage not available in this environment');
        }
    }
    // Memuat daftar tugas dari localStorage atau data dummy
    loadTasks() {
        try {
            // Untuk demo
            this.tasks = [
                {
                    id: 1,
                    text: 'Menyelesaikan desain landing page',
                    completed: true,
                    createdAt: new Date('2024-01-15'),
                    completedAt: new Date('2024-01-16')
                },
                {
                    id: 2,
                    text: 'Review kode program teman',
                    completed: false,
                    createdAt: new Date('2024-01-16'),
                    completedAt: null
                },
                {
                    id: 3,
                    text: 'Membuat presentasi project management',
                    completed: false,
                    createdAt: new Date('2024-01-17'),
                    completedAt: null
                },
                {
                    id: 4,
                    text: 'Backup database server',
                    completed: true,
                    createdAt: new Date('2024-01-14'),
                    completedAt: new Date('2024-01-15')
                },
                {
                    id: 5,
                    text: 'Meeting dengan tim marketing',
                    completed: false,
                    createdAt: new Date('2024-01-18'),
                    completedAt: null
                }
            ];
                        // Set ID counter agar tidak bentrok
            this.taskIdCounter = Math.max(...this.tasks.map(t => t.id), 0) + 1;
        } catch (error) {
            console.log('Could not load tasks from storage');
            this.tasks = [];
        }
    }

    // Tambah atau edit tugas
    handleAddTask() {
        const text = this.inputField.value.trim();
                // Validasi input kosong
        if (!text) {
            this.showInputError();
            return;
        }
        // Jika sedang edit

        if (this.currentEditId) {
            this.updateTask(this.currentEditId, text);
        } else {
            this.addTask(text);
        }

                // Reset input setelah tambah/edit

        this.inputField.value = '';
        this.showSuccessAnimation();
        this.saveTasks();
        this.updateStats();
        this.renderTasks();
    }

        // Menambah tugas baru

    addTask(text) {
        const newTask = {
            id: this.taskIdCounter++,
            text: text,
            completed: false,
            createdAt: new Date(),
            completedAt: null
        };
                // Tambah ke awal array (UX lebih baik)

        
        this.tasks.unshift(newTask);
    }

        // Mengupdate teks tugas

    updateTask(id, newText) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.text = newText;
            task.updatedAt = new Date();
        }
        this.cancelEdit();
    }
    // Menghapus tugas dengan animasi

    deleteTask(id) {
        const taskIndex = this.tasks.findIndex(t => t.id === id);
        if (taskIndex > -1) {
            // Add slide-out animation
            const taskElement = document.querySelector(`[data-task-id="${id}"]`);
            if (taskElement) {
                taskElement.style.animation = 'slideOutTask 0.3s ease forwards';
                setTimeout(() => {
                    this.tasks.splice(taskIndex, 1);
                    this.saveTasks();
                    this.updateStats();
                    this.renderTasks();
                }, 300);
            }
        }
    }
    // Toggle selesai/belum selesai

    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            task.completedAt = task.completed ? new Date() : null;
            
            // Tambah animasi efek checklist
            const checkbox = document.querySelector(`[data-task-id="${id}"] .task-checkbox`);
            if (checkbox) {
                if (task.completed) {
                    checkbox.style.animation = 'checkPulse 0.3s ease';
                    this.showTaskCompleteEffect(id);
                } else {
                    checkbox.style.animation = '';
                }
            }
            
            this.saveTasks();
            this.updateStats();
            this.renderTasks();
        }
    }
    // Masuk ke mode edit

    editTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            this.currentEditId = id;
            this.inputField.value = task.text;
            this.inputField.focus();
            this.inputField.select();
            
                        // Ubah tampilan tombol
            this.addBtn.innerHTML = '<i class="fas fa-check"></i>';
            this.addBtn.style.background = 'linear-gradient(135deg, #28a745 0%, #20c997 100%)';
        }
    }
    // Batalkan mode edit

    cancelEdit() {
        this.currentEditId = null;
        this.inputField.value = '';
        this.addBtn.innerHTML = '<i class="fas fa-paper-plane"></i>';
        this.addBtn.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
    }

    // Update statistik total, selesai, pending
    updateStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(t => t.completed).length;
        const pending = total - completed;

        // Animate number changes
        this.animateNumber(this.totalTasks, total);
        this.animateNumber(this.completedTasks, completed);
        this.animateNumber(this.pendingTasks, pending);
    }

        // Animasi angka statistik
    animateNumber(element, targetValue) {
        const currentValue = parseInt(element.textContent) || 0;
        const increment = targetValue > currentValue ? 1 : -1;
        const duration = 200;
        const steps = Math.abs(targetValue - currentValue);
        const stepDuration = duration / Math.max(steps, 1);

        if (currentValue === targetValue) return;

        const animate = () => {
            const current = parseInt(element.textContent);
            if (current !== targetValue) {
                element.textContent = current + increment;
                setTimeout(animate, stepDuration);
                
                // Add pulse effect
                element.parentElement.style.animation = 'pulse 0.3s ease';
                setTimeout(() => {
                    element.parentElement.style.animation = '';
                }, 300);
            }
        };
        
        animate();
    }
    // Render daftar tugas

    renderTasks() {
        this.tasksSection.innerHTML = '';

        if (this.tasks.length === 0) {
            this.showEmptyState();
            return;
        }

        // Urutkan: pending dulu, baru completed
        const sortedTasks = [...this.tasks].sort((a, b) => {
            if (a.completed !== b.completed) {
                return a.completed - b.completed;
            }
            return new Date(b.createdAt) - new Date(a.createdAt);
        });

        sortedTasks.forEach((task, index) => {
            const taskElement = this.createTaskElement(task, index);
            this.tasksSection.appendChild(taskElement);
        });
    }
    // Membuat elemen HTML untuk tiap tugas
    createTaskElement(task, index) {
        const taskDiv = document.createElement('div');
        taskDiv.className = 'task-item';
        taskDiv.setAttribute('data-task-id', task.id);
        taskDiv.style.animationDelay = `${index * 0.1}s`;

        taskDiv.innerHTML = `
            <div class="task-checkbox ${task.completed ? 'completed' : ''}" 
                 onclick="todoApp.toggleTask(${task.id})">
            </div>
            <div class="task-text ${task.completed ? 'completed' : ''}" 
                 onclick="todoApp.toggleTask(${task.id})">
                ${this.escapeHtml(task.text)}
            </div>
            <div class="task-actions">
                <button class="action-btn edit" onclick="todoApp.editTask(${task.id})" title="Edit tugas">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn delete" onclick="todoApp.deleteTask(${task.id})" title="Hapus tugas">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </div>
        `;

        return taskDiv;
    }

        // Tampilkan state kosong

    showEmptyState() {
        this.tasksSection.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">
                    <i class="fas fa-clipboard"></i>
                </div>
                <h3>Belum ada tugas</h3>
                <p>Mulai dengan menambahkan tugas pertama Anda untuk meningkatkan produktivitas</p>
            </div>
        `;
    }

    // Efek animasi input error
    showInputError() {
        this.inputField.style.animation = 'shake 0.5s ease';
        this.inputField.style.borderColor = '#e74c3c';
        
        setTimeout(() => {
            this.inputField.style.animation = '';
            this.inputField.style.borderColor = 'transparent';
        }, 500);
    }
    // Animasi sukses tambah/edit

    showSuccessAnimation() {
        const originalHTML = this.addBtn.innerHTML;
        this.addBtn.innerHTML = '<i class="fas fa-check"></i>';
        this.addBtn.style.background = 'linear-gradient(135deg, #28a745 0%, #20c997 100%)';
        
        setTimeout(() => {
            if (!this.currentEditId) {
                this.addBtn.innerHTML = originalHTML;
                this.addBtn.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
            }
        }, 1000);
    }
    // Efek partikel saat tugas selesai

    showTaskCompleteEffect(taskId) {
        // Create celebration particle effect
        const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
        if (taskElement) {
            const rect = taskElement.getBoundingClientRect();
            this.createParticleEffect(rect.left + rect.width / 2, rect.top + rect.height / 2);
        }
    }
    // Membuat partikel ledakan kecil

    createParticleEffect(x, y) {
        for (let i = 0; i < 8; i++) {
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: fixed;
                width: 4px;
                height: 4px;
                background: #667eea;
                border-radius: 50%;
                left: ${x}px;
                top: ${y}px;
                z-index: 9999;
                pointer-events: none;
                animation: particleExplosion 0.6s ease-out forwards;
                animation-delay: ${i * 0.02}s;
                transform: rotate(${i * 45}deg);
            `;
            
            document.body.appendChild(particle);
            
            setTimeout(() => particle.remove(), 600);
        }
    }
    // Fokus ke input field

    focusInput() {
        this.inputField.focus();
        this.inputField.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    // Menghindari XSS dengan escape text

    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, function(m) { return map[m]; });
    }

    // Hapus semua tugas yang sudah selesai
    clearCompleted() {
        this.tasks = this.tasks.filter(task => !task.completed);
        this.saveTasks();
        this.updateStats();
        this.renderTasks();
    }
    // Tandai semua tugas selesai

    markAllComplete() {
        this.tasks.forEach(task => {
            if (!task.completed) {
                task.completed = true;
                task.completedAt = new Date();
            }
        });
        this.saveTasks();
        this.updateStats();
        this.renderTasks();
    }

    // Fitur filter (belum diimplementasi penuh)
    filterTasks(filter) {
        console.log('Filter tasks:', filter);
    }
}

// Tambahan CSS animasi langsung via JS
const additionalStyles = `
<style>
@keyframes shake {
    0%, 100% { transform: translateX(0); }
    10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
    20%, 40%, 60%, 80% { transform: translateX(5px); }
}

@keyframes slideOutTask {
    from { 
        opacity: 1; 
        transform: translateX(0); 
        max-height: 100px; 
    }
    to { 
        opacity: 0; 
        transform: translateX(100px); 
        max-height: 0; 
        padding: 0;
        margin: 0;
    }
}

@keyframes particleExplosion {
    0% {
        transform: translate(0, 0) scale(1);
        opacity: 1;
    }
    100% {
        transform: translate(var(--random-x, 30px), var(--random-y, -30px)) scale(0);
        opacity: 0;
    }
}

.task-item {
    transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

/* Responsive adjustments */
@media (max-width: 480px) {
    .task-actions {
        opacity: 1;
        transform: translateX(0);
    }
    
    .action-btn {
        width: 32px;
        height: 32px;
        font-size: 12px;
    }
}
</style>
`;

// Jalankan aplikasi setelah DOM siap
document.addEventListener('DOMContentLoaded', () => {
    document.head.insertAdjacentHTML('beforeend', additionalStyles);
    
    window.todoApp = new TodoApp();
    
    console.log('Modern Todo App initialized successfully!');
    console.log('Available commands:');
    console.log('- todoApp.clearCompleted() - Clear all completed tasks');
    console.log('- todoApp.markAllComplete() - Mark all tasks as complete');
    console.log('- Ctrl+Enter - Focus input field');
    console.log('- Escape - Cancel edit mode');
});

// Export untuk Node.js jika dibutuhkan
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TodoApp;
}