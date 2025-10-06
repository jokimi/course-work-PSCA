document.addEventListener('DOMContentLoaded', () => {
    // Проверяем доступность Socket.io
    if (typeof io === 'undefined') {
        console.error('Socket.io не загружен!');
        return;
    }

    // Инициализируем подключение
    const socket = io();

    // Обработчики событий
    socket.on('connect', () => {
        console.log('Подключено к серверу Socket.io');
    });

    socket.on('recipeApproved', (data) => {
        console.log('Получено уведомление:', data);
        showDesktopNotification(data);
        addMessageToUI(data);
    });

    // Функция показа уведомления
    function showDesktopNotification(data) {
        if (!("Notification" in window)) {
            console.log("Браузер не поддерживает уведомления");
            return;
        }

        const notificationOptions = {
            body: `Рецепт "${data.recipeTitle}" был подтвержден`,
            icon: "/images/logo.png"
        };

        if (Notification.permission === "granted") {
            new Notification(`Новый рецепт от ${data.authorName}`, notificationOptions);
        } else if (Notification.permission !== "denied") {
            Notification.requestPermission().then(permission => {
                if (permission === "granted") {
                    new Notification(`Новый рецепт от ${data.authorName}`, notificationOptions);
                }
            });
        }
    }

    // Функция добавления сообщения в интерфейс
    function addMessageToUI(data) {
        const messagesContainer = document.querySelector('.client-messages-items-container');
        if (!messagesContainer) {
            console.error('Контейнер сообщений не найден');
            return;
        }

        const now = new Date();
        const timeString = now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});

        const messageHTML = `
            <div class="client-message">
                <div class="client-message-header">
                    <span class="client-message-title">Рецепт подтвержден</span>
                    <span class="client-message-time">${timeString}</span>
                </div>
                <div class="client-message-content">
                    <p>"${data.recipeTitle}"</p>
                    <p>Автор: ${data.authorName}</p>
                </div>
            </div>
        `;

        messagesContainer.insertAdjacentHTML('afterbegin', messageHTML);
        document.querySelector('.client-messages-container').style.display = 'block';
    }

    // Обработчик закрытия уведомлений
    const closeButton = document.querySelector('.client-messages-close-button');
    if (closeButton) {
        closeButton.addEventListener('click', () => {
            document.querySelector('.client-messages-container').style.display = 'none';
        });
    }
});