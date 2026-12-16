import StoreSettings from '../models/StoreSettings.js';
import { AppError } from '../utils/AppError.js';
import { successResponse } from '../utils/apiResponse.js';
import { validateStoreSettings } from '../utils/storeSettingsValidation.js';

const DEFAULT_SETTINGS = {
  contactEmail: 'hello@threewhiskbakery.com',
  phone: '(555) 012-8888',
  address: '18 Whisk Street, Bakery District',
};

function publicSettings(settings) {
  return {
    contactEmail: settings.contactEmail,
    phone: settings.phone,
    address: settings.address,
    updatedAt: settings.updatedAt,
  };
}

export async function getSettings(_req, res) {
  let settings = await StoreSettings.findOne({ key: 'store' }).lean();
  if (!settings) {
    try {
      settings = await StoreSettings.create({ key: 'store', ...DEFAULT_SETTINGS });
    } catch (error) {
      if (error.code !== 11000) throw error;
      settings = await StoreSettings.findOne({ key: 'store' }).lean();
      if (!settings) throw error;
    }
  }
  return successResponse(res, { settings: publicSettings(settings) }, 'Store settings loaded');
}

export async function updateSettings(req, res) {
  const payload = validateStoreSettings(req.body);
  const settings = await StoreSettings.findOneAndUpdate(
    { key: 'store' },
    { $set: payload, $setOnInsert: { key: 'store' } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  ).lean();
  if (!settings) throw new AppError('Unable to save store settings', 500);
  return successResponse(res, { settings: publicSettings(settings) }, 'Store settings updated');
}
