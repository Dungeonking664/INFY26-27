# Lösung SA-01 — Blockchain als Datenbank

Antworten zu [`SA-01-blockchain-als-datenbank/aufgabe.md`](SA-01-blockchain-als-datenbank/aufgabe.md)
und zum Abschnitt „Jetzt du!" der Lesson.

## Beispiel 1 — Eine Kette Block für Block prüfen

### a) Defekter Block und Prüfregel

**Block 3** ist defekt. Sein `prev_hash` (`0001b6…`) ist identisch mit dem Hash
von **Block 1**, obwohl der unmittelbare Vorgänger **Block 2** (`0006a0…`) ist.
Man sieht das ohne Kryptografie, weil nur ein Zeichenvergleich nötig ist:
`prev_hash` muss exakt dem `hash` des Vorgängerblocks entsprechen.

**Prüfregel in einem Satz:** Der `prev_hash` eines Blocks muss gleich dem
`hash` des unmittelbar vorangehenden Blocks sein; jede Abweichung bricht die
Kette an dieser Stelle.

### b) Korrektur von `prev_hash` in Block 3

Korrigiert man `prev_hash` in Block 3 auf den Hash von Block 2, ändern sich
zwei weitere Felder dieses Blocks: **`nonce`** und **`hash`**. Denn `prev_hash`
geht in den Block-Header ein, aus dem `blockHash` berechnet wird; der
gespeicherte Hash passt dann nicht mehr, und es muss eine neue `nonce` gefunden
werden, damit der Hash wieder mit den vereinbarten Nullen beginnt (Proof of
Work). `merkle_root` bleibt unverändert, weil die Transaktionen unangetastet
sind.

Daraus folgt, dass **Block 2** nicht mehr passt: Wäre ein Block 4 vorhanden,
dessen `prev_hash` auf den alten Hash von Block 3 zeigte, würde die Prüfung
scheitern — genau wie in der Demo, wo die Reparatur von Block 1 den Verweis
von Block 2 bricht. Die Abhängigkeitskette:

```
Block 1.hash ──► Block 2.prev_hash ──► Block 2.hash ──► Block 3.prev_hash ──► Block 3.hash
   (alt)                                                   (korrigiert)        (neu berechnet)
```

Pfeile zeigen den Datenfluss: Jeder Block trägt den Hash seines Vorgängers
weiter, ändert sich ein Glied, müssen alle folgenden neu gerechnet werden.

### c) Warum ein `UPDATE` nie lokal bleibt

In einer relationalen Tabelle ändert ein `UPDATE` genau eine Zeile. In der
Kette steht jeder Block-Hash in Abhängigkeit von `prev_hash`, `merkle_root`
und `nonce`; ändert man einen Betrag in `tx`, ändert sich der
Transaktions-Hash, damit die Merkle-Wurzel und damit der Block-Hash. Dieser
Hash ist wiederum der `prev_hash` des nächsten Blocks, dessen Hash sich ebenfalls
ändert — und so fort bis zum Ende der Kette. Deshalb ist ein `UPDATE` auf
`betrag` nie eine lokale Angelegenheit: Er zwingt zum Neuminten des
betroffenen Blocks und aller Folgeblöcke, und gegen die längere Kette der
ehrlichen Teilnehmer ist das nur mit Mehrheit der Rechenleistung durchsetzbar.

## Beispiel 2 — Selbsttest (WÜ-Format)

**Richtige Antworten: A und C** (Musterlösung aus `aufgabe.md`).

- **A richtig:** Die Kette wächst durch neue Blöcke; es gibt kein legitimes
  `UPDATE`/`DELETE`, nur Anhängen.
- **B falsch:** Im Hash stehen keine Beträge, sondern eine Prüfsumme über den
  Block-Header.
- **C richtig:** Die Wurzel wird aus allen Transaktions-Hashes gebildet; ein
  geänderter Betrag ändert sein Blatt und damit die Wurzel.
- **D falsch:** Der Folgeblock verweist auf den alten Hash; wer einen Block
  ändert, muss ihn und alle folgenden neu minen.

## Beispiel 3 — Blockchain oder relationale Datenbank?

### a) Entscheidung

**Sportverein (4.000 Mitglieder, ein Büro, eine Steuerberaterin): relationale
Datenbank.**

- Schreibrechte: nur wenige, vertrauenswürdige Personen (Büro, Steuerberaterin)
  — zentrale Kontrolle reicht.
- Löschpflicht: personenbezogene Daten (Bankverbindungen) müssen löschbar sein
  (DSGVO); eine append-only Kette kann nicht löschen.
- Weitere Kriterien: moderate Datenmenge, keine Konfliktparteien, keine
  dezentrale Prüfung nötig. Blockchain wäre hier Overkill und rechtlich
  problematisch.

**Logistikverband (40 Speditionen, die einander nicht trauen): Blockchain
(permissioned Ledger).**

- Konfliktparteien: niemand vertraut dem anderen; dezentrale Prüfung ohne
  Treuhänder nötig.
- Provenienz/Auditierbarkeit: lückenloser Nachweis der Kühlkette für alle
  Teilnehmer.
- Integrität: nachträgliche Änderungen sind nachweisbar.
- Schreibrechte verteilt über die 40 Speditionen; Löschpflicht nicht relevant
  (Messdaten nicht personenbezogen).

### b) Temperaturmessungen on-chain

**Kernproblem (Stichwort: Herkunft der Daten / Oracle-Problem):** Die Kette
kann nur prüfen, was in ihr steht — nicht, ob der Sensor wirklich richtig
gemessen hat. „On-chain" macht die Daten nicht automatisch wahr.

**Alternative:** Rohdaten und Signaturen der Sensoren off-chain speichern, nur
ihre Hashes (bzw. eine Merkle-Wurzel) on-chain verankern, ergänzt durch
Signaturen mehrerer unabhängiger Sensoren/Oracles. Die Unveränderlichkeit der
Kette wird für den Nachweis genutzt, ohne die Datenmenge und Kosten on-chain
zu sprengen.

### c) Sechs Bestätigungen vs. 51 %

Bei **30 %** Rechenleistung müsste der Angreifer nicht nur den Block mit der
Transaktion neu minen, sondern auch alle sechs folgenden Blöcke — und dabei
die ehrliche Kette überholen, die in der Zwischenzeit weiter wächst. Die
Wahrscheinlichkeit, dass er das schafft, sinkt exponentiell mit jeder weiteren
Bestätigung; nach sechs Blöcken gilt die Transaktion als praktisch
unumkehrbar.

Bei **51 %** ändert sich die Bedingung: Der Angreifer minet schneller als der
gesamte ehrliche Rest zusammen und kann beliebig weit zurückrollen (Reorg /
Double Spending). Finalität bricht zusammen; die Kette ist dann nicht mehr
sicher.

## Jetzt du! (Abschnitt 10 der Lesson)

### 1) Vorhersage: Felder bei Änderung des zweiten Betrags (5 → 6) in Block 1

- **Ändern sich:** `tx.betrag` (Zeile `block_idx=1, position=1`), `block.merkle_root`,
  `block.nonce`, `block.hash` (neu gemint).
- **Ändern sich nicht:** `block.idx`, `block.zeit`, `block.prev_hash`, `tx.von`,
  `tx.an`, `tx.position`.

### 2) Rechnung (erwartete Versuche = 16^d)

- Schwierigkeit 5: 16⁵ = **1.048.576** Versuche.
- Schwierigkeit 7: 16⁷ = **268.435.456** Versuche.

### 3) Ausführen

`deno task demo` (Ausgabe):

```text
1) Drei Blöcke anlegen (Schwierigkeit 3 → 3 Hex-Nullen)

  Block 0: nonce= 2737 hash=0007bd81a634…  (1 Tx)
  Block 1: nonce= 1262 hash=000be1181966…  (2 Tx)
  Block 2: nonce= 2046 hash=0005069a80f7…  (3 Tx)

2) Prüfung der unveränderten Kette
   ok=true · Blöcke=3 · Fehler=0

3) Angriff: Betrag in Block 1 von 30 auf 9999 ändern
   ok=false
   · Block 1: merkle_root passt nicht zu den Transaktionen

4) Reparaturversuch: Block 1 neu minen (Angreifer mit Rechenleistung)
   Block 1 neu: nonce=1596 hash=000be3a08ef3…
   ok=false
   · Block 2: prev_hash verweist nicht auf Block 1

5) Fazit: Reparatur kostet Block 1 UND alle Folgeblöcke.
   Genau das ist der Preis, den ein Angreifer zahlen muss.
```

`deno task test` (Ausgabe):

```text
running 10 tests from ./chain_test.ts
SHA-256 liefert den bekannten Testwert für 'abc' ... ok
Merkle-Wurzel: leer, ein Blatt, drei Blätter (letztes doppelt) ... ok
Merkle-Wurzel ändert sich, sobald ein Betrag sich ändert ... ok
Mining findet eine nonce, deren Hash mit Nullen beginnt ... ok
Anhängen verkettet die Blöcke über prev_hash ... ok
Transaktionen eines Blocks kommen in Einfüge-Reihenfolge zurück ... ok
Unveränderte Kette besteht die Prüfung ... ok
Ein geänderter Betrag fällt an der Merkle-Wurzel auf ... ok
Neu geminter Manipulations-Block bricht den Verweis des Folgeblocks ... ok
Nakamoto-Regel: die längere Kette gewinnt, bei Gleichstand die erste ... ok

ok | 10 passed | 0 failed
```

Der Test, der der Rechnung aus Punkt 2 entspricht, ist
„Mining findet eine nonce, deren Hash mit Nullen beginnt" (Mining mit
Schwierigkeit 3 → 3 führende Hex-Nullen, d. h. 16³ = 4096 erwartete
Versuche). Die Werte 16⁵ und 16⁷ sind die direkte Fortsetzung derselben
Formel 16^d.

## Erweiterung: `ketteReparieren()` (README-Hinweis)

In `chain.ts` ergänzt: `ketteReparieren(db, abIndex, schwierigkeit)` mint den
manipulierten Block und alle Folgeblöcke neu (inkl. `prev_hash`, `merkle_root`,
`nonce`, `hash`) und gibt die Dauer in ms zurück. Timing bei Schwierigkeit 4
(3 Blöcke, Reparatur ab Block 1), drei Läufe:

```text
Reparatur (Block 1 + Folgeblöcke) bei Schwierigkeit 4: 147 ms
Reparatur (Block 1 + Folgeblöcke) bei Schwierigkeit 4: 634 ms
Reparatur (Block 1 + Folgeblöcke) bei Schwierigkeit 4: 131 ms
```

Nach der Reparatur meldet `kettePruefen()` wieder `ok=true`. Die Streuung
ergibt sich aus der Zufälligkeit des Mining (Nonce-Suche).
