CREATE FUNCTION hub_private.register_staff_invitation(p_user_id uuid,p_role text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE u auth.users; BEGIN
 IF NOT public.has_permission('staff.manage') THEN RAISE EXCEPTION 'Not authorized'; END IF;
 IF p_role<>'viewer' AND NOT public.has_permission('roles.manage') THEN RAISE EXCEPTION 'Role administrator required'; END IF;
 IF p_role='super_admin' THEN RAISE EXCEPTION 'Owner promotion requires controlled verified activation'; END IF;
 PERFORM pg_advisory_xact_lock(61012026);
 SELECT * INTO u FROM auth.users WHERE id=p_user_id;
 IF u.id IS NULL OR u.invited_at IS NULL THEN RAISE EXCEPTION 'Authorized invitation required'; END IF;
 IF EXISTS(SELECT 1 FROM public.profiles WHERE user_id=p_user_id) THEN RAISE EXCEPTION 'Staff account already registered'; END IF;
 INSERT INTO public.profiles(user_id,email,status) VALUES(u.id,u.email,'invited');
 INSERT INTO public.user_roles(user_id,role) VALUES(u.id,p_role);
 PERFORM public.hub_audit('staff.invited','profiles',u.id::text,jsonb_build_object('role',p_role));
 END $$;
REVOKE ALL ON FUNCTION hub_private.register_staff_invitation(uuid,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION hub_private.register_staff_invitation(uuid,text) TO authenticated;
CREATE FUNCTION public.register_staff_invitation(p_user_id uuid,p_role text) RETURNS void LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT hub_private.register_staff_invitation(p_user_id,p_role) $$;
REVOKE ALL ON FUNCTION public.register_staff_invitation(uuid,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.register_staff_invitation(uuid,text) TO authenticated;