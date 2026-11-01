import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { entitlementActive } from "@/lib/sos";

export function useEntitlement(entitlement = "sos_pro") {
  const { user, loading: authLoading } = useAuth();
  const query = useQuery({
    queryKey: ["entitlement", user?.id, entitlement],
    enabled: !!user,
    refetchInterval: 30_000,
    queryFn: async () => {
      if (!user) return false;
      const { data, error } = await supabase.from("entitlements")
        .select("expires_at").eq("user_id", user.id).eq("entitlement", entitlement).maybeSingle();
      if (error) throw error;
      return !!data && entitlementActive(data.expires_at);
    },
  });
  return { hasEntitlement: query.data === true, loading: authLoading || (!!user && query.isPending), error: query.error };
}