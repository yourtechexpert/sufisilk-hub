ALTER TABLE public.cms_entries ADD COLUMN content_type text NOT NULL DEFAULT 'page' CHECK(content_type IN ('page','homepage','banner','navigation','footer','journal','faq','policy','announcement','seo','brand')),ADD COLUMN visible boolean NOT NULL DEFAULT true,ADD COLUMN sort_order integer NOT NULL DEFAULT 0 CHECK(sort_order BETWEEN 0 AND 10000),ADD COLUMN publish_at timestamptz,ADD COLUMN approval_reference text NOT NULL DEFAULT '';
ALTER TABLE public.cms_entries ADD CONSTRAINT cms_status_check CHECK(status IN ('draft','under_review','approved','scheduled','published','unpublished','archived'));
CREATE INDEX cms_schedule_idx ON public.cms_entries(status,publish_at);
CREATE FUNCTION hub_private.cms_action(p jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v uuid:=(p->>'id')::uuid; act text:=p->>'action'; old public.cms_entries; next_status text; saved jsonb; BEGIN
IF NOT public.has_permission(CASE WHEN act IN ('approve','schedule','publish','withdraw') THEN 'content.publish' ELSE 'content.manage' END) THEN RAISE EXCEPTION 'Not authorized'; END IF;
SELECT * INTO old FROM public.cms_entries WHERE id=v FOR UPDATE;
IF old.id IS NULL OR old.revision IS DISTINCT FROM (p->>'revision')::integer THEN RAISE EXCEPTION 'Content changed'; END IF;
IF act='configure' AND old.status='draft' THEN
IF p->>'content_type' NOT IN ('page','homepage','banner','navigation','footer','journal','faq','policy','announcement','seo','brand') OR (p->>'sort_order')::integer NOT BETWEEN 0 AND 10000 OR p->>'visible' NOT IN ('true','false') THEN RAISE EXCEPTION 'Invalid content settings'; END IF;
ELSIF act='submit' AND old.status='draft' THEN next_status:='under_review';
ELSIF act='approve' AND old.status='under_review' THEN
IF length(trim(coalesce(p->>'approval_reference',''))) NOT BETWEEN 1 AND 2000 OR length(trim(old.body))=0 THEN RAISE EXCEPTION 'Content and authorized review required'; END IF; next_status:='approved';
ELSIF act='schedule' AND old.status='approved' THEN IF (p->>'publish_at')::timestamptz IS NULL OR (p->>'publish_at')::timestamptz<=now() THEN RAISE EXCEPTION 'Future publication time required'; END IF; next_status:='scheduled';
ELSIF act='publish' AND old.status='approved' THEN next_status:='published';
ELSIF act='withdraw' AND old.status IN ('approved','scheduled','published') THEN next_status:='unpublished';
ELSIF act='draft' AND old.status IN ('under_review','approved','unpublished','archived') THEN next_status:='draft';
ELSIF act='restore' AND old.status='draft' THEN SELECT snapshot INTO saved FROM public.cms_revisions WHERE entry_id=v AND revision=(p->>'source_revision')::integer; IF saved IS NULL THEN RAISE EXCEPTION 'Unknown version'; END IF;
ELSE RAISE EXCEPTION 'Invalid content transition'; END IF;
INSERT INTO public.cms_revisions(entry_id,revision,snapshot,actor_id) VALUES(old.id,old.revision,to_jsonb(old),auth.uid());
IF act='configure' THEN UPDATE public.cms_entries SET content_type=p->>'content_type',visible=(p->>'visible')::boolean,sort_order=(p->>'sort_order')::integer,revision=revision+1 WHERE id=v;
ELSIF act='restore' THEN UPDATE public.cms_entries SET title=saved->>'title',body=saved->>'body',source_content=coalesce(saved->'source_content','{}'),content_type=coalesce(saved->>'content_type','page'),visible=coalesce((saved->>'visible')::boolean,true),sort_order=coalesce((saved->>'sort_order')::integer,0),approval_reference='',publish_at=NULL,revision=revision+1 WHERE id=v;
ELSE UPDATE public.cms_entries SET status=next_status,approval_reference=CASE WHEN act='approve' THEN trim(p->>'approval_reference') WHEN act='draft' THEN '' ELSE approval_reference END,publish_at=CASE WHEN act='schedule' THEN (p->>'publish_at')::timestamptz WHEN act IN ('withdraw','draft') THEN NULL ELSE publish_at END,revision=revision+1 WHERE id=v; END IF;
PERFORM public.hub_audit('cms.'||act,'cms_entries',v::text); RETURN v;
END $$;
REVOKE ALL ON FUNCTION hub_private.cms_action(jsonb) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION hub_private.cms_action(jsonb) TO authenticated;
CREATE FUNCTION public.cms_action(p jsonb) RETURNS uuid LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT hub_private.cms_action(p) $$;
REVOKE ALL ON FUNCTION public.cms_action(jsonb) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.cms_action(jsonb) TO authenticated;
CREATE FUNCTION public.hub_closed_work_guard() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN IF OLD.kind='support' AND OLD.status='closed' THEN RAISE EXCEPTION 'Closed tickets are immutable'; END IF; RETURN NEW; END $$;
CREATE TRIGGER work_closed_guard BEFORE UPDATE ON public.work_records FOR EACH ROW EXECUTE FUNCTION public.hub_closed_work_guard();