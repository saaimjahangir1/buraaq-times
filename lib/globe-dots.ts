// Land as evenly spaced dots on a sphere, for components/DottedGlobe.tsx.
// One row per ring of latitude, from 84°N down to 86°S in steps of 2°, each
// holding runs of land dots ("12+3" = dots 12 to 15). Rings hold fewer dots
// towards the poles, so the spacing stays the same everywhere.
// Land shapes: Natural Earth (public domain).

const STEP = 2;
const RUNS =
  "|6+4|7+6 17|6 9 11+4 20 28|8 15+4 34+1 39|7+1 17+4 32 37+2|9+1 14+1 20+4 36 39+8 50+1|3+2 11+1 14 16+2 21+5 35 42+15|1+35 41+1 47|2+36 43+1|4+15 24+1 28+2 35 42+1 45+33|3+16 23+1 26 31 43+2 47+36|3+4 10+11 26+1 47+2 53+30 86|11+11 27+3 45 50+1 54+29 89|5 14+11 29+4 49 53+1 57+31 94+1|14+20 50 52 55+37 99|16+22 54+1 57+42 104 110|18+17 58+44|19+18 40+2 59+47|19+21 62+10 75+3 81+28|20+19 41 64+4 70+4 79+2 83+29|21+18 63+4 71 74+2 82+2 87+27|22+18 66+2 72 75 77 79+8 90+24 116+1 123|23+17 67+2 76 79 81+8 92+25 120+1|24+17 73+4 84 88+33 125 128+1|24+17 71+6 89+34 130|27+14 73+9 85+1 92+35 132|29+9 41+1 74+55|29 31+5 43 74+26 102+30|30 32+4 44 74+21 97+6 107+26|33+4 75+23 100+7 113+22 137|34+3 46 75+24 101+9 115+9 126+9|35+3 42+1 48+1 77+24 104+7 119+5 129+5 136|37+5 48 53 78+25 105+6 120+4 130+5 142|40 42+1 45 79+26 107+4 122+3 132 134+4 144|43+3 79+27 108+2 123+2 135+4 146|46 80+28 125+1 136 138+3 148+1|51+6 81+31 126 140|49+10 83+30 129 138 150+1|51+9 84+5 92+21 139 147 149|52+12 95+18 138+1 141 147+1|50+13 95+16 139+2 145+3|44 50+15 95+16 140+1 145+3|49+17 94+15 140+2 145+2 149 156 158|50+20 96+13 141+1 151 158+4|49+22 96+12 142 158+5 166|50+21 96+12 144+1 157 159 161|50+20 95+12 147 149 161+1|51+18 95+12 153|50+17 93+13 111 150+2 156|51+16 92+13 108+2 147+5 155+1|52+13 91+11 106+2 143+11 169|52+13 91+9 106+1 141+12|51+12 90+9 103+2 136+16 160|50+10 89+8 102+1 134+16|49+9 87+7 132+17|48+9 87+6 130+17|47+8 85+5 128+15|46+8 85+3 126+4 133+8|44+7 82+2 122+1 130+6|44+5 130+3|42+5 126+2 140|41+3 136|40+2 121 131|1 39+1 125|36+2 120|36+1|34+1|33+1 37|31+1||||28|26|23 47|21 42+4 49+11|18+1 33 36+5 43+14|12 17+1 27+27|7 11+4 23+24|4+9 19+22|2+8 13 15+19|3+5 10+1 14+15|2+5 9+14|1+17|";

/** A place as a point on a sphere of radius 1: x towards 0°, z towards 90°E, y up. */
export function onSphere(lat: number, lon: number): [number, number, number] {
  const a = (lat * Math.PI) / 180;
  const o = (lon * Math.PI) / 180;
  return [Math.cos(a) * Math.cos(o), Math.sin(a), Math.cos(a) * Math.sin(o)];
}

/** Every land dot as x, y, z on that sphere. */
export function globeDots(): Float32Array {
  const out: number[] = [];
  RUNS.split("|").forEach((row, r) => {
    if (!row) return;
    const lat = 84 - r * STEP;
    const count = Math.max(1, Math.round((360 * Math.cos((lat * Math.PI) / 180)) / STEP));
    const shift = 0.25 + (r % 2) * 0.5;
    for (const run of row.split(" ")) {
      const [start, more] = run.split("+").map(Number);
      for (let i = start; i <= start + (more || 0); i++) out.push(...onSphere(lat, -180 + ((i + shift) * 360) / count));
    }
  });
  return Float32Array.from(out);
}
