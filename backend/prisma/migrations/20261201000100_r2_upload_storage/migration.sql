ALTER TABLE "UploadedFile"
    ALTER COLUMN "content" DROP NOT NULL,
    ADD COLUMN "objectKey" TEXT;
