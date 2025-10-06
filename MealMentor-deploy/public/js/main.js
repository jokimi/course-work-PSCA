let authState = {
    isAuthenticated: false,
    username: 'guest',
    isAdmin: false
};

async function checkAuthStatus() {
    try {
        const response = await fetch('/auth/status', {
            credentials: 'include',
            headers: {
                'Accept': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error('Auth check failed');
        }

        const data = await response.json();
        console.log('Auth status response:', data);  // Логирование

        // Принудительная установка для гостей
        if (data.isGuest || data.username === 'guest') {
            return {
                isAuthenticated: false,
                username: 'guest',
                isAdmin: false,
                isGuest: true
            };
        }

        return data;
    } catch (error) {
        console.error('Auth check error:', error);
        return {
            isAuthenticated: false,
            username: 'guest',
            isAdmin: false,
            isGuest: true
        };
    }
}

// Обновление UI в зависимости от статуса
function updateUI() {
    // Обновляем имя пользователя
    const usernameElement = document.getElementById('account-username');
    if (usernameElement) {
        usernameElement.textContent = authState.username;
    }

    // Управление кнопками
    const adminButtons = document.querySelector('.admin-buttons');
    if (adminButtons) {
        adminButtons.style.display = authState.isAuthenticated ? 'flex' : 'none';
        adminButtons.style.gap = '10px';
    }

    // Обновляем выпадающее меню
    const dropdownContent = document.querySelector('.account-dropdown-content');
    const headerRightContainer = document.querySelector('.header-right-container')
    if (dropdownContent) {
        if (authState.isAuthenticated) {
            dropdownContent.innerHTML = `
                <a style="padding: 15px;" href="/account">Аккаунт</a>
                <a style="padding: 15px;" href="/userRecipes">Мои рецепты</a>
                <a style="padding: 15px;" href="/saved">Сохранённое</a>
                <a style="padding: 15px;" href="/logout" id="logout-button">Выйти</a>
            `;
            adminButtons.innerHTML = `
                <a class="button-link chart-button" href="javascript:getAdminContent()" title="Панель администратора"></a>
                <a class="button-link calendar-button" href="javascript:getAdminModerate()" title="Модерация рецептов"></a>
                <a class="button-link add-recipe-button" href="/userRecipes/add" title="Добавить рецепт"></a>
            `;
        }
        else {
            dropdownContent.innerHTML = `<a style="padding: 15px;" href="/login">Войти</a>`;
        }
    }
}

// Инициализация приложения
async function initApp() {
    authState = await checkAuthStatus();
    updateUI();

    // Остальные обработчики событий
    document.querySelector('.client-messages-close-button')?.addEventListener('click', messageContainerClose);
    document.querySelector('.client-messages-open-button')?.addEventListener('click', messageContainerShow);
    document.querySelector('.list-view-button')?.addEventListener('click', switchToRowView);
    document.querySelector('.grid-view-button')?.addEventListener('click', switchToDefaultView);
    document.querySelector('.myBtn')?.addEventListener('click', openModal);
    document.querySelector('.close')?.addEventListener('click', closeModal);
    document.getElementById('logout-button')?.addEventListener('click', async (e) => {
        e.preventDefault();
        await logout();
    });
}

function openModal() {
    document.querySelector('#myModal').style.display = "block";
}

function closeModal() {
    document.querySelector('#myModal').style.display = "none";
}

// Вызываем инициализацию при загрузке
document.addEventListener("DOMContentLoaded", initApp);

// Функции для работы с UI
function messageContainerShow() {
    document.querySelector('.client-messages-container')?.classList.add('client-messages-container-wide');
}

function messageContainerClose() {
    document.querySelector('.client-messages-container')?.classList.remove('client-messages-container-wide');
}

function switchToRowView() {
    document.querySelectorAll('.recipe-item-wrapper').forEach((item) => {
        item.classList.add('recipe-item-wrapper-row');
        item.classList.remove('recipe-item-wrapper-default');
    });
    document.querySelector('.list-view-button-wrapper').style.backgroundColor = '#1f1c2e';
    document.querySelector('.list-view-button-wrapper > button').classList.add('inverted-colors');
    document.querySelector('.grid-view-button-wrapper').style.backgroundColor = 'transparent';
    document.querySelector('.grid-view-button-wrapper > button').classList.remove('inverted-colors');
}

function switchToDefaultView() {
    document.querySelectorAll('.recipe-item-wrapper').forEach((item) => {
        item.classList.add('recipe-item-wrapper-default');
        item.classList.remove('recipe-item-wrapper-row');
    });
    document.querySelector('.list-view-button-wrapper').style.backgroundColor = 'transparent';
    document.querySelector('.list-view-button-wrapper > button').classList.remove('inverted-colors');
    document.querySelector('.grid-view-button-wrapper').style.backgroundColor = 'black';
    document.querySelector('.grid-view-button-wrapper > button').classList.add('inverted-colors');
}

// Обработчик изменения размера окна
window.addEventListener("resize", function() {
    if (this.window.innerWidth > 880) {
        document.querySelector('.client-messages-container')?.classList.remove('client-messages-container-wide');
    }
});

/// Функция выхода
async function handleLogout() {
    try {
        const response = await fetch('/logout', {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Authorization': `${localStorage.getItem('accessToken')}`
            }
        });

        if (response.ok) {
            // Полная очистка клиентской стороны
            localStorage.removeItem('accessToken');
            localStorage.removeItem('user');
            document.cookie.split(';').forEach(cookie => {
                document.cookie = cookie.replace(/^ +/, '')
                    .replace(/=.*/, `=;expires=${new Date(0).toUTCString()};path=/`);
            });

            // Принудительная перезагрузка
            window.location.href = '/login';
        } else {
            console.error('Logout failed:', await response.text());
        }
    } catch (error) {
        console.error('Logout error:', error);
    }
}

async function hardLogout() {
    try {
        // 1. Отправляем запрос на сервер
        const response = await fetch('/logout', {
            method: 'POST',
            credentials: 'include'
        });

        // 2. Атомарная очистка всех данных
        localStorage.clear();
        sessionStorage.clear();

        // 3. Удаляем все куки
        document.cookie.split(';').forEach(cookie => {
            const [name] = cookie.trim().split('=');
            document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
        });

        // 4. Принудительная перезагрузка
        window.location.href = '/login';

    } catch (error) {
        console.error('Logout failed:', error);
        window.location.href = '/login?error=logout';
    }
}

// Обработчик для кнопки выхода
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('logout-button')?.addEventListener('click', async (e) => {
        e.preventDefault();
        await handleLogout();
    });
});