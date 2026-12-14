-- Migración para soportar pronósticos de penales y calcular puntos extra
-- Agregar campo para la predicción del usuario
ALTER TABLE public.predictions ADD COLUMN IF NOT EXISTS pred_penalties_winner text;

-- Agregar campo para el resultado oficial del partido
ALTER TABLE public.matches ADD COLUMN IF NOT EXISTS penalties_winner text;

-- Actualizar la función de cálculo de puntos
-- Se recibe: predicted_a, predicted_b, actual_a, actual_b, is_final_match, predicted_penalties, actual_penalties, is_knockout
CREATE OR REPLACE FUNCTION public.calculate_prediction_points(
    predicted_a integer,
    predicted_b integer,
    actual_a integer,
    actual_b integer,
    is_final_match boolean,
    predicted_penalties text DEFAULT NULL,
    actual_penalties text DEFAULT NULL,
    is_knockout boolean DEFAULT false
)
RETURNS integer
LANGUAGE sql
IMMUTABLE
AS $$
    SELECT
        -- Puntos base (acertar resultado exacto o ganador/empate)
        CASE
            WHEN predicted_a IS NULL OR predicted_b IS NULL OR actual_a IS NULL OR actual_b IS NULL THEN 0
            WHEN predicted_a = actual_a AND predicted_b = actual_b THEN 5
            WHEN (
                (predicted_a > predicted_b AND actual_a > actual_b)
                OR (predicted_a = predicted_b AND actual_a = actual_b)
                OR (predicted_a < predicted_b AND actual_a < actual_b)
            ) THEN 3
            ELSE 0
        END
        
        -- 10 puntos extra para el partido final (solo si acierta ganador)
        + CASE
            WHEN is_final_match
             AND actual_a IS NOT NULL
             AND actual_b IS NOT NULL
             AND actual_a <> actual_b
             AND (
                (predicted_a > predicted_b AND actual_a > actual_b)
                OR (predicted_a < predicted_b AND actual_a < actual_b)
             )
            THEN 10
            ELSE 0
        END
        
        -- 2 puntos extra por adivinar ganador en penales en fase eliminatoria
        + CASE
            WHEN is_knockout
             AND actual_a IS NOT NULL 
             AND actual_b IS NOT NULL
             AND actual_a = actual_b  -- Solo cuenta si hubo empate en el partido real
             AND predicted_a = predicted_b -- Y el usuario predijo empate
             AND actual_penalties IS NOT NULL
             AND predicted_penalties IS NOT NULL
             AND actual_penalties = predicted_penalties
            THEN 2
            ELSE 0
        END;
$$;

-- Modificar el ranking para pasar los nuevos parámetros
DROP FUNCTION IF EXISTS public.get_user_ranking_with_points(text);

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
                p.pred_a, 
                p.pred_b, 
                m.score_a, 
                m.score_b,
                (m.team_a ilike '%Ganador Semi%' and m.team_b ilike '%Ganador Semi%'),
                p.pred_penalties_winner,
                m.penalties_winner,
                (m.id >= 386) -- is_knockout (asumiendo IDs 386 en adelante)
            ) as points
        FROM public.predictions p
        JOIN public.matches m ON m.id = p.match_id
        WHERE m.status = 'final'
          AND m.score_a is not null
          AND m.score_b is not null
          AND p.tenant_id = p_tenant_id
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
    WHERE p_tenant_id = ANY(pr.tenants)
    ORDER BY coalesce(st.total_points, 0) DESC, display_name ASC;
$$;

GRANT EXECUTE ON FUNCTION public.get_user_ranking_with_points(text) TO authenticated, anon;
