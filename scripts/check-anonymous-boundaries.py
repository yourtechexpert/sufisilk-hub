"""Read-only checks using browser-safe configuration; never prints keys or private records."""
import json
import os
import urllib.request
import urllib.error

def run():
    url = os.environ["VITE_SUPABASE_URL"]
    key = os.environ["VITE_SUPABASE_PUBLISHABLE_KEY"]
    if url != "https://pbgenliimnwzltvdzirt.supabase.co":
        raise RuntimeError("Unexpected project")
    checks = [(f"/rest/v1/{table}?select=*&limit=1", None) for table in ["profiles", "user_roles", "roles", "role_permissions", "business_settings", "audit_logs", "products", "product_variations", "product_revisions", "product_types", "suppliers", "cms_entries", "cms_revisions", "catalogue_import_rows", "storefront_migration_sources"]]
    checks += [("/rest/v1/rpc/" + rpc, data) for rpc, data in [("get_my_staff", {}), ("has_permission", {"p_permission": "catalog.view"}), ("save_product_draft", {"p": {}}), ("save_supplier", {"p": {}}), ("save_cms_draft", {"p": {}}), ("provision_initial_owner", {"p_user_id": "00000000-0000-0000-0000-000000000000"}), ("register_staff_invitation", {"p_user_id": "00000000-0000-0000-0000-000000000000", "p_role": "viewer"})]]
    for path, data in checks:
        req = urllib.request.Request(url + path, headers={"apikey": key, "Content-Type": "application/json"}, data=None if data is None else json.dumps(data).encode())
        try:
            with urllib.request.urlopen(req, timeout=20) as response:
                status = response.status
        except urllib.error.HTTPError as error:
            status = error.code
        if status not in (401, 403):
            raise AssertionError(f"Boundary failed: {path.split('?')[0]} returned {status}")
        print("Denied anonymous access:", path.split("?")[0], status)
    print(f"Passed {len(checks)} read-only anonymous boundary checks")

if __name__ == "__main__":
    run()