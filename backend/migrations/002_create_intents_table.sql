-- SQL Migration to create the intents table

CREATE TYPE intent_status AS ENUM ('ACTIVE', 'COMPLETED');

CREATE TABLE IF NOT EXISTS intents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    creator_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category VARCHAR(100) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    location VARCHAR(255) NOT NULL,
    status intent_status DEFAULT 'ACTIVE',
    category_details JSONB DEFAULT '{}'::jsonb,
    interested_users JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Trigger to automatically update updated_at when a row in intents is updated
DROP TRIGGER IF EXISTS update_intents_updated_at ON intents;

CREATE TRIGGER update_intents_updated_at
BEFORE UPDATE ON intents
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();
