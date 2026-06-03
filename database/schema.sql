-- Create a table for the Guestbook messages
CREATE TABLE public.messages (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  message text NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security (optional, depending on your setup)
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Create policies to allow public reads and inserts
CREATE POLICY "Allow public read access" 
  ON public.messages FOR SELECT 
  USING (true);

CREATE POLICY "Allow public insert access" 
  ON public.messages FOR INSERT 
  WITH CHECK (true);
