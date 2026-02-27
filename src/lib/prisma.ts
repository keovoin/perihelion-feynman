import { PrismaClient } from '@prisma/client'
import { PrismaLibSql } from '@prisma/adapter-libsql'

const dbUrl = process.env.DATABASE_URL || 'file:./dev.db'

if (!process.env.DATABASE_URL && process.env.NODE_ENV === 'production') {
    console.warn('WARNING: DATABASE_URL is not set. Using local dev.db — this should not happen in production.')
}

const config = {
    url: dbUrl,
}
const adapter = new PrismaLibSql(config)

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

export const prisma =
    globalForPrisma.prisma || new PrismaClient({ adapter })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
