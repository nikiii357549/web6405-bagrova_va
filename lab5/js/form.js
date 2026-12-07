class ContactFormData {
    constructor({ name, email, topic, message, agree }) {
        this.name = name;
        this.email = email;
        this.topic = topic;
        this.message = message;
        this.agree = agree;
        this.createdAt = new Date().toLocaleString('ru-RU');
    }

    print() {
        console.log('%c===== ДАННЫЕ ФОРМЫ =====', 'color:#00ff41;font-weight:bold;');
        console.log(`Имя:        ${this.name}`);
        console.log(`Email:      ${this.email}`);
        console.log(`Тема:       ${this.topic}`);
        console.log(`Сообщение:  ${this.message || '(пусто)'}`);
        console.log(`Согласие:   ${this.agree ? 'да' : 'нет'}`);
        console.log(`Отправлено: ${this.createdAt}`);
        console.log('%c=========================', 'color:#00ff41;font-weight:bold;');
    }
}

function startMatrixRain(canvasElement) {
    const ctx = canvasElement.getContext('2d');
    let width, height, columns, drops;
    const chars = '01';
    const fontSize = 14;
    let intervalId;

    function resize() {
        width = canvasElement.width = canvasElement.offsetWidth;
        height = canvasElement.height = canvasElement.offsetHeight;
        columns = Math.floor(width / fontSize);
        drops = new Array(columns).fill(1);
    }

    function draw() {
        ctx.fillStyle = 'rgba(0, 17, 0, 0.1)';
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = '#00ff41';
        ctx.font = fontSize + 'px monospace';

        for (let i = 0; i < drops.length; i++) {
            const text = chars[Math.floor(Math.random() * chars.length)];
            ctx.fillText(text, i * fontSize, drops[i] * fontSize);
            if (drops[i] * fontSize > height && Math.random() > 0.975) drops[i] = 0;
            drops[i]++;
        }
    }

    resize();
    intervalId = setInterval(draw, 50);

    return () => {
        clearInterval(intervalId);
    };
}

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('contactForm');
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const errorName = document.getElementById('error-name');
    const errorEmail = document.getElementById('error-email');
    const submitBtn = form.querySelector('button[type="submit"]');

    nameInput.addEventListener('input', () => {
        if (nameInput.value.trim().length < 2) {
            errorName.textContent = 'Имя должно содержать минимум 2 символа';
            nameInput.classList.add('form__input--invalid');
        } else {
            errorName.textContent = '';
            nameInput.classList.remove('form__input--invalid');
        }
    });

    emailInput.addEventListener('input', () => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailInput.value)) {
            errorEmail.textContent = 'Введите корректный email';
            emailInput.classList.add('form__input--invalid');
        } else {
            errorEmail.textContent = '';
            emailInput.classList.remove('form__input--invalid');
        }
    });

    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        if (nameInput.value.trim().length < 2 || !emailInput.value.includes('@')) {
            alert('Исправьте ошибки в форме!');
            return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = 'Отправка...';

        const data = new ContactFormData({
            name:    form.name.value.trim(),
            email:   form.email.value.trim(),
            topic:   form.topic.value,
            message: form.message.value.trim(),
            agree:   form.agree.checked
        });

        data.print();

        try {
            const response = await fetch('http://127.0.0.1:3000/messages', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json;charset=utf-8' },
                body: JSON.stringify(data)
            });

            if (!response.ok) throw new Error('Ошибка сервера');

            const modal = document.getElementById('matrixModal');
            const modalInfo = document.getElementById('matrixInfo');
            const canvas = document.getElementById('matrixCanvas');

            modalInfo.innerHTML = `
                <h3 class="matrix-modal__title">ДАННЫЕ В МАТРИЦЕ</h3>
                <p><strong>Имя:</strong> ${data.name}</p>
                <p><strong>Email:</strong> ${data.email}</p>
                <p><strong>Тема:</strong> ${data.topic}</p>
                <p><strong>Сообщение:</strong> ${data.message || '(пусто)'}</p>
            `;

            let stopRain = startMatrixRain(canvas);
            modal.classList.add('matrix-modal--active');

            document.getElementById('matrixClose').onclick = () => {
                modal.classList.remove('matrix-modal--active');
                stopRain();
            };

            form.reset();
            errorName.textContent = '';
            errorEmail.textContent = '';
            nameInput.classList.remove('form__input--invalid');
            emailInput.classList.remove('form__input--invalid');

        } catch (error) {
            console.error('Ошибка отправки:', error);
            alert('Не удалось отправить данные. Убедитесь, что mock-json-server запущен!');
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Отправить данные на сервер';
        }
    });
});