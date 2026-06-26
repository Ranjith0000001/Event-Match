import express from 'express'
import {
    getVendorProfile,
    updateVendorProfile,
    getAllVendors,
} from '../controllers/vendorProfileController.js'
import { authenticateToken } from '../middleware/auth.js'

const router = express.Router()

// All routes require authentication
router.use(authenticateToken)

// Vendor Profile routes
router.get('/my-profile', getVendorProfile)
router.put('/my-profile', updateVendorProfile)

// Get all vendors (Admin only)
router.get('/all', getAllVendors)

export default router