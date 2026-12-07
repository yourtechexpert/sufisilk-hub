CREATE TABLE public.profiles (
 user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 email text NOT NULL, full_name text,
 status text NOT NULL DEFAULT 'invited', created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.roles (code text PRIMARY KEY, name text NOT NULL, is_system boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.roles TO authenticated;
GRANT ALL ON public.roles TO service_role;
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.role_permissions (role text NOT NULL REFERENCES public.roles(code), permission text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(role,permission));
GRANT SELECT ON public.role_permissions TO authenticated;
GRANT ALL ON public.role_permissions TO service_role;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.user_roles (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, role text NOT NULL REFERENCES public.roles(code), created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), UNIQUE(user_id,role));
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE INDEX user_roles_role_idx ON public.user_roles(role);
CREATE TABLE public.audit_logs (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), actor_id uuid, actor_email text, action text NOT NULL, entity text, entity_id text, details jsonb NOT NULL DEFAULT '{}'::jsonb, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.audit_logs TO authenticated;
GRANT ALL ON public.audit_logs TO service_role;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
CREATE INDEX audit_logs_created_idx ON public.audit_logs(created_at DESC,id);
CREATE INDEX audit_logs_actor_idx ON public.audit_logs(actor_id);
CREATE TABLE public.business_settings (id integer PRIMARY KEY DEFAULT 1, business_name text NOT NULL DEFAULT 'SUFISILK', business_email text NOT NULL DEFAULT 'sarfrazfarooqui777@gmail.com', currency text NOT NULL DEFAULT 'INR', timezone text NOT NULL DEFAULT 'Asia/Kolkata', country text NOT NULL DEFAULT 'India', brand_display_name text NOT NULL DEFAULT 'SUFISILK', brand_tagline text NOT NULL DEFAULT '', session_timeout_minutes integer NOT NULL DEFAULT 480, require_mfa_for_admins boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.business_settings TO authenticated;
GRANT ALL ON public.business_settings TO service_role;
ALTER TABLE public.business_settings ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.hub_touch_updated_at() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN NEW.updated_at=now(); RETURN NEW; END $$;
CREATE TRIGGER profiles_touch BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.hub_touch_updated_at();
CREATE TRIGGER roles_touch BEFORE UPDATE ON public.roles FOR EACH ROW EXECUTE FUNCTION public.hub_touch_updated_at();
CREATE TRIGGER role_permissions_touch BEFORE UPDATE ON public.role_permissions FOR EACH ROW EXECUTE FUNCTION public.hub_touch_updated_at();
CREATE TRIGGER user_roles_touch BEFORE UPDATE ON public.user_roles FOR EACH ROW EXECUTE FUNCTION public.hub_touch_updated_at();
CREATE TRIGGER settings_touch BEFORE UPDATE ON public.business_settings FOR EACH ROW EXECUTE FUNCTION public.hub_touch_updated_at();
CREATE FUNCTION public.hub_validate_profile() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN IF NEW.status NOT IN ('invited','active','suspended','deactivated') THEN RAISE EXCEPTION 'Invalid staff status'; END IF; IF length(NEW.email)>254 OR length(coalesce(NEW.full_name,''))>120 THEN RAISE EXCEPTION 'Invalid staff details'; END IF; RETURN NEW; END $$;
CREATE TRIGGER profiles_validate BEFORE INSERT OR UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.hub_validate_profile();
INSERT INTO public.roles(code,name,is_system) VALUES ('super_admin','Super Admin',true),('administrator','Administrator',true),('product_manager','Product Manager',true),('inventory_manager','Inventory Manager',true),('production_manager','Production Manager',true),('procurement_manager','Procurement Manager',true),('order_manager','Order Manager',true),('marketplace_manager','Marketplace Manager',true),('finance_manager','Finance Manager',true),('marketing_manager','Marketing Manager',true),('content_editor','Content Editor',true),('seo_manager','SEO Manager',true),('customer_support','Customer Support',true),('viewer','Viewer',true),('content_manager','Content Manager (legacy)',true);
INSERT INTO public.role_permissions(role,permission)
SELECT r.code,p.permission FROM public.roles r CROSS JOIN unnest(ARRAY['dashboard.view','activity.view','orders.view','orders.manage','customers.view','customers.manage','catalog.view','catalog.manage','inventory.view','inventory.manage','manufacturing.view','manufacturing.costs.view','manufacturing.manage','suppliers.view','suppliers.manage','content.manage','marketing.manage','channels.manage','finance.view','finance.manage','reports.view','staff.view','staff.manage','roles.manage','audit.view','settings.view','settings.manage','catalog.create','catalog.edit','catalog.archive','catalog.publish','catalog.export','catalog.import','inventory.adjust','inventory.print','suppliers.create','suppliers.edit','content.publish']) p(permission) WHERE r.code='super_admin' OR (r.code='administrator' AND p.permission <> 'roles.manage');
INSERT INTO public.role_permissions(role,permission) SELECT role,permission FROM (VALUES
('product_manager',ARRAY['dashboard.view','catalog.view','catalog.manage','inventory.view','reports.view','catalog.create','catalog.edit','catalog.archive','catalog.export','catalog.import']),
('inventory_manager',ARRAY['dashboard.view','catalog.view','inventory.view','inventory.manage','manufacturing.view','suppliers.view','reports.view','inventory.adjust','inventory.print']),
('production_manager',ARRAY['dashboard.view','catalog.view','inventory.view','manufacturing.view','manufacturing.manage','manufacturing.costs.view','inventory.print']),
('procurement_manager',ARRAY['dashboard.view','suppliers.view','suppliers.manage','suppliers.create','suppliers.edit','inventory.view','reports.view']),
('order_manager',ARRAY['dashboard.view','orders.view','orders.manage','customers.view','inventory.view']),
('marketplace_manager',ARRAY['dashboard.view','catalog.view','channels.manage','inventory.view']),
('finance_manager',ARRAY['dashboard.view','orders.view','finance.view','finance.manage','manufacturing.costs.view','suppliers.view','reports.view']),
('marketing_manager',ARRAY['dashboard.view','catalog.view','customers.view','marketing.manage','reports.view']),
('content_editor',ARRAY['dashboard.view','catalog.view','content.manage']),
('content_manager',ARRAY['dashboard.view','catalog.view','content.manage']),
('seo_manager',ARRAY['dashboard.view','catalog.view','content.manage']),
('customer_support',ARRAY['dashboard.view','orders.view','customers.view','customers.manage','catalog.view']),
('viewer',ARRAY['dashboard.view'])
) x(role,permissions) CROSS JOIN LATERAL unnest(x.permissions) p(permission);
INSERT INTO public.business_settings(id) VALUES(1);
CREATE FUNCTION public.is_active_staff() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT EXISTS(SELECT 1 FROM public.profiles p JOIN auth.users u ON u.id=p.user_id WHERE p.user_id=auth.uid() AND p.status='active' AND u.email_confirmed_at IS NOT NULL) $$;
CREATE FUNCTION public.has_role(_user_id uuid,_role text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT _user_id=auth.uid() AND public.is_active_staff() AND EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=_user_id AND role=_role) $$;
CREATE FUNCTION public.has_permission(p_permission text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT public.is_active_staff() AND EXISTS(SELECT 1 FROM public.user_roles ur JOIN public.role_permissions rp ON rp.role=ur.role WHERE ur.user_id=auth.uid() AND rp.permission=p_permission) $$;
REVOKE ALL ON FUNCTION public.is_active_staff(),public.has_role(uuid,text),public.has_permission(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.is_active_staff(),public.has_role(uuid,text),public.has_permission(text) TO authenticated,service_role;
CREATE POLICY profiles_read ON public.profiles FOR SELECT TO authenticated USING(user_id=auth.uid() OR public.has_permission('staff.view'));
CREATE POLICY user_roles_read ON public.user_roles FOR SELECT TO authenticated USING(user_id=auth.uid() OR public.has_permission('staff.view'));
CREATE POLICY roles_read ON public.roles FOR SELECT TO authenticated USING(public.is_active_staff());
CREATE POLICY permissions_read ON public.role_permissions FOR SELECT TO authenticated USING(public.is_active_staff());
CREATE POLICY audits_read ON public.audit_logs FOR SELECT TO authenticated USING(public.has_permission('audit.view'));
CREATE POLICY settings_read ON public.business_settings FOR SELECT TO authenticated USING(public.has_permission('settings.view'));
CREATE VIEW public.staff_members WITH(security_invoker=true) AS SELECT p.user_id,p.email,p.full_name,p.status,(SELECT ur.role FROM public.user_roles ur WHERE ur.user_id=p.user_id ORDER BY CASE WHEN ur.role='super_admin' THEN 0 ELSE 1 END,ur.role LIMIT 1) AS role FROM public.profiles p;
GRANT SELECT ON public.staff_members TO authenticated;
GRANT ALL ON public.staff_members TO service_role;
CREATE FUNCTION public.hub_audit(p_action text,p_entity text,p_id text,p_details jsonb DEFAULT '{}'::jsonb) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN INSERT INTO public.audit_logs(actor_id,actor_email,action,entity,entity_id,details) SELECT auth.uid(),p.email,p_action,p_entity,p_id,p_details FROM (SELECT 1) a LEFT JOIN public.profiles p ON p.user_id=auth.uid(); END $$;
REVOKE ALL ON FUNCTION public.hub_audit(text,text,text,jsonb) FROM PUBLIC,anon,authenticated;
CREATE FUNCTION public.get_my_staff() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT jsonb_build_object('user_id',p.user_id,'email',p.email,'full_name',p.full_name,'status',p.status,'role',(SELECT role FROM public.user_roles WHERE user_id=p.user_id ORDER BY CASE WHEN role='super_admin' THEN 0 ELSE 1 END,role LIMIT 1),'permissions',CASE WHEN public.is_active_staff() THEN coalesce((SELECT jsonb_agg(DISTINCT rp.permission) FROM public.user_roles ur JOIN public.role_permissions rp ON rp.role=ur.role WHERE ur.user_id=p.user_id),'[]'::jsonb) ELSE '[]'::jsonb END) FROM public.profiles p WHERE p.user_id=auth.uid() $$;
REVOKE ALL ON FUNCTION public.get_my_staff() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.get_my_staff() TO authenticated;
CREATE FUNCTION public.provision_initial_owner(p_user_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE u auth.users; BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Controlled administrative provisioning only'; END IF;
 PERFORM pg_advisory_xact_lock(61012026);
 IF EXISTS(SELECT 1 FROM public.user_roles WHERE role='super_admin') THEN RAISE EXCEPTION 'Owner already provisioned'; END IF;
 SELECT * INTO u FROM auth.users WHERE id=p_user_id AND lower(email)='sarfrazfarooqui777@gmail.com' AND email_confirmed_at IS NOT NULL;
 IF u.id IS NULL THEN RAISE EXCEPTION 'Verified owner account required'; END IF;
 INSERT INTO public.profiles(user_id,email,status) VALUES(u.id,u.email,'active') ON CONFLICT(user_id) DO UPDATE SET email=EXCLUDED.email,status='active';
 INSERT INTO public.user_roles(user_id,role) VALUES(u.id,'super_admin');
 INSERT INTO public.audit_logs(actor_id,action,entity,entity_id) VALUES(u.id,'owner.provisioned','profiles',u.id::text);
 END $$;
REVOKE ALL ON FUNCTION public.provision_initial_owner(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.provision_initial_owner(uuid) TO service_role;
CREATE FUNCTION public.admin_update_staff(p_user_id uuid,p_role text DEFAULT NULL,p_status text DEFAULT NULL) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE old_role text; old_status text; new_role text; new_status text; BEGIN
 IF NOT public.has_permission('staff.manage') THEN RAISE EXCEPTION 'Not authorized'; END IF;
 PERFORM pg_advisory_xact_lock(61012026);
 SELECT role INTO old_role FROM public.user_roles WHERE user_id=p_user_id ORDER BY CASE WHEN role='super_admin' THEN 0 ELSE 1 END LIMIT 1;
 SELECT status INTO old_status FROM public.profiles WHERE user_id=p_user_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Staff not found'; END IF;
 new_role=coalesce(p_role,old_role); new_status=coalesce(p_status,old_status);
 IF (p_role IS NOT NULL OR old_role='super_admin') AND NOT public.has_permission('roles.manage') THEN RAISE EXCEPTION 'Role administrator required'; END IF;
 IF NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user_id AND email_confirmed_at IS NOT NULL) AND new_status='active' THEN RAISE EXCEPTION 'Verified email required'; END IF;
 IF old_role='super_admin' AND old_status='active' AND (new_role IS DISTINCT FROM 'super_admin' OR new_status <> 'active') AND (SELECT count(*) FROM public.profiles p JOIN public.user_roles ur ON ur.user_id=p.user_id JOIN auth.users u ON u.id=p.user_id WHERE p.status='active' AND ur.role='super_admin' AND u.email_confirmed_at IS NOT NULL)<=1 THEN RAISE EXCEPTION 'Cannot remove final active Super Admin'; END IF;
 IF p_role IS NOT NULL THEN DELETE FROM public.user_roles WHERE user_id=p_user_id; INSERT INTO public.user_roles(user_id,role) VALUES(p_user_id,p_role); END IF;
 UPDATE public.profiles SET status=new_status WHERE user_id=p_user_id;
 PERFORM public.hub_audit('staff.updated','profiles',p_user_id::text,jsonb_build_object('role',new_role,'status',new_status));
 END $$;
REVOKE ALL ON FUNCTION public.admin_update_staff(uuid,text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_update_staff(uuid,text,text) TO authenticated;
CREATE FUNCTION public.update_business_settings(p jsonb) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 IF NOT public.has_permission('settings.manage') THEN RAISE EXCEPTION 'Not authorized'; END IF;
 IF p->>'currency' IS DISTINCT FROM 'INR' OR p->>'timezone' IS DISTINCT FROM 'Asia/Kolkata' OR p->>'country' IS DISTINCT FROM 'India' OR length(p->>'business_name') NOT BETWEEN 2 AND 80 OR length(p->>'brand_display_name') NOT BETWEEN 2 AND 40 OR coalesce(length(p->>'brand_tagline'),0)>120 OR coalesce(p->>'business_email','') !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' OR coalesce((p->>'session_timeout_minutes')::integer,0) NOT BETWEEN 15 AND 1440 THEN RAISE EXCEPTION 'Invalid settings'; END IF;
 IF coalesce((p->>'require_mfa_for_admins')::boolean,false) THEN RAISE EXCEPTION 'MFA enforcement not yet configured'; END IF;
 UPDATE public.business_settings SET business_name=p->>'business_name',business_email=p->>'business_email',brand_display_name=p->>'brand_display_name',brand_tagline=coalesce(p->>'brand_tagline','') WHERE id=1;
 PERFORM public.hub_audit('settings.updated','business_settings','1'); END $$;
REVOKE ALL ON FUNCTION public.update_business_settings(jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.update_business_settings(jsonb) TO authenticated;