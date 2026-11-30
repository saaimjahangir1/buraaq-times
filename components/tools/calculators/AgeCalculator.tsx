"use client";

import { useEffect, useState } from "react";
import { Answer, Bench, DateInput, Field, Figures, Waiting, fmt } from "./kit";

type Ymd = { y: number; m: number; d: number };

function parse(v: string): Ymd | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  if (!m) return null;
  return { y: +m[1], m: +m[2], d: +m[3] };
}
const utc = (a: Ymd) => Date.UTC(a.y, a.m - 1, a.d);
const daysIn = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate(); // m is 1-12
const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const DAY = 86_400_000;
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function todayIso(): string {
  const t = new Date();
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
}

/** Birthday in a given year; 29 February falls on the 28th in other years. */
function birthdayIn(b: Ymd, y: number): Ymd {
  return b.m === 2 && b.d === 29 && !isLeap(y) ? { y, m: 2, d: 28 } : { y, m: b.m, d: b.d };
}

export function ageBetween(b: Ymd, on: Ymd) {
  let years = on.y - b.y;
  let months = on.m - b.m;
  let days = on.d - b.d;
  if (days < 0) {
    months -= 1;
    const pm = on.m === 1 ? 12 : on.m - 1;
    const py = on.m === 1 ? on.y - 1 : on.y;
    days += daysIn(py, pm);
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  return { years, months, days };
}

export default function AgeCalculator() {
  const [birth, setBirth] = useState("");
  const [on, setOn] = useState("");
  useEffect(() => setOn(todayIso()), []);

  const b = parse(birth);
  const d = parse(on);
  let readout: React.ReactNode = <Waiting>Pick your date of birth to see your exact age.</Waiting>;

  if (b && d) {
    if (utc(b) > utc(d)) {
      readout = <Waiting>The date of birth is after the &ldquo;age on&rdquo; date. Check both dates.</Waiting>;
    } else {
      const { years, months, days } = ageBetween(b, d);
      const totalDays = Math.round((utc(d) - utc(b)) / DAY);
      let next = birthdayIn(b, d.y);
      if (utc(next) < utc(d)) next = birthdayIn(b, d.y + 1);
      const until = Math.round((utc(next) - utc(d)) / DAY);
      const weekday = WEEKDAYS[new Date(utc(next)).getUTCDay()];
      const turning = next.y - b.y;
      const parts = [
        `${years} ${years === 1 ? "year" : "years"}`,
        `${months} ${months === 1 ? "month" : "months"}`,
        `${days} ${days === 1 ? "day" : "days"}`,
      ];
      readout = (
        <>
          <Answer label="Age" value={`${years}`} note={parts.join(", ")} />
          <Figures
            rows={[
              ["In months", fmt(years * 12 + months)],
              ["In weeks", `${fmt(Math.floor(totalDays / 7))} and ${totalDays % 7} days`],
              ["In days", fmt(totalDays)],
              [
                "Next birthday",
                until === 0 ? "Today. Happy birthday!" : `In ${fmt(until)} ${until === 1 ? "day" : "days"}`,
              ],
              ["Falls on", `${weekday}, ${next.d} ${MONTHS[next.m - 1]} ${next.y} (turning ${turning})`],
            ]}
          />
        </>
      );
    }
  }

  return (
    <Bench readout={readout}>
      <Field label="Date of birth" htmlFor="age-birth">
        <DateInput id="age-birth" value={birth} onChange={setBirth} />
      </Field>
      <Field label="Age on" htmlFor="age-on" hint="Today by default. Change it to find your age on another date, such as an admission or job deadline.">
        <DateInput id="age-on" value={on} onChange={setOn} />
      </Field>
    </Bench>
  );
}
