export function sendSuccess(res, data, statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    data,
  });
}

export function sendList(res, data, meta, statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    data,
    meta,
  });
}
