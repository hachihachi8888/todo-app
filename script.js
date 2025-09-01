const themeToggle = document.querySelector('.theme-toggle');

themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light-mode');

    if (document.body.classList.contains('light-mode')) {
        themeToggle.src = 'images/icon-moon.svg';
        themeToggle.alt = 'ライトモード中(クリックでダークに)';
    } else {
        themeToggle.src = 'images/icon-sun.svg';
        themeToggle.alt = 'ダークモード中(クリックでライトに)'
    }
});

const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');

let isComposing = false;

todoInput.addEventListener('compositionstart', () => {
    isComposing = true;
});

todoInput.addEventListener('compositionend', () => {
    isComposing = false;
});

todoInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !isComposing && todoInput.value.trim() !== '') {
        addTodoItem(todoInput.value.trim());
        todoInput.value = '';
    }
});

function addTodoItem(text, completed = false) {
    const li = document.createElement('li');
    li.classList.add('todo-item');

    const circle = document.createElement('div');
    circle.classList.add('check-circle');

    const checkIcon = document.createElement('img');
    checkIcon.src = 'images/icon-check.svg';
    checkIcon.alt = 'チェック';
    checkIcon.classList.add('check-icon');

    const span = document.createElement('span');
    span.classList.add('todo-text');
    span.textContent = text;
    
    span.addEventListener('dblclick', () => {
        const input = document.createElement('input');
        input.type = 'text';
        input.value = span.textContent;
        input.classList.add('edit-input');
        li.replaceChild(input, span);
        input.focus();

        function finishEdit() {
            const newText = input.value.trim();
            if (newText !== '') {
                span.textContent = newText;
                li.replaceChild(span, input);
                saveTodos();
            } else {
                li.remove();
                updateItemsLeft();
                saveTodos();
            }

        }

        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') finishEdit();
            if (e.key === 'Escape') {
            li.replaceChild(span, input);
            }
        });

        input.addEventListener('blur', finishEdit);
    });

    const handle = document.createElement('span');
    handle.classList.add('drag-handle');
    handle.textContent = '≡';

    const deleteBtn = document.createElement('button');
    deleteBtn.classList.add('delete-btn');
    deleteBtn.textContent = '✖';

    deleteBtn.addEventListener('click', () => {
        li.remove();
        updateItemsLeft();
        saveTodos();
    });

    circle.appendChild(checkIcon);
    li.appendChild(circle);
    li.appendChild(span);
    li.appendChild(handle);
    li.appendChild(deleteBtn);
    todoList.appendChild(li);

    circle.addEventListener('click', () => {
        li.classList.toggle('completed');
        updateItemsLeft();
        saveTodos();
    });

    updateItemsLeft();
    saveTodos();
}

const filterButtons = document.querySelectorAll('.filter-btn');

filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        filterButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');

        const filter = button.textContent.toLowerCase();
        filterTodos(filter);
    });
});

function filterTodos(filter) {
    const todos = document.querySelectorAll('.todo-item');

    todos.forEach(todo => {
        const isCompleted = todo.classList.contains('completed');

        if (filter === 'all') {
            todo.style.display = 'flex';
        } else if (filter === 'active') {
            todo.style.display = isCompleted ? 'none' : 'flex';
        } else if (filter === 'completed') {
            todo.style.display = isCompleted ? 'flex' : 'none';
        }
    });
}

function updateItemsLeft() {
    const itemsLeft = document.getElementById('items-left');
    const todos = document.querySelectorAll('.todo-item');
    const activeTodos = [...todos].filter(todo => !todo.classList.contains('completed'));
    itemsLeft.textContent = `${activeTodos.length} items left`;
}

const clearCompletedBtn = document.getElementById('clear-completed');

clearCompletedBtn.addEventListener('click', () => {
    const completedTodos = document.querySelectorAll('.todo-item.completed');

    completedTodos.forEach(todo => {
        todo.remove();
    });

    updateItemsLeft();
    saveTodos();
});

function saveTodos() {
    const todos = [];
    document.querySelectorAll('.todo-item').forEach(todo => {
        todos.push({
            text: todo.querySelector('.todo-text').textContent,
            completed: todo.classList.contains('completed')
        });
    });
    localStorage.setItem('todos', JSON.stringify(todos));
}

function loadTodos() {
    const savedTodos = JSON.parse(localStorage.getItem('todos'));
    if (!savedTodos) return;

    savedTodos.forEach(todo => {
        addTodoItem(todo.text, todo.completed);
    });
}

window.addEventListener('load', () => {
    loadTodos();
    updateItemsLeft();
});

new Sortable(todoList, {
    animation: 150,
    ghostClass: 'dragging',
    handle: '.drag-handle',
    onEnd: () => {
        saveTodos();
    }
});