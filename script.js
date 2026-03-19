// State Management
let todos = JSON.parse(localStorage.getItem('todos')) || [];
let categories = JSON.parse(localStorage.getItem('categories')) || ['Umum', 'Kerja', 'Pribadi'];
let activeCategory = localStorage.getItem('activeCategory') || 'Umum';
let currentFilter = 'all';

// DOM Elements
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const catListEl = document.getElementById('category-list');
const themeToggle = document.getElementById('theme-toggle');

// --- TEMA (DARK MODE) ---
if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark-mode');
    themeToggle.innerText = '☀️';
}

themeToggle.onclick = () => {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    themeToggle.innerText = isDark ? '☀️' : '🌙';
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
};

// --- TANGGAL ---
const options = { weekday: 'long', day: 'numeric', month: 'long' };
document.getElementById('current-date').innerText = new Date().toLocaleDateString('id-ID', options);

// --- LOGIKA KATEGORI (BAB) ---
const renderCategories = () => {
    catListEl.innerHTML = '';
    categories.forEach(cat => {
        const div = document.createElement('div');
        div.className = `cat-item ${cat === activeCategory ? 'active' : ''}`;
        div.innerText = cat;
        div.onclick = () => {
            activeCategory = cat;
            localStorage.setItem('activeCategory', cat);
            renderCategories();
            render();
        };
        catListEl.appendChild(div);
    });
};

document.getElementById('add-cat-btn').onclick = () => {
    const name = prompt("Nama Bab Baru:");
    if (name && !categories.includes(name)) {
        categories.push(name);
        localStorage.setItem('categories', JSON.stringify(categories));
        renderCategories();
    }
};

// --- LOGIKA UTAMA (CRUD) ---
const saveAndRender = () => {
    localStorage.setItem('todos', JSON.stringify(todos));
    render();
};

const render = () => {
    todoList.innerHTML = '';
    
    const filtered = todos.filter(t => {
        const matchCat = t.category === activeCategory;
        const matchStatus = currentFilter === 'all' ? true : 
                            currentFilter === 'pending' ? !t.completed : t.completed;
        return matchCat && matchStatus;
    });

    filtered.forEach(todo => {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.innerHTML = `
            <input type="checkbox" ${todo.completed ? 'checked' : ''} onchange="toggleTodo(${todo.id})">
            <span>${todo.text}</span>
            <button class="btn-edit" onclick="editTodo(${todo.id})">✎</button>
            <button class="btn-delete" onclick="deleteTodo(${todo.id})">✕</button>
        `;
        todoList.appendChild(li);
    });

    updateStats();
};

const updateStats = () => {
    document.getElementById('pending-count').innerText = todos.filter(t => !t.completed).length;
    document.getElementById('completed-count').innerText = todos.filter(t => t.completed).length;
};

todoForm.onsubmit = (e) => {
    e.preventDefault();
    todos.push({ id: Date.now(), text: todoInput.value, completed: false, category: activeCategory });
    todoInput.value = '';
    saveAndRender();
};

window.toggleTodo = (id) => {
    todos = todos.map(t => t.id === id ? {...t, completed: !t.completed} : t);
    saveAndRender();
};

window.deleteTodo = (id) => {
    if(confirm('Hapus target ini?')) {
        todos = todos.filter(t => t.id !== id);
        saveAndRender();
    }
};

window.editTodo = (id) => {
    const todo = todos.find(t => t.id === id);
    const newText = prompt('Edit target:', todo.text);
    if(newText) { todo.text = newText; saveAndRender(); }
};

// Filter Event
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.onclick = () => {
        document.querySelector('.filter-btn.active').classList.remove('active');
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        render();
    };
});

renderCategories();
render();