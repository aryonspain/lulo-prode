-- Activar Realtime (Notificaciones en vivo) para la tabla matches
BEGIN;
  DO $$
  BEGIN
    IF NOT EXISTS (
      SELECT 1 
      FROM pg_publication_tables 
      WHERE pubname = 'supabase_realtime' AND tablename = 'matches'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.matches;
    END IF;
  END
  $$;
COMMIT;
