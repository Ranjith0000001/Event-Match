import express from 'express'
import {
    sendInvitation,
    getRequirementInvitations,
    updateInvitationStatus,
    getMyInvitations,
    getMyInvitationHistory,
    getAllInvitations,
    getMyResponses,
} from '../controllers/invitationController.js'
import { authenticateToken } from '../middleware/auth.js'

const router = express.Router()

// All routes require authentication
router.use(authenticateToken)

// Send invitation to vendor
router.post('/send', sendInvitation)

// Get invitations for a requirement
router.get('/requirement/:requirementId', getRequirementInvitations)

// Update invitation status (Accept/Reject)
router.put('/:invitationId/status', updateInvitationStatus)

// Get vendor's received invitations (PENDING only)
router.get('/my-invitations', getMyInvitations)

// Get vendor's invitation history (ALL statuses)
router.get('/my-history', getMyInvitationHistory)

// Get all invitations (Admin only)
router.get('/all', getAllInvitations)

// Get user's received responses (from accepted/rejected invitations)
router.get('/my-responses', getMyResponses)

export default router
