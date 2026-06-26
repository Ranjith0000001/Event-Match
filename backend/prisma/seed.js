import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
    console.log('Seeding database...')

    // Create admin user
    const hashedPassword = await bcrypt.hash('Admin123!', 10)

    const admin = await prisma.user.upsert({
        where: { email: 'admin@vendorai.com' },
        update: {},
        create: {
            email: 'admin@vendorai.com',
            name: 'Admin User',
            password: hashedPassword,
            role: 'SUPER_ADMIN',
            userType: 'USER',
            isActive: true,
        },
    })

    console.log('Admin user created:', admin.email)

    // Create sample event names
    const eventNames = [
        { name: 'Wedding', description: 'Wedding ceremonies and receptions' },
        { name: 'Corporate Event', description: 'Business meetings and conferences' },
        { name: 'Birthday Party', description: 'Birthday celebrations' },
        { name: 'Anniversary', description: 'Anniversary celebrations' },
    ]

    for (const eventName of eventNames) {
        await prisma.masterEventName.upsert({
            where: { name: eventName.name },
            update: {},
            create: eventName,
        })
    }

    console.log('Event names seeded')

    // Create sample themes
    const themes = [
        { name: 'Traditional', description: 'Traditional Indian themes' },
        { name: 'Modern', description: 'Contemporary and modern themes' },
        { name: 'Rustic', description: 'Rustic and outdoor themes' },
        { name: 'Luxury', description: 'Premium luxury themes' },
    ]

    for (const theme of themes) {
        await prisma.masterTheme.upsert({
            where: { name: theme.name },
            update: {},
            create: theme,
        })
    }

    console.log('Themes seeded')
    console.log('Database seeded successfully!')
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })