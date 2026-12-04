const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const catchAsync = require('../utils/catchAsync');

// GET /api/v1/user/addresses
const getAddresses = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);
  res.status(200).json(new ApiResponse(200, user.addresses, 'Addresses retrieved.'));
});

// POST /api/v1/user/addresses
const addAddress = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (req.body.isDefault) {
    user.addresses.forEach((addr) => {
      addr.isDefault = false;
    });
  }

  user.addresses.push(req.body);
  await user.save();

  res.status(201).json(new ApiResponse(201, user.addresses, 'Address added.'));
});

// PUT /api/v1/user/addresses/:id
const updateAddress = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user._id);
  const address = user.addresses.id(req.params.id);
  if (!address) return next(ApiError.notFound('Address not found.'));

  if (req.body.isDefault) {
    user.addresses.forEach((addr) => {
      addr.isDefault = false;
    });
  }

  Object.assign(address, req.body);
  await user.save();

  res.status(200).json(new ApiResponse(200, user.addresses, 'Address updated.'));
});

// DELETE /api/v1/user/addresses/:id
const deleteAddress = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user._id);
  const address = user.addresses.id(req.params.id);
  if (!address) return next(ApiError.notFound('Address not found.'));

  address.deleteOne();
  await user.save();

  res.status(200).json(new ApiResponse(200, user.addresses, 'Address deleted.'));
});

module.exports = { getAddresses, addAddress, updateAddress, deleteAddress };
