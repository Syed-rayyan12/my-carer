CREATE TABLE "CustomCareType" (
    "userId" UUID NOT NULL,
    "key" VARCHAR(100) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    CONSTRAINT "CustomCareType_pkey" PRIMARY KEY ("userId", "key"),
    CONSTRAINT "CustomCareType_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
