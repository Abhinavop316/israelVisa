const mongoose = require('mongoose');
const clientModel = require('../models/client.model');
const { sendApplicationConfirmation } = require('../services/email.service');

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const publicClient = (client) => {
  if (!client) return client;
  const value = typeof client.toObject === 'function' ? client.toObject() : client;
  delete value.Password;
  return value;
};

const approvedFieldsMissing = (application) => {
  const required = [
    ['placeOfIssue', 'Issued At'],
    ['issueDate', 'Date of Issue'],
    ['expiryDate', 'Valid Until'],
    ['entries', 'Entrances'],
  ];
  const missing = required.filter(([field]) => !String(application[field] || '').trim()).map(([, label]) => label);
  if (!String(application.eVisaNumber || application.stickerNumber || '').trim()) missing.push('Visa No.');
  if (!String(application.referenceNo || application.refNo || '').trim()) missing.push('Request Id');
  return missing;
};

exports.listClients = async (_req, res) => {
  try {
    const clients = await clientModel.find().select('-Password').sort({ createdAt: -1 }).lean();
    return res.status(200).json(clients);
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Could not load applications.', error: error.message });
  }
};

exports.createClient = async (req, res) => {
  try {
    const body = req.body || {};
    const fullName = typeof body.FullName === 'string' ? body.FullName.trim() : '';
    const passportNumber = typeof body.PassportNumber === 'string' ? body.PassportNumber.trim().toUpperCase() : '';
    const referenceNo = typeof (body.referenceNo || body.refNo) === 'string' ? String(body.referenceNo || body.refNo).trim() : '';

    if (!fullName || !passportNumber) {
      return res.status(400).json({ success: false, message: 'Full Name and Passport Number are required.' });
    }

    if (String(body.Status || '').trim().toLowerCase() === 'approved') {
      const missing = approvedFieldsMissing({
        ...body,
        referenceNo: body.referenceNo || body.refNo || referenceNo,
      });
      if (missing.length) {
        return res.status(400).json({ success: false, message: `Approved applications require: ${missing.join(', ')}.` });
      }
    }

    if (referenceNo) {
      const duplicateReference = await clientModel.findOne({ $or: [{ referenceNo }, { refNo: referenceNo }] }).select('_id');
      if (duplicateReference) {
        return res.status(409).json({ success: false, message: `Reference number ${referenceNo} already exists.` });
      }
    }

    const client = await clientModel.create({
      Category: body.Category || 'Tourist Visa',
      FullName: fullName,
      GivenName: typeof body.GivenName === 'string' ? body.GivenName.trim() : '',
      Surname: typeof body.Surname === 'string' ? body.Surname.trim() : '',
      Email: typeof body.Email === 'string' ? body.Email.trim() : '',
      Gender: body.Gender || 'MALE',
      Address: typeof body.Address === 'string' ? body.Address.trim() : '',
      telephone: typeof body.telephone === 'string' ? body.telephone.trim() : '',
      DOB: body.DOB || null,
      POB: typeof body.POB === 'string' ? body.POB.trim() : '',
      CountryofCitizenship: body.CountryofCitizenship || 'INDIA',
      PassportNumber: passportNumber,
      Status: body.Status || 'Under Review',
      Paragraph: typeof body.Paragraph === 'string' ? body.Paragraph.trim() : 'Your application is under review.',
      Password: typeof body.Password === 'string' ? body.Password : undefined,
      eVisaNumber: body.eVisaNumber || '',
      referenceNo,
      refNo: referenceNo,
      stickerNumber: body.stickerNumber || body.StickerNumber || '',
      issueDate: body.issueDate || '',
      expiryDate: body.expiryDate || '',
      durationOfStay: body.durationOfStay || '',
      entries: body.entries || '',
      placeOfIssue: body.placeOfIssue || '',
      remarks: body.remarks || '',
      visaFee: body.visaFee || '',
      travelDocType: body.travelDocType || 'INTERNATIONAL PASSPORT',
      travelDocIssue: body.travelDocIssue || '',
      travelDocExpiry: body.travelDocExpiry || '',
      photo: body.photo || '',
    });

    let emailResult = { sent: false, reason: 'not-configured' };
    try {
      emailResult = await sendApplicationConfirmation(client);
    } catch (emailError) {
      // Keep the saved application successful even if the mail provider is temporarily unavailable.
      console.error('Application confirmation email could not be sent:', emailError.message);
      emailResult = { sent: false, reason: 'delivery-failed' };
    }

    return res.status(201).json({
      success: true,
      message: 'Application registered successfully.',
      emailSent: emailResult.sent,
      emailReason: emailResult.reason,
      client: publicClient(client),
    });
  } catch (error) {
    const status = error.code === 11000 ? 409 : error.name === 'ValidationError' || error.name === 'CastError' ? 400 : 500;
    return res.status(status).json({ success: false, message: error.message || 'Could not create application.' });
  }
};

exports.getAClients = async (req, res) => {
  const body = req.body || {};
  const { Email, Password, PassportNumber, identNum, stickerNumber, StickerNumber, refNo, referenceNo, eVisaNumber, place, DOB } = body;
  const passportToSearch = String(PassportNumber || identNum || '').trim();
  const stickerToSearch = String(stickerNumber || StickerNumber || '').trim();

  try {
    if (Password !== undefined) {
      if (!Email || !String(Email).trim() || !String(Password).trim()) {
        return res.status(400).json({ success: false, message: 'Email ID and Password are required.' });
      }
      const client = await clientModel.findOne({ Email: { $regex: `^${escapeRegex(String(Email).trim())}$`, $options: 'i' } });
      if (!client || client.Password !== String(Password).trim()) {
        return res.status(401).json({ success: false, message: 'Invalid Email ID or Password.' });
      }
      return res.status(200).json(publicClient(client));
    }

    let query = null;
    if (passportToSearch && stickerToSearch) {
      query = {
        PassportNumber: { $regex: `^${escapeRegex(passportToSearch)}$`, $options: 'i' },
        stickerNumber: { $regex: `^${escapeRegex(stickerToSearch)}$`, $options: 'i' },
      };
    } else if (passportToSearch) {
      query = { PassportNumber: { $regex: `^${escapeRegex(passportToSearch)}$`, $options: 'i' } };
    } else if (stickerToSearch) {
      query = { stickerNumber: { $regex: `^${escapeRegex(stickerToSearch)}$`, $options: 'i' } };
    } else if (refNo || referenceNo) {
      const value = String(refNo || referenceNo).trim();
      query = { $or: [{ refNo: { $regex: `^${escapeRegex(value)}$`, $options: 'i' } }, { referenceNo: { $regex: `^${escapeRegex(value)}$`, $options: 'i' } }] };
    } else if (eVisaNumber) {
      query = { eVisaNumber: { $regex: `^${escapeRegex(String(eVisaNumber).trim())}$`, $options: 'i' } };
    } else if (Email) {
      query = { Email: { $regex: `^${escapeRegex(String(Email).trim())}$`, $options: 'i' } };
    }

    if (!query) return res.status(400).json({ success: false, message: 'Provide a passport number, sticker number, reference number, eVISA number, or email.' });

    if (place !== undefined && String(place).trim()) {
      const placeAliases = {
        delhi: ['Delhi'],
        mumbai: ['Mumbai'],
        bengaluru: ['Bengaluru', 'Bangaluru'],
      };
      const selectedPlace = placeAliases[String(place).trim().toLowerCase()];
      if (!selectedPlace) {
        return res.status(400).json({ success: false, message: 'Choose Delhi, Mumbai, or Bengaluru.' });
      }
      const placePattern = `^(?:${selectedPlace.map(escapeRegex).join('|')})$`;
      query = { $and: [query, { POB: { $regex: placePattern, $options: 'i' } }] };
    }

    if (DOB !== undefined && String(DOB).trim()) {
      const dateOfBirth = new Date(`${String(DOB).trim()}T00:00:00.000Z`);
      if (Number.isNaN(dateOfBirth.getTime())) {
        return res.status(400).json({ success: false, message: 'Enter a valid date of birth.' });
      }
      const followingDay = new Date(dateOfBirth);
      followingDay.setUTCDate(followingDay.getUTCDate() + 1);
      query = { $and: [query, { DOB: { $gte: dateOfBirth, $lt: followingDay } }] };
    }

    const client = await clientModel.findOne(query);
    if (!client) {
      return res.status(404).json({ success: false, message: 'No matching application record found. Check the details and try again.' });
    }
    return res.status(200).json(publicClient(client));
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Could not look up the application.', error: error.message });
  }
};

exports.editClient = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ success: false, message: 'Invalid application ID.' });

  const body = req.body || {};
  const updates = {};
  const allowed = ['Category', 'FullName', 'GivenName', 'Surname', 'Email', 'Gender', 'Address', 'telephone', 'DOB', 'POB', 'CountryofCitizenship', 'PassportNumber', 'Status', 'Paragraph', 'eVisaNumber', 'stickerNumber', 'issueDate', 'expiryDate', 'durationOfStay', 'entries', 'placeOfIssue', 'remarks', 'visaFee', 'travelDocType', 'travelDocIssue', 'travelDocExpiry', 'photo'];
  for (const field of allowed) {
    if (Object.prototype.hasOwnProperty.call(body, field)) updates[field] = body[field];
  }
  if (Object.prototype.hasOwnProperty.call(body, 'referenceNo') || Object.prototype.hasOwnProperty.call(body, 'refNo')) {
    const referenceNo = String(body.referenceNo || body.refNo || '').trim();
    updates.referenceNo = referenceNo;
    updates.refNo = referenceNo;
  }
  if (typeof updates.FullName === 'string') updates.FullName = updates.FullName.trim();
  if (typeof updates.PassportNumber === 'string') updates.PassportNumber = updates.PassportNumber.trim().toUpperCase();
  if (typeof updates.Email === 'string') updates.Email = updates.Email.trim();
  if (updates.DOB === '') updates.DOB = null;

  try {
    if (String(updates.Status || '').trim().toLowerCase() === 'approved') {
      const current = await clientModel.findById(id).lean();
      if (!current) return res.status(404).json({ success: false, message: 'Application not found.' });
      const candidate = { ...current, ...updates };
      const missing = approvedFieldsMissing(candidate);
      if (missing.length) {
        return res.status(400).json({ success: false, message: `Approved applications require: ${missing.join(', ')}.` });
      }
    }
    const client = await clientModel.findByIdAndUpdate(id, updates, { new: true, runValidators: true }).select('-Password');
    if (!client) return res.status(404).json({ success: false, message: 'Application not found.' });
    return res.status(200).json({ success: true, message: 'Application updated successfully.', client });
  } catch (error) {
    const status = error.code === 11000 ? 409 : error.name === 'ValidationError' || error.name === 'CastError' ? 400 : 500;
    return res.status(status).json({ success: false, message: error.message || 'Could not update application.' });
  }
};

exports.deleteClient = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ success: false, message: 'Invalid application ID.' });
  try {
    const client = await clientModel.findByIdAndDelete(id).select('-Password');
    if (!client) return res.status(404).json({ success: false, message: 'Application not found.' });
    return res.status(200).json({ success: true, message: 'Application deleted successfully.', client });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Could not delete application.', error: error.message });
  }
};
