CREATE TABLE IF NOT EXISTS proposals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  author_name TEXT NOT NULL DEFAULT 'Anonymous',
  visitor_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS votes (
  proposal_id INTEGER NOT NULL REFERENCES proposals(id) ON DELETE CASCADE,
  voter_cookie TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (proposal_id, voter_cookie)
);

CREATE TABLE IF NOT EXISTS comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  proposal_id INTEGER NOT NULL REFERENCES proposals(id) ON DELETE CASCADE,
  parent_comment_id INTEGER REFERENCES comments(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL DEFAULT 'Anonymous',
  body TEXT NOT NULL,
  visitor_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS contest_results (
  contest_key TEXT PRIMARY KEY,
  winner_proposal_id INTEGER NOT NULL REFERENCES proposals(id),
  vote_count_at_lock INTEGER NOT NULL,
  locked_at TEXT NOT NULL,
  contest_end_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS proposals_category_created_at_idx ON proposals(category, created_at DESC);
CREATE INDEX IF NOT EXISTS votes_proposal_idx ON votes(proposal_id);
CREATE INDEX IF NOT EXISTS comments_proposal_created_at_idx ON comments(proposal_id, created_at DESC);
CREATE INDEX IF NOT EXISTS comments_parent_created_at_idx ON comments(parent_comment_id, created_at DESC);
