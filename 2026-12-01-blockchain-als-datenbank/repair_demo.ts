// repair_demo.ts — ketteReparieren(): manipulierten Block + alle Folgeblöcke
// neu minen, bei Schwierigkeit 4. Misst die Dauer.
import {
  blockAnhaengen,
  ketteLesen,
  ketteOeffnen,
  kettePruefen,
  ketteReparieren,
  transaktionAendern,
} from "./chain.ts";

const db = ketteOeffnen();
blockAnhaengen(db, [{ von: "bank", an: "anna", betrag: 100 }], 4);
blockAnhaengen(db, [{ von: "anna", an: "bert", betrag: 30 }, { von: "bert", an: "clara", betrag: 5 }], 4);
blockAnhaengen(db, [{ von: "clara", an: "dora", betrag: 2 }, { von: "dora", an: "anna", betrag: 1 }, { von: "anna", an: "clara", betrag: 4 }], 4);

console.log("Vor Angriff:", kettePruefen(db).ok);
transaktionAendern(db, 1, 0, 9999);
console.log("Nach Angriff:", kettePruefen(db).ok, kettePruefen(db).fehler);

const ms = ketteReparieren(db, 1, 4);
console.log(`Reparatur (Block 1 + Folgeblöcke) bei Schwierigkeit 4: ${ms} ms`);
console.log("Nach Reparatur:", kettePruefen(db).ok, kettePruefen(db).fehler);
console.log("Neue Kette:");
for (const b of ketteLesen(db)) console.log(`  Block ${b.index}: nonce=${b.nonce} hash=${b.hash.slice(0, 12)}…`);
