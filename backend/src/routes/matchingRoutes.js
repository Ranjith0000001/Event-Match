import express from 'express'
import { findMatchingVendors } from '../controllers/matchingController.js'
import { authenticateToken } from '../middleware/auth.js'

const router = express.Router()

// All routes require authentication
router.use(authenticateToken)

// Find matching vendors for an event requirement
router.post('/find-vendors/:requirementId', findMatchingVendors)

export default router