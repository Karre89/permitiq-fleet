# Supabase Storage Setup Guide

This guide explains how to set up Supabase Storage for document uploads in the PermitIQ Fleet application.

## Overview

The application uses Supabase Storage to store compliance documents (insurance certificates, registration cards, medical cards, etc.). Documents are organized by company and document type.

## Storage Bucket Structure

```
documents/
  ├── {company_id}/
  │   ├── insurance/
  │   │   ├── {timestamp}-{random}.pdf
  │   │   └── {timestamp}-{random}.jpg
  │   ├── registration/
  │   │   └── {timestamp}-{random}.pdf
  │   ├── medical_card/
  │   │   └── {timestamp}-{random}.jpg
  │   └── other/
  │       └── {timestamp}-{random}.pdf
```

## Setup Steps

### 1. Create the Storage Bucket

1. Go to your Supabase Dashboard: https://supabase.com/dashboard/project/mlryqvcxikfkxoucixjv/storage/buckets
2. Click "Create Bucket"
3. Configure the bucket:
   - **Name:** `documents`
   - **Public:** ✅ Yes (so users can view/download their documents)
   - **File size limit:** 10 MB (configurable)
   - **Allowed MIME types:** Leave empty or specify: `image/jpeg,image/jpg,image/png,application/pdf`

### 2. Set Up Storage Policies

After creating the bucket, you need to set up Row-Level Security (RLS) policies to ensure users can only access their company's documents.

Go to: Storage > Policies > documents bucket

#### Policy 1: Allow Users to Upload Documents (INSERT)

```sql
-- Policy Name: Users can upload documents to their company folder
-- Operation: INSERT
-- Policy Definition:
CREATE POLICY "Users can upload to their company folder"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'documents' AND
  (storage.foldername(name))[1] = (
    SELECT company_id::text
    FROM profiles
    WHERE id = auth.uid()
  )
);
```

#### Policy 2: Allow Users to View Their Company's Documents (SELECT)

```sql
-- Policy Name: Users can view their company documents
-- Operation: SELECT
-- Policy Definition:
CREATE POLICY "Users can view their company documents"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'documents' AND
  (storage.foldername(name))[1] = (
    SELECT company_id::text
    FROM profiles
    WHERE id = auth.uid()
  )
);
```

#### Policy 3: Allow Users to Delete Their Company's Documents (DELETE)

```sql
-- Policy Name: Users can delete their company documents
-- Operation: DELETE
-- Policy Definition:
CREATE POLICY "Users can delete their company documents"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'documents' AND
  (storage.foldername(name))[1] = (
    SELECT company_id::text
    FROM profiles
    WHERE id = auth.uid()
  )
);
```

### 3. Configure CORS (Optional)

If you're accessing storage from a different domain, configure CORS:

1. Go to Settings > API > CORS
2. Add your frontend domain (e.g., `http://localhost:3000`, `https://permitiq.com`)

### 4. Test the Setup

After setting up the bucket and policies, test the document upload:

1. Start your development server: `npm run dev`
2. Navigate to: http://localhost:3000/dashboard/documents/upload
3. Try uploading a test document (PDF or image)
4. Verify the document appears in the documents list

### 5. Verify Storage in Supabase Dashboard

1. Go to: Storage > documents bucket
2. You should see folders organized by `company_id`
3. Navigate into a company folder to see uploaded documents
4. Click on a document to view/download it

## File Upload Flow

1. **User uploads file** → Frontend validates file type/size
2. **File is uploaded to Supabase Storage** → Path: `{company_id}/{file_type}/{filename}`
3. **Get public URL** → Supabase returns a public URL
4. **Save metadata to database** → Insert record into `documents` table with file URL
5. **Display document** → Show document in the documents list with expiration tracking

## Troubleshooting

### Error: "Policy violation" or "Permission denied"

- Check that RLS policies are set up correctly
- Verify the user has a `company_id` in their profile
- Ensure the user is authenticated

### Error: "Bucket not found"

- Verify the bucket name is exactly `documents`
- Check that the bucket is created in the correct Supabase project

### Error: "File too large"

- Check the file size limit in bucket settings (default: 10 MB)
- Update the limit if needed: Storage > documents > Settings > Maximum file size

### Error: "Invalid MIME type"

- Check the allowed MIME types in bucket settings
- Add the MIME type if it's missing (e.g., `application/pdf`, `image/jpeg`)

## Environment Variables

Ensure these variables are set in `.env.local`:

```bash
# Supabase Storage uses the same credentials as the database
NEXT_PUBLIC_SUPABASE_URL=https://mlryqvcxikfkxoucixjv.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

## Security Considerations

1. **Row-Level Security (RLS):** Ensures users can only access their company's documents
2. **Public bucket:** Documents are publicly accessible via URL, but only users with the URL can access them
3. **Authentication required:** All operations require a valid Supabase auth token
4. **Company isolation:** Documents are organized by company_id to prevent cross-company access

## Optional: Enable Image Transformation

Supabase offers image transformation on-the-fly. To enable:

1. Go to: Storage > documents > Settings
2. Enable "Image Transformations"
3. Use URLs like: `{publicUrl}?width=400&height=400` to resize images

## Production Checklist

- [ ] Storage bucket `documents` created
- [ ] RLS policies configured (INSERT, SELECT, DELETE)
- [ ] Bucket is public
- [ ] File size limit set appropriately
- [ ] Allowed MIME types configured
- [ ] CORS configured for production domain
- [ ] Environment variables set in production
- [ ] Test upload/download in production
- [ ] Verify RLS policies work correctly

## Next Steps

After setting up storage, you can:

1. Test document upload with OCR (automatic expiration date extraction)
2. Set up email/SMS notifications for expiring documents
3. Integrate with CSV import for bulk document uploads
4. Add document versioning (upload new version of existing document)

---

**Need Help?**
- Supabase Storage Docs: https://supabase.com/docs/guides/storage
- PermitIQ Support: support@permitiq.com
