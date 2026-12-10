CREATE TABLE IF NOT EXISTS notifications (
    notification_id BIGSERIAL PRIMARY KEY,
    recipient_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    ticket_id BIGINT NOT NULL REFERENCES tickets(ticket_id) ON DELETE CASCADE,
    event_type VARCHAR(32) NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    read_at TIMESTAMPTZ NULL
);

CREATE INDEX IF NOT EXISTS ix_notifications_recipient_created
    ON notifications (recipient_id, created_at);

CREATE INDEX IF NOT EXISTS ix_notifications_recipient_read
    ON notifications (recipient_id, read_at);
