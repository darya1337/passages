function initTouchEvents() {
    // Улучшенная обработка меню для касаний
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => {
        item.addEventListener('touchstart', function() {
            this.style.backgroundColor = 'var(--secondary-color)';
        });
        
        item.addEventListener('touchend', function() {
            this.style.backgroundColor = '';
        });
    });

    // Предотвращение масштабирования при двойном тапе
    let lastTouchEnd = 0;
    document.addEventListener('touchend', function (event) {
        const now = (new Date()).getTime();
        if (now - lastTouchEnd <= 300) {
            event.preventDefault();
        }
        lastTouchEnd = now;
    }, false);

    // Улучшение работы форм на мобильных
    const inputs = document.querySelectorAll('input, textarea');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            // Плавная прокрутка к полю ввода на мобильных
            setTimeout(() => {
                this.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 300);
        });
    });
}

// Определение типа устройства
function getDeviceType() {
    const ua = navigator.userAgent;
    if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) {
        return "tablet";
    }
    if (/Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/.test(ua)) {
        return "mobile";
    }
    return "desktop";
}

// Оптимизация для разных устройств
function optimizeForDevice() {
    const deviceType = getDeviceType();
    
    switch(deviceType) {
        case 'mobile':
            // Оптимизации для мобильных
            document.body.classList.add('mobile-device');
            break;
        case 'tablet':
            // Оптимизации для планшетов
            document.body.classList.add('tablet-device');
            break;
        default:
            document.body.classList.add('desktop-device');
    }
    
    console.log(`Устройство: ${deviceType}`);
}

// Инициализация при загрузке
document.addEventListener('DOMContentLoaded', function() {
    optimizeForDevice();
    initTouchEvents();
    
    // Добавляем класс загрузки для плавного появления
    document.body.classList.add('loaded');
});
const TELEGRAM_CONFIG = {
    botToken: '8197241077:AAFoOJcnT9op_Z5d0Km-DcfwRKcZxWJp07Q',
    chatId: 'YOUR_CHAT_ID' 
};

const mobileMenu = document.getElementById('mobile-menu');
const navMenu = document.getElementById('nav-menu');
const commentForm = document.getElementById('commentForm');
const submitBtn = document.getElementById('submitBtn');
const btnText = submitBtn.querySelector('.btn-text');
const loadingSpinner = submitBtn.querySelector('.loading-spinner');
const formMessage = document.getElementById('formMessage');

mobileMenu.addEventListener('click', function() {
    this.classList.toggle('active');
    navMenu.classList.toggle('active');
});

const menuItems = document.querySelectorAll('.menu-item');
menuItems.forEach(item => {
    item.addEventListener('click', function() {
        mobileMenu.classList.remove('active');
        navMenu.classList.remove('active');
    });
});

document.addEventListener('click', function(event) {
    const isClickInsideNav = navMenu.contains(event.target) || mobileMenu.contains(event.target);
    if (!isClickInsideNav && navMenu.classList.contains('active')) {
        mobileMenu.classList.remove('active');
        navMenu.classList.remove('active');
    }
});

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

commentForm.addEventListener('submit', async function(e) {
    e.preventDefault();

    btnText.style.display = 'none';
    loadingSpinner.style.display = 'block';
    submitBtn.disabled = true;
    formMessage.style.display = 'none';

    const formData = {
        name: document.getElementById('name').value.trim(),
        age: document.getElementById('age').value,
        email: document.getElementById('email').value.trim(),
        message: document.getElementById('message').value.trim(),
        newsletter: document.querySelector('input[name="newsletter"]').checked,
        timestamp: new Date().toLocaleString('ru-RU')
    };

    if (!formData.name || !formData.email || !formData.message) {
        showMessage('❌ Пожалуйста, заполните все обязательные поля', 'error');
        resetButtonState();
        return;
    }

    try {
        const telegramMessage = `
📝 Новый комментарий с сайта "Мир походов"

👤 Имя: ${formData.name}
🎂 Возраст: ${formData.age || 'не указан'}
📧 Email: ${formData.email}
📋 Сообщение: ${formData.message}
📰 Рассылка: ${formData.newsletter ? 'Да' : 'Нет'}
⏰ Время отправки: ${formData.timestamp}
        `.trim();

        const response = await sendToTelegram(telegramMessage);
        
        if (response.ok) {
            showMessage('✅ Сообщение успешно отправлено в Telegram!', 'success');
            commentForm.reset();
        } else {
            const errorData = await response.json();
            throw new Error(errorData.description || 'Ошибка отправки в Telegram');
        }
    } catch (error) {
        console.error('Ошибка:', error);
        showMessage('❌ Ошибка отправки: ' + error.message, 'error');
    } finally {
        resetButtonState();
    }
});

async function sendToTelegram(message) {
    const url = `https://api.telegram.org/bot${TELEGRAM_CONFIG.botToken}/sendMessage`;
    
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            chat_id: TELEGRAM_CONFIG.chatId,
            text: message,
            parse_mode: 'HTML'
        })
    });
    
    return response;
}

function showMessage(text, type) {
    formMessage.textContent = text;
    formMessage.className = 'form-message ' + type;
    formMessage.style.display = 'block';

    setTimeout(() => {
        formMessage.style.display = 'none';
    }, 5000);
}

function resetButtonState() {
    btnText.style.display = 'block';
    loadingSpinner.style.display = 'none';
    submitBtn.disabled = false;
}

async function getChatId() {
    try {
        const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_CONFIG.botToken}/getUpdates`);
        const data = await response.json();
        
        if (data.ok && data.result.length > 0) {
            const chatId = data.result[0].message.chat.id;
            console.log('Ваш Chat ID:', chatId);
            return chatId;
        } else {
            console.log('Напишите сообщение вашему боту @Kirara1357_bot и попробуйте снова');
            return null;
        }
    } catch (error) {
        console.error('Ошибка получения Chat ID:', error);
        return null;
    }
}

document.addEventListener('DOMContentLoaded', async function() {
    console.log('Бот настроен: @Kirara1357_bot');
    console.log('Токен бота: 8197241077:AAFoOJcnT9op_Z5d0Km-DcfwRKcZxWJp07Q');
    
    if (TELEGRAM_CONFIG.chatId === 'YOUR_CHAT_ID') {
        console.log('⏳ Попытка автоматического определения Chat ID...');
        
        const chatId = await getChatId();
        if (chatId) {
            TELEGRAM_CONFIG.chatId = chatId;
            console.log('✅ Chat ID автоматически определен:', chatId);
        } 
    } else {
        console.log('✅ Бот полностью настроен!');
    }
});

// Функция для ручного получения Chat ID (вызовите в консоли браузера)
window.getMyChatId = function() {
    return getChatId();
};