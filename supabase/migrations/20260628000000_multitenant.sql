-- Migración para soportar Multi-Tenant (Lulo vs TaTeTi)

-- 1. Agregamos tenant_id a las predicciones y encuestas
ALTER TABLE public.predictions ADD COLUMN IF NOT EXISTS tenant_id text DEFAULT 'lulo';
ALTER TABLE public.polls ADD COLUMN IF NOT EXISTS tenant_id text DEFAULT 'lulo';
ALTER TABLE public.poll_votes ADD COLUMN IF NOT EXISTS tenant_id text DEFAULT 'lulo';

-- Cambiamos las claves primarias para incluir tenant_id y permitir filas duplicadas por tenant
DO $$ 
BEGIN
  -- Intentamos borrar las restricciones primarias (si existen y se llaman por defecto)
  ALTER TABLE public.predictions DROP CONSTRAINT IF EXISTS predictions_pkey;
  ALTER TABLE public.predictions ADD PRIMARY KEY (user_id, match_id, tenant_id);
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'No se pudo alterar la clave primaria de predictions';
END $$;

-- 2. En lugar de romper las Foreign Keys cambiando la PK de profiles, 
-- agregamos un arreglo de tenants al que pertenece el usuario.
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS tenants text[] DEFAULT '{"lulo"}';

-- 3. Función para unirse a un tenant (se llama desde el frontend al iniciar sesión)
CREATE OR REPLACE FUNCTION public.join_tenant(p_tenant text)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
AS $$
  UPDATE public.profiles
  SET tenants = array_append(tenants, p_tenant)
  WHERE id = auth.uid() 
    AND (tenants IS NULL OR NOT (p_tenant = ANY(tenants)));
$$;

GRANT EXECUTE ON FUNCTION public.join_tenant(text) TO authenticated;

-- 4. Modificamos la función de ranking para que reciba el tenant y filtre
DROP FUNCTION IF EXISTS public.get_user_ranking_with_points();

CREATE OR REPLACE FUNCTION public.get_user_ranking_with_points(p_tenant_id text)
RETURNS table (
    user_id uuid,
    display_name text,
    email text,
    avatar_emoji text,
    total_points integer,
    has_streak boolean
)
LANGUAGE sql
STABLE
SET search_path = public
AS $$
    WITH user_match_scores AS (
        SELECT
            p.user_id,
            m.match_date,
            public.calculate_prediction_points(
                p.pred_a, p.pred_b, m.score_a, m.score_b,
                (m.team_a ilike '%Ganador Semi%' and m.team_b ilike '%Ganador Semi%')
            ) as points
        FROM public.predictions p
        JOIN public.matches m ON m.id = p.match_id
        WHERE m.status = 'final'
          AND m.score_a is not null
          AND m.score_b is not null
          AND p.tenant_id = p_tenant_id -- FILTRO POR TENANT
    ),
    score_totals AS (
        SELECT
            user_id,
            coalesce(sum(points), 0)::integer as total_points
        FROM user_match_scores
        GROUP BY user_id
    ),
    recent_streaks AS (
        SELECT user_id, 
               bool_and(points >= 5) as has_streak
        FROM (
            SELECT user_id, points,
                   row_number() over(partition by user_id order by match_date desc) as rn
            FROM user_match_scores
        ) recent
        WHERE rn <= 2
        GROUP BY user_id
        HAVING count(*) >= 2
    )
    SELECT
        pr.id as user_id,
        coalesce(pr.display_name, nullif(split_part(coalesce(pr.email, ''), '@', 1), ''), 'Jugador') as display_name,
        pr.email,
        coalesce(pr.avatar_emoji, '☕') as avatar_emoji,
        coalesce(st.total_points, 0) as total_points,
        coalesce(rs.has_streak, false) as has_streak
    FROM public.profiles pr
    LEFT JOIN score_totals st ON st.user_id = pr.id
    LEFT JOIN recent_streaks rs ON rs.user_id = pr.id
    WHERE p_tenant_id = ANY(pr.tenants) -- SOLO USUARIOS DE ESTE TENANT
    ORDER BY coalesce(st.total_points, 0) DESC, display_name ASC;
$$;

GRANT EXECUTE ON FUNCTION public.get_user_ranking_with_points(text) TO authenticated, anon;
