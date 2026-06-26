import { PrismaClient } from '@prisma/client'
import { z } from 'zod'

const prisma = new PrismaClient()

// Validation schemas
const sendInvitationSchema = z.object({
    requirementId: z.string(),
    vendorId: z.string(),
    message: z.string().optional(),
})

// @desc    Send invitation to vendor
// @route   POST /api/invitations/send
// @access  Private
export const sendInvitation = async (req, res) => {
    try {
        const validatedData = sendInvitationSchema.parse(req.body)
        const userId = req.user.userId

        const requirement = await prisma.eventRequirement.findUnique({
            where: { id: validatedData.requirementId },
        })

        if (!requirement) {
            return res.status(404).json({ success: false, error: "Event requirement not found" })
        }

        const vendor = await prisma.user.findUnique({
            where: { id: validatedData.vendorId },
        })

        if (!vendor || vendor.userType !== 'VENDOR') {
            return res.status(404).json({ success: false, error: "Vendor not found" })
        }

        const existingInvitation = await prisma.vendorInvitation.findUnique({
            where: {
                requirementId_vendorId: {
                    requirementId: validatedData.requirementId,
                    vendorId: validatedData.vendorId,
                },
            },
        })

        if (existingInvitation) {
            return res.status(400).json({ success: false, error: "Invitation already sent to this vendor" })
        }

        const invitation = await prisma.vendorInvitation.create({
            data: {
                requirementId: validatedData.requirementId,
                vendorId: validatedData.vendorId,
                invitedById: userId,
                message: validatedData.message,
            },
            include: {
                vendor: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        vendorProfile: {
                            select: {
                                businessName: true,
                                averageRating: true,
                            },
                        },
                    },
                },
                requirement: {
                    select: {
                        id: true,
                        eventName: true,
                        location: true,
                        budget: true,
                    },
                },
            },
        })

        res.status(201).json({
            success: true,
            message: "Invitation sent successfully",
            data: invitation,
        })
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ success: false, error: error.errors[0].message })
        }
        console.error('Error sending invitation:', error)
        res.status(500).json({ success: false, error: "Internal server error" })
    }
}

// @desc    Get invitations for a requirement
// @route   GET /api/invitations/requirement/:requirementId
// @access  Private
export const getRequirementInvitations = async (req, res) => {
    try {
        const { requirementId } = req.params

        const requirement = await prisma.eventRequirement.findUnique({
            where: { id: requirementId },
        })

        if (!requirement) {
            return res.status(404).json({ success: false, error: "Event requirement not found" })
        }

        const invitations = await prisma.vendorInvitation.findMany({
            where: { requirementId },
            include: {
                vendor: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        vendorProfile: {
                            select: {
                                businessName: true,
                                averageRating: true,
                                averageResponseTime: true,
                                location: true,
                                minimumBudget: true,
                                maximumBudget: true,
                            },
                        },
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        })

        res.json({
            success: true,
            data: invitations,
        })
    } catch (error) {
        console.error('Error fetching invitations:', error)
        res.status(500).json({ success: false, error: "Internal server error" })
    }
}

// @desc    Update invitation status (Accept/Reject)
// @route   PUT /api/invitations/:invitationId/status
// @access  Private
export const updateInvitationStatus = async (req, res) => {
    try {
        const { invitationId } = req.params
        const { status } = req.body
        const userId = req.user.userId

        if (!['ACCEPTED', 'REJECTED'].includes(status)) {
            return res.status(400).json({ success: false, error: "Invalid status" })
        }

        const invitation = await prisma.vendorInvitation.findUnique({
            where: { id: invitationId },
            include: {
                requirement: true,
            },
        })

        if (!invitation) {
            return res.status(404).json({ success: false, error: "Invitation not found" })
        }

        if (invitation.vendorId !== userId) {
            return res.status(403).json({ success: false, error: "Access denied" })
        }

        const updatedInvitation = await prisma.vendorInvitation.update({
            where: { id: invitationId },
            data: { status },
            include: {
                vendor: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        vendorProfile: {
                            select: {
                                businessName: true,
                                averageRating: true,
                            },
                        },
                    },
                },
                requirement: {
                    select: {
                        id: true,
                        eventName: true,
                        location: true,
                        budget: true,
                        createdBy: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
            },
        })

        res.json({
            success: true,
            message: `Invitation ${status.toLowerCase()} successfully`,
            data: updatedInvitation,
        })
    } catch (error) {
        console.error('Error updating invitation:', error)
        res.status(500).json({ success: false, error: "Internal server error" })
    }
}

// @desc    Get vendor's received invitations (PENDING only)
// @route   GET /api/invitations/my-invitations
// @access  Private (Vendor only)
export const getMyInvitations = async (req, res) => {
    try {
        const userId = req.user.userId

        const invitations = await prisma.vendorInvitation.findMany({
            where: {
                vendorId: userId,
                status: 'PENDING',
            },
            include: {
                requirement: {
                    select: {
                        id: true,
                        eventName: true,
                        category: true,
                        location: true,
                        guestCount: true,
                        budget: true,
                        theme: true,
                        additionalNotes: true,
                        createdAt: true,
                        status: true,
                    },
                },
                invitedBy: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        })

        res.json({
            success: true,
            data: invitations,
        })
    } catch (error) {
        console.error('Error fetching invitations:', error)
        res.status(500).json({ success: false, error: "Internal server error" })
    }
}

// @desc    Get vendor's invitation history (ALL statuses)
// @route   GET /api/invitations/my-history
// @access  Private (Vendor only)
export const getMyInvitationHistory = async (req, res) => {
    try {
        const userId = req.user.userId

        const invitations = await prisma.vendorInvitation.findMany({
            where: {
                vendorId: userId,
            },
            include: {
                requirement: {
                    select: {
                        id: true,
                        eventName: true,
                        category: true,
                        location: true,
                        guestCount: true,
                        budget: true,
                        theme: true,
                        additionalNotes: true,
                        createdAt: true,
                        status: true,
                    },
                },
                invitedBy: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
            orderBy: {
                updatedAt: 'desc',
            },
        })

        res.json({
            success: true,
            data: invitations,
        })
    } catch (error) {
        console.error('Error fetching invitation history:', error)
        res.status(500).json({ success: false, error: "Internal server error" })
    }
}

// @desc    Get all invitations for admin
// @route   GET /api/invitations/all
// @access  Private (Admin only)
export const getAllInvitations = async (req, res) => {
    try {
        const invitations = await prisma.vendorInvitation.findMany({
            include: {
                vendor: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        vendorProfile: {
                            select: {
                                businessName: true,
                                averageRating: true,
                            },
                        },
                    },
                },
                requirement: {
                    select: {
                        id: true,
                        eventName: true,
                        category: true,
                        location: true,
                        guestCount: true,
                        budget: true,
                        theme: true,
                        createdAt: true,
                        status: true,
                        createdBy: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
                invitedBy: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
            orderBy: {
                updatedAt: 'desc',
            },
        })

        res.json({
            success: true,
            data: invitations,
        })
    } catch (error) {
        console.error('Error fetching all invitations:', error)
        res.status(500).json({ success: false, error: "Internal server error" })
    }
}

// @desc    Get user's received responses (from accepted invitations)
// @route   GET /api/invitations/my-responses
// @access  Private (User)
export const getMyResponses = async (req, res) => {
    try {
        const userId = req.user.userId

        const invitations = await prisma.vendorInvitation.findMany({
            where: {
                invitedById: userId,
                status: { in: ['ACCEPTED', 'REJECTED'] },
            },
            include: {
                vendor: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        vendorProfile: {
                            select: {
                                businessName: true,
                                averageRating: true,
                                averageResponseTime: true,
                                location: true,
                            },
                        },
                    },
                },
                requirement: {
                    select: {
                        id: true,
                        eventName: true,
                        category: true,
                        location: true,
                        guestCount: true,
                        budget: true,
                        theme: true,
                        createdAt: true,
                    },
                },
            },
            orderBy: {
                updatedAt: 'desc',
            },
        })

        res.json({
            success: true,
            data: invitations,
        })
    } catch (error) {
        console.error('Error fetching responses:', error)
        res.status(500).json({ success: false, error: "Internal server error" })
    }
}