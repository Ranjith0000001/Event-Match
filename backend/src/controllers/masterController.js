import { PrismaClient } from '@prisma/client'
import { z } from 'zod'

const prisma = new PrismaClient()

// Validation schemas
const masterItemSchema = z.object({
    name: z.string().min(1, "Name is required"),
    description: z.string().optional(),
    isActive: z.boolean().default(true),
})

// @desc    Get all event names
// @route   GET /api/master/event-names
// @access  Private
export const getEventNames = async (req, res) => {
    try {
        const eventNames = await prisma.masterEventName.findMany({
            orderBy: { name: 'asc' },
        })

        res.json({
            success: true,
            data: eventNames,
        })
    } catch (error) {
        console.error('Error fetching event names:', error)
        res.status(500).json({ success: false, error: "Internal server error" })
    }
}

// @desc    Create event name
// @route   POST /api/master/event-names
// @access  Private
export const createEventName = async (req, res) => {
    try {
        const validatedData = masterItemSchema.parse(req.body)

        const eventName = await prisma.masterEventName.create({
            data: validatedData,
        })

        res.status(201).json({
            success: true,
            message: "Event name created successfully",
            data: eventName,
        })
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ success: false, error: error.errors[0].message })
        }
        console.error('Error creating event name:', error)
        res.status(500).json({ success: false, error: "Internal server error" })
    }
}

// @desc    Update event name
// @route   PUT /api/master/event-names/:id
// @access  Private
export const updateEventName = async (req, res) => {
    try {
        const { id } = req.params
        const validatedData = masterItemSchema.parse(req.body)

        const eventName = await prisma.masterEventName.update({
            where: { id },
            data: validatedData,
        })

        res.json({
            success: true,
            message: "Event name updated successfully",
            data: eventName,
        })
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ success: false, error: error.errors[0].message })
        }
        console.error('Error updating event name:', error)
        res.status(500).json({ success: false, error: "Internal server error" })
    }
}

// @desc    Delete event name
// @route   DELETE /api/master/event-names/:id
// @access  Private
export const deleteEventName = async (req, res) => {
    try {
        const { id } = req.params

        await prisma.masterEventName.delete({
            where: { id },
        })

        res.json({
            success: true,
            message: "Event name deleted successfully",
        })
    } catch (error) {
        console.error('Error deleting event name:', error)
        res.status(500).json({ success: false, error: "Internal server error" })
    }
}

// @desc    Get all themes
// @route   GET /api/master/themes
// @access  Private
export const getThemes = async (req, res) => {
    try {
        const themes = await prisma.masterTheme.findMany({
            orderBy: { name: 'asc' },
        })

        res.json({
            success: true,
            data: themes,
        })
    } catch (error) {
        console.error('Error fetching themes:', error)
        res.status(500).json({ success: false, error: "Internal server error" })
    }
}

// @desc    Create theme
// @route   POST /api/master/themes
// @access  Private
export const createTheme = async (req, res) => {
    try {
        const validatedData = masterItemSchema.parse(req.body)

        const theme = await prisma.masterTheme.create({
            data: validatedData,
        })

        res.status(201).json({
            success: true,
            message: "Theme created successfully",
            data: theme,
        })
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ success: false, error: error.errors[0].message })
        }
        console.error('Error creating theme:', error)
        res.status(500).json({ success: false, error: "Internal server error" })
    }
}

// @desc    Update theme
// @route   PUT /api/master/themes/:id
// @access  Private
export const updateTheme = async (req, res) => {
    try {
        const { id } = req.params
        const validatedData = masterItemSchema.parse(req.body)

        const theme = await prisma.masterTheme.update({
            where: { id },
            data: validatedData,
        })

        res.json({
            success: true,
            message: "Theme updated successfully",
            data: theme,
        })
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ success: false, error: error.errors[0].message })
        }
        console.error('Error updating theme:', error)
        res.status(500).json({ success: false, error: "Internal server error" })
    }
}

// @desc    Delete theme
// @route   DELETE /api/master/themes/:id
// @access  Private
export const deleteTheme = async (req, res) => {
    try {
        const { id } = req.params

        await prisma.masterTheme.delete({
            where: { id },
        })

        res.json({
            success: true,
            message: "Theme deleted successfully",
        })
    } catch (error) {
        console.error('Error deleting theme:', error)
        res.status(500).json({ success: false, error: "Internal server error" })
    }
}