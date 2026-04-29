# Formularz raportu opon

Publiczny formularz do zapisania raportu stanu opon pojazdu.

Live: https://moto-report-form-79xeiuuyj-michalipka1-4304s-projects.vercel.app/

## Stack

- React + TypeScript - szybkie MVP z czytelnym typowaniem.
- React Hook Form + Zod - walidacja pól formularza i jeden schemat danych.
- Supabase/Postgres - prosty zapis bez osobnego backendu.
- Vercel - szybki publiczny deploy.

## Uruchomienie

1. `npm install`
2. Skopiuj `.env.example` do `.env` i uzupełnij dane Supabase.
3. Uruchom SQL z `supabase/schema.sql` w Supabase SQL Editor.
4. `npm run dev`

## Bezpieczeństwo

Tabela `tire_reports` ma włączone RLS. Publiczny klient `anon` ma tylko `INSERT`, bez dostępu do `SELECT`, `UPDATE` i `DELETE`, więc formularz pozwala dodać raport, ale nie pozwala podejrzeć ani zmieniać cudzych zgłoszeń.

Weryfikacja: wysłanie formularza powinno zapisać rekord, a próba `select * from tire_reports` jako `anon` powinna zostać zablokowana przez RLS.

## Decyzje techniczne

- Dane 4 kół trzymam w jednym polu `jsonb` (`tires`), bo dla MVP upraszcza to zapis jednego raportu.
- Każde koło renderuje ten sam komponent `WheelSection`, na podstawie stałej listy pozycji kół.
- Walidacja jest po stronie frontu (Zod) i dodatkowo w DB (checki dla VIN, emaila oraz zawartości `tires`).
- Głębokość bieżnika startuje jako puste pole. `0` jest dozwolone jako świadomy pomiar, ale pokazuje ostrzeżenie o niskim bieżniku.

## Gdyby to miało wejść na produkcję

- Dodałbym rate limiting / captcha przeciw spamowi.
- Rozważyłbym osobną tabelę na koła zamiast JSONB.
- Rozszerzyłbym walidację DOT o blokadę dat produkcji z przyszłości.
- Dodałbym dekodowanie VIN/WMI do podpowiadania producenta, bez blokowania zapisu na tej podstawie.
- Dodałbym testy E2E, monitoring błędów i migracje Supabase CLI.

## Świadome uproszczenia

- Brak panelu administracyjnego i podglądu danych, bo zadanie wymaga tylko publicznego zapisu.
- Brak osobnego backendu aplikacyjnego - Supabase + RLS wystarcza dla zakresu MVP.
