
const API_URL = "/api/schedule";

const region = document.getElementById("region");
const queue = document.getElementById("queue");
const schedule = document.getElementById("schedule");
const dayButtons = document.querySelectorAll(".day-button");

let selectedDay = "today";

function showMessage(title, message, status = "Очікування") {
    schedule.replaceChildren();

    const icon = document.createElement("div");
    icon.className = "schedule-icon";
    icon.textContent = "⚡";

    const heading = document.createElement("h3");
    heading.textContent = title;

    const description = document.createElement("p");
    description.textContent = message;

    const badge = document.createElement("span");
    badge.className = "status";
    badge.textContent = status;

    schedule.append(icon, heading, description, badge);
}

function showSchedule(data) {
    schedule.replaceChildren();

    const icon = document.createElement("div");
    icon.className = "schedule-icon";
    icon.textContent = "⚡";

    const heading = document.createElement("h3");
    heading.textContent = `${data.region} область · ${data.queue}`;

    const description = document.createElement("p");
    description.textContent =
        "Джерело повернуло відповідь. Формат графіка ще потрібно налаштувати.";

    const badge = document.createElement("span");
    badge.className = "status";
    badge.textContent = "Отримано відповідь API";

    schedule.append(icon, heading, description, badge);

    if (data.officialUrl) {
        const link = document.createElement("a");

        link.href = data.officialUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Перевірити офіційний графік";

        link.style.display = "block";
        link.style.marginTop = "18px";
        link.style.color = "#36e68b";

        schedule.appendChild(link);
    }
}

async function updateSchedule() {
    const selectedRegion = region.value;
    const selectedQueue = queue.value;

    if (!selectedRegion || !selectedQueue) {
        showMessage(
            "Мій графік",
            "Оберіть область та чергу, щоб перевірити інформацію.",
            "Очікуємо вибір"
        );
        return;
    }

    showMessage(
        "Завантажуємо графік...",
        "Звертаємося до джерела даних.",
        "Завантаження"
    );

    try {
        const params = new URLSearchParams({
            region: selectedRegion,
            queue: selectedQueue,
            day: selectedDay
        });

        const response = await fetch(
            `${API_URL}?${params.toString()}`
        );

        const responseText = await response.text();

        let data;

        try {
            data = JSON.parse(responseText);
        } catch {
            throw new Error(
                `Сервер повернув не JSON (HTTP ${response.status}). Перевірте Vercel Runtime Logs.`
            );
        }

        if (!response.ok) {
            throw new Error(
                data.message || `Помилка сервера: ${response.status}`
            );
        }

        if (data.status === "not_configured") {
            showMessage(
                "Область ще не підключена",
                data.message,
                "Немає джерела"
            );
            return;
        }

        if (data.status === "unavailable") {
            showMessage(
                "Немає актуальних даних",
                data.message,
                "Джерело недоступне"
            );
            return;
        }

        if (data.status === "received") {
            showSchedule(data);
            return;
        }

        showMessage(
            "Невідома відповідь сервера",
            "Не вдалося розпізнати отримані дані.",
            "Потрібна перевірка"
        );

    } catch (error) {
        showMessage(
            "Помилка отримання графіка",
            error.message || "Спробуйте пізніше.",
            "Помилка"
        );
    }
}

region.addEventListener("change", updateSchedule);
queue.addEventListener("change", updateSchedule);

dayButtons.forEach(button => {
    button.addEventListener("click", () => {
        selectedDay = button.dataset.day;

        dayButtons.forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        updateSchedule();
    });
});

showMessage(
    "Ласкаво просимо до ZenvPower!",
    "Оберіть область і чергу для перевірки графіка.",
    "Готовий до роботи"
);
