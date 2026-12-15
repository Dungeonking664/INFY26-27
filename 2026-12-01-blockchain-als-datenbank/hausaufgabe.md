# 2026-12-01 blockchains

## HÜ (Hausaufgabe)

### Aufgabe: Blockchain reparieren und erweitern

Die Lesson verweist für **Beispiel 1–3** auf `aufgabe.md` im Lesson-Ordner. Wer die Kette erweitern will, baut am besten hier weiter: eine Funktion `ketteReparieren()` schreiben, die einen manipulierten Block **und alle Folgeblöcke** neu minet — und messen, wie lange das bei Schwierigkeit 4 dauert.

#### Zusatzaufgabe
Erweitern Sie die Blockchain um folgende Funktionen:
1. Eine Funktion `getBalance(address)` die das Gesamtoverweisungen an eine Adresse berechnet
2. Eine Funktion `getBlockByIndex(idx)` die einen Block nach Index zurückgibt

## Umsetzung

Die Implementierung sollte in `chain.ts` erfolgen. Die Tests befinden sich in `chain_test.ts`.

Stellen Sie sicher, dass alle Tests mit `deno test` bestehen.