/**
 * Horario de atención: calcula si el local está abierto según la hora de Argentina.
 */
(function (CB) {
  "use strict";

  const TIME_ZONE = "America/Argentina/Buenos_Aires";
  const DAYS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const pad = n => String(n).padStart(2, "0");

  /** Devuelve día de la semana (0 = domingo) y minutos desde medianoche en Argentina */
  function argentinaClock(date = new Date()) {
    try {
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: TIME_ZONE, weekday: "short", hour: "numeric", minute: "numeric", hour12: false
      }).formatToParts(date);
      const get = type => parts.find(p => p.type === type).value;
      return { day: DAYS[get("weekday")], minutes: (Number(get("hour")) % 24) * 60 + Number(get("minute")) };
    } catch (e) {
      return { day: date.getDay(), minutes: date.getHours() * 60 + date.getMinutes() };
    }
  }

  const DAY_NAMES = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

  /** Turnos de un día: hours puede ser una lista (igual todos los días) o {default, 0: [...], …} */
  function shiftsFor(hours, day) {
    const list = Array.isArray(hours) ? hours : (hours[day] || hours.default || []);
    return list.map(([h1, m1, h2, m2]) => ({ from: h1 * 60 + m1, to: h2 * 60 + m2 }));
  }

  /**
   * @param {{day:number, minutes:number}} clock
   * @param {Array|object} hours  Turnos [hDesde, mDesde, hHasta, mHasta], comunes o por día
   * @param {number[]} openDays  Días abiertos (por defecto lunes a sábado)
   * @returns {{open:boolean, label:string}}
   */
  function getStatus(clock, hours, openDays = [1, 2, 3, 4, 5, 6]) {
    const isOpenDay = openDays.includes(clock.day);
    const today = shiftsFor(hours, clock.day);
    const current = isOpenDay && today.find(s => clock.minutes >= s.from && clock.minutes < s.to);
    if (current) {
      const closesIn = current.to - clock.minutes;
      return { open: true, label: closesIn <= 30 ? `Abierto · cierra en ${closesIn} min` : "Abierto ahora" };
    }
    const fmt = s => `${Math.floor(s.from / 60)}:${pad(s.from % 60)}`;
    const nextToday = isOpenDay && today.find(s => clock.minutes < s.from);
    if (nextToday) return { open: false, label: `Cerrado · abre ${fmt(nextToday)}` };
    for (let k = 1; k <= 7; k++) {
      const day = (clock.day + k) % 7;
      const first = openDays.includes(day) && shiftsFor(hours, day)[0];
      if (first) return { open: false, label: `Cerrado · abre ${k === 1 ? "mañana" : "el " + DAY_NAMES[day]} ${fmt(first)}` };
    }
    return { open: false, label: "Cerrado" };
  }

  CB.schedule = Object.freeze({ argentinaClock, getStatus });
})(window.CoffeeBreak = window.CoffeeBreak || {});
