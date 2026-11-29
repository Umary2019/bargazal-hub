-- Bargazal Digital Invitations additive schema

CREATE TABLE IF NOT EXISTS public.invitation_templates (
  id text PRIMARY KEY,
  name text NOT NULL,
  description text,
  event_compatibility text[] NOT NULL DEFAULT '{}',
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.invitation_templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can read active invitation templates"
  ON public.invitation_templates FOR SELECT TO anon, authenticated
  USING (active = true);
CREATE POLICY "Admins manage invitation templates"
  ON public.invitation_templates FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

INSERT INTO public.invitation_templates (id, name, description, event_compatibility, config)
VALUES
  ('midnight-gold', 'Midnight Gold', 'Cinematic black and champagne gold.', ARRAY['Wedding','Nikkah','Walimah'], '{"background":"#080808","foreground":"#F7F4ED","accent":"#D6B878"}'),
  ('royal-emerald', 'Royal Emerald', 'Deep emerald and warm gold.', ARRAY['Wedding','Nikkah'], '{"background":"#12352B","foreground":"#F7F2E8","accent":"#D0AE67"}'),
  ('royal-ivory', 'Royal Ivory', 'Soft ivory and charcoal.', ARRAY['Wedding','Walimah'], '{"background":"#F4EFE4","foreground":"#282520","accent":"#A67C52"}'),
  ('burgundy-royale', 'Burgundy Royale', 'Rich burgundy court-inspired presentation.', ARRAY['Wedding','Nikkah','Walimah'], '{"background":"#45151D","foreground":"#FFF8EF","accent":"#E0C38C"}'),
  ('islamic-heritage', 'Islamic Heritage', 'Emerald stationery with geometric architecture and Arabic calligraphy.', ARRAY['Nikkah','Walimah'], '{"background":"#174A3B","foreground":"#FFF8ED","accent":"#D4AF70"}'),
  ('modern-minimal', 'Modern Minimal', 'An editorial ivory composition with fine antique-gold detailing.', ARRAY['Wedding','Nikkah','Walimah'], '{"background":"#F4EBDD","foreground":"#25211F","accent":"#B08D57"}')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.invitation_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  package_id text NOT NULL,
  amount numeric(12,2) NOT NULL CHECK (amount >= 0),
  currency text NOT NULL DEFAULT 'NGN',
  status text NOT NULL DEFAULT 'pending_payment',
  payment_status text NOT NULL DEFAULT 'pending',
  paystack_reference text UNIQUE,
  customer_email text,
  approval_status text NOT NULL DEFAULT 'pending',
  processing_status text NOT NULL DEFAULT 'not_started',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.invitation_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers read own invitation orders"
  ON public.invitation_orders FOR SELECT TO authenticated
  USING (owner_id = auth.uid());
CREATE POLICY "Customers create own invitation orders"
  ON public.invitation_orders FOR INSERT TO authenticated
  WITH CHECK (owner_id = auth.uid());
CREATE POLICY "Admins manage invitation orders"
  ON public.invitation_orders FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE IF NOT EXISTS public.invitation_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  order_id uuid REFERENCES public.invitation_orders(id) ON DELETE SET NULL,
  slug text UNIQUE,
  template_id text REFERENCES public.invitation_templates(id),
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'draft',
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (status IN ('draft','submitted','approved','published','private','archived'))
);

ALTER TABLE public.invitation_invitations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers read own invitations"
  ON public.invitation_invitations FOR SELECT TO authenticated
  USING (owner_id = auth.uid());
CREATE POLICY "Customers create own invitation drafts"
  ON public.invitation_invitations FOR INSERT TO authenticated
  WITH CHECK (owner_id = auth.uid() AND status <> 'published');
CREATE POLICY "Customers update own nonpublished invitations"
  ON public.invitation_invitations FOR UPDATE TO authenticated
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid() AND status <> 'published');
CREATE POLICY "Admins manage invitations"
  ON public.invitation_invitations FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE IF NOT EXISTS public.invitation_rsvps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES public.invitation_invitations(id) ON DELETE CASCADE,
  name text NOT NULL,
  phone text,
  attendance_status text NOT NULL,
  guest_count integer NOT NULL DEFAULT 1 CHECK (guest_count >= 1),
  message text CHECK (char_length(message) <= 500),
  submission_key text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (invitation_id, submission_key),
  CHECK (attendance_status IN ('attending','not_attending','undecided'))
);

ALTER TABLE public.invitation_rsvps ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners view their invitation RSVPs"
  ON public.invitation_rsvps FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.invitation_invitations i
      WHERE i.id = invitation_id AND i.owner_id = auth.uid()
    )
  );
CREATE POLICY "Admins manage invitation RSVPs"
  ON public.invitation_rsvps FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE IF NOT EXISTS public.invitation_video_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES public.invitation_invitations(id) ON DELETE CASCADE,
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'queued',
  worker_token text,
  error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (status IN ('queued','processing','completed','failed','cancelled'))
);

ALTER TABLE public.invitation_video_jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners view own video jobs"
  ON public.invitation_video_jobs FOR SELECT TO authenticated
  USING (owner_id = auth.uid());
CREATE POLICY "Admins manage video jobs"
  ON public.invitation_video_jobs FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE IF NOT EXISTS public.invitation_deliverables (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES public.invitation_invitations(id) ON DELETE CASCADE,
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  kind text NOT NULL,
  storage_path text NOT NULL,
  file_name text,
  mime_type text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.invitation_deliverables ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read own invitation deliverables"
  ON public.invitation_deliverables FOR SELECT TO authenticated
  USING (owner_id = auth.uid());
CREATE POLICY "Admins manage invitation deliverables"
  ON public.invitation_deliverables FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.get_public_invitation(_slug text)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object('id', i.id, 'slug', i.slug, 'template_id', i.template_id, 'config', i.config)
  FROM public.invitation_invitations i
  WHERE i.slug = _slug AND i.status = 'published'
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.get_public_invitation(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_invitation(text) TO anon, authenticated;

INSERT INTO storage.buckets (id, name, public)
VALUES
  ('invitation-photos', 'invitation-photos', false),
  ('invitation-videos', 'invitation-videos', false),
  ('invitation-deliverables', 'invitation-deliverables', false)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Invitation owners manage own private assets"
  ON storage.objects FOR ALL TO authenticated
  USING (
    bucket_id IN ('invitation-photos','invitation-videos','invitation-deliverables')
    AND (storage.foldername(name))[1] = auth.uid()::text
  )
  WITH CHECK (
    bucket_id IN ('invitation-photos','invitation-videos','invitation-deliverables')
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
