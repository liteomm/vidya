-- Add metadata fields to chats table for better chat management
ALTER TABLE chats ADD COLUMN IF NOT EXISTS last_message text;
ALTER TABLE chats ADD COLUMN IF NOT EXISTS last_message_at timestamptz;
ALTER TABLE chats ADD COLUMN IF NOT EXISTS ai_model text;
ALTER TABLE chats ADD COLUMN IF NOT EXISTS language text;
ALTER TABLE chats ADD COLUMN IF NOT EXISTS message_count integer DEFAULT 0;
ALTER TABLE chats ADD COLUMN IF NOT EXISTS is_favorite boolean DEFAULT false;

-- Create index for faster sorting
CREATE INDEX IF NOT EXISTS idx_chats_updated_at ON chats(updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_chats_pinned ON chats(pinned DESC, updated_at DESC);