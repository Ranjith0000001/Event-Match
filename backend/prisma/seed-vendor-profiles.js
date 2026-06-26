import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    console.log('Seeding vendor profiles with dummy data...')

    // Get all vendors
    const vendors = await prisma.user.findMany({
        where: { userType: 'VENDOR' },
        select: { id: true, email: true, name: true },
    })

    console.log(`Found ${vendors.length} vendors`)

    // Dummy data for each vendor - Updated to match common test scenarios
    const vendorProfiles = [
        {
            businessName: 'Royal Events & Decorators',
            eventTypes: 'Wedding, Corporate Event, Birthday Party, Anniversary',
            themesSupported: 'Traditional, Modern, Luxury',
            location: 'Chennai, Kanchipuram, Chengalpattu',
            minimumBudget: '50000',
            maximumBudget: '1000000',
            availableDates: 'All days',
            averageRating: '4.8',
            averageResponseTime: '2',
            status: 'ACTIVE',
            verificationStatus: 'VERIFIED',
        },
        {
            businessName: 'Dream Weddings Planner',
            eventTypes: 'Wedding, Anniversary, Engagement, Birthday Party',
            themesSupported: 'Traditional, Rustic, Luxury',
            location: 'Coimbatore, Tiruppur, Pollachi',
            minimumBudget: '50000',
            maximumBudget: '1500000',
            availableDates: 'All days',
            averageRating: '4.9',
            averageResponseTime: '1',
            status: 'ACTIVE',
            verificationStatus: 'VERIFIED',
        },
        {
            businessName: 'Corporate Solutions India',
            eventTypes: 'Corporate Event, Conference, Exhibition, Wedding',
            themesSupported: 'Modern, Professional, Minimalist, Traditional',
            location: 'Madurai, Dindigul, Sivagangai',
            minimumBudget: '50000',
            maximumBudget: '2000000',
            availableDates: 'All days',
            averageRating: '4.5',
            averageResponseTime: '3',
            status: 'ACTIVE',
            verificationStatus: 'VERIFIED',
        },
        {
            businessName: 'Party Planners Tamil',
            eventTypes: 'Birthday Party, Anniversary, Corporate Event, Wedding',
            themesSupported: 'Fun, Modern, Traditional',
            location: 'Salem, Namakkal, Dharmapuri',
            minimumBudget: '50000',
            maximumBudget: '500000',
            availableDates: 'All days',
            averageRating: '4.6',
            averageResponseTime: '2',
            status: 'ACTIVE',
            verificationStatus: 'PENDING',
        },
        {
            businessName: 'Event Masters',
            eventTypes: 'Wedding, Corporate Event, Birthday Party, Concert, Anniversary',
            themesSupported: 'Traditional, Modern, Rustic, Luxury',
            location: 'Tiruchirappalli, Karur, Perambalur',
            minimumBudget: '50000',
            maximumBudget: '800000',
            availableDates: 'All days',
            averageRating: '4.7',
            averageResponseTime: '1.5',
            status: 'ACTIVE',
            verificationStatus: 'VERIFIED',
        },
        {
            businessName: 'Elite Event Makers',
            eventTypes: 'Wedding, Engagement, Reception, Birthday Party',
            themesSupported: 'Luxury, Modern, Traditional',
            location: 'Erode, Bhavani, Gobichettipalayam',
            minimumBudget: '60000',
            maximumBudget: '900000',
            availableDates: 'All days',
            averageRating: '4.8',
            averageResponseTime: '2',
            status: 'ACTIVE',
            verificationStatus: 'VERIFIED',
        },
        {
            businessName: 'Celebration Hub',
            eventTypes: 'Corporate Event, Seminar, Conference, Exhibition',
            themesSupported: 'Professional, Minimalist, Modern',
            location: 'Tirunelveli, Tenkasi, Thoothukudi',
            minimumBudget: '75000',
            maximumBudget: '1200000',
            availableDates: 'All days',
            averageRating: '4.4',
            averageResponseTime: '3',
            status: 'ACTIVE',
            verificationStatus: 'VERIFIED',
        },
        {
            businessName: 'Happy Moments Events',
            eventTypes: 'Wedding, Birthday Party, Baby Shower, Anniversary',
            themesSupported: 'Traditional, Floral, Rustic',
            location: 'Vellore, Ranipet, Tirupattur',
            minimumBudget: '40000',
            maximumBudget: '700000',
            availableDates: 'All days',
            averageRating: '4.6',
            averageResponseTime: '2',
            status: 'ACTIVE',
            verificationStatus: 'PENDING',
        },
        {
            businessName: 'Grand Celebrations',
            eventTypes: 'Wedding, Reception, Corporate Event, Concert',
            themesSupported: 'Luxury, Traditional, Modern',
            location: 'Thanjavur, Kumbakonam, Nagapattinam',
            minimumBudget: '80000',
            maximumBudget: '1800000',
            availableDates: 'All days',
            averageRating: '4.9',
            averageResponseTime: '1',
            status: 'ACTIVE',
            verificationStatus: 'VERIFIED',
        },
        {
            businessName: 'Skyline Events',
            eventTypes: 'Birthday Party, Wedding, Engagement, Corporate Event',
            themesSupported: 'Modern, Minimalist, Traditional',
            location: 'Kanyakumari, Nagercoil, Colachel',
            minimumBudget: '35000',
            maximumBudget: '650000',
            availableDates: 'All days',
            averageRating: '4.5',
            averageResponseTime: '2.5',
            status: 'ACTIVE',
            verificationStatus: 'VERIFIED',
        },
    ];

    for (let i = 0; i < vendors.length; i++) {
        const vendor = vendors[i]
        const profileData = vendorProfiles[i]

        if (!profileData) {
            console.log(`No profile data for vendor ${vendor.email}`)
            continue
        }

        // Create or update vendor profile
        const profile = await prisma.vendorProfile.upsert({
            where: { userId: vendor.id },
            update: profileData,
            create: {
                userId: vendor.id,
                ...profileData,
            },
        })

        console.log(`✓ Created profile for: ${vendor.name} (${vendor.email})`)
        console.log(`  Business: ${profile.businessName}`)
        console.log(`  Rating: ${profile.averageRating} | Response: ${profile.averageResponseTime}hrs`)
        console.log(`  Budget: ₹${profile.minimumBudget} - ₹${profile.maximumBudget}`)
        console.log('')
    }

    console.log('✅ Vendor profiles seeded successfully!')
}

main()
    .catch((e) => {
        console.error('Error seeding vendor profiles:', e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })