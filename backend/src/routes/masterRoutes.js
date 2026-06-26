import express from 'express'
import {
    getEventNames,
    createEventName,
    updateEventName,
    deleteEventName,
    getThemes,
    createTheme,
    updateTheme,
    deleteTheme,
} from '../controllers/masterController.js'
import { authenticateToken } from '../middleware/auth.js'

const router = express.Router()

// All routes require authentication
router.use(authenticateToken)

// Event Names routes
router.get('/event-names', getEventNames)
router.post('/event-names', createEventName)
router.put('/event-names/:id', updateEventName)
router.delete('/event-names/:id', deleteEventName)

// Themes routes
router.get('/themes', getThemes)
router.post('/themes', createTheme)
router.put('/themes/:id', updateTheme)
router.delete('/themes/:id', deleteTheme)

export default router