-- The CV redesign's leftovers go (2026-12-06). Dustin said the old school board text is not needed.
-- contract: hand-run; deletes the inert priorities, about and experience rows, drops archived_sections, deletes two dead cron_runs rows, and rewrites the profile description and images (Dustin, 2026-12-06). Carrel's section_revisions keep the earlier profile, contact and site text.
DELETE FROM sections WHERE id IN ('priorities', 'about', 'experience');
DROP TABLE archived_sections;
DELETE FROM cron_runs WHERE name IN ('import-about-photo', 'carrel-schedules');
UPDATE sections SET published = '---
name: "Julie Edwards"
office: "Director of Publication Services"
employer: "BioScience Writers"
credential: "M.S., Molecular Virology and Microbiology"
description: "Julie Edwards is Director of Publication Services at BioScience Writers, with an M.S. in molecular virology and microbiology. This page is her CV."
summary: "Director of Publication Services at BioScience Writers. M.S. in molecular virology and microbiology. CV, publications and contact."
email: "email@julieedwards.info"
images: {"about":"/media/uploads/2026/11/julie-edwards-bluff-dale-profile-a78445bc.jpg"}
---
', draft = NULL, published_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = 'profile';
