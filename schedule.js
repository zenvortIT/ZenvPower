
const API_BASE = "https://svitlopulse.andrewboyko.name/api/v1";

const OPERATORS = {
  "Полтавська": {
    id: "poltavaoblenergo",
    officialUrl:
      "https://www.poe.pl.ua/disconnection/hrafik-pohodynnoho-vidkliuchennia-elektroenerhii/"
  }
};

const VALID_QUEUES = [
  "1.1", "1.2", "2.1", "2.2",
  "3.1", "3.2", "4.1", "4.2",
  "5.1", "5.2", "6.1", "6.2"
];

export async function GET(request) {
  const { searchParams } = new URL(request.url);

  const region = searchParams.get("region");
  const queue = searchParams.get("queue");
  const day = searchParams.get("day");

  if (!region || !queue || !day) {
    return Response.json({
      status: "error",
      message: "Вкажіть область, чергу та день."
    }, { status: 400 });
  }

  if (!VALID_QUEUES.includes(queue)) {
    return Response.json({
      status: "error",
      message: "Неправильно вказана черга."
    }, { status: 400 });
  }

  if (!["today", "tomorrow"].includes(day)) {
    return Response.json({
      status: "error",
      message: "Неправильно вказаний день."
    }, { status: 400 });
  }

  const operator = OPERATORS[region];

  if (!operator) {
    return Response.json({
      status: "not_configured",
      region,
      queue,
      intervals: [],
      message: "Джерело цієї області ще не підключене."
    });
  }

  try {
    const url = `${API_BASE}/groups/${operator.id}/${queue}`;

    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) {
      throw new Error("Джерело графіків недоступне.");
    }

    const providerData = await response.json();

    return Response.json({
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
    return Response.json({
      status: "unavailable",
      region,
      queue,
      intervals: [],
      officialUrl: operator.officialUrl,
      message: "Не вдалося отримати дані. Перевірте офіційне джерело."
    }, { status: 502 });
  }
}
