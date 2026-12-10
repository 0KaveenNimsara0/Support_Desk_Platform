CREATE TABLE IF NOT EXISTS notification_jobs (
    job_id BIGSERIAL PRIMARY KEY,
    recipient_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    ticket_id BIGINT NOT NULL REFERENCES tickets(ticket_id) ON DELETE CASCADE,
    event_type VARCHAR(32) NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    email_message TEXT NOT NULL,
    recipient_email VARCHAR(255) NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'pending',
    attempts INTEGER NOT NULL DEFAULT 0,
    available_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    locked_at TIMESTAMPTZ NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ NULL,
    last_error TEXT NULL
);

CREATE INDEX IF NOT EXISTS ix_notification_jobs_status_available
    ON notification_jobs (status, available_at);

ALTER TABLE notifications
    ADD COLUMN IF NOT EXISTS delivery_job_id BIGINT
    REFERENCES notification_jobs(job_id) ON DELETE SET NULL;

CREATE UNIQUE INDEX IF NOT EXISTS ix_notifications_delivery_job_id
    ON notifications (delivery_job_id);
