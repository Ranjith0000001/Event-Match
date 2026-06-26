import { PrismaClient } from '@prisma/client'
import { z } from 'zod'

const prisma = new PrismaClient()

// Validation schemas
const vendorProfileSchema = z.object({
    businessName: z.string().optional(),
    eventTypes: z.string().optional(),
    themesSupported: z.string().optional(),
    location: z.string().optional(),
    minimumBudget: z.string().optional(),
    maximumBudget: z.string().optional(),
    availableDates: z.string().optional(),
    averageRating: z.string().optional(),
    averageResponseTime: z.string().optional(),
    status: z.string().optional(),
    verificationStatus: z.string().optional(),
})

// @desc    Get vendor profile
// @route   GET /api/vendor-profile/my-profile
// @access  Private
export const getVendorProfile = async (req, res) => {
    try {
        const userId = req.user.userId

        const profile = await prisma.vendorProfile.findUnique({
            where: { userId },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phone: true,
                        userType: true,
                        role: true,
                    },
                },
            },
        })

        if (!profile) {
            // Return empty profile if not found
            return res.json({
                success: true,
                data: null,
            })
        }

        res.json({
            success: true,
            data: profile,
        })
    } catch (error) {
        console.error('Error fetching vendor profile:', error)
        res.status(500).json({ success: false, error: "Internal server error" })
    }
}

// @desc    Create/Update vendor profile
// @route   PUT /api/vendor-profile/my-profile
// @access  Private
export const updateVendorProfile = async (req, res) => {
    try {
        const validatedData = vendorProfileSchema.parse(req.body)
        const userId = req.user.userId

        // Check if profile exists
        const existingProfile = await prisma.vendorProfile.findUnique({
            where: { userId },
        })

        let profile
        if (existingProfile) {
            // Update existing profile
            profile = await prisma.vendorProfile.update({
                where: { userId },
                data: validatedData,
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            phone: true,
                        },
                    },
                },
            })
        } else {
            // Create new profile
            profile = await prisma.vendorProfile.create({
                data: {
                    userId,
                    ...validatedData,
                },
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            phone: true,
                        },
                    },
                },
            })
        }

        res.json({
            success: true,
            message: existingProfile ? "Profile updated successfully" : "Profile created successfully",
            data: profile,
        })
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ success: false, error: error.errors[0].message })
        }
        console.error('Error updating vendor profile:', error)
        res.status(500).json({ success: false, error: "Internal server error" })
    }
}

// @desc    Get all vendors (Admin only)
// @route   GET /api/vendor-profile/all
// @access  Private (Admin only)
export const getAllVendors = async (req, res) => {
    try {
        const vendors = await prisma.user.findMany({
            where: {
                userType: 'VENDOR',
            },
            select: {
                id: true,
                email: true,
                name: true,
                phone: true,
                userType: true,
                role: true,
                isActive: true,
                createdAt: true,
                vendorProfile: {
                    select: {
                        id: true,
                        businessName: true,
                        eventTypes: true,
                        themesSupported: true,
                        location: true,
                        minimumBudget: true,
                        maximumBudget: true,
                        availableDates: true,
                        averageRating: true,
                        averageResponseTime: true,
                        status: true,
                        verificationStatus: true,
                    },
                },
            },
        })

        res.json({
            success: true,
            data: vendors,
        })
    } catch (error) {
        console.error('Error fetching all vendors:', error)
        res.status(500).json({ success: false, error: "Internal server error" })
    }
}
