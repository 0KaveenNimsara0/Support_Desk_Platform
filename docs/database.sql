-- =========================================================
-- AI-ASSISTED SUPPORT DESK & KNOWLEDGE BASE PLATFORM
-- PostgreSQL Database
-- Normalized to Third Normal Form (3NF)
-- =========================================================


-- =========================================================
-- 1. ROLES
-- =========================================================

CREATE TABLE roles (
    role_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    role_name VARCHAR(50) NOT NULL UNIQUE
);


-- =========================================================
-- 2. USERS
-- =========================================================

CREATE TABLE users (
    user_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    name VARCHAR(150) NOT NULL,

    email VARCHAR(255) NOT NULL UNIQUE,

    password_hash TEXT NOT NULL,

    role_id BIGINT NOT NULL,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_users_role
        FOREIGN KEY (role_id)
        REFERENCES roles(role_id)
);


-- =========================================================
-- 3. TICKET CATEGORIES
-- =========================================================

CREATE TABLE ticket_categories (
    category_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    category_name VARCHAR(100) NOT NULL UNIQUE
);


-- =========================================================
-- 4. TICKET PRIORITIES
-- =========================================================

CREATE TABLE ticket_priorities (
    priority_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    priority_name VARCHAR(50) NOT NULL UNIQUE,

    priority_level INTEGER NOT NULL UNIQUE
);


-- =========================================================
-- 5. TICKET STATUSES
-- =========================================================

CREATE TABLE ticket_statuses (
    status_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    status_name VARCHAR(50) NOT NULL UNIQUE
);

-- =========================================================
-- 6. SETIMENTS
-- =========================================================
CREATE TABLE sentiments (
    sentiment_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    sentiment_name VARCHAR(20) NOT NULL UNIQUE
);


-- =========================================================
-- 7. TICKETS
-- =========================================================

CREATE TABLE tickets (
    ticket_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    customer_id BIGINT NOT NULL,

    title VARCHAR(200) NOT NULL,

    description TEXT NOT NULL,

    category_id BIGINT NOT NULL,

    priority_id BIGINT NOT NULL,

    status_id BIGINT NOT NULL,

    assigned_to BIGINT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_tickets_customer
        FOREIGN KEY (customer_id)
        REFERENCES users(user_id),

    CONSTRAINT fk_tickets_category
        FOREIGN KEY (category_id)
        REFERENCES ticket_categories(category_id),

    CONSTRAINT fk_tickets_priority
        FOREIGN KEY (priority_id)
        REFERENCES ticket_priorities(priority_id),

    CONSTRAINT fk_tickets_status
        FOREIGN KEY (status_id)
        REFERENCES ticket_statuses(status_id),

    CONSTRAINT fk_tickets_assigned_user
        FOREIGN KEY (assigned_to)
        REFERENCES users(user_id)
);


-- =========================================================
-- 8. TICKET MESSAGES
-- =========================================================

CREATE TABLE ticket_messages (
    message_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    ticket_id BIGINT NOT NULL,

    sender_id BIGINT NOT NULL,

    message TEXT NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_messages_ticket
        FOREIGN KEY (ticket_id)
        REFERENCES tickets(ticket_id)
        ON DELETE CASCADE,

    CONSTRAINT fk_messages_sender
        FOREIGN KEY (sender_id)
        REFERENCES users(user_id)
);


-- =========================================================
-- 9. KNOWLEDGE ARTICLES
-- =========================================================

CREATE TABLE knowledge_articles (
    article_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    title VARCHAR(255) NOT NULL,

    content TEXT NOT NULL,

    created_by BIGINT NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_articles_created_by
        FOREIGN KEY (created_by)
        REFERENCES users(user_id)
);


-- =========================================================
-- 10. TAGS
-- =========================================================

CREATE TABLE tags (
    tag_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    tag_name VARCHAR(100) NOT NULL UNIQUE
);


-- =========================================================
-- 11. KNOWLEDGE ARTICLE TAGS
-- Many-to-Many Relationship
-- =========================================================

CREATE TABLE knowledge_article_tags (
    article_id BIGINT NOT NULL,

    tag_id BIGINT NOT NULL,

    PRIMARY KEY (article_id, tag_id),

    CONSTRAINT fk_article_tags_article
        FOREIGN KEY (article_id)
        REFERENCES knowledge_articles(article_id)
        ON DELETE CASCADE,

    CONSTRAINT fk_article_tags_tag
        FOREIGN KEY (tag_id)
        REFERENCES tags(tag_id)
        ON DELETE CASCADE
);


-- =========================================================
-- 12. AI INSIGHTS
-- =========================================================

CREATE TABLE ai_insights (
    insight_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    ticket_id BIGINT NOT NULL,

    summary TEXT,

    suggested_category_id BIGINT,

    suggested_priority_id BIGINT,

    sentiment_id BIGINT,

    suggestion_reason TEXT,

    draft_reply TEXT,

    provider_name VARCHAR(100),

    model_name VARCHAR(150),

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_ai_ticket
        FOREIGN KEY (ticket_id)
        REFERENCES tickets(ticket_id)
        ON DELETE CASCADE,

    CONSTRAINT fk_ai_category
        FOREIGN KEY (suggested_category_id)
        REFERENCES ticket_categories(category_id),

    CONSTRAINT fk_ai_priority
        FOREIGN KEY (suggested_priority_id)
        REFERENCES ticket_priorities(priority_id),

    CONSTRAINT fk_ai_sentiment
        FOREIGN KEY (sentiment_id)
        REFERENCES sentiments(sentiment_id)
);

-- =========================================================
-- 13. INDEXES
-- =========================================================

CREATE INDEX idx_users_email
ON users(email);


CREATE INDEX idx_tickets_customer
ON tickets(customer_id);


CREATE INDEX idx_tickets_assigned_to
ON tickets(assigned_to);


CREATE INDEX idx_tickets_status
ON tickets(status_id);


CREATE INDEX idx_tickets_priority
ON tickets(priority_id);


CREATE INDEX idx_tickets_category
ON tickets(category_id);


CREATE INDEX idx_ticket_messages_ticket
ON ticket_messages(ticket_id);


CREATE INDEX idx_ticket_messages_sender
ON ticket_messages(sender_id);


CREATE INDEX idx_ai_insights_ticket
ON ai_insights(ticket_id);


CREATE INDEX idx_articles_created_by
ON knowledge_articles(created_by);


-- =========================================================
-- 14. DEFAULT ROLES
-- =========================================================

INSERT INTO roles (role_name)
VALUES
    ('Customer'),
    ('Support'),
    ('Admin');


-- =========================================================
-- 15. DEFAULT TICKET CATEGORIES
-- =========================================================

INSERT INTO ticket_categories (category_name)
VALUES
    ('Billing'),
    ('Account'),
    ('Technical'),
    ('Product'),
    ('Other');


-- =========================================================
-- 16. DEFAULT PRIORITIES
-- =========================================================

INSERT INTO ticket_priorities (
    priority_name,
    priority_level
)
VALUES
    ('Low', 1),
    ('Medium', 2),
    ('High', 3),
    ('Urgent', 4);


-- =========================================================
-- 17. DEFAULT STATUSES
-- =========================================================

INSERT INTO ticket_statuses (status_name)
VALUES
    ('Open'),
    ('In Progress'),
    ('Resolved'),
    ('Closed');


-- =========================================================
-- 18. DEFAULT KNOWLEDGE BASE TAGS
-- =========================================================

INSERT INTO tags (tag_name)
VALUES
    ('login'),
    ('password'),
    ('billing'),
    ('account'),
    ('technical'),
    ('product'),
    ('security');