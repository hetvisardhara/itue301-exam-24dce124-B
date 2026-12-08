const express = require('express');
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const parcelEvents = require('../events/parcelEvents');

const router = express.Router();
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

// charge = 50 + 20 * weightKg, x1.5 for express, rounded to nearest rupee
const calculateCharge = (weightKg, serviceType) => {
  const base = 50 + 20 * weightKg;
  return Math.round(serviceType === 'express' ? base * 1.5 : base);
};

const generateTrackingId = () =>
  'SP' + Date.now() + Math.floor(1000 + Math.random() * 9000);

// POST /api/v1/parcels - customer books a parcel
router.post('/', authGuard, authorize('customer'), validateParcel, async (req, res, next) => {
  try {
    const { originHubId, destinationCity, serviceType = 'standard' } = req.body;
    const weightKg = Number(req.body.weightKg);

    const hub = await Hub.findById(originHubId);
    if (!hub || !hub.isOperational) {
      return res.status(400).json({ success: false, message: 'Origin hub does not exist or is not operational' });
    }

    const parcel = await Parcel.create({
      trackingId: generateTrackingId(),
      customerId: req.user.id,
      originHubId,
      destinationCity,
      weightKg,
      serviceType,
      charge: calculateCharge(weightKg, serviceType), // client-sent charge is ignored
    });

    const customer = await Customer.findById(req.user.id);
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      email: customer ? customer.email : null,
    });

    res.status(201).json({ success: true, parcel });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/parcels/my - logged-in customer's parcels, newest first
router.get('/my', authGuard, authorize('customer'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');
    res.status(200).json({ success: true, parcels });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/parcels/:id/cancel - owner only, only while booked
router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({ success: false, message: 'Parcel not found' });
    }
    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only cancel your own parcels' });
    }
    if (parcel.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled' });
    }
    parcel.status = 'cancelled';
    await parcel.save();
    res.status(200).json({ success: true, parcel });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/parcels/:id/status - agent moves parcel forward by exactly one step
router.patch('/:id/status', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({ success: false, message: 'Parcel not found' });
    }
    const current = FLOW.indexOf(parcel.status);
    const next_ = FLOW.indexOf(req.body.status);
    if (current === -1 || next_ === -1 || next_ !== current + 1) {
      return res.status(400).json({
        success: false,
        message: `Invalid status change. Order is: ${FLOW.join(' -> ')}`,
      });
    }
    parcel.status = req.body.status;
    await parcel.save();
    res.status(200).json({ success: true, parcel });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
