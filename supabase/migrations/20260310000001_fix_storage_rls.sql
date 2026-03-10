-- Migration: Fix Storage RLS policies for attachments bucket
--
-- The original policies in 20260305000002_attachments_bucket.sql used
-- `auth.jwt() -> 'user_metadata' ->> 'tenant_id'` which was never populated.
-- The access-token hook injects `organization_id` at the top level of the JWT.
-- This migration drops the broken policies and recreates them with the correct path.

-- ---------------------------------------------------------------------------
-- Drop broken policies
-- ---------------------------------------------------------------------------

DROP POLICY IF EXISTS "Tenant users can upload attachments" ON storage.objects;
DROP POLICY IF EXISTS "Tenant users can read own attachments" ON storage.objects;
DROP POLICY IF EXISTS "Tenant users can delete own attachments" ON storage.objects;

-- ---------------------------------------------------------------------------
-- Recreate with correct JWT path
-- ---------------------------------------------------------------------------

-- INSERT: Authenticated users can upload to their tenant folder
CREATE POLICY "Tenant users can upload attachments"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'attachments' AND
  (storage.foldername(name))[1] = (auth.jwt() ->> 'organization_id')
);

-- SELECT: Authenticated users can read files from their tenant folder
CREATE POLICY "Tenant users can read own attachments"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'attachments' AND
  (storage.foldername(name))[1] = (auth.jwt() ->> 'organization_id')
);

-- DELETE: Authenticated users can delete files from their tenant folder
CREATE POLICY "Tenant users can delete own attachments"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'attachments' AND
  (storage.foldername(name))[1] = (auth.jwt() ->> 'organization_id')
);
