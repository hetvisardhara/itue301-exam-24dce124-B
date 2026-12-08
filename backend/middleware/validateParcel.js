const SERVICE_TYPES = ['standard', 'express'];

module.exports = (req, res, next) => {
  const { destinationCity, weightKg, serviceType } = req.body;

  if (typeof destinationCity !== 'string' || destinationCity.trim() === '') {
    return res.status(400).json({ success: false, message: 'destinationCity must be a non-empty string' });
  }
  if (weightKg === undefined || weightKg === null || weightKg === '' || Number.isNaN(Number(weightKg))) {
    return res.status(400).json({ success: false, message: 'weightKg must be a number' });
  }
  if (serviceType !== undefined && !SERVICE_TYPES.includes(serviceType)) {
    return res.status(400).json({ success: false, message: 'serviceType must be standard or express' });
  }
  next();
};
