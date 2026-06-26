import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
    console.log('Creating test users and vendors...')

    // Hash password for all users
    const hashedPassword = await bcrypt.hash('Test@123', 10)

    // Create 5 Regular Users
    const users = [
        { email: 'user1@test.com', name: 'John Doe', phone: '9876543210', role: 'USER', userType: 'USER' },
        { email: 'user2@test.com', name: 'Jane Smith', phone: '9876543211', role: 'USER', userType: 'USER' },
        { email: 'user3@test.com', name: 'Bob Johnson', phone: '9876543212', role: 'USER', userType: 'USER' },
        { email: 'user4@test.com', name: 'Alice Brown', phone: '9876543213', role: 'USER', userType: 'USER' },
        { email: 'user5@test.com', name: 'Charlie Wilson', phone: '9876543214', role: 'USER', userType: 'USER' },
    ]

    console.log('\n=== Creating 5 Regular Users ===')
    for (const userData of users) {
        const user = await prisma.user.upsert({
            where: { email: userData.email },
            update: {},
            create: {
                ...userData,
                password: hashedPassword,
                isActive: true,
            },
            select: {
                id: true,
                email: true,
                name: true,
                phone: true,
                role: true,
                userType: true,
            },
        })
        console.log(`✓ Created: ${user.name} (${user.email})`)
    }

    // Create 5 Vendors
    const vendors = [
        { email: 'vendor1@test.com', name: 'Royal Events', phone: '9876543220', role: 'VENDOR', userType: 'VENDOR' },
        { email: 'vendor2@test.com', name: 'Dream Weddings', phone: '9876543221', role: 'VENDOR', userType: 'VENDOR' },
        { email: 'vendor3@test.com', name: 'Corporate Solutions', phone: '9876543222', role: 'VENDOR', userType: 'VENDOR' },
        { email: 'vendor4@test.com', name: 'Party Planners', phone: '9876543223', role: 'VENDOR', userType: 'VENDOR' },
        { email: 'vendor5@test.com', name: 'Event Masters', phone: '9876543224', role: 'VENDOR', userType: 'VENDOR' },
    ]

    console.log('\n=== Creating 5 Vendors ===')
    for (const vendorData of vendors) {
        const vendor = await prisma.user.upsert({
            where: { email: vendorData.email },
            update: {},
            create: {
                ...vendorData,
                password: hashedPassword,
                isActive: true,
            },
            select: {
                id: true,
                email: true,
                name: true,
                phone: true,
                role: true,
                userType: true,
            },
        })
        console.log(`✓ Created: ${vendor.name} (${vendor.email})`)
    }

    console.log('\n=== Test Users Created Successfully ===\n')
    console.log('All accounts use password: Test@123\n')
}

main()
    .catch((e) => {
        console.error('Error seeding users:', e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })