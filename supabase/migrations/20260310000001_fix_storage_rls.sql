-- Fix storage bucket RLS policies to use organization_id from JWT root
-- The access token hook places organization_id at the JWT claims root level.

-- INSERT: Authenticated users can upload to their tenant folder
DROP POLICY IF EXISTS "Tenant users can upload attachments" ON storage.objects;
CREATE POLICY "Tenant users can upload attachments"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'attachments' AND
  (storage.foldername(name))[1] = (auth.jwt() ->> 'organization_id')
);

-- SELECT: Authenticated users can read files from their tenant folder
DROP POLICY IF EXISTS "Tenant users can read own attachments" ON storage.objects;
CREATE POLICY "Tenant users can read own attachments"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'attachments' AND
  (storage.foldername(name))[1] = (auth.jwt() ->> 'organization_id')
);

-- DELETE: Authenticated users can delete files from their tenant folder
DROP POLICY IF EXISTS "Tenant users can delete own attachments" ON storage.objects;
CREATE POLICY "Tenant users can delete own attachments"
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'attachments' AND
  (storage.foldername(name))[1] = (auth.jwt() ->> 'organization_id')
);
