-- contract: hand-run; Carrel holds scheduled updates (Dustin, 2026-12-05), so nothing reads or writes these columns. All
-- NULL on 2026-12-05. The cron job "carrel-schedules" is now "site-api-maintenance", so its old row goes with it.
ALTER TABLE sections DROP COLUMN publish_at;
ALTER TABLE sections DROP COLUMN schedule_change_id;
ALTER TABLE sections DROP COLUMN scheduled_at;
DELETE FROM cron_runs WHERE name = 'carrel-schedules';
