-- 1. Agregar avatar_emoji a profiles
ALTER TABLE public.profiles ADD COLUMN avatar_emoji text DEFAULT '☕';

-- 2. Función para obtener estadísticas de predicciones por partido (El "boca de urna")
CREATE OR REPLACE FUNCTION public.get_match_prediction_stats(p_match_id integer)
RETURNS json
LANGUAGE sql
STABLE
AS $$
  WITH stats AS (
    SELECT 
      COUNT(*) FILTER (WHERE pred_a > pred_b) as a_wins,
      COUNT(*) FILTER (WHERE pred_a = pred_b) as draws,
      COUNT(*) FILTER (WHERE pred_a < pred_b) as b_wins,
      COUNT(*) as total
    FROM public.predictions
    WHERE match_id = p_match_id
  )
  SELECT 
    CASE WHEN total = 0 THEN '{"a_pct": 0, "draw_pct": 0, "b_pct": 0, "total": 0}'::json
    ELSE json_build_object(
      'a_pct', round((a_wins::numeric / total) * 100),
      'draw_pct', round((draws::numeric / total) * 100),
      'b_pct', round((b_wins::numeric / total) * 100),
      'total', total
    ) END
  FROM stats;
$$;
GRANT EXECUTE ON FUNCTION public.get_match_prediction_stats(integer) TO authenticated, anon;

-- 3. Actualizar ranking para devolver avatar_emoji y calcular Racha de Aciertos (has_streak)
DROP FUNCTION IF EXISTS public.get_user_ranking_with_points();

CREATE OR REPLACE FUNCTION public.get_user_ranking_with_points()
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
    ),
    score_totals AS (
        SELECT
            user_id,
            coalesce(sum(points), 0)::integer as total_points
        FROM user_match_scores
        GROUP BY user_id
    ),
    recent_streaks AS (
        -- Consideramos "racha" si los últimos 2 partidos tuvieron 5 puntos o más cada uno
        SELECT user_id, 
               bool_and(points >= 5) as has_streak
        FROM (
            SELECT user_id, points,
                   row_number() over(partition by user_id order by match_date desc) as rn
            FROM user_match_scores
        ) recent
        WHERE rn <= 2
        GROUP BY user_id
        HAVING count(*) >= 2 -- Debe tener al menos 2 partidos jugados para tener racha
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
    ORDER BY coalesce(st.total_points, 0) DESC, display_name ASC;
$$;

GRANT EXECUTE ON FUNCTION public.get_user_ranking_with_points() TO authenticated, anon;
