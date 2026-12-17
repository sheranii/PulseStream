CREATE TABLE accounts (
 id uuid PRIMARY KEY,
 email varchar(254) UNIQUE NOT NULL CHECK (email=lower(email)),
 password_hash text NOT NULL
);
CREATE TABLE events (
 owner uuid NOT NULL REFERENCES accounts(id),
 id uuid NOT NULL,
 kind varchar(64) NOT NULL CHECK (kind ~ '^[A-Za-z][A-Za-z0-9_.-]{0,63}$'),
 occurred_at timestamptz NOT NULL,
 received_at timestamptz NOT NULL,
 payload jsonb NOT NULL CHECK (jsonb_typeof(payload)='object'),
 PRIMARY KEY(owner,id)
);
CREATE INDEX timeline ON events(owner,occurred_at DESC,id DESC);
CREATE INDEX by_kind ON events(owner,kind,occurred_at DESC,id DESC);
