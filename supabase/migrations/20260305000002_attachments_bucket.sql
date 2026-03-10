-- Migration: Supabase Storage bucket for ticket attachments
--
-- Creates a private "attachments" bucket with:
-- - 10MB file size limit
-- - Restricted MIME types (images, PDF, Word, Excel)
-- - RLS policies for tenant-scoped access
--
-- Note: I9 agents (role = 'agent' or 'admin') may need cross-tenant
-- read access. This will be addressed in Phase 4 (agent workspace).

-- ---------------------------------------------------------------------------
-- Create bucket
-- ---------------------------------------------------------------------------

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'attachments',
  'attachments',
  false,
  10485760, -- 10MB
  ARRAY[
    'image/png',
    'image/jpeg',
    'image/gif',
    'image/webp',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ]
)
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------------------
-- RLS policies
-- ---------------------------------------------------------------------------

-- INSERT: Authenticated users can upload to their tenant folder
DROP POLICY IF EXISTS "Tenant users can upload attachments" ON storage.objects;
CREATE POLICY "Tenant users can upload attachments"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'attachments' AND
  (storage.foldername(name))[1] = (auth.jwt() -> 'user_metadata' ->> 'tenant_id')
);

-- SELECT: Authenticated users can read files from their tenant folder
DROP POLICY IF EXISTS "Tenant users can read own attachments" ON storage.objects;
CREATE POLICY "Tenant users can read own attachments"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'attachments' AND
  (storage.foldername(name))[1] = (auth.jwt() -> 'user_metadata' ->> 'tenant_id')
);

-- DELETE: Authenticated users can delete files from their tenant folder
DROP POLICY IF EXISTS "Tenant users can delete own attachments" ON storage.objects;
CREATE POLICY "Tenant users can delete own attachments"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'attachments' AND
  (storage.foldername(name))[1] = (auth.jwt() -> 'user_metadata' ->> 'tenant_id')
);
