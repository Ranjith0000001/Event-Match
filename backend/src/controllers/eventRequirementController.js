import { PrismaClient } from '@prisma/client'
import { z } from 'zod'

const prisma = new PrismaClient()

// Validation schemas
const createEventRequirementSchema = z.object({
    eventName: z.string().min(2, "Event name is required"),
    category: z.string().min(2, "Category is required"),
    location: z.string().min(2, "Location is required"),
    guestCount: z.number().positive("Guest count must be positive"),
    budget: z.string().min(1, "Budget is required"),
    theme: z.string().min(2, "Theme is required"),
    additionalNotes: z.string().optional(),
})

const updateEventRequirementSchema = z.object({
    eventName: z.string().min(2).optional(),
    category: z.string().min(2).optional(),
    location: z.string().min(2).optional(),
    guestCount: z.number().positive().optional(),
    budget: z.string().min(1).optional(),
    theme: z.string().min(2).optional(),
    additionalNotes: z.string().optional(),
    status: z.enum(["PENDING", "APPROVED", "REJECTED"]).optional(),
})

// @desc    Get all event requirements
// @route   GET /api/event-requirements
// @access  Private
export const getEventRequirements = async (req, res) => {
    try {
        const { status, category, page = 1, limit = 10 } = req.query
        const skip = (parseInt(page) - 1) * parseInt(limit)

        const where = {}
        if (status) where.status = status
        if (category) where.category = category

        const [eventRequirements, total] = await Promise.all([
            prisma.eventRequirement.findMany({
                where,
                include: {
                    createdBy: {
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
                skip,
                take: parseInt(limit),
            }),
            prisma.eventRequirement.count({ where }),
        ])

        res.json({
            success: true,
            data: eventRequirements,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit)),
            },
        })
    } catch (error) {
        console.error('Error fetching event requirements:', error)
        res.status(500).json({ success: false, error: "Internal server error" })
    }
}

// @desc    Get single event requirement
// @route   GET /api/event-requirements/:id
// @access  Private
export const getEventRequirementById = async (req, res) => {
    try {
        const { id } = req.params

        const eventRequirement = await prisma.eventRequirement.findUnique({
            where: { id },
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

        if (!eventRequirement) {
            return res.status(404).json({ success: false, error: "Event requirement not found" })
        }

        res.json({
            success: true,
            data: eventRequirement,
        })
    } catch (error) {
        console.error('Error fetching event requirement:', error)
        res.status(500).json({ success: false, error: "Internal server error" })
    }
}

// @desc    Create event requirement
// @route   POST /api/event-requirements
// @access  Private
export const createEventRequirement = async (req, res) => {
    try {
        const validatedData = createEventRequirementSchema.parse(req.body)
        const userId = req.user.userId

        const eventRequirement = await prisma.eventRequirement.create({
            data: {
                ...validatedData,
                createdById: userId,
            },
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

        res.status(201).json({
            success: true,
            message: "Event requirement created successfully",
            data: eventRequirement,
        })
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ success: false, error: error.errors[0].message })
        }
        console.error('Error creating event requirement:', error)
        res.status(500).json({ success: false, error: "Internal server error" })
    }
}

// @desc    Update event requirement
// @route   PUT /api/event-requirements/:id
// @access  Private
export const updateEventRequirement = async (req, res) => {
    try {
        const { id } = req.params
        const validatedData = updateEventRequirementSchema.parse(req.body)

        const eventRequirement = await prisma.eventRequirement.findUnique({
            where: { id },
        })

        if (!eventRequirement) {
            return res.status(404).json({ success: false, error: "Event requirement not found" })
        }

        const updatedEventRequirement = await prisma.eventRequirement.update({
            where: { id },
            data: validatedData,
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

        res.json({
            success: true,
            message: "Event requirement updated successfully",
            data: updatedEventRequirement,
        })
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ success: false, error: error.errors[0].message })
        }
        console.error('Error updating event requirement:', error)
        res.status(500).json({ success: false, error: "Internal server error" })
    }
}

// @desc    Get current user's event requirements
// @route   GET /api/event-requirement/my-requirements
// @access  Private
export const getMyEventRequirements = async (req, res) => {
    try {
        const userId = req.user.userId

        const requirements = await prisma.eventRequirement.findMany({
            where: {
                createdById: userId,
            },
            include: {
                createdBy: {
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
            data: requirements,
        })
    } catch (error) {
        console.error('Error fetching my event requirements:', error)
        res.status(500).json({ success: false, error: "Internal server error" })
    }
}

// @desc    Delete event requirement
// @route   DELETE /api/event-requirements/:id
// @access  Private
export const deleteEventRequirement = async (req, res) => {
    try {
        const { id } = req.params

        const eventRequirement = await prisma.eventRequirement.findUnique({
            where: { id },
        })

        if (!eventRequirement) {
            return res.status(404).json({ success: false, error: "Event requirement not found" })
        }

        await prisma.eventRequirement.delete({
            where: { id },
        })

        res.json({
            success: true,
            message: "Event requirement deleted successfully",
        })
    } catch (error) {
        console.error('Error deleting event requirement:', error)
        res.status(500).json({ success: false, error: "Internal server error" })
    }
}