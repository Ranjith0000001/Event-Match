import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// @desc    Find matching vendors for an event requirement
// @route   POST /api/matching/find-vendors/:requirementId
// @access  Private
export const findMatchingVendors = async (req, res) => {
    try {
        const { requirementId } = req.params
        const userId = req.user.userId

        // Get the event requirement
        const requirement = await prisma.eventRequirement.findUnique({
            where: { id: requirementId },
            include: {
                createdBy: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
        })

        if (!requirement) {
            return res.status(404).json({ success: false, error: "Event requirement not found" })
        }

        // Allow any authenticated user to find vendors for any requirement
        // (Users can browse and match with vendors for any event requirement)

        // Parse budget (remove currency symbols and convert to number)
        const customerBudget = parseFloat(requirement.budget.replace(/[^0-9.]/g, ''))
        const maxBudget = customerBudget * 1.2 // 20% higher

        // Get all active vendors with profiles
        const vendors = await prisma.user.findMany({
            where: {
                userType: 'VENDOR',
                isActive: true,
                vendorProfile: {
                    isNot: null,
                },
            },
            include: {
                vendorProfile: true,
            },
        })

        // Filter and score vendors
        const matchedVendors = []

        for (const vendor of vendors) {
            const profile = vendor.vendorProfile
            if (!profile) continue

            // Parse vendor budget range
            const vendorMinBudget = parseFloat(profile.minimumBudget || '0')
            const vendorMaxBudget = parseFloat(profile.maximumBudget || '999999999')

            // Check mandatory conditions
            // 1. Event Name match (partial matching - LIKE operator)
            const vendorEventTypes = profile.eventTypes?.toLowerCase().split(',').map(t => t.trim()) || []
            const searchEventType = requirement.eventName.toLowerCase().trim()
            const matchesEventType = vendorEventTypes.some(type => {
                // Check if vendor's event type contains the search term OR search term contains vendor's event type
                // This handles: "Birthday" matches "Birthday Party" and vice versa
                return type.includes(searchEventType) || searchEventType.includes(type)
            })

            // 2. Location match (partial matching)
            const matchesLocation = profile.location?.toLowerCase().includes(requirement.location?.toLowerCase() || '') ||
                requirement.location?.toLowerCase().includes(profile.location?.toLowerCase() || '')

            // 3. Theme match (partial matching)
            const vendorThemes = profile.themesSupported?.toLowerCase().split(',').map(t => t.trim()) || []
            const searchTheme = requirement.theme?.toLowerCase().trim() || ''
            const matchesTheme = vendorThemes.some(theme => {
                // Partial matching for themes
                return theme.includes(searchTheme) || searchTheme.includes(theme)
            })

            // 4. Budget check (vendor's max budget should cover customer's budget + 20%)
            const matchesBudget = vendorMaxBudget >= customerBudget && vendorMinBudget <= maxBudget

            // 5. Availability check (simplified - check if vendor's availableDates includes the event date)
            const eventDate = new Date(requirement.eventDate)
            const dayOfWeek = eventDate.toLocaleDateString('en-US', { weekday: 'long' })
            const availableDates = profile.availableDates?.toLowerCase() || ''
            const matchesAvailability = availableDates.includes('all') ||
                availableDates.includes(dayOfWeek.toLowerCase()) ||
                availableDates.includes('weekends') && (dayOfWeek === 'Saturday' || dayOfWeek === 'Sunday')

            // If all mandatory conditions pass, add to results
            if (matchesEventType && matchesLocation && matchesTheme && matchesBudget && matchesAvailability) {
                // Calculate score
                const rating = parseFloat(profile.averageRating || '0')
                const responseTime = parseFloat(profile.averageResponseTime || '999')

                matchedVendors.push({
                    id: vendor.id,
                    name: vendor.name,
                    email: vendor.email,
                    businessName: profile.businessName,
                    location: profile.location,
                    eventTypes: profile.eventTypes,
                    themesSupported: profile.themesSupported,
                    minimumBudget: profile.minimumBudget,
                    maximumBudget: profile.maximumBudget,
                    averageRating: profile.averageRating,
                    averageResponseTime: profile.averageResponseTime,
                    status: profile.status,
                    verificationStatus: profile.verificationStatus,
                    score: {
                        rating,
                        responseTime,
                    },
                })
            }
        }

        // Sort by rating (descending) then response time (ascending)
        matchedVendors.sort((a, b) => {
            const ratingDiff = b.score.rating - a.score.rating
            if (ratingDiff !== 0) return ratingDiff
            return a.score.responseTime - b.score.responseTime
        })

        res.json({
            success: true,
            data: {
                requirement,
                matchedVendors,
                totalMatches: matchedVendors.length,
            },
        })
    } catch (error) {
        console.error('Error finding matching vendors:', error)
        res.status(500).json({ success: false, error: "Internal server error" })
    }
}