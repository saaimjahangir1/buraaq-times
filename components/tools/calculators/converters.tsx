"use client";

import { useState } from "react";
import UnitConverter, { scale, type Unit } from "./UnitConverter";
import { Segmented } from "./kit";

// Base units: metre, gram, byte. Temperature converts through Celsius.

const LENGTH: Unit[] = [
  scale("mm", "Millimetres", "mm", 0.001),
  scale("cm", "Centimetres", "cm", 0.01),
  scale("m", "Metres", "m", 1),
  scale("km", "Kilometres", "km", 1000),
  scale("in", "Inches", "in", 0.0254),
  scale("ft", "Feet", "ft", 0.3048),
  scale("yd", "Yards (gaz)", "yd", 0.9144),
  scale("mi", "Miles", "mi", 1609.344),
  scale("nmi", "Nautical miles", "nmi", 1852),
];

// 1 tola = 11.6638038 g; 1 tola = 12 masha; 1 masha = 8 ratti;
// 1 seer = 80 tola; 1 maund (mann) = 40 seer.
const TOLA = 11.6638038;
const WEIGHT: Unit[] = [
  scale("mg", "Milligrams", "mg", 0.001),
  scale("g", "Grams", "g", 1),
  scale("kg", "Kilograms", "kg", 1000),
  scale("t", "Tonnes", "t", 1_000_000),
  scale("oz", "Ounces", "oz", 28.349523125),
  scale("lb", "Pounds", "lb", 453.59237),
  scale("tola", "Tola", "tola", TOLA),
  scale("masha", "Masha", "masha", TOLA / 12),
  scale("ratti", "Ratti", "ratti", TOLA / 96),
  scale("seer", "Seer", "seer", TOLA * 80),
  scale("maund", "Maund (mann)", "maund", TOLA * 80 * 40),
];

const TEMPERATURE: Unit[] = [
  { id: "c", label: "Celsius", short: "°C", toBase: (v) => v, fromBase: (v) => v },
  { id: "f", label: "Fahrenheit", short: "°F", toBase: (v) => ((v - 32) * 5) / 9, fromBase: (v) => (v * 9) / 5 + 32 },
  { id: "k", label: "Kelvin", short: "K", toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15 },
];

function dataUnits(step: 1000 | 1024): Unit[] {
  const names: [string, string][] = [
    ["kb", "Kilobytes"],
    ["mb", "Megabytes"],
    ["gb", "Gigabytes"],
    ["tb", "Terabytes"],
    ["pb", "Petabytes"],
  ];
  return [
    scale("bit", "Bits", "bits", 1 / 8),
    scale("b", "Bytes", "B", 1),
    ...names.map(([id, label], i) => scale(id, label, id.toUpperCase(), step ** (i + 1))),
  ];
}

export function LengthConverter() {
  return <UnitConverter units={LENGTH} from="ft" to="m" placeholder="e.g. 5.5" />;
}

export function WeightConverter() {
  return <UnitConverter units={WEIGHT} from="tola" to="g" placeholder="e.g. 2" />;
}

export function TemperatureConverter() {
  return <UnitConverter units={TEMPERATURE} from="c" to="f" placeholder="e.g. 37" allowNegative minBase={-273.15} minMessage="That's below absolute zero (−273.15 °C or 0 K), the coldest anything can be." />;
}

export function DataStorageConverter() {
  const [step, setStep] = useState<"1000" | "1024">("1024");
  return (
    <UnitConverter
      key={step}
      units={dataUnits(step === "1024" ? 1024 : 1000)}
      from="gb"
      to="mb"
      placeholder="e.g. 64"
      extra={
        <div className="space-y-2">
          <Segmented
            label="Size of a kilobyte"
            value={step}
            onChange={setStep}
            options={[
              { value: "1024", label: "1 KB = 1024 bytes" },
              { value: "1000", label: "1 KB = 1000 bytes" },
            ]}
          />
          <p className="text-xs leading-relaxed text-ink/50 dark:text-white/45">
            Windows and phones count 1024 bytes to a kilobyte; makers of hard drives and USBs count 1000. That&apos;s why a 64 GB USB shows about 59.6 GB on your computer.
          </p>
        </div>
      }
    />
  );
}
