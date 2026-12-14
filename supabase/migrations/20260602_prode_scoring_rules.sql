create or replace function public.calculate_prediction_points(
    predicted_a integer,
    predicted_b integer,
    actual_a integer,
    actual_b integer,
    is_final_match boolean
)
returns integer
language sql
immutable
as $$
    select
        case
            when predicted_a is null or predicted_b is null or actual_a is null or actual_b is null then 0
            when predicted_a = actual_a and predicted_b = actual_b then 5
            when (
                (predicted_a > predicted_b and actual_a > actual_b)
                or (predicted_a = predicted_b and actual_a = actual_b)
                or (predicted_a < predicted_b and actual_a < actual_b)
            ) then 3
            else 0
        end
        + case
            when is_final_match
             and actual_a is not null
             and actual_b is not null
             and actual_a <> actual_b
             and (
                (predicted_a > predicted_b and actual_a > actual_b)
                or (predicted_a < predicted_b and actual_a < actual_b)
             )
            then 10
            else 0
        end;
$$;

create or replace function public.get_user_ranking_with_points()
returns table (
    user_id uuid,
    display_name text,
    email text,
    total_points integer
)
language sql
stable
set search_path = public
as $$
    with score_totals as (
        select
            p.user_id,
            coalesce(
                sum(
                    public.calculate_prediction_points(
                        p.pred_a,
                        p.pred_b,
                        m.score_a,
                        m.score_b,
                        (m.team_a ilike '%Ganador Semi%' and m.team_b ilike '%Ganador Semi%')
                    )
                ),
                0
            )::integer as total_points
        from public.predictions p
        join public.matches m
          on m.id = p.match_id
        where m.status = 'final'
          and m.score_a is not null
          and m.score_b is not null
        group by p.user_id
    )
    select
        pr.id as user_id,
        coalesce(
            pr.display_name,
            nullif(split_part(coalesce(pr.email, ''), '@', 1), ''),
            'Jugador'
        ) as display_name,
        pr.email,
        coalesce(st.total_points, 0) as total_points
    from public.profiles pr
    left join score_totals st
      on st.user_id = pr.id
    order by coalesce(st.total_points, 0) desc, display_name asc;
$$;

grant execute on function public.calculate_prediction_points(integer, integer, integer, integer, boolean) to authenticated;
grant execute on function public.get_user_ranking_with_points() to authenticated;
