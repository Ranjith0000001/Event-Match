-- Add invitation table for vendor invitations
CREATE TABLE IF NOT EXISTS "vendor_invitations" (
    "id" TEXT NOT NULL DEFAULT gen_random_uuid(),
    "requirementId" TEXT NOT NULL,
    "vendorId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "message" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "vendor_invitations_pkey" PRIMARY KEY ("id")
);

-- Add foreign keys
ALTER TABLE "vendor_invitations" ADD CONSTRAINT "vendor_invitations_requirementId_fkey" 
    FOREIGN KEY ("requirementId") REFERENCES "event_requirements"("id") ON DELETE CASCADE;
ALTER TABLE "vendor_invitations" ADD CONSTRAINT "vendor_invitations_vendorId_fkey" 
    FOREIGN KEY ("vendorId") REFERENCES "users"("id") ON DELETE CASCADE;

-- Create unique index to prevent duplicate invitations
CREATE UNIQUE INDEX IF NOT EXISTS "vendor_invitations_requirementId_vendorId_key" 
    ON "vendor_invitations"("requirementId", "vendorId");