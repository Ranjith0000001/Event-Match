import express from 'express'
import {
    getEventRequirements,
    getEventRequirementById,
    createEventRequirement,
    updateEventRequirement,
    deleteEventRequirement,
    getMyEventRequirements,
} from '../controllers/eventRequirementController.js'
import { authenticateToken } from '../middleware/auth.js'

const router = express.Router()

// All routes require authentication
router.use(authenticateToken)

// Event Requirement routes
router.get('/', getEventRequirements)
router.get('/my-requirements', getMyEventRequirements)
router.get('/:id', getEventRequirementById)
router.post('/', createEventRequirement)
router.put('/:id', updateEventRequirement)
router.delete('/:id', deleteEventRequirement)

export default router
