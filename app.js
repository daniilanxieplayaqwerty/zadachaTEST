/**
 * TaskFlow - To-Do List Application
 * Керування списком завдань з localStorage
 */

// ========================================
// Constants & Configuration
// ========================================
const STORAGE_KEY = 'taskflow_tasks';

const CATEGORIES = {
    personal: { emoji: '🏠', name: 'Особисте' },
    work: { emoji: '💼', name: 'Робота' },
    study: { emoji: '📚', name: 'Навчання' },
    health: { emoji: '💪', name: "Здоров'я" },
    shopping: { emoji: '🛒', name: 'Покупки' }
};

// ========================================
// State Management
// ========================================
let tasks = [];
let currentFilter = 'all';
let currentCategory = 'all';

// ========================================
// DOM Elements
// ========================================
const elements = {
    // Form
    taskForm: document.getElementById('taskForm'),
    taskInput: document.getElementById('taskInput'),
    categorySelect: document.getElementById('categorySelect'),
    
    // Tasks List
    tasksList: document.getElementById('tasksList'),
    emptyState: document.getElementById('emptyState'),
    
    // Stats
    totalTasks: document.getElementById('totalTasks'),
    completedTasks: document.getElementById('completedTasks'),
    pendingTasks: document.getElementById('pendingTasks'),
    
    // Filters
    filterTabs: document.querySelectorAll('.filter-tab'),
    categoryBtns: document.querySelectorAll('.category-btn'),
    
    // Actions
    actionsSection: document.getElementById('actionsSection'),
    clearCompleted: document.getElementById('clearCompleted'),
    
    // Modal
    editModal: document.getElementById('editModal'),
    editForm: document.getElementById('editForm'),
    editTaskId: document.getElementById('editTaskId'),
    editTaskText: document.getElementById('editTaskText'),
    editTaskCategory: document.getElementById('editTaskCategory'),
    modalClose: document.getElementById('modalClose'),
    btnCancel: document.getElementById('btnCancel')
};

// ========================================
// Utility Functions
// ========================================

/**
 * Генерує унікальний ID
 */
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * Форматує дату
 */
function formatDate(timestamp) {
    const date = new Date(timestamp);
    const options = { 
        day: '2-digit', 
        month: '2-digit', 
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return date.toLocaleDateString('uk-UA', options);
}

/**
 * Екранує HTML для безпечного виведення
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ========================================
// LocalStorage Functions
// ========================================

/**
 * Зберігає завдання в localStorage
 */
function saveTasks() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
        console.error('Помилка збереження в localStorage:', error);
    }
}

/**
 * Завантажує завдання з localStorage
 */
function loadTasks() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            tasks = JSON.parse(stored);
        }
    } catch (error) {
        console.error('Помилка завантаження з localStorage:', error);
        tasks = [];
    }
}

// ========================================
// Task CRUD Operations
// ========================================

/**
 * Додає нове завдання
 */
function addTask(text, category) {
    const task = {
        id: generateId(),
        text: text.trim(),
        category: category,
        completed: false,
        createdAt: Date.now()
    };
    
    tasks.unshift(task);
    saveTasks();
    renderTasks();
    updateStats();
}

/**
 * Позначає завдання як виконане/невиконане
 */
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        updateStats();
    }
}

/**
 * Видаляє завдання
 */
function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
    updateStats();
}

/**
 * Редагує завдання
 */
function editTask(id, newText, newCategory) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.text = newText.trim();
        task.category = newCategory;
        saveTasks();
        renderTasks();
    }
}

/**
 * Очищує всі виконані завдання
 */
function clearCompletedTasks() {
    tasks = tasks.filter(t => !t.completed);
    saveTasks();
    renderTasks();
    updateStats();
}

// ========================================
// Filtering
// ========================================

/**
 * Фільтрує завдання за статусом та категорією
 */
function getFilteredTasks() {
    return tasks.filter(task => {
        // Фільтр за статусом
        if (currentFilter === 'pending' && task.completed) return false;
        if (currentFilter === 'completed' && !task.completed) return false;
        
        // Фільтр за категорією
        if (currentCategory !== 'all' && task.category !== currentCategory) return false;
        
        return true;
    });
}

// ========================================
// Rendering
// ========================================

/**
 * Створює HTML елемент завдання
 */
function createTaskElement(task) {
    const li = document.createElement('li');
    li.className = `task-item${task.completed ? ' completed' : ''}`;
    li.dataset.id = task.id;
    
    const categoryInfo = CATEGORIES[task.category] || CATEGORIES.personal;
    
    li.innerHTML = `
        <label class="task-checkbox">
            <input type="checkbox" ${task.completed ? 'checked' : ''}>
            <span class="checkmark"></span>
        </label>
        <span class="task-category" title="${categoryInfo.name}">${categoryInfo.emoji}</span>
        <div class="task-content">
            <span class="task-text">${escapeHtml(task.text)}</span>
            <span class="task-date">${formatDate(task.createdAt)}</span>
        </div>
        <div class="task-actions">
            <button class="task-btn btn-edit" title="Редагувати">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
            </button>
            <button class="task-btn btn-delete" title="Видалити">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="3,6 5,6 21,6"/>
                    <path d="M19,6v14a2,2,0,0,1-2,2H7a2,2,0,0,1-2-2V6M8,6V4a2,2,0,0,1,2-2h4a2,2,0,0,1,2,2V6"/>
                    <line x1="10" y1="11" x2="10" y2="17"/>
                    <line x1="14" y1="11" x2="14" y2="17"/>
                </svg>
            </button>
        </div>
    `;
    
    // Event Listeners
    const checkbox = li.querySelector('input[type="checkbox"]');
    checkbox.addEventListener('change', () => toggleTask(task.id));
    
    const editBtn = li.querySelector('.btn-edit');
    editBtn.addEventListener('click', () => openEditModal(task));
    
    const deleteBtn = li.querySelector('.btn-delete');
    deleteBtn.addEventListener('click', () => deleteTask(task.id));
    
    return li;
}

/**
 * Рендерить список завдань
 */
function renderTasks() {
    const filteredTasks = getFilteredTasks();
    
    // Очищаємо список
    elements.tasksList.innerHTML = '';
    
    // Показуємо/ховаємо empty state
    if (filteredTasks.length === 0) {
        elements.emptyState.classList.add('visible');
        elements.tasksList.style.display = 'none';
    } else {
        elements.emptyState.classList.remove('visible');
        elements.tasksList.style.display = 'flex';
        
        // Додаємо елементи
        filteredTasks.forEach(task => {
            elements.tasksList.appendChild(createTaskElement(task));
        });
    }
    
    // Показуємо/ховаємо кнопку очищення
    const hasCompleted = tasks.some(t => t.completed);
    if (hasCompleted) {
        elements.actionsSection.classList.add('visible');
    } else {
        elements.actionsSection.classList.remove('visible');
    }
}

/**
 * Оновлює статистику
 */
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    
    elements.totalTasks.textContent = total;
    elements.completedTasks.textContent = completed;
    elements.pendingTasks.textContent = pending;
}

// ========================================
// Modal Functions
// ========================================

/**
 * Відкриває модальне вікно редагування
 */
function openEditModal(task) {
    elements.editTaskId.value = task.id;
    elements.editTaskText.value = task.text;
    elements.editTaskCategory.value = task.category;
    elements.editModal.classList.add('visible');
    elements.editTaskText.focus();
}

/**
 * Закриває модальне вікно
 */
function closeEditModal() {
    elements.editModal.classList.remove('visible');
    elements.editForm.reset();
}

// ========================================
// Event Handlers
// ========================================

/**
 * Обробник форми додавання
 */
function handleAddTask(e) {
    e.preventDefault();
    
    const text = elements.taskInput.value.trim();
    const category = elements.categorySelect.value;
    
    if (text) {
        addTask(text, category);
        elements.taskInput.value = '';
        elements.taskInput.focus();
    }
}

/**
 * Обробник форми редагування
 */
function handleEditTask(e) {
    e.preventDefault();
    
    const id = elements.editTaskId.value;
    const text = elements.editTaskText.value.trim();
    const category = elements.editTaskCategory.value;
    
    if (text) {
        editTask(id, text, category);
        closeEditModal();
    }
}

/**
 * Обробник фільтра статусу
 */
function handleFilterChange(e) {
    const filter = e.target.dataset.filter;
    if (filter) {
        currentFilter = filter;
        
        // Оновлюємо активний таб
        elements.filterTabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.filter === filter);
        });
        
        renderTasks();
    }
}

/**
 * Обробник фільтра категорії
 */
function handleCategoryChange(e) {
    const category = e.target.dataset.category;
    if (category) {
        currentCategory = category;
        
        // Оновлюємо активну кнопку
        elements.categoryBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.category === category);
        });
        
        renderTasks();
    }
}

/**
 * Обробник кліку поза модальним вікном
 */
function handleModalClick(e) {
    if (e.target === elements.editModal) {
        closeEditModal();
    }
}

/**
 * Обробник клавіші Escape
 */
function handleKeyDown(e) {
    if (e.key === 'Escape' && elements.editModal.classList.contains('visible')) {
        closeEditModal();
    }
}

// ========================================
// Event Listeners Setup
// ========================================
function setupEventListeners() {
    // Форма додавання
    elements.taskForm.addEventListener('submit', handleAddTask);
    
    // Форма редагування
    elements.editForm.addEventListener('submit', handleEditTask);
    
    // Фільтри статусу
    elements.filterTabs.forEach(tab => {
        tab.addEventListener('click', handleFilterChange);
    });
    
    // Фільтри категорії
    elements.categoryBtns.forEach(btn => {
        btn.addEventListener('click', handleCategoryChange);
    });
    
    // Очищення виконаних
    elements.clearCompleted.addEventListener('click', clearCompletedTasks);
    
    // Модальне вікно
    elements.modalClose.addEventListener('click', closeEditModal);
    elements.btnCancel.addEventListener('click', closeEditModal);
    elements.editModal.addEventListener('click', handleModalClick);
    
    // Клавіатура
    document.addEventListener('keydown', handleKeyDown);
}

// ========================================
// Initialization
// ========================================
function init() {
    loadTasks();
    setupEventListeners();
    renderTasks();
    updateStats();
    
    // Фокус на полі вводу
    elements.taskInput.focus();
}

// Запускаємо додаток
document.addEventListener('DOMContentLoaded', init);

