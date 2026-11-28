import ApiError from "../api-error.js";

/**
 * Tạo middleware kiểm tra dữ liệu đầu vào tập trung
 * @param {(body: object) => string[]} validatorFn
 */
export const validateBody = (validatorFn) => {
  return (req, res, next) => {
    const errors = validatorFn(req.body || {});
    if (Array.isArray(errors) && errors.length > 0) {
      return next(new ApiError(400, errors.join("; "), errors));
    }
    return next();
  };
};
