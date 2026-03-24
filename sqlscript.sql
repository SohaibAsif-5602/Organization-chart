CREATE TABLE IF NOT EXISTS members (
    id TEXT PRIMARY KEY,
    BPS INTEGER,
    memberName TEXT NOT NULL,
    designation TEXT,
    Branch TEXT,
    parentId TEXT,
    childrenIds TEXT DEFAULT '[]',
    imageLink TEXT,
    FOREIGN KEY (parentId) REFERENCES members(id)
);

SELECT * FROM members;

