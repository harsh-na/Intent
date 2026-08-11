-- SQL Migration to create the chat_messages table

CREATE TABLE IF NOT EXISTS chat_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    interest_request_id UUID NOT NULL REFERENCES interest_requests(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index for faster query performance when sorting messages by request ID
CREATE INDEX IF NOT EXISTS idx_chat_messages_request_id ON chat_messages(interest_request_id);
