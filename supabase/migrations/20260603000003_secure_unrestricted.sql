-- 1. Proteger coffee_codes (Nadie puede leer ni escribir desde el cliente web)
ALTER TABLE public.coffee_codes ENABLE ROW LEVEL SECURITY;
-- Al no crear ninguna política (Policy), la tabla queda bloqueada por completo para el frontend.
-- Las funciones como redeem_coffee_code seguirán funcionando porque usan "SECURITY DEFINER" (modo admin).

-- 2. Proteger user_ranking (Es una vista, no una tabla)
ALTER VIEW public.user_ranking SET (security_invoker = true);

