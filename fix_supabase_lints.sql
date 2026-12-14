-- ====================================================================================
-- OPCIÓN 1: Cambiar a SECURITY INVOKER (Recomendado si no necesitan saltarse RLS)
-- ====================================================================================
-- Al cambiar a SECURITY INVOKER, las funciones se ejecutarán con los permisos del 
-- usuario actual y respetarán todas las políticas RLS que tengas definidas.

ALTER FUNCTION public.check_unique_alias() SECURITY INVOKER;
ALTER FUNCTION public.get_polls_with_results() SECURITY INVOKER;
ALTER FUNCTION public.join_tenant(text) SECURITY INVOKER;
ALTER FUNCTION public.redeem_coffee_code(uuid, character varying) SECURITY INVOKER;
ALTER FUNCTION public.redeem_coffee_code(uuid, text) SECURITY INVOKER;


-- ====================================================================================
-- OPCIÓN 2: Mantener SECURITY DEFINER pero restringir acceso (Si deben saltar RLS)
-- ====================================================================================
-- Si estas funciones necesitan leer/escribir tablas a las que el usuario normal 
-- no tiene acceso (por ejemplo, buscar códigos de descuento, unirse a un tenant), 
-- entonces DEBEN seguir siendo SECURITY DEFINER.
-- 
-- Para hacerlas seguras y resolver advertencias, debemos:
-- 1. Forzar el search_path (buenas prácticas de Postgres).
-- 2. (Opcional) Revocar el acceso a usuarios no autenticados (anon) si solo 
--    deberían ser usadas por usuarios logueados.

-- Paso A: Configurar el search_path explícitamente por seguridad
ALTER FUNCTION public.check_unique_alias() SET search_path = public;
ALTER FUNCTION public.get_polls_with_results() SET search_path = public;
ALTER FUNCTION public.join_tenant(text) SET search_path = public;
ALTER FUNCTION public.redeem_coffee_code(uuid, character varying) SET search_path = public;
ALTER FUNCTION public.redeem_coffee_code(uuid, text) SET search_path = public;

-- Paso B (Opcional): Revocar el acceso a "anon" (usuarios no logueados)
-- Descomenta las siguientes líneas si quieres impedir que usuarios sin sesión usen las funciones:

-- REVOKE EXECUTE ON FUNCTION public.check_unique_alias() FROM anon;
-- REVOKE EXECUTE ON FUNCTION public.get_polls_with_results() FROM anon;
-- REVOKE EXECUTE ON FUNCTION public.join_tenant(text) FROM anon;
-- REVOKE EXECUTE ON FUNCTION public.redeem_coffee_code(uuid, character varying) FROM anon;
-- REVOKE EXECUTE ON FUNCTION public.redeem_coffee_code(uuid, text) FROM anon;
