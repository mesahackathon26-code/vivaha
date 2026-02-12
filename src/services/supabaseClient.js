import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://lhpzyxabexcyjlbalogn.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxocHp5eGFiZXhjeWpsYmFsb2duIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA5MTI4MzAsImV4cCI6MjA4NjQ4ODgzMH0.7ml7ZRlOMjc2C8gN-frP0xSbKYnv65l46OqNX0soovw';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
