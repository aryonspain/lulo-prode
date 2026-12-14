-- 1. Agregar la columna tenant_id a profiles si no existe, con valor por defecto 'lulo'
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS tenant_id text DEFAULT 'lulo'::text;

-- 2. Modificar la función get_user_ranking_with_points para aceptar el tenant_id
-- Elimina la versión anterior si existía (opcional pero recomendado si cambiamos la firma)
DROP FUNCTION IF EXISTS get_user_ranking_with_points();
DROP FUNCTION IF EXISTS get_user_ranking_with_points(text);

CREATE OR REPLACE FUNCTION public.get_user_ranking_with_points(p_tenant_id text DEFAULT 'lulo'::text)
 RETURNS TABLE(user_id uuid, display_name text, email text, avatar_emoji text, total_points integer)
 LANGUAGE plpgsql
AS $function$
BEGIN
  RETURN QUERY
  SELECT 
    p.id AS user_id,
    p.display_name,
    p.email,
    p.avatar_emoji,
    COALESCE(SUM(calc_points(pr.pred_a, pr.pred_b, m.score_a, m.score_b)), 0)::integer AS total_points
  FROM profiles p
  LEFT JOIN predictions pr ON p.id = pr.user_id
  LEFT JOIN matches m ON pr.match_id = m.id AND m.status = 'final'
  WHERE p.tenant_id = p_tenant_id
  GROUP BY p.id, p.display_name, p.email, p.avatar_emoji
  ORDER BY total_points DESC;
END;
$function$;
