
-- coach/admin can upload to coach-nudges/<member_id>/...
CREATE POLICY "Coaches upload nudges"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'coach-nudges'
  AND (public.has_role(auth.uid(),'coach') OR public.has_role(auth.uid(),'admin'))
);

-- member listens to their own nudges (folder = member_id)
CREATE POLICY "Members read their nudges"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'coach-nudges'
  AND (
    (storage.foldername(name))[1] = auth.uid()::text
    OR public.has_role(auth.uid(),'coach')
    OR public.has_role(auth.uid(),'admin')
  )
);

CREATE POLICY "Coaches delete nudges"
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'coach-nudges'
  AND (public.has_role(auth.uid(),'coach') OR public.has_role(auth.uid(),'admin'))
);
