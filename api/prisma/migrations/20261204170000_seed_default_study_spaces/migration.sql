INSERT INTO "Space" ("name", "description", "capacity")
VALUES
    ('Quiet Study Room', 'A quiet room for focused individual study.', 4),
    ('Collaboration Room', 'A shared room for group study and discussion.', 8),
    ('Window Desk', 'A single study desk beside the library windows.', 1)
ON CONFLICT ("name") DO NOTHING;
