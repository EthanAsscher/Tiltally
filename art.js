// Original SVG object illustrations for Tiltally.
// No external assets, embedded fonts, or image requests.
const INK = '#173335';
const drawings = {
  water: `
    <path d="M39 17v8l-8 10v28a7 7 0 0 0 7 7h20a7 7 0 0 0 7-7V35l-8-10v-8" fill="#d9f3f1"/>
    <path d="M32 43c12-7 21 6 32-1v20a6 6 0 0 1-6 7H38a6 6 0 0 1-6-7Z" fill="#8dd4dc" stroke="none"/>
    <rect x="38" y="10" width="20" height="9" rx="3" fill="#60bcae"/>
    <path d="M42 13h12M39 27h18M37 37v25" stroke="#fff" stroke-width="3"/>
    <rect x="30" y="43" width="36" height="17" rx="2" fill="#fbfefb"/>
    <path d="M48 47c-2 3-5 5-5 7a5 5 0 0 0 10 0c0-2-3-4-5-7Z" fill="#8dd4dc" stroke-width="1.8"/>
    <path d="M40 65h16" opacity=".35"/>
  `,
  watermelon: `
    <ellipse cx="43" cy="39" rx="29" ry="27" fill="#a7cf87"/>
    <path d="M38 13C20 27 22 52 38 65M50 13c17 16 18 36 2 51M27 18c-9 16-8 28-1 39M58 19c7 10 9 21 5 30" fill="none" stroke="#5e9c68" stroke-width="5"/>
    <path d="M14 42c13 18 35 26 59 15" stroke="#c7e49c" stroke-width="3" opacity=".8"/>
    <path d="M48 69 55 27 86 52c-7 13-21 20-38 17Z" fill="#9acb83"/>
    <path d="m53 62 5-29 22 20c-7 7-15 10-27 9Z" fill="#f49786" stroke-width="1.7"/>
    <path d="m61 45 1 3m8 4 2 2m-11 1v3" stroke-width="3.2"/>
    <path d="M29 22c-3 2-5 5-6 8" stroke="#e4edbe" stroke-width="3.5"/>
  `,
  laptop: `
    <rect x="18" y="12" width="60" height="46" rx="5" fill="#b8c4d7"/>
    <rect x="24" y="18" width="48" height="33" rx="2" fill="#d7eee8"/>
    <path d="M24 25h48" stroke="#88b7af" stroke-width="1.5"/>
    <circle cx="29" cy="22" r="1" fill="#eb957e" stroke="none"/>
    <circle cx="33" cy="22" r="1" fill="#e3c86a" stroke="none"/>
    <path d="m32 43 9-8 8 5 13-10" stroke="#699e99" stroke-width="3"/>
    <path d="M18 58h60l8 8a3 3 0 0 1-3 4H13a3 3 0 0 1-3-4Z" fill="#d3d8e3"/>
    <path d="M38 59h20l3 6H35Z" fill="#b8c4d7" stroke-width="1.5"/>
    <path d="M16 67h64" opacity=".3" stroke-width="1.5"/>
  `,
  console: `
    <rect x="10" y="20" width="76" height="43" rx="10" fill="#c4d0d1"/>
    <path d="M23 20h50v43H23Z" fill="#3b555b"/>
    <rect x="29" y="26" width="38" height="31" rx="2" fill="#d1e9d0" stroke-width="1.8"/>
    <path d="m29 48 11-10 10 9 10-7 7 7v10H29Z" fill="#8ab7a1" stroke="none"/>
    <circle cx="55" cy="34" r="4" fill="#f4d784" stroke="none"/>
    <path d="M22 20h1v43h-1a12 12 0 0 1-12-12V32a12 12 0 0 1 12-12Z" fill="#8dcfd7"/>
    <path d="M73 20h1a12 12 0 0 1 12 12v19a12 12 0 0 1-12 12h-1Z" fill="#ef9b88"/>
    <circle cx="17" cy="33" r="3" fill="#355a5c" stroke-width="1.4"/>
    <path d="M14 48h6m-3-3v6" stroke-width="2"/>
    <circle cx="79" cy="48" r="3" fill="#355a5c" stroke-width="1.4"/>
    <path d="M79 30v1m0 7v1m-4-4h1m6 0h1" stroke-width="2.6"/>
  `,
  brick: `
    <path d="m12 33 47-15 26 13-47 17Z" fill="#eab09c"/>
    <path d="m12 33 26 15v23L12 55Z" fill="#d28f7e"/>
    <path d="m38 48 47-17v23L38 71Z" fill="#e29c85"/>
    <path d="m21 31 9-3 6 3-9 4Zm16-5 9-3 6 3-9 4Zm16-5 8-2 7 3-9 3Z" fill="#af6b5b" stroke-width="1.5"/>
    <path d="m45 53 31-11M45 59l12-4" stroke="#f7c2aa" stroke-width="2.4"/>
    <path d="m18 43 12 7v10" stroke="#b8796a" stroke-width="2"/>
  `,
  pan: `
    <path d="m60 39 24-19a4 4 0 0 1 6 6L65 46Z" fill="#c98c72"/>
    <path d="m77 28 7-5" stroke="#e8b49b" stroke-width="2"/>
    <ellipse cx="37" cy="47" rx="29" ry="20" fill="#6d858b"/>
    <ellipse cx="37" cy="42" rx="29" ry="19" fill="#c1d0d0"/>
    <ellipse cx="37" cy="42" rx="23" ry="13" fill="#425e65"/>
    <path d="M21 36c7-5 19-6 28-1" stroke="#94afb1" stroke-width="2.5"/>
    <path d="M13 54c4 5 10 8 17 9" stroke="#94afb1" stroke-width="2"/>
    <circle cx="58" cy="37" r="1.4" fill="#e7f2ef" stroke="none"/>
  `,
  pineapple: `
    <path d="m45 28-9-17 12 5 7-11 1 14 13-5-9 16" fill="#89b987"/>
    <path d="m48 27-3-14m9 13 4-8" stroke="#527f65" stroke-width="2"/>
    <rect x="28" y="25" width="40" height="45" rx="19" fill="#f0ce75"/>
    <path d="m32 35 28 28m-28-15 20 20m-11-40 23 23M64 35 36 63m28-15L44 68m11-40L32 51" stroke="#bf964e" stroke-width="1.8"/>
    <path d="M34 36c1-4 3-6 6-7" stroke="#fff0b6" stroke-width="3"/>
    <path d="M34 63c8 6 21 5 28-2" stroke="#ddaf58" stroke-width="2"/>
  `,
  book: `
    <path d="M22 16h46a5 5 0 0 1 5 5v47H27a7 7 0 0 1-7-7V23a7 7 0 0 1 2-7Z" fill="#b6a9d5"/>
    <path d="M28 16v43M28 59h45v10H28a5 5 0 0 1 0-10Z" fill="#fbf6e4"/>
    <path d="M28 64h39" stroke="#c7c4b0" stroke-width="1.5"/>
    <path d="M20 61V23a7 7 0 0 1 7-7" fill="none"/>
    <rect x="36" y="25" width="28" height="24" rx="2" fill="#ddd2e8" stroke-width="1.5"/>
    <path d="M42 32h16M42 38h12" stroke="#85739c" stroke-width="2"/>
    <path d="M54 59v12l5-3 5 3V59" fill="#eaa58a" stroke-width="1.5"/>
  `,
  headphones: `
    <path d="M20 45v-9a28 28 0 0 1 56 0v9" stroke="#173335" stroke-width="12"/>
    <path d="M20 43v-7a28 28 0 0 1 56 0v7" stroke="#b7abd8" stroke-width="7"/>
    <path d="M26 27c7-13 30-17 42-1" stroke="#e5ddf0" stroke-width="2.5"/>
    <rect x="14" y="40" width="17" height="28" rx="7" fill="#b7abd8"/>
    <rect x="65" y="40" width="17" height="28" rx="7" fill="#b7abd8"/>
    <rect x="27" y="43" width="8" height="23" rx="4" fill="#71848c"/>
    <rect x="61" y="43" width="8" height="23" rx="4" fill="#71848c"/>
    <path d="M19 47v10m58-10v10" stroke="#e5ddf0" stroke-width="2.5"/>
  `,
  sneaker: `
    <path d="M13 37c8 3 13 3 19-6l8-7c7 12 15 15 27 20l13 6c5 2 7 5 7 10v6H11c-2-11-1-21 2-29Z" fill="#f1eee3"/>
    <path d="M12 39c8 4 13 4 20-4l10 18H12Z" fill="#9fc7b4"/>
    <path d="m40 25 7 10-13 5-4-5Z" fill="#ebb19b"/>
    <path d="m41 37 10 1m-5 4 11 1m-6 4 11 1" stroke-width="2.2"/>
    <path d="M11 58c23 4 52 3 76 0v8H11Z" fill="#fffdf4"/>
    <path d="M15 62h58" stroke="#bac4ba" stroke-width="1.5"/>
    <path d="m52 52 14-4 10 6" stroke="#b3c2b7" stroke-width="2"/>
  `,
  camera: `
    <path d="m29 24 5-10h20l6 10" fill="#889e9f"/>
    <rect x="11" y="23" width="75" height="43" rx="7" fill="#b7c8c3"/>
    <path d="M11 35h75v23a8 8 0 0 1-8 8H19a8 8 0 0 1-8-8Z" fill="#6c8886"/>
    <circle cx="49" cy="44" r="19" fill="#e4e8dc"/>
    <circle cx="49" cy="44" r="13" fill="#7296a3"/>
    <circle cx="49" cy="44" r="8" fill="#345963" stroke-width="1.5"/>
    <circle cx="45" cy="40" r="3" fill="#d8edf0" stroke="none"/>
    <rect x="68" y="28" width="11" height="7" rx="2" fill="#fff0ba" stroke-width="1.5"/>
    <path d="M18 19h10v4H18Z" fill="#edac91"/>
    <path d="M17 43v15" stroke="#a0b6a9" stroke-width="3"/>
  `,
  plant: `
    <path d="M48 49V23m0 17L32 29m16 3 13-14" stroke="#547f63" stroke-width="3"/>
    <path d="M47 31C32 32 25 24 27 12c14 0 22 6 20 19Z" fill="#9ac68b"/>
    <path d="M49 25C48 12 55 5 67 6c1 12-5 19-18 19Z" fill="#75ab85"/>
    <path d="M49 42c3-13 13-19 25-15-3 12-12 18-25 15Z" fill="#add195"/>
    <path d="M45 43c-12 3-21-1-24-12 12-5 21 0 24 12Z" fill="#75ab85"/>
    <path d="m33 18 10 9m13-7 5-8m-2 26 8-5" stroke="#d7e9b6" stroke-width="2"/>
    <path d="m30 49 5 21h26l5-21Z" fill="#e2a188"/>
    <rect x="27" y="45" width="42" height="9" rx="3" fill="#edb49a"/>
    <path d="m39 59 2 7" stroke="#f5d3b8" stroke-width="3"/>
  `,
  kettle: `
    <path d="M64 28h11c15 0 14 28 0 29H63" fill="none" stroke-width="8"/>
    <path d="M64 28h11c15 0 14 28 0 29H63" fill="none" stroke="#c6b7db" stroke-width="3.5"/>
    <path d="m29 28-15-3 5 18 10 8" fill="#d5c8e5"/>
    <path d="M34 21h24c5 9 10 22 10 38a9 9 0 0 1-9 9H32a9 9 0 0 1-9-9c1-17 6-28 11-38Z" fill="#d5c8e5"/>
    <rect x="32" y="16" width="29" height="8" rx="3" fill="#a99bbf"/>
    <path d="M41 16v-4a4 4 0 0 1 8 0v4" fill="#6c8585"/>
    <rect x="39" y="33" width="12" height="24" rx="5" fill="#edf3e9" stroke-width="1.7"/>
    <path d="M40 47h10m-4-9h4m-4 5h4m-4 9h4" stroke="#92a5a1" stroke-width="1.5"/>
    <path d="M29 65h33" stroke="#b2a0c7" stroke-width="3"/>
  `,
  toaster: `
    <path d="M27 26V15c0-6 10-9 14-5 5-4 14-1 14 5v11" fill="#dfb678"/>
    <path d="M32 26V17c3-5 8-2 9-2 4-4 9-1 9 2v9" fill="#f7dba1" stroke-width="1.5"/>
    <rect x="16" y="26" width="65" height="40" rx="11" fill="#a8c9bd"/>
    <path d="M25 26h45" stroke="#4c7770" stroke-width="5"/>
    <path d="M61 28v36" stroke="#82aaa0" stroke-width="2"/>
    <path d="M73 36v17" stroke="#446961" stroke-width="3"/>
    <rect x="68" y="39" width="15" height="7" rx="3" fill="#e8b59b"/>
    <circle cx="72" cy="57" r="4" fill="#eef3d9" stroke-width="1.8"/>
    <path d="M25 66v4m46-4v4" stroke-width="4"/>
    <path d="M24 36v17" stroke="#d5e7cb" stroke-width="3"/>
  `,
  bowling: `
    <circle cx="48" cy="40" r="29" fill="#b7aad9"/>
    <path d="M22 46c11 19 35 24 52 5" stroke="#9587bb" stroke-width="4"/>
    <path d="M28 29c4-7 9-10 16-11" stroke="#e2d8ed" stroke-width="4"/>
    <ellipse cx="45" cy="30" rx="4" ry="5" fill="#4c4b69" stroke-width="1.7"/>
    <ellipse cx="57" cy="31" rx="4" ry="5" fill="#4c4b69" stroke-width="1.7"/>
    <ellipse cx="51" cy="44" rx="5" ry="6" fill="#4c4b69" stroke-width="1.7"/>
    <circle cx="28" cy="39" r="1.5" fill="#e2d8ed" stroke="none"/>
  `,
  backpack: `
    <path d="M31 32c-8 10-8 22-5 34m40-34c8 10 8 22 5 34" stroke="#85799b" stroke-width="6"/>
    <path d="M40 17v-6c0-7 16-7 16 0v6" fill="none" stroke-width="4"/>
    <path d="M28 29c0-18 40-18 40 0v34a7 7 0 0 1-7 7H35a7 7 0 0 1-7-7Z" fill="#b8abd5"/>
    <path d="M34 29c0-11 28-11 28 0" stroke="#e0d5ec" stroke-width="3"/>
    <path d="M28 36h40" stroke="#85799b" stroke-width="2"/>
    <rect x="34" y="43" width="28" height="21" rx="5" fill="#d2c5e5"/>
    <path d="M35 49h26m-5 0v5" stroke-width="1.7"/>
    <rect x="43" y="26" width="10" height="6" rx="1.5" fill="#edc18b" stroke-width="1.5"/>
  `,
  dumbbell: `
    <path d="m27 45 37-17 5 11-37 17Z" fill="#a8bec0"/>
    <path d="m38 42 18-8" stroke="#e2eeeb" stroke-width="2"/>
    <rect x="12" y="36" width="11" height="29" rx="3" transform="rotate(-25 17 50)" fill="#597a7d"/>
    <rect x="22" y="29" width="14" height="40" rx="4" transform="rotate(-25 29 49)" fill="#81a29d"/>
    <rect x="61" y="10" width="14" height="40" rx="4" transform="rotate(-25 68 30)" fill="#81a29d"/>
    <rect x="74" y="10" width="11" height="29" rx="3" transform="rotate(-25 79 24)" fill="#597a7d"/>
    <path d="m25 36 9 19m30-36 9 19" stroke="#b7cec0" stroke-width="2"/>
  `,
  milk: `
    <path d="M31 26 39 11h19l9 15v44H31Z" fill="#f5f3e7"/>
    <path d="m39 11 9 15h19l-9-15Z" fill="#a9ced8"/>
    <path d="M31 26h17v44H31Z" fill="#c3dce1"/>
    <path d="M48 26h19"/>
    <path d="M48 44c6-4 12 4 19 0v20H48Z" fill="#9fc8d4" stroke="none"/>
    <path d="M31 43c5-3 11 4 17 1v20H31Z" fill="#7bb1c0" stroke="none"/>
    <path d="M39 10h19v6H39Z" fill="#d8e7e5"/>
    <path d="M57 32c-2 3-5 6-5 8a5 5 0 0 0 10 0c0-2-3-5-5-8Z" fill="#fdfdf5" stroke-width="1.6"/>
    <path d="M35 31v7" stroke="#f5f8ed" stroke-width="2.5"/>
  `,
};

Object.assign(drawings, {
  apple: `
    <path d="M47 27c-5-14-24-16-30-2-9 22 4 45 20 43 6-3 13-3 20 0 17 2 30-22 20-43-7-14-24-11-30 2Z" fill="#ed9b84"/>
    <path d="M47 26c-1-9 0-14 5-20" stroke="#8b7957" stroke-width="4"/>
    <path d="M50 17c2-13 15-17 24-10-5 13-14 16-24 10Z" fill="#a8cc8d"/>
    <path d="M27 31c-4 6-5 12-2 19" stroke="#ffd3b5" stroke-width="4"/>
    <path d="M38 61c7 2 11 2 17 0" stroke="#d47967" stroke-width="2"/>
  `,
  bananas: `
    <path d="M29 18c-2 24 13 38 46 28-9 23-38 31-53 10-8-12-7-26 0-39Z" fill="#f3d17b"/>
    <path d="M41 13c-3 28 9 39 37 30-6 25-31 31-43 13-8-13-9-29-2-43Z" fill="#f7dc8e"/>
    <path d="M54 13c-5 24 4 33 27 29-2 17-20 24-32 9-7-10-10-23-3-39Z" fill="#fae6a2"/>
    <path d="m29 18 6-9 19 1 1 8" fill="#a6bd7c"/>
    <path d="M25 28c-1 20 12 34 29 32m-9-36c-1 15 5 23 16 25" stroke="#d8b257" stroke-width="2"/>
    <path d="m75 46 5-4m-5 12 3-3" stroke="#837355" stroke-width="3"/>
  `,
  oranges: `
    <path d="m37 17 6-9h12l6 9 15 27c8 18-7 29-28 29S12 62 20 44Z" fill="#f6dbac" opacity=".5"/>
    <circle cx="36" cy="43" r="15" fill="#efb276"/><circle cx="61" cy="43" r="15" fill="#eaa171"/>
    <circle cx="47" cy="58" r="16" fill="#f2bc7a"/>
    <path d="M31 34c3-2 6-2 8-1m18 1c3-1 6 0 8 2m-24 15c3-2 6-2 9 0" stroke="#ffe0a2" stroke-width="3"/>
    <path d="m25 30 43 33m-34-40 40 27m-54-6 36 27m17-40L30 64m31-42L22 50m54-5L44 72" stroke="#fff2cf" stroke-width="1.4" opacity=".8"/>
    <path d="m37 18 6-10h12l6 10M41 18h16" fill="none"/>
    <path d="m45 8-2-5m9 5 4-5" stroke-width="3"/>
  `,
  cereal: `
    <path d="m28 12 38-4 9 10v53l-40 4-7-8Z" fill="#e8b49a"/>
    <path d="m28 12 9 9 38-3m-38 3v54" fill="#f4cf8c"/>
    <path d="M37 21 28 12v55l9 8Z" fill="#d29a7e"/>
    <path d="m43 28 25-2" stroke="#fff2ce" stroke-width="5"/>
    <path d="M43 49h25c-2 12-7 15-13 15S45 60 43 49Z" fill="#d4e8dc"/>
    <ellipse cx="55" cy="49" rx="13" ry="5" fill="#f8ecd0"/>
    <path d="m48 46 3-3m4 4 3-4m3 4 3-2m-14 7 3 1" stroke="#b99359" stroke-width="3"/>
    <path d="m69 37-4 13" stroke="#7f9a95" stroke-width="3"/>
  `,
  rice: `
    <path d="M31 12h34l-3 11c7 12 11 23 10 41-1 7-47 7-48 0-1-18 3-29 10-41Z" fill="#d8e4c3"/>
    <path d="M31 12h34v9H31Z" fill="#9fbd90"/>
    <rect x="31" y="31" width="34" height="28" rx="6" fill="#fff3d5"/>
    <path d="m39 40 3-4m6 3 3-4m6 8 3-3m-21 10 3-4m6 7 3-4m7 5 3-4" stroke="#c1aa77" stroke-width="3.2"/>
    <path d="M32 65c11 3 21 3 32 0" stroke="#acc49e" stroke-width="2"/>
  `,
  flour: `
    <path d="m29 12 6 8-10 43c-2 10 48 10 46 0L61 20l6-8Z" fill="#efe4c8"/>
    <path d="M29 12h38v8H35Z" fill="#d9caa6"/>
    <rect x="32" y="28" width="32" height="31" rx="4" fill="#d2dce7"/>
    <path d="M47 53V33m0 7-7-5m7 11-7-5m7 0 7-5m-7 11 7-5" stroke="#819a9a" stroke-width="2.4"/>
    <path d="M32 64c10 3 22 3 32 0" stroke="#cdbd9a" stroke-width="2"/>
    <path d="m29 50 3-16" stroke="#fff8e5" stroke-width="3"/>
  `,
  juice: `
    <path d="M29 25 39 10h21l10 15v47H29Z" fill="#f0bd80"/>
    <path d="m39 10 9 15h22L60 10Z" fill="#f6d5a1"/>
    <path d="M29 25h19v47H29Z" fill="#df9e6d"/>
    <path d="M48 25v47"/>
    <circle cx="59" cy="49" r="10" fill="#ffe6b5" stroke-width="1.8"/>
    <path d="m59 39 0 20m-8-15 16 10m-16 0 16-10" stroke="#eca669" stroke-width="1.3"/>
    <path d="M58 37c-2-6 3-9 7-7-1 5-3 7-7 7Z" fill="#91b785" stroke-width="1.5"/>
    <path d="M39 10h21v6H39Z" fill="#e4ebd2"/>
    <path d="M34 33v9" stroke="#f7c996" stroke-width="3"/>
  `,
  bread: `
    <path d="M15 47c0-22 14-32 36-32 25 0 34 13 34 34v12c0 7-70 10-70 0Z" fill="#d7a774"/>
    <path d="M16 48c8-22 56-27 68-2v15c-10 6-58 8-68 0Z" fill="#f1d096"/>
    <path d="M23 43c6-10 17-17 30-18m-17 19c7-10 16-16 28-17m-14 19c7-9 14-12 22-11" stroke="#b88856" stroke-width="4"/>
    <path d="M22 54c17 4 39 3 56-1" stroke="#ffe6b1" stroke-width="3"/>
    <path d="M19 61c16 5 41 4 61-1" stroke="#c89a65" stroke-width="2"/>
  `,
  eggs: `
    <path d="m14 40 14-17h48l9 18-9 25H23Z" fill="#c4c0a8"/>
    <path d="m17 38 13-12h43l8 12" fill="#ddd9c0"/>
    <ellipse cx="32" cy="37" rx="9" ry="13" fill="#f7e6c6"/><ellipse cx="50" cy="36" rx="9" ry="13" fill="#ead4ad"/><ellipse cx="68" cy="37" rx="9" ry="13" fill="#f7e6c6"/>
    <ellipse cx="28" cy="49" rx="9" ry="13" fill="#f3dfb9"/><ellipse cx="47" cy="49" rx="9" ry="13" fill="#f9eacb"/><ellipse cx="66" cy="49" rx="9" ry="13" fill="#ecd4b0"/>
    <path d="m14 43 8 22h54l9-22-16 6-19-4-18 5Z" fill="#bfc9b1"/>
    <path d="M24 57h49" stroke="#e2e6c9" stroke-width="3"/>
  `,
  mug: `
    <path d="M63 28h8c17 0 17 26 0 26h-9" fill="none" stroke-width="8"/>
    <path d="M63 28h8c17 0 17 26 0 26h-9" fill="none" stroke="#eab09b" stroke-width="3.5"/>
    <path d="M20 22h45v32c0 18-45 18-45 0Z" fill="#eab09b"/>
    <ellipse cx="42.5" cy="22" rx="22.5" ry="6" fill="#f8dcc7"/>
    <ellipse cx="42.5" cy="22" rx="16" ry="3" fill="#ad8171" stroke-width="1.3"/>
    <path d="M28 34v16c0 5 2 8 5 9" stroke="#ffe1c9" stroke-width="4"/>
    <path d="M35 65h15" stroke="#c78e7d" stroke-width="2.5"/>
  `,
  teapot: `
    <path d="M64 28c27-9 27 29 5 30" stroke-width="9"/>
    <path d="M64 28c27-9 27 29 5 30" stroke="#b9aed5" stroke-width="4"/>
    <path d="m30 39-15-10-8-2c2 16 8 24 22 28" fill="#d4c8e3"/>
    <ellipse cx="48" cy="47" rx="28" ry="23" fill="#d4c8e3"/>
    <path d="M30 29c2-13 34-13 36 0Z" fill="#b4a5cd"/>
    <circle cx="48" cy="17" r="5" fill="#8daea4"/>
    <path d="M31 44c-2 9 3 16 10 18" stroke="#f0e7f4" stroke-width="3.5"/>
    <path d="M40 70h16" stroke-width="4"/>
  `,
  cuttingboard: `
    <path d="M40 8h16v17h15a6 6 0 0 1 6 6v35a6 6 0 0 1-6 6H25a6 6 0 0 1-6-6V31a6 6 0 0 1 6-6h15Z" fill="#d7b68a"/>
    <circle cx="48" cy="15" r="3" fill="#f1f6f4" stroke-width="1.6"/>
    <path d="M27 34h42v30H27Z" fill="none" stroke="#b49064" stroke-width="1.5"/>
    <path d="m33 40 21 18m-13-19 21 18m-28 2 25-18" stroke="#be9b70" stroke-width="1.5" opacity=".8"/>
    <path d="M24 34v28" stroke="#efd0a4" stroke-width="3"/>
  `,
  speaker: `
    <rect x="18" y="17" width="60" height="53" rx="15" fill="#a8c6bd"/>
    <path d="M29 17v53m38-53v53" stroke="#759f97" stroke-width="2"/>
    <circle cx="48" cy="42" r="17" fill="#577c79"/>
    <circle cx="48" cy="42" r="11" fill="#8eafa4" stroke-width="1.7"/>
    <circle cx="48" cy="42" r="4" fill="#c9dccc" stroke-width="1.5"/>
    <path d="M39 11h18" stroke-width="5"/>
    <path d="M24 29v25" stroke="#d4e6d9" stroke-width="2.5"/>
    <circle cx="43" cy="64" r="1.3" fill="#173335" stroke="none"/><circle cx="49" cy="64" r="1.3" fill="#173335" stroke="none"/>
  `,
  tablet: `
    <rect x="25" y="7" width="47" height="66" rx="7" fill="#b7c3d2"/>
    <rect x="30" y="14" width="37" height="48" rx="2" fill="#d4e5df"/>
    <path d="M30 46 42 34l12 11 13-10v27H30Z" fill="#8fb4a3" stroke="none"/>
    <circle cx="57" cy="25" r="6" fill="#f5d687" stroke="none"/>
    <path d="M33 18h20" stroke="#eff8ec" stroke-width="2.5"/>
    <circle cx="48.5" cy="67" r="2.5" fill="#e3e8e6" stroke-width="1.4"/>
    <circle cx="48" cy="10.5" r="1" fill="#173335" stroke="none"/>
  `,
  controller: `
    <path d="M32 23h32c11 0 17 10 20 28 3 18-9 25-19 10l-7-9H38l-7 9C21 76 9 69 12 51c3-18 9-28 20-28Z" fill="#cdc2e0"/>
    <path d="M39 23v-6h18v6" fill="#98aaa5"/>
    <path d="M22 37h15m-7.5-7.5v15" stroke-width="4"/>
    <circle cx="64" cy="34" r="3" fill="#edb59b" stroke-width="1.5"/><circle cx="73" cy="42" r="3" fill="#b4d4a1" stroke-width="1.5"/>
    <circle cx="39" cy="48" r="6" fill="#8e86a5"/><circle cx="57" cy="48" r="6" fill="#8e86a5"/>
    <path d="M47 32h5" stroke-width="2"/>
    <path d="M17 54c-1 7 1 10 5 10" stroke="#ece2f2" stroke-width="3"/>
  `,
  mouse: `
    <path d="M48 10c-18 0-25 14-25 32 0 21 10 30 25 30s25-9 25-30c0-18-7-32-25-32Z" fill="#bad3c7"/>
    <path d="M48 10v27m-24 3h48" stroke="#769c8c" stroke-width="2"/>
    <rect x="44" y="19" width="8" height="16" rx="4" fill="#e8e1c7" stroke-width="1.5"/>
    <path d="M33 21c-5 6-6 13-6 20" stroke="#e8f3e4" stroke-width="3"/>
    <path d="M32 58c3 5 8 7 14 7" stroke="#94b7a4" stroke-width="2"/>
  `,
  keyboard: `
    <path d="m14 25 68-3 8 34a5 5 0 0 1-5 6H11a5 5 0 0 1-5-6Z" fill="#c2cbd5"/>
    <path d="M12 54h72" stroke="#8c9da4" stroke-width="2"/>
    <path d="M17 30h59l4 18H13Z" fill="#e9ece4" stroke-width="1.5"/>
    <path d="M16 36h61M15 42h63m-54-12-1 18m10-18v18m10-18v18m10-18 1 18m9-18 2 18m9-18 3 18" stroke="#8b9da4" stroke-width="1.1"/>
    <path d="M32 46h25" stroke="#b5c3c7" stroke-width="4"/>
    <path d="m18 59 59-1" stroke="#e7eeeb" stroke-width="2"/>
  `,
  powerbank: `
    <path d="m29 13 35-5 8 9v50l-36 7-7-9Z" fill="#aabfc6"/>
    <path d="m29 13 8 9 35-5m-35 5v52" fill="#c7d9d8"/>
    <path d="m44 15 13-2m5-1 3-.5" stroke-width="3"/>
    <path d="m53 29-9 17h10l-4 14 15-21H54l4-10Z" fill="#f5d889" stroke-width="1.8"/>
    <path d="M42 28v10" stroke="#edf4e9" stroke-width="2.5"/>
  `,
  tennisball: `
    <rect x="30" y="8" width="36" height="65" rx="6" fill="#d9ebe0"/>
    <circle cx="48" cy="22" r="13" fill="#c4d98a"/><circle cx="48" cy="41" r="13" fill="#c4d98a"/><circle cx="48" cy="60" r="13" fill="#c4d98a"/>
    <path d="M39 12c10 5 10 15 0 20m19-20c-10 5-10 15 0 20M39 31c10 5 10 15 0 20m19-20c-10 5-10 15 0 20M39 50c10 5 10 15 0 20m19-20c-10 5-10 15 0 20" stroke="#f4f1ce" stroke-width="2"/>
    <rect x="29" y="6" width="38" height="7" rx="3" fill="#96b59e"/>
    <rect x="29" y="69" width="38" height="6" rx="2" fill="#96b59e"/>
    <path d="M34 16v49" stroke="#fff" stroke-width="2" opacity=".5"/>
  `,
  football: `
    <circle cx="48" cy="40" r="31" fill="#f2efe0"/>
    <path d="m48 26 13 9-5 15H40l-5-15Z" fill="#64847b"/>
    <path d="m48 10-9 7 9 9 10-9Zm30 19-9 2-8 4 7 11 11-6M65 66l-3-11-6-5-8 10 1 11M29 64l5-12 6-2-10-8-12 6M21 23l10 4 4 8-9 4-9-6" fill="#64847b"/>
    <path d="m39 17-8 10m27-10 11 14m-1 15-6 9m-14 5-14-8m-4-10-4-3" stroke="#9baea1" stroke-width="1.5"/>
    <path d="M25 25c4-6 8-8 12-9" stroke="#fff" stroke-width="3" opacity=".7"/>
  `,
  basketball: `
    <circle cx="48" cy="40" r="31" fill="#e6a176"/>
    <path d="M19 29c19 0 42 16 55 30M27 17c7 25 21 41 41 47M52 9c-18 20-24 40-16 60M78 33C57 28 36 39 25 61" stroke="#8e624d" stroke-width="2.5"/>
    <path d="M27 26c3-5 8-8 12-9" stroke="#f6c79d" stroke-width="3"/>
    <path d="M40 65c9 3 17 1 24-3" stroke="#c4875f" stroke-width="2.5"/>
  `,
  helmet: `
    <path d="M15 43c0-23 12-34 33-34 24 0 36 14 36 36l-15 8-11 11H25Z" fill="#a7cbbf"/>
    <path d="M15 43c18 8 42 7 69-3v10c-17 12-42 16-59 14Z" fill="#789e94"/>
    <path d="M28 22c3-3 6-5 10-6m7-1h9m9 3 6 5" stroke="#41675f" stroke-width="6"/>
    <path d="m31 58 11 15h15l10-20" fill="none" stroke-width="3"/>
    <rect x="43" y="68" width="12" height="7" rx="2" fill="#e6b094" stroke-width="1.5"/>
    <path d="M20 39c0-7 2-11 5-15" stroke="#d5e9d4" stroke-width="3"/>
  `,
  skate: `
    <path d="M25 12h28v24l22 12c6 3 8 6 8 12H19V25Z" fill="#d0c1e1"/>
    <path d="M25 12h28v10H22Z" fill="#a7c7b7"/>
    <path d="M19 52h60l4 8H19Z" fill="#f3e8d4"/>
    <path d="m43 28 10 1m-10 5 10 1m-8 5 11 1m-5 5 11 1" stroke-width="2"/>
    <path d="M25 62h48" stroke-width="5"/>
    <circle cx="29" cy="69" r="7" fill="#edb59a"/><circle cx="68" cy="69" r="7" fill="#edb59a"/>
    <circle cx="29" cy="69" r="2" fill="#819b92" stroke-width="1"/><circle cx="68" cy="69" r="2" fill="#819b92" stroke-width="1"/>
    <path d="M26 29v14" stroke="#eee1f1" stroke-width="3"/>
  `,
  skateboard: `
    <path d="M12 45c4 5 12 7 22 5l43-12c5-1 7-4 9-8" stroke-width="8"/>
    <path d="M12 42c4 5 12 7 22 5l43-12c5-1 7-4 9-8" stroke="#dfb98d" stroke-width="5"/>
    <path d="M14 38c3 6 9 9 19 6l42-12c6-2 8-6 8-9" stroke="#8eaaa4" stroke-width="7"/>
    <path d="m27 51 3 9m35-20 3 9" stroke-width="5"/>
    <circle cx="29" cy="63" r="7" fill="#d1bee0"/><circle cx="70" cy="51" r="7" fill="#d1bee0"/>
    <circle cx="29" cy="63" r="2" fill="#6d7f86" stroke-width="1"/><circle cx="70" cy="51" r="2" fill="#6d7f86" stroke-width="1"/>
    <path d="m36 35 18-5" stroke="#c2d3c5" stroke-width="2"/>
  `,
  hammer: `
    <path d="m43 31 12 4-14 36c-2 6-15 2-13-4Z" fill="#d6b07f"/>
    <path d="m38 50 10 3-7 18c-2 6-15 2-13-4Z" fill="#9ebdb0"/>
    <path d="m23 24 8-13 19 9 14-3 11 7-15 6-4 11-10-6-9-1Z" fill="#a8bdc2"/>
    <path d="m23 24-8-5 8-13 8 5Z" fill="#76959c"/>
    <path d="m45 25 9 4m-22-12 10 5" stroke="#dce9e2" stroke-width="2.5"/>
    <path d="m32 64 8 3" stroke="#d2dfc8" stroke-width="2"/>
  `,
  drill: `
    <path d="M20 17h41l10 11-8 17H40l-8-9H17V21Z" fill="#c4d58d"/>
    <path d="M38 40h18l-6 22H34Z" fill="#aabf80"/>
    <path d="M30 61h24l7 8v5H25v-8Z" fill="#6d8b83"/>
    <path d="M66 22h12v17H66Z" fill="#7f9a9f"/>
    <path d="M78 29h13" stroke-width="4"/>
    <path d="M22 24h18m-18 6h18" stroke="#859c65" stroke-width="2.5"/>
    <path d="M43 46h8v8h-10" fill="#e8b093" stroke-width="1.5"/>
    <path d="M30 67h21" stroke="#b6cdb9" stroke-width="2"/>
  `,
  paint: `
    <path d="M23 21h50v43c0 12-50 12-50 0Z" fill="#c7d5d4"/>
    <ellipse cx="48" cy="21" rx="25" ry="7" fill="#e4e8df"/>
    <ellipse cx="48" cy="21" rx="19" ry="3" fill="#a1b8b1" stroke-width="1.5"/>
    <path d="M24 34c-22 0-18 31 24 31s46-31 24-31" fill="none" stroke="#718c88" stroke-width="2.5"/>
    <path d="M27 38h42v22H27Z" fill="#b9aad5" stroke-width="1.5"/>
    <path d="M49 41c-3 4-7 8-7 11a7 7 0 0 0 14 0c0-3-4-7-7-11Z" fill="#f0e4e9" stroke-width="1.5"/>
    <path d="M29 29v6" stroke="#f1f6ed" stroke-width="3"/>
  `,
  wateringcan: `
    <path d="M25 32C13 7 61 1 66 30" fill="none" stroke-width="7"/>
    <path d="M25 32C13 7 61 1 66 30" fill="none" stroke="#e8b6a0" stroke-width="3"/>
    <path d="M26 31h35v33c0 10-35 10-35 0Z" fill="#aaccc0"/>
    <path d="m61 48 18-14 6 4-24 27Z" fill="#aaccc0"/>
    <path d="m77 28 14 7-6 8-14-8Z" fill="#7b9f94"/>
    <ellipse cx="44" cy="31" rx="18" ry="5" fill="#7b9f94"/>
    <path d="M33 40v19" stroke="#dcebdd" stroke-width="3"/>
    <path d="m81 31 4 2m-6 2 4 2" stroke="#dcebdd" stroke-width="1.5"/>
  `,
  vase: `
    <path d="M35 9h26v11c0 11 15 22 15 35 0 22-56 22-56 0 0-13 15-24 15-35Z" fill="#c5b7da"/>
    <ellipse cx="48" cy="9" rx="13" ry="4" fill="#e1d4e8"/>
    <path d="M25 43c13 8 32 8 46 0m-49 13c16 8 36 8 52 0" stroke="#f3e8ed" stroke-width="5"/>
    <path d="M40 20c-1 8-8 16-11 23" stroke="#ece2f0" stroke-width="3"/>
    <path d="M33 69h30" stroke="#a393bc" stroke-width="3"/>
  `,
  candle: `
    <path d="M26 27h44v35c0 13-44 13-44 0Z" fill="#e6d8be"/>
    <path d="M26 44h44v18c0 13-44 13-44 0Z" fill="#c1d2bd"/>
    <ellipse cx="48" cy="27" rx="22" ry="6" fill="#fff1d7"/>
    <path d="M48 28v-7" stroke-width="2"/>
    <path d="M48 21c-11-4-4-14 0-20 4 8 11 16 0 20Z" fill="#edb878" stroke-width="1.8"/>
    <path d="M48 18c-4-2-2-6 0-9 2 4 4 7 0 9Z" fill="#fff0af" stroke="none"/>
    <rect x="35" y="46" width="26" height="15" rx="3" fill="#f5f0dd" stroke-width="1.3"/>
    <path d="M41 52h14m-11 4h8" stroke="#a9b49b" stroke-width="1.5"/>
    <path d="M31 34v24" stroke="#fff7e6" stroke-width="2.5"/>
  `,
  alarmclock: `
    <path d="m29 61-6 11m44-11 6 11" stroke-width="5"/>
    <circle cx="48" cy="42" r="26" fill="#a9c8bd"/>
    <circle cx="48" cy="42" r="20" fill="#f9f3df" stroke-width="1.5"/>
    <path d="M48 28v14l10 6M48 23v4m19 15h-4M48 61v-4M29 42h4" stroke-width="2"/>
    <circle cx="48" cy="42" r="2.5" fill="#173335"/>
    <path d="M18 22c0-12 15-17 24-9l-9 12Z" fill="#eab39b"/>
    <path d="M54 13c9-8 24-3 24 9l-15 3Z" fill="#eab39b"/>
    <path d="M42 9h12" stroke-width="3"/>
  `,
  umbrella: `
    <path d="M48 7v52c0 17 18 17 18 4" fill="none" stroke-width="4"/>
    <path d="M9 39c3-18 19-29 39-29s36 11 39 29c-9-5-16-5-25 0-9-5-19-5-28 0-9-5-16-5-25 0Z" fill="#c0b0d9"/>
    <path d="M48 10c-8 4-12 13-14 29m14-29c8 4 12 13 14 29" stroke="#8a7ca4" stroke-width="2"/>
    <path d="M22 29c4-7 10-11 15-13" stroke="#e5d8ef" stroke-width="3"/>
    <path d="M48 59v7c0 10 18 10 18-3" stroke="#c69a76" stroke-width="3"/>
  `,
  boots: `
    <path d="M20 14h24v29l14 7c5 3 7 7 7 13H14V25Z" fill="#a4bca6"/>
    <path d="M15 56h47l3 8H13Z" fill="#7f9386"/>
    <path d="M48 21h24v28l11 5c4 2 6 7 6 14H42V34Z" fill="#d1b18a"/>
    <path d="M42 61h44l3 7H41Z" fill="#907f69"/>
    <path d="m32 25 12 1m-12 6 12 1m-12 6 12 1m16-3 12 1m-12 6 12 1m-12 6 13 1" stroke="#f5e9ce" stroke-width="2"/>
    <path d="M20 14h24v7H18Zm28 7h24v7H46Z" fill="#729588"/>
    <path d="M18 64v4m12-4v4m17 0v4m13-4v4m14-4v4m12-4v4" stroke-width="3"/>
  `,
  teddy: `
    <circle cx="30" cy="17" r="10" fill="#caa47d"/><circle cx="66" cy="17" r="10" fill="#caa47d"/>
    <ellipse cx="48" cy="52" rx="21" ry="23" fill="#dab894"/>
    <ellipse cx="22" cy="48" rx="9" ry="15" transform="rotate(23 22 48)" fill="#caa47d"/>
    <ellipse cx="74" cy="48" rx="9" ry="15" transform="rotate(-23 74 48)" fill="#caa47d"/>
    <circle cx="48" cy="27" r="22" fill="#dab894"/>
    <ellipse cx="48" cy="35" rx="12" ry="9" fill="#f0d8b7" stroke-width="1.5"/>
    <circle cx="39" cy="25" r="2" fill="#173335" stroke="none"/><circle cx="57" cy="25" r="2" fill="#173335" stroke="none"/>
    <path d="m44 31 4 4 4-4Zm4 4v5m0 0-4 2m4-2 4 2" fill="#70624f" stroke-width="1.4"/>
    <ellipse cx="33" cy="68" rx="12" ry="8" fill="#caa47d"/><ellipse cx="63" cy="68" rx="12" ry="8" fill="#caa47d"/>
    <path d="m37 47 11 5 11-5v13l-11-5-11 5Z" fill="#b2cdb8" stroke-width="1.5"/>
  `,
  ukulele: `
    <path d="m58 29 10-20 8 4-11 20" fill="#b68b61"/>
    <path d="m67 10 4-7 10 5-4 8Z" fill="#8b7861"/>
    <path d="M58 28c-9-7-20-1-20 8-22-2-30 22-13 33s35-1 29-19c12-3 14-17 4-22Z" fill="#ddbd8a"/>
    <circle cx="46" cy="43" r="7" fill="#667b70" stroke-width="1.8"/>
    <path d="m30 59 10 6" stroke="#8c6f50" stroke-width="5"/>
    <path d="m35 61 38-49m-35 50 37-49" stroke="#f3e8ca" stroke-width="1"/>
    <path d="m65 7-3-2m6 11 3 2m6-14 3 2m-6 13 3 2" stroke-width="2"/>
    <path d="M24 47c-6 8-2 16 5 20" stroke="#f7ddad" stroke-width="3"/>
  `,
  binoculars: `
    <path d="m23 22 21 5-4 37H12Z" fill="#84a69a"/>
    <path d="m52 27 21-5 12 42H56Z" fill="#84a69a"/>
    <path d="M41 33h15v18H41Z" fill="#b2c7b8"/>
    <rect x="23" y="14" width="17" height="11" rx="3" fill="#5c7e76"/><rect x="56" y="14" width="17" height="11" rx="3" fill="#5c7e76"/>
    <ellipse cx="26" cy="63" rx="15" ry="10" fill="#3f6263"/><ellipse cx="70" cy="63" rx="15" ry="10" fill="#3f6263"/>
    <ellipse cx="26" cy="63" rx="10" ry="6" fill="#9bc6ca" stroke-width="1.5"/><ellipse cx="70" cy="63" rx="10" ry="6" fill="#9bc6ca" stroke-width="1.5"/>
    <path d="m20 60 5-2m39 2 5-2" stroke="#e4f2e5" stroke-width="2"/>
    <path d="M47 35v12" stroke="#6e9282" stroke-width="4"/>
  `,
});

const fallback = `
  <rect x="23" y="18" width="50" height="48" rx="12" fill="#bed7c8"/>
  <path d="M39 32a9 9 0 0 1 18 0c0 7-9 7-9 14" stroke-width="3"/>
  <circle cx="48" cy="55" r="2" fill="${INK}" stroke="none"/>
`;

/** Return a self-contained illustration; class names are escaped defensively. */
export function objectArt(name, className = '') {
  const extras = String(className).replace(/[^a-zA-Z0-9_\- ]/g, '').split(/\s+/).filter(Boolean);
  const safeClass = [...new Set(['object-art', ...extras])].join(' ');
  const art = Object.prototype.hasOwnProperty.call(drawings, name) ? drawings[name] : fallback;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 80" width="96" height="80" class="${safeClass}" aria-hidden="true" focusable="false"><ellipse cx="48" cy="73" rx="29" ry="3" fill="${INK}" opacity=".08"/><g fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${art}</g></svg>`;
}

export const OBJECT_ART_NAMES = Object.freeze(Object.keys(drawings));
