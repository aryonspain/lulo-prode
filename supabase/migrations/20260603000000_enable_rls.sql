-- Habilitar RLS en todas las tablas clave
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lulo_facts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.polls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.poll_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.match_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.match_previews ENABLE ROW LEVEL SECURITY;

-- 1. Políticas de LECTURA GLOBALES (Cualquiera puede leer todo para que la app cargue)
CREATE POLICY "Public read matches" ON public.matches FOR SELECT USING (true);
CREATE POLICY "Public read predictions" ON public.predictions FOR SELECT USING (true);
CREATE POLICY "Public read profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Public read lulo_facts" ON public.lulo_facts FOR SELECT USING (true);
CREATE POLICY "Public read polls" ON public.polls FOR SELECT USING (true);
CREATE POLICY "Public read poll_votes" ON public.poll_votes FOR SELECT USING (true);
CREATE POLICY "Public read match_messages" ON public.match_messages FOR SELECT USING (true);
CREATE POLICY "Public read match_previews" ON public.match_previews FOR SELECT USING (true);

-- 2. Políticas de ESCRITURA ESTRICTAS (El usuario solo puede modificar su propia información)
-- Profiles (el id del perfil es el auth.uid())
CREATE POLICY "Users can insert their profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update their profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Predictions (tienen columna user_id)
CREATE POLICY "Users can insert their predictions" ON public.predictions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their predictions" ON public.predictions FOR UPDATE USING (auth.uid() = user_id);

-- Poll Votes (tienen columna user_id)
CREATE POLICY "Users can insert their poll votes" ON public.poll_votes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their poll votes" ON public.poll_votes FOR UPDATE USING (auth.uid() = user_id);

-- Match Messages (Chat - solo usuarios logueados insertan con su ID)
CREATE POLICY "Users can insert their messages" ON public.match_messages FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 3. Políticas de ESCRITURA ADMINISTRATIVA (Para evitar vandalismo anónimo)
-- Permitimos que los usuarios autenticados (los administradores en tu app) actualicen resultados y encuestas
CREATE POLICY "Auth users can update matches" ON public.matches FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Auth users can insert polls" ON public.polls FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Auth users can update polls" ON public.polls FOR UPDATE USING (auth.uid() IS NOT NULL);
CREATE POLICY "Auth users can delete polls" ON public.polls FOR DELETE USING (auth.uid() IS NOT NULL);
