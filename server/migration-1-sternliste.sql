-- Einmalig für Datenbanken, die vor dem 9.12.2026 angelegt wurden (neue Datenbanken: schema.sql reicht).
-- wrangler d1 execute fall012 --remote --file migration-1-sternliste.sql
ALTER TABLE stand ADD COLUMN sternliste TEXT NOT NULL DEFAULT '';
