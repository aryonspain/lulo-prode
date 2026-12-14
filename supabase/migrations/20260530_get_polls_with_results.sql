create or replace function public.get_polls_with_results(p_tenant_id text default 'lulo')
returns table (
    id uuid,
    question text,
    options text[],
    expires_at timestamptz,
    created_at timestamptz,
    total_votes bigint,
    votes_distribution integer[],
    my_vote integer
)
language plpgsql
security definer
set search_path = public
as $$
begin
    return query
    select
        p.id,
        p.question,
        p.options,
        p.expires_at,
        p.created_at,
        coalesce(
            (select count(*)::bigint from public.poll_votes v where v.poll_id = p.id),
            0
        ) as total_votes,
        coalesce(
            (
                select array_agg(coalesce(option_votes.vote_count, 0)::integer order by option_votes.option_index)
                from (
                    select
                        gs.option_index,
                        (
                            select count(*)::integer
                            from public.poll_votes v
                            where v.poll_id = p.id
                              and v.option_index = gs.option_index
                        ) as vote_count
                    from generate_series(0, coalesce(array_length(p.options, 1), 0) - 1) as gs(option_index)
                ) as option_votes
            ),
            '{}'::integer[]
        ) as votes_distribution,
        (
            select v.option_index
            from public.poll_votes v
            where v.poll_id = p.id
              and v.user_id = auth.uid()
            limit 1
        ) as my_vote
    from public.polls p
    where p.tenant_id = p_tenant_id
    order by p.created_at desc;
end;
$$;

grant execute on function public.get_polls_with_results() to authenticated;

create index if not exists poll_votes_poll_id_idx on public.poll_votes (poll_id);
