
const API_BASE = "https://svitlopulse.andrewboyko.name/api/v1";

const OPERATORS = {
    "Полтавська": {
        id: "poltavaoblenergo",
        officialUrl: "https://www.poe.pl.ua/disconnection/hrafik-pohodynnoho-vidkliuchennia-elektroenerhii/"
    }
};

const VALID_QUEUES = [
    "1.1", "1.2",
    "2.1", "2.2",
    "3.1", "3.2",
    "4.1", "4.2",
    "5.1", "5.2",
    "6.1", "6.2"
];

export default async function handler(req, res) {
    if (req.method !== "GET") {
        return res.status(405).json({
            status: "error",
            message: "Метод не підтримується."
        });
    }

    const { region, queue, day } = req.query;

    if (!region || !queue || !day) {
        return res.status(400).json({
            status: "error",
            message: "Вкажіть область, чергу та день."
        });
    }

    if (!VALID_QUEUES.includes(queue)) {
        return res.status(400).json({
            status: "error",
            message: "Неправильно вказана черга."
        });
    }

    if (!["today", "tomorrow"].includes(day)) {
        return res.status(400).json({
            status: "error",
            message: "Неправильно вказаний день."
        });
    }

    const operator = OPERATORS[region];

    if (!operator) {
        return res.status(200).json({
            status: "not_configured",
            region,
            queue,
            intervals: [],
            message: "Джерело цієї області ще не підключене."
        });
    }

    try {
        const url =
            `${API_BASE}/groups/${operator.id}/${queue}`;

        const response = await fetch(url, {
            headers: {
                "Accept": "application/json"
            },
            signal: AbortSignal.timeout(10000)
        });

        if (!response.ok) {
            throw new Error("Джерело графіків недоступне.");
        }

        const providerData = await response.json();

        return res.status(200).json({
            status: "received",
            region,
            queue,
            day,
            source: "SvitloPulse",
            officialUrl: operator.officialUrl,
            providerData,
            message: "Дані отримано. Потрібно обробити графік."
        });

    } catch (error) {
        return res.status(502).json({
            status: "unavailable",
            region,
            queue,
            intervals: [],
            officialUrl: operator.officialUrl,
            message: "Не вдалося отримати дані. Перевірте офіційне джерело."
        });
    }
}
