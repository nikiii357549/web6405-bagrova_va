const DATA_URL = 'http://127.0.0.1:3000/deaths';

async function loadDeaths() {
    const tbody = document.getElementById('deathsTableBody');
    const errorDiv = document.getElementById('error-message');
    if (!tbody) return;

    errorDiv.textContent = '';

    try {
        const response = await fetch(DATA_URL);

        if (!response.ok) {
            throw new Error(`Ошибка HTTP: ${response.status}`);
        }

        const data = await response.json();
        const deaths = data.deaths;

        tbody.innerHTML = '';

        deaths.forEach(item => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="table__cell">${item.series}</td>
                <td class="table__cell">${item.cause}</td>
                <td class="table__cell">${item.resurrection}</td>
            `;
            tbody.appendChild(tr);
        });

    } catch (error) {
        console.error('Ошибка загрузки смертей:', error);
        tbody.innerHTML = '';
        errorDiv.textContent = `Не удалось загрузить данные: ${error.message}`;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    loadDeaths();
    setInterval(loadDeaths, 300000);

});